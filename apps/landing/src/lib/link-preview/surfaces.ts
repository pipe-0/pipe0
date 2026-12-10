import type { PageTags } from "./types";
import { hostOf } from "./url";

/**
 * The apps a link is sent in, and what each one makes of a page's tags:
 * which title and picture it takes, whether the picture goes across the
 * card or shrinks to a thumbnail, and why. One entry per app; its card is
 * drawn by the component of the same name in link-cards.tsx.
 *
 * Where the rule comes from, read 2026-12-09:
 * - Facebook: developers.facebook.com/docs/sharing/webmasters/images
 *   (600 x 315 for the large picture, 200 x 200 at least, 8 MB at most).
 * - WhatsApp: developers.facebook.com/docs/whatsapp/link-previews (under
 *   600 KB, 300 pixels wide or more, no wider than 4:1, else "small link
 *   previews"; title at most 2 lines).
 * - Messages: Apple's technote TN3156 (og:title and og:image, no
 *   description; under 150 pixels wide a picture is dropped).
 * - Discord: docs.discord.com/developers/link-previews (small picture
 *   unless twitter:card is summary_large_image; title 70 bytes and 3 lines,
 *   description 350 bytes and 20 lines).
 * - LinkedIn: its help page 46687 (5 MB) and its 2024 statement that posts
 *   that are not ads show a small picture beside the title.
 * - X: its cards documentation as others quote it (the pages no longer
 *   load): twitter: tags before og:, 300 x 157 at least and 5 MB at most for
 *   the large card, the title set on the picture since January 2024.
 * - Slack and Telegram publish no rule for the picture's size. Telegram's
 *   is the one several write-ups agree on; Slack's is what the app does
 *   with every page tried.
 * - No app documents the frame it cuts a large picture to, except Facebook
 *   (1.91:1). X's and WhatsApp's are as the apps draw them.
 */

export type Size = { width: number; height: number };

/** A picture the page names, once the browser has tried to load it. */
export type Picture = {
  url: string;
  /** Unknown while it loads, and when it does not. */
  size?: Size;
  failed?: boolean;
  /** The file's weight, when its host tells. */
  bytes?: number;
};

/** What one app shows of a page. Without a title there is no card, only
 *  the link as it was typed. */
export type Shown = {
  title?: string;
  description?: string;
  /** The site's name, where the app prints one. */
  site?: string;
  host: string;
  image?: string;
  /** Across the card, as a thumbnail beside the text, or not at all. */
  picture: "large" | "small" | "none";
  /** Why the picture is smaller than the app's best, when the page is the
   *  cause and not the app. */
  cause?: Cause;
  /** The app cut the title to its limit before drawing it. */
  trimmed?: boolean;
};

export type Cause =
  /** X draws no card at all. */
  | { kind: "no_card" }
  /** The page does not ask for the large card. */
  | { kind: "card_tag" }
  /** The file is over the app's limit, in bytes. */
  | { kind: "heavy"; limit: number }
  /** The picture is under the size the app wants, e.g. "600 × 315". */
  | { kind: "small"; min: string }
  /** The picture is wider than 4:1. */
  | { kind: "wide" };

export type SurfaceId =
  | "x"
  | "linkedin"
  | "facebook"
  | "whatsapp"
  | "imessage"
  | "telegram"
  | "slack"
  | "discord";

export type Surface = {
  id: SurfaceId;
  name: string;
  logo: string;
  /** Width over height of the frame a large picture is cut to. None where
   *  the app keeps the picture's own shape. */
  frame?: number;
  show: (page: PageTags, look: (url?: string) => Picture | undefined) => Shown;
};

const KB = 1000;
const MB = 1000 * KB;

const wantsLarge = (page: PageTags) => page.twitter.card === "summary_large_image";

