import type {
  LinkCard,
  PostAuthor,
  PostMedia,
  PostStat,
  QuotedPost,
  SocialPost,
  TextRun,
  VerifiedBadge,
} from "./types";

/**
 * A post on X, from two free sources that need no key:
 *
 * - X's embed endpoint (cdn.syndication.twimg.com), the one embedded posts
 *   load from. It has the affiliate badge, the badge colour, square avatars
 *   and link cards, but no views, reposts or bookmarks.
 * - FxTwitter (api.fxtwitter.com), a volunteer-run project. It has every
 *   count and the full text of long posts.
 *
 * Both are asked at once. Either one alone still makes a post; a count only
 * FxTwitter knows is left out when it does not answer.
 */

const TIMEOUT_MS = 6000;
const USER_AGENT = "pipe0-tools/1.0 (+https://pipe0.com/tools)";

type Facet = {
  indices: [number, number];
  kind: "url" | "mention" | "hashtag" | "media";
  display?: string;
};

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};
const unescape = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m] ?? m);

/** The text between `range`, with links shortened the way X shows them and
 *  media links dropped. Indices count code points, not UTF-16 units. */
function toRuns(text: string, range: [number, number], facets: Facet[]) {
  const chars = Array.from(text);
  const [start, end] = range;
  const runs: TextRun[] = [];
  const plain = (from: number, to: number) => {
    if (to > from) runs.push({ text: unescape(chars.slice(from, to).join("")) });
  };
  let cursor = start;
  for (const facet of [...facets].sort((a, b) => a.indices[0] - b.indices[0])) {
    const [from, to] = facet.indices;
    if (from < cursor || from >= end) continue;
    plain(cursor, from);
    if (facet.kind === "url") {
      runs.push({ text: facet.display ?? chars.slice(from, to).join(""), link: true });
    } else if (facet.kind !== "media") {
      runs.push({ text: chars.slice(from, to).join(""), link: true });
    }
    cursor = to;
  }
  plain(cursor, end);
  if (runs[0]) runs[0].text = runs[0].text.trimStart();
  const last = runs.at(-1);
  if (last) last.text = last.text.trimEnd();
  return runs.filter((run) => run.text.length > 0);
}

/** Long posts reach both sources cut at about 280 characters, mid-sentence. */
function looksCut(runs: TextRun[]) {
  const text = runs.map((run) => run.text).join("");
  return Array.from(text).length >= 270 && !/[.!?…)"'”]$/.test(text);
}

const largeImage = (url: string) =>
  url.includes("?") ? url : `${url}?name=large`;

/* ---- X's embed endpoint ------------------------------------------------ */

type SyndUser = {
  name: string;
  screen_name: string;
  profile_image_url_https: string;
  profile_image_shape?: string;
  is_blue_verified?: boolean;
  verified?: boolean;
  verified_type?: string;
  highlighted_label?: { badge?: { url?: string } };
};

type SyndEntity = { indices: [number, number]; display_url?: string };

type SyndCard = {
  name?: string;
  binding_values?: Record<
    string,
    { string_value?: string; image_value?: { url: string } }
  >;
};

type SyndTweet = {
  __typename?: string;
  id_str: string;
  text: string;
  display_text_range: [number, number];
  created_at: string;
  entities?: {
    urls?: SyndEntity[];
    user_mentions?: SyndEntity[];
    hashtags?: SyndEntity[];
    symbols?: SyndEntity[];
    media?: SyndEntity[];
  };
  user: SyndUser;
  mediaDetails?: {
    type: string;
    media_url_https: string;
    original_info?: { width: number; height: number };
  }[];
  card?: SyndCard;
  favorite_count?: number;
  conversation_count?: number;
  reply_count?: number;
  quoted_tweet?: SyndTweet;
};

/** The token the embed endpoint expects, derived from the post's id. */
const syndToken = (id: string) =>
  ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "");

