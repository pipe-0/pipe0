import { linkedInPostId } from "./platforms";
import type { FetchResult } from "./x.server";
import type { PostMedia, SocialPost, TextRun } from "./types";

/**
 * A public post on LinkedIn, from its embed page
 * (linkedin.com/embed/feed/update/urn:li:…), the page LinkedIn serves for
 * "Embed this post". It needs no key and holds the author, the headline,
 * the full text, the images or the video's still, and the reaction and
 * comment counts. LinkedIn shows no repost count to visitors who are not
 * signed in, so the card has none.
 *
 * The page is HTML, read with the Workers runtime's HTMLRewriter by the
 * `data-test-id` attributes LinkedIn's own tests use, which change less
 * often than its classes.
 */

const TIMEOUT_MS = 6000;
const USER_AGENT = "pipe0-tools/1.0 (+https://pipe0.com/tools)";

const decode = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, code: string) => {
    const named: Record<string, string> = {
      amp: "&",
      lt: "<",
      gt: ">",
      quot: '"',
      apos: "'",
    };
    if (code[0] !== "#") return named[code.toLowerCase()] ?? match;
    const n = code[1] === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : match;
  });

/** LinkedIn ids are snowflakes: the first 41 bits are the time in ms. */
const postedAt = (id: string) =>
  new Date(Number(BigInt(id) >> 22n)).toISOString();

const card = '[data-test-id="main-feed-activity-embed-card__entity-lockup"]';
const commentary = '[data-test-id="main-feed-activity-embed-card__commentary"]';

/** Where a lnkd.in/p/<code> short link points: the post's id, read from
 *  the redirect without following it. */
async function resolveShortLink(code: string) {
  const res = await fetch(`https://lnkd.in/p/${code}`, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => undefined);
  if (!res) return { ok: false as const, status: 502 as const };
  const target = res.headers.get("location") ?? "";
  const id = /^https:\/\/(www\.)?linkedin\.com\//.test(target)
    ? linkedInPostId(target)
    : undefined;
  return id ? { ok: true as const, id } : { ok: false as const, status: 404 as const };
}

/**
 * `id` is "<kind>:<digits>", kind being activity, ugcPost or share, or
 * "lnkd:<code>" for the short link LinkedIn's "Copy link to post" gives.
 */
export async function fetchLinkedInPost(input: string): Promise<FetchResult> {
  let id = input;
  if (id.startsWith("lnkd:")) {
    const resolved = await resolveShortLink(id.slice(5));
    if (!resolved.ok) return resolved;
    id = resolved.id;
  }
  const [kind, number] = id.split(":");
  const res = await fetch(
    `https://www.linkedin.com/embed/feed/update/urn:li:${kind}:${number}`,
    {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  ).catch(() => undefined);
  if (!res) return { ok: false, status: 502 };
  if (res.status === 404) return { ok: false, status: 404 };
  if (!res.ok) return { ok: false, status: 502 };

  let name = "";
  let profileUrl = "";
  let subtitle = "";
  let subtitleDone = false;
  let avatarUrl = "";
  const text: TextRun[] = [];
  let inLink = false;
  const media: PostMedia[] = [];
  let reactions = 0;
  let comments = 0;

  await new HTMLRewriter()
    .on(`${card} [role="img"][data-delayed-url]`, {
      element: (el) => {
        avatarUrl ||= decode(el.getAttribute("data-delayed-url") ?? "");
      },
    })
    .on('a[data-tracking-control-name="public_post_embed_feed-actor-name"]', {
      element: (el) => {
        profileUrl = el.getAttribute("href") ?? "";
      },
      text: (chunk) => {
        name += chunk.text;
      },
    })
    .on(`${card} p`, {
      element: (el) => {
        el.onEndTag(() => {
          subtitleDone = true;
        });
      },
      text: (chunk) => {
        if (!subtitleDone) subtitle += chunk.text;
      },
    })
    .on(`${commentary} a`, {
      element: (el) => {
        inLink = true;
        el.onEndTag(() => {
          inLink = false;
        });
      },
    })
    .on(commentary, {
      text: (chunk) => {
        if (!chunk.text) return;
        const last = text.at(-1);
        if (last && Boolean(last.link) === inLink) last.text += chunk.text;
        else text.push({ text: chunk.text, link: inLink || undefined });
      },
    })
    .on('[data-test-id="feed-images-content"] img[data-delayed-url]', {
      element: (el) => {
        media.push({
          kind: "photo",
          url: decode(el.getAttribute("data-delayed-url") ?? ""),
          width: 0,
          height: 0,
        });
      },
    })
    .on('[data-test-id="feed-native-video-content"] video[data-poster-url]', {
      element: (el) => {
        media.push({
          kind: "video",
          url: decode(el.getAttribute("data-poster-url") ?? ""),
          width: 0,
          height: 0,
        });
      },
    })
    .on('[data-test-id="social-actions__reactions"]', {
      element: (el) => {
        reactions = Number(el.getAttribute("data-num-reactions")) || 0;
      },
    })
    .on('[data-test-id="social-actions__comments"]', {
      element: (el) => {
        comments = Number(el.getAttribute("data-num-comments")) || 0;
      },
    })
    .transform(res)
    .text();

  name = decode(name).trim();
  // A post that is not public answers with a page that has no card.
  if (!name) return { ok: false, status: 404 };

  const runs = text
    .map((run) => ({ ...run, text: decode(run.text) }))
    .filter((run) => run.text.length > 0);
  if (runs[0]) runs[0].text = runs[0].text.trimStart();
  const last = runs.at(-1);
  if (last) last.text = last.text.trimEnd();

  const company = profileUrl.includes("/company/");
  const handle =
    new URL(profileUrl || "https://www.linkedin.com/").pathname
      .split("/")
      .filter(Boolean)
      .at(-1) ?? "linkedin";

  const post: SocialPost = {
    platform: "linkedin",
    id,
    url: `https://www.linkedin.com/feed/update/urn:li:${kind}:${number}/`,
    author: {
      name,
      handle,
      subtitle: decode(subtitle).replace(/\s+/g, " ").trim(),
      avatarUrl,
      avatarShape: company ? "square" : "circle",
    },
    text: runs.filter((run) => run.text.length > 0),
    createdAt: postedAt(number),
    media: media.filter((m) => m.url),
    stats: [
      ...(reactions ? [{ value: reactions, one: "Reaction", other: "Reactions" }] : []),
      ...(comments ? [{ value: comments, one: "Comment", other: "Comments" }] : []),
    ],
  };
  return { ok: true, post };
}