/** The first `max` bytes of a text, as Discord trims it. */
function trimBytes(text: string | undefined, max: number) {
  if (!text) return text;
  const encoder = new TextEncoder();
  if (encoder.encode(text).length <= max) return text;
  const chars = Array.from(text);
  while (chars.length > 0 && encoder.encode(`${chars.join("")}…`).length > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

const weight = (bytes: number) =>
  bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.round(bytes / KB)} KB`;

/**
 * The picture as most apps take it: one that loaded and is not too heavy.
 * `limit` is the app's largest file, in bytes.
 */
function usable(picture: Picture | undefined, limit: number): { picture?: Picture; cause?: Cause } {
  if (!picture || picture.failed) return {};
  if (picture.bytes && picture.bytes > limit) return { cause: { kind: "heavy", limit } };
  return { picture };
}

/** Whether a picture is smaller than `width` by `height`, once that is
 *  known. */
const under = (picture: Picture, width: number, height = 0) =>
  picture.size !== undefined &&
  (picture.size.width < width || picture.size.height < height);

export const surfaces: Surface[] = [
  {
    id: "x",
    name: "X",
    logo: "/media/website/logos/x.svg",
    frame: 1.91,
    show(page, look) {
      const host = hostOf(page.url);
      const title = page.twitter.title ?? page.og.title;
      const description = page.twitter.description ?? page.og.description;
      // Without twitter:card, X still makes a small card from a full set of
      // Open Graph tags.
      const card =
        page.twitter.card ??
        (page.og.type && page.og.title && page.og.description ? "summary" : undefined);
      if (!card || !title) {
        return { host, picture: "none", cause: { kind: "no_card" } };
      }
      const { picture, cause } = usable(look(page.twitter.image ?? page.og.image), 5 * MB);
      if (!picture) return { host, title, description, picture: "none", cause };
      const small = { host, title, description, image: picture.url, picture: "small" } as const;
      if (card !== "summary_large_image") return { ...small, cause: { kind: "card_tag" } };
      if (under(picture, 300, 157)) {
        return { ...small, cause: { kind: "small", min: "300 × 157" } };
      }
      return { host, title, image: picture.url, picture: "large" };
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    logo: "/media/website/logos/linkedin.svg",
    show(page, look) {
      const { picture, cause } = usable(look(page.og.image), 5 * MB);
      return {
        host: hostOf(page.url),
        title: page.og.title ?? page.html.title,
        image: picture?.url,
        // A post that is not an ad shows every link this way.
        picture: picture ? "small" : "none",
        cause,
      };
    },
  },
  {
    id: "facebook",
    name: "Facebook",
    logo: "/media/website/logos/facebook.svg",
    frame: 1.91,
    show(page, look) {
      const text = {
        host: hostOf(page.url),
        title: page.og.title ?? page.html.title,
        description: page.og.description ?? page.html.description,
      };
      const { picture, cause } = usable(look(page.og.image), 8 * MB);
      if (!picture) return { ...text, picture: "none", cause };
      if (under(picture, 200, 200)) {
        return { ...text, picture: "none", cause: { kind: "small", min: "200 × 200" } };
      }
      if (under(picture, 600, 315)) {
        return {
          ...text,
          image: picture.url,
          picture: "small",
          cause: { kind: "small", min: "600 × 315" },
        };
      }
      return { ...text, image: picture.url, picture: "large" };
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    logo: "/media/website/logos/whatsapp.svg",
    frame: 1.91,
    show(page, look) {
      const text = {
        host: hostOf(page.url),
        title: page.og.title ?? page.html.title,
        description: page.og.description ?? page.html.description,
      };
      const picture = look(page.og.image);
      if (!picture || picture.failed) return { ...text, picture: "none" };
      const small = (cause: Cause) =>
        ({ ...text, image: picture.url, picture: "small", cause }) as const;
      if (picture.bytes && picture.bytes > 600 * KB) {
        return small({ kind: "heavy", limit: 600 * KB });
      }
      if (under(picture, 300)) return small({ kind: "small", min: "300 pixels wide" });
      if (picture.size && picture.size.width / picture.size.height > 4) {
        return small({ kind: "wide" });
      }
      return { ...text, image: picture.url, picture: "large" };
    },
  },
  {
    id: "imessage",
    name: "iMessage",
    logo: "/media/website/logos/imessage.svg",
    show(page, look) {
      const text = { host: hostOf(page.url), title: page.og.title ?? page.html.title };
      const picture = look(page.og.image);
      if (!picture || picture.failed) return { ...text, picture: "none" };
      if (under(picture, 150)) {
        return { ...text, picture: "none", cause: { kind: "small", min: "150 pixels wide" } };
      }
      return { ...text, image: picture.url, picture: "large" };
    },
  },
  {
    id: "telegram",
    name: "Telegram",
    logo: "/media/website/logos/telegram.svg",
    show(page, look) {
      const text = {
        host: hostOf(page.url),
        site: page.og.siteName,
        title: page.og.title ?? page.twitter.title ?? page.html.title,
        description:
          page.og.description ?? page.twitter.description ?? page.html.description,
      };
      const picture = look(page.og.image ?? page.twitter.image);
      if (!picture || picture.failed) return { ...text, picture: "none" };
      return wantsLarge(page)
        ? { ...text, image: picture.url, picture: "large" }
        : { ...text, image: picture.url, picture: "small", cause: { kind: "card_tag" } };
    },
  },
  {
    id: "slack",
    name: "Slack",
    logo: "/media/website/logos/slack.svg",
    show(page, look) {
      const picture = look(page.og.image ?? page.twitter.image);
      return {
        host: hostOf(page.url),
        site: page.og.siteName,
        title: page.og.title ?? page.twitter.title ?? page.html.title,
        description:
          page.og.description ?? page.twitter.description ?? page.html.description,
        image: picture?.failed ? undefined : picture?.url,
        picture: picture && !picture.failed ? "large" : "none",
      };
    },
  },
  {
    id: "discord",
    name: "Discord",
    logo: "/media/website/logos/discord.svg",
    show(page, look) {
      const tagged =
        page.og.title ??
        page.twitter.title ??
        page.og.description ??
        page.twitter.description;
      const title = tagged ? (page.og.title ?? page.twitter.title) : page.html.title;
      const text = {
        host: hostOf(page.url),
        site: page.og.siteName,
        // The plain HTML title and description only as a pair, and only
        // when the page has neither tag.
        title: trimBytes(title, 70),
        trimmed: trimBytes(title, 70) !== title,
        description: trimBytes(
          tagged
            ? (page.og.description ?? page.twitter.description)
            : page.html.description,
          350,
        ),
      };
      const picture = look(page.og.image ?? page.twitter.image);
      if (!picture || picture.failed) return { ...text, picture: "none" };
      return wantsLarge(page)
        ? { ...text, image: picture.url, picture: "large" }
        : { ...text, image: picture.url, picture: "small", cause: { kind: "card_tag" } };
    },
  },
];

/** The pictures a page names, each once. */
export const picturesOf = (page: PageTags) =>
  [...new Set([page.og.image, page.twitter.image])].filter(
    (url): url is string => Boolean(url),
  );

/* ---- What went wrong, in words ------------------------------------------ */

/** How far a picture's shape may be from an app's frame before the cut
 *  shows: X's frame is 2:1 in its documentation and 1.91:1 in its app. */
const TOLERANCE = 0.06;

/** Which edges an app's frame cuts off a picture, if any. */
export function cutOf(surface: Surface, shown: Shown, picture?: Picture) {
  if (shown.picture !== "large" || !surface.frame || !picture?.size) return;
  const shape = picture.size.width / picture.size.height;
  if (Math.abs(shape / surface.frame - 1) <= TOLERANCE) return;
  return shape > surface.frame ? "sides" : "top and bottom";
}

/** "X", "X and Slack", "X, Slack and Discord", or a count past three. */
function list(names: string[], all: number) {
  if (names.length === all) return `All ${number(all)} apps`;
  if (names.length > 3) return `${number(names.length, true)} apps`;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function number(n: number, capital = false) {
  const word =
    ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ??
    String(n);
  return capital ? word[0].toUpperCase() + word.slice(1) : word;
}

export type Finding = {
  surface: Surface;
  shown: Shown;
  /** The edges the app's frame cuts off the picture. */
  cut?: "sides" | "top and bottom";
  /** The title does not fit the lines the app gives it. */
  titleCut?: boolean;
};

const namesOf = (findings: Finding[], test: (f: Finding) => boolean) =>
  findings.filter(test).map((f) => f.surface.name);
const caused = (kind: Cause["kind"]) => (f: Finding) => f.shown.cause?.kind === kind;

/**
 * The board in a sentence or two: whether the picture and the title come
 * through whole everywhere, and in which apps they do not.
 */
export function verdict(findings: Finding[], pictures: Picture[]) {
  const all = findings.length;
  if (pictures.length === 0) {
    return "The page names no picture, so every app shows the link as text.";
  }
  if (pictures.every((p) => p.failed)) {
    return "The page's picture does not load, so every app shows the link as text.";
  }
  const say = (who: string[], one: string, many: string, what: string) =>
    who.length > 0 && `${list(who, all)} ${who.length === 1 ? one : many} ${what}.`;

  const parts = [
    say(namesOf(findings, caused("no_card")), "shows", "show", "no card"),
    say(
      namesOf(findings, (f) => f.shown.picture === "none" && !caused("no_card")(f)),
      "shows",
      "show",
      "no picture",
    ),
    say(
      namesOf(findings, (f) => f.shown.picture === "small" && Boolean(f.shown.cause)),
      "shows",
      "show",
      "a small picture",
    ),
    say(namesOf(findings, (f) => Boolean(f.cut)), "cuts", "cut", "the picture"),
    say(namesOf(findings, (f) => Boolean(f.titleCut)), "cuts", "cut", "the title"),
  ].filter((part): part is string => Boolean(part));

  return parts.length === 0
    ? `The picture and the title come through whole in all ${number(all)} apps.`
    : parts.join(" ");
}

/**
 * What to change on the page, one sentence per cause, each cause once
 * however many apps it shows in.
 */
export function advice(findings: Finding[], pictures: Picture[]) {
  const all = findings.length;
  if (pictures.length === 0) {
    return ["Add an og:image tag. A picture of 1200 × 630 pixels, under 600 KB, is shown whole and large in every app here."];
  }
  if (pictures.every((p) => p.failed)) {
    return ["Check that the picture's address is right and that anyone can open it."];
  }
  const picture = pictures.find((p) => !p.failed);
  const size = picture?.size ? `${picture.size.width} × ${picture.size.height}` : undefined;
  const out: string[] = [];

  if (findings.some(caused("no_card"))) {
    out.push(
      "X draws a card for a page that sets twitter:card, or og:type, og:title and og:description together.",
    );
  }
  const tag = namesOf(findings, caused("card_tag"));
  if (tag.length > 0) {
    out.push(
      `Set twitter:card to summary_large_image, and ${list(tag, all).replace(/^All/, "all")} ${
        tag.length === 1 ? "shows" : "show"
      } the picture large.`,
    );
  }
  const limits = new Set(
    findings.flatMap((f) => (f.shown.cause?.kind === "heavy" ? [f.shown.cause.limit] : [])),
  );
  for (const limit of limits) {
    const who = namesOf(
      findings,
      (f) => f.shown.cause?.kind === "heavy" && f.shown.cause.limit === limit,
    );
    out.push(
      `The picture weighs ${weight(picture?.bytes ?? limit)}. ${list(who, all)} ${
        who.length === 1 ? "asks" : "ask"
      } for ${weight(limit)} at most.`,
    );
  }
  for (const f of findings) {
    if (f.shown.cause?.kind === "small") {
      out.push(
        `${f.surface.name} ${
          f.shown.picture === "none" ? "drops" : "shrinks"
        } a picture under ${f.shown.cause.min}${size ? `; this one is ${size}` : ""}.`,
      );
    }
    if (f.shown.cause?.kind === "wide") {
      out.push(`${f.surface.name} shrinks a picture wider than 4:1.`);
    }
  }
  for (const edges of ["top and bottom", "sides"] as const) {
    const who = namesOf(findings, (f) => f.cut === edges);
    if (who.length > 0) {
      out.push(
        `${list(who, all)} ${who.length === 1 ? "frames" : "frame"} the picture at 1.91:1, so ${
          size ? `one of ${size}` : "this one"
        } loses its ${edges}. 1200 × 630 fits.`,
      );
    }
  }
  return out;
}