function syndAuthor(user: SyndUser): PostAuthor {
  const verified: VerifiedBadge | undefined =
    user.verified_type === "Business"
      ? "gold"
      : user.verified_type === "Government"
        ? "grey"
        : user.is_blue_verified || user.verified
          ? "blue"
          : undefined;
  return {
    name: user.name,
    handle: user.screen_name,
    subtitle: `@${user.screen_name}`,
    avatarUrl: user.profile_image_url_https.replace("_normal.", "_400x400."),
    avatarShape: user.profile_image_shape === "Square" ? "square" : "circle",
    verified,
    affiliateBadgeUrl: user.highlighted_label?.badge?.url,
  };
}

function syndCard(card: SyndCard | undefined): LinkCard | undefined {
  if (!card?.name?.endsWith("summary_large_image")) return undefined;
  const values = card.binding_values ?? {};
  const imageUrl = (
    values.photo_image_full_size_large ??
    values.summary_photo_image_large ??
    values.thumbnail_image_large
  )?.image_value?.url;
  if (!imageUrl) return undefined;
  return {
    imageUrl,
    title: values.title?.string_value,
    domain: values.vanity_url?.string_value ?? values.domain?.string_value,
  };
}

function syndQuoted(tweet: SyndTweet): QuotedPost {
  const e = tweet.entities ?? {};
  const facets: Facet[] = [
    ...(e.urls ?? []).map((u) => ({ indices: u.indices, kind: "url" as const, display: u.display_url })),
    ...(e.user_mentions ?? []).map((u) => ({ indices: u.indices, kind: "mention" as const })),
    ...[...(e.hashtags ?? []), ...(e.symbols ?? [])].map((u) => ({ indices: u.indices, kind: "hashtag" as const })),
    ...(e.media ?? []).map((u) => ({ indices: u.indices, kind: "media" as const })),
  ];
  const text = toRuns(tweet.text, tweet.display_text_range, facets);
  return {
    author: syndAuthor(tweet.user),
    text,
    truncated: looksCut(text),
    createdAt: new Date(tweet.created_at).toISOString(),
    media: (tweet.mediaDetails ?? []).map((m) => ({
      kind: m.type === "photo" ? "photo" : "video",
      url: largeImage(m.media_url_https),
      width: m.original_info?.width ?? 1200,
      height: m.original_info?.height ?? 675,
    })),
    card: syndCard(tweet.card),
  };
}

async function fromSyndication(id: string) {
  const url = `https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${syndToken(id)}`;
  // Without a User-Agent (a Worker's fetch sends none) the endpoint
  // answers 400.
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 404) return { found: false as const };
  if (!res.ok) throw new Error(`syndication ${res.status}`);
  const text = await res.text();
  if (!text) return { found: false as const };
  const tweet = JSON.parse(text) as SyndTweet;
  // Protected, deleted and age-restricted posts come back as a tombstone.
  if (tweet.__typename !== "Tweet" || !tweet.user) return { found: false as const };
  return { found: true as const, tweet };
}

/* ---- FxTwitter --------------------------------------------------------- */

type FxAuthor = {
  name: string;
  screen_name: string;
  avatar_url: string;
  verification?: { verified?: boolean; type?: string | null };
};

type FxTweet = {
  id: string;
  url: string;
  text: string;
  raw_text?: {
    text: string;
    display_text_range: [number, number];
    facets: { type: string; indices: [number, number]; display?: string }[];
  };
  author: FxAuthor;
  created_timestamp: number;
  is_note_tweet?: boolean;
  replies?: number;
  retweets?: number;
  likes?: number;
  bookmarks?: number;
  views?: number | null;
  media?: {
    all?: {
      type: string;
      url: string;
      thumbnail_url?: string;
      width: number;
      height: number;
    }[];
  };
  quote?: FxTweet;
};

function fxText(tweet: FxTweet): TextRun[] {
  if (!tweet.raw_text) return [{ text: tweet.text }];
  const facets: Facet[] = tweet.raw_text.facets.map((f) => ({
    indices: f.indices,
    kind:
      f.type === "url"
        ? "url"
        : f.type === "mention"
          ? "mention"
          : f.type === "hashtag" || f.type === "symbol"
            ? "hashtag"
            : "media",
    display: f.display,
  }));
  return toRuns(tweet.raw_text.text, tweet.raw_text.display_text_range, facets);
}

