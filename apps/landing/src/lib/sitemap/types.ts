/**
 * What GET /api/sitemaps sends while it reads a site's sitemaps: one JSON
 * object a line, in the order things happen, so the page can count along.
 * The reading is in read.server.ts, what the page makes of it in
 * analyze.ts.
 */

/** Where a sitemap was found. */
export type Source = "robots" | "guess" | "pasted" | "index";

export type SitemapEvent =
  /** A sitemap is known: listed in robots.txt or in an index. */
  | { t: "sitemap"; url: string; from: Source }
  /** A sitemap was read. An index lists sitemaps; a list lists pages. */
  | {
      t: "read";
      url: string;
      kind: "index" | "pages";
      /** Its entries: pages, or sitemaps for an index. */
      count: number;
      /** Read only up to the size limit. */
      partial?: boolean;
      /** The site turned the reader away and this is the Internet Archive's
       *  copy, taken on this day (days since 1970). */
      copied?: number;
    }
  /** A sitemap that did not load. */
  | { t: "failed"; url: string }
  /**
   * Pages from one sitemap on one host, each as its path and the day it
   * last changed (days since 1970, 0 when the sitemap does not say).
   */
  | { t: "pages"; sitemap: string; origin: string; pages: [string, number][] }
  /** The end. */
  | {
      t: "done";
      /** Why the reading stopped before every sitemap was read. */
      stopped?: "pages" | "sitemaps" | "time";
    }
  /** Nothing could be read. */
  | { t: "error"; error: SitemapError };

export type SitemapError =
  | "invalid"
  /** An address on the visitor's own machine or network. */
  | "local"
  /** The site answers, and lists no sitemap where one is looked for. */
  | "none"
  /** The site turns tools away, and the archive gave no copy either. */
  | "blocked"
  | "unavailable"
  | "rate_limited";

/** How much one look reads at most. The page says so when it stops. */
export const LIMITS = {
  /** Pages, over all sitemaps: past this the page has its picture. */
  pages: 100_000,
  /** Sitemap files read, indexes included. */
  sitemaps: 60,
  /** One file, unpacked. Google's own limit is 50 MB. */
  bytes: 50_000_000,
} as const;
