/**
 * One social post, as the screenshot tools draw it. Every platform's fetcher
 * (x.server.ts today) turns its source data into this shape, and the canvas
 * renderer (render.ts) only ever reads this shape. A new platform is a new
 * fetcher and an entry in platforms.ts; the renderer and the page stay as
 * they are.
 */

export type Platform = "x" | "linkedin";

export type VerifiedBadge = "blue" | "gold" | "grey";

export type PostAuthor = {
  name: string;
  /** The account's name in URLs, used for the file name. */
  handle: string;
  /** The grey line under the name: "@jack" on X, the headline on LinkedIn. */
  subtitle: string;
  avatarUrl: string;
  /** Organisations on X have square avatars. */
  avatarShape: "circle" | "square";
  verified?: VerifiedBadge;
  /** The small logo of the company an account is affiliated with. */
  affiliateBadgeUrl?: string;
};

/** A stretch of the post's text. Links, mentions and hashtags are coloured. */
export type TextRun = { text: string; link?: boolean };

export type PostMedia = {
  kind: "photo" | "video";
  /** For a video, its still frame. */
  url: string;
  /** 0 when the source does not say; the image's own size is used then. */
  width: number;
  height: number;
};

/** A link preview with a large image. */
export type LinkCard = {
  imageUrl: string;
  title?: string;
  domain?: string;
};

/** A count under the post, labelled the way the platform labels it. */
export type PostStat = { value: number; one: string; other: string };

export type QuotedPost = {
  author: PostAuthor;
  text: TextRun[];
  /** The platform cut the text short, so it ends on an ellipsis. */
  truncated?: boolean;
  createdAt: string;
  media: PostMedia[];
  card?: LinkCard;
};

export type SocialPost = QuotedPost & {
  platform: Platform;
  id: string;
  url: string;
  quote?: QuotedPost;
  views?: number;
  /** In the platform's order. A count the source did not give is left out. */
  stats: PostStat[];
};