function fxQuoted(tweet: FxTweet): QuotedPost {
  const type = tweet.author.verification?.type;
  const text = fxText(tweet);
  return {
    author: {
      name: tweet.author.name,
      handle: tweet.author.screen_name,
      subtitle: `@${tweet.author.screen_name}`,
      avatarUrl: tweet.author.avatar_url.replace("_200x200.", "_400x400."),
      avatarShape: type === "organization" ? "square" : "circle",
      verified: !tweet.author.verification?.verified
        ? undefined
        : type === "organization"
          ? "gold"
          : type === "government"
            ? "grey"
            : "blue",
    },
    text,
    truncated: !tweet.is_note_tweet && looksCut(text),
    createdAt: new Date(tweet.created_timestamp * 1000).toISOString(),
    media: (tweet.media?.all ?? []).map((m) => ({
      kind: m.type === "photo" ? "photo" : "video",
      url:
        m.type === "photo"
          ? largeImage(m.url.split("?")[0])
          : (m.thumbnail_url ?? m.url),
      width: m.width,
      height: m.height,
    })),
  };
}

async function fromFx(id: string) {
  const res = await fetch(`https://api.fxtwitter.com/status/${id}`, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 404 || res.status === 401) return { found: false as const };
  if (!res.ok) throw new Error(`fxtwitter ${res.status}`);
  // A post that does not exist gets its "not found" web page, with a 200.
  if (!res.headers.get("Content-Type")?.includes("json")) {
    return { found: false as const };
  }
  const body = (await res.json()) as { tweet?: FxTweet };
  if (!body.tweet) return { found: false as const };
  return { found: true as const, tweet: body.tweet };
}

/* ---- Both together ----------------------------------------------------- */

/** X's embed data for who and what; FxTwitter's for the text and counts. */
function merge(synd?: QuotedPost, fx?: QuotedPost): QuotedPost {
  const base = (synd ?? fx)!;
  return {
    ...base,
    author: synd?.author ?? fx!.author,
    text: fx?.text ?? base.text,
    truncated: fx ? fx.truncated : base.truncated,
    media: synd?.media.length ? synd.media : (fx?.media ?? []),
  };
}

const stat = (value: number | undefined, one: string, other: string) =>
  value ? [{ value, one, other }] : [];

export type FetchResult =
  | { ok: true; post: SocialPost }
  | { ok: false; status: 404 | 502 };

export async function fetchXPost(id: string): Promise<FetchResult> {
  const [synd, fx] = await Promise.allSettled([fromSyndication(id), fromFx(id)]);
  const s = synd.status === "fulfilled" && synd.value.found ? synd.value.tweet : undefined;
  const f = fx.status === "fulfilled" && fx.value.found ? fx.value.tweet : undefined;

  if (!s && !f) {
    // Both answered and neither has it: private, deleted or never existed.
    const missing = synd.status === "fulfilled" && fx.status === "fulfilled";
    return { ok: false, status: missing ? 404 : 502 };
  }

  const main = merge(s && syndQuoted(s), f && fxQuoted(f));
  const quoteSynd = s?.quoted_tweet && syndQuoted(s.quoted_tweet);
  const quoteFx = f?.quote && fxQuoted(f.quote);
  const stats: PostStat[] = [
    ...stat(f?.replies ?? s?.conversation_count, "Reply", "Replies"),
    ...stat(f?.retweets, "Repost", "Reposts"),
    ...stat(f?.likes ?? s?.favorite_count, "Like", "Likes"),
    ...stat(f?.bookmarks, "Bookmark", "Bookmarks"),
  ];

  return {
    ok: true,
    post: {
      ...main,
      platform: "x",
      id,
      url: `https://x.com/${main.author.handle}/status/${id}`,
      quote: quoteSynd || quoteFx ? merge(quoteSynd, quoteFx) : undefined,
      views: f?.views ?? undefined,
      stats,
    },
  };
}
