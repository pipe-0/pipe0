import {
  categories,
  categoryOf,
  homeCategory,
  localeOf,
  otherCategory,
  partsOf,
  platformOf,
  rivalsOf,
  wordsOf,
} from "./categories";
import type { SitemapEvent, Source } from "./types";

/**
 * What the page makes of a site's sitemaps, worked out in the browser from
 * the events of /api/sitemaps as they arrive: a page is sorted once, when it
 * comes in, and the summary is counted again from the sorted pages.
 */

export type Page = {
  url: string;
  /** Days since 1970 of its last change; 0 when the sitemap does not say. */
  day: number;
  sitemap: string;
  category: string;
  /** The path without its language, which a page and its translations share. */
  key: string;
  locale?: string;
};

export type SitemapFile = {
  url: string;
  from: Source;
  kind?: "index" | "pages";
  count?: number;
  partial?: boolean;
  failed?: boolean;
  /** Read from the Internet Archive's copy of this day. */
  copied?: number;
};

/** The sitemaps and pages read so far. */
export class Reading {
  pages: Page[] = [];
  sitemaps = new Map<string, SitemapFile>();
  done = false;
  stopped?: "pages" | "sitemaps" | "time";

  take(event: SitemapEvent) {
    switch (event.t) {
      case "sitemap":
        this.sitemaps.set(event.url, { url: event.url, from: event.from });
        break;
      case "read":
      case "failed": {
        const file = this.sitemaps.get(event.url);
        if (!file) break;
        if (event.t === "failed") file.failed = true;
        else
          Object.assign(file, {
            kind: event.kind,
            count: event.count,
            partial: event.partial,
            copied: event.copied,
          });
        break;
      }
      case "pages":
        for (const [path, day] of event.pages) {
          const parts = partsOf(path);
          this.pages.push({
            url: event.origin + path,
            day,
            sitemap: event.sitemap,
            category: categoryOf(parts),
            key: `${event.origin}/${parts.join("/")}`,
            locale: localeOf(path),
          });
        }
        break;
      case "done":
        this.done = true;
        this.stopped = event.stopped;
        break;
    }
  }
}

export type Group = {
  id: string;
  name: string;
  /** Pages, each counted once over its translations. */
  count: number;
  /** Newest first when the site dates its pages. */
  pages: Page[];
};

export type Summary = ReturnType<typeof summarize>;

const nameOf = new Map(categories.map((c) => [c.id, c.name]));
nameOf.set(homeCategory, "Home page");
nameOf.set(otherCategory, "Other pages");

export const today = () => Math.floor(Date.now() / 86_400_000);

/**
 * The summary of a reading: how many pages, in which languages, of which
 * kinds, whom the site compares itself to, and what changed last.
 */
export function summarize(reading: Reading, host: string) {
  const { pages } = reading;
  const files = [...reading.sitemaps.values()];

  // The language most pages are in is the site's own; the others are
  // translations of it.
  const perLocale = new Map<string, number>();
  for (const page of pages) {
    const locale = page.locale ?? "";
    perLocale.set(locale, (perLocale.get(locale) ?? 0) + 1);
  }
  const main = [...perLocale].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";

  // One page per address, in the site's own language where it has one.
  const unique = new Map<string, Page>();
  for (const page of pages) {
    if (!unique.has(page.key) || (page.locale ?? "") === main) unique.set(page.key, page);
  }
  const all = [...unique.values()];

  // Dates tell something only when most pages have one and they differ: a
  // site that stamps every page with the day of its last build says
  // nothing about any one page.
  const now = today();
  const dated = all.filter((p) => p.day > 0 && p.day <= now + 1);
  const perDay = new Map<number, number>();
  for (const page of dated) perDay.set(page.day, (perDay.get(page.day) ?? 0) + 1);
  let busiest = 0;
  for (const n of perDay.values()) busiest = Math.max(busiest, n);
  const datesTell =
    dated.length >= 3 && dated.length >= all.length * 0.3 && busiest <= dated.length * 0.6;
  const byDate = (a: Page, b: Page) => b.day - a.day;

  // Kinds of page. A folder no rule knows gets a row of its own when it is
  // big enough to be a section; the rest are "other pages".
  const grouped = new Map<string, Page[]>();
  for (const page of all) {
    let id = page.category;
    if (id === otherCategory) {
      const first = page.key.split("/")[3];
      if (first) id = `/${first}/`;
    }
    const members = grouped.get(id);
    if (members) members.push(page);
    else grouped.set(id, [page]);
  }
  const section = Math.max(10, all.length * 0.005);
  const other: Page[] = [];
  const groups: Group[] = [];
  for (const [id, members] of grouped) {
    const known = nameOf.get(id);
    if (!known && members.length < section) {
      other.push(...members);
      continue;
    }
    if (id === otherCategory) {
      other.push(...members);
      continue;
    }
    // A folder no rule knows is named in its own words.
    const name = known ?? wordsOf(id.replaceAll("/", ""));
    groups.push({ id, name, count: members.length, pages: members });
  }
  if (other.length) {
    groups.push({ id: otherCategory, name: nameOf.get(otherCategory)!, count: other.length, pages: other });
  }
  for (const group of groups) if (datesTell) group.pages.sort(byDate);
  groups.sort(
    (a, b) =>
      Number(a.id === otherCategory) - Number(b.id === otherCategory) || b.count - a.count,
  );

  const brand = host.replace(/^www\./, "").split(".")[0];
  // Rivals from pages in the site's own language: a translated title is
  // not a name.
  const compared = all
    .filter((p) => p.category === "comparisons" || p.category === "alternatives")
    .filter((p) => (p.locale ?? "") === main)
    .map((p) => ({ parts: p.key.split("/").slice(3), url: p.url }));

  const read = files.filter((f) => f.kind);
  return {
    total: pages.length,
    unique: all.length,
    // "en" and "en-ca" are one language.
    languages: new Set([main.split("-")[0], ...[...perLocale.keys()].map((l) => l.split("-")[0])]).size,
    translations: [...perLocale.keys()].filter((l) => l !== main && l !== ""),
    sitemaps: files.length,
    read: read.length,
    failed: files.filter((f) => f.failed).length,
    partial: read.some((f) => f.partial),
    /** The oldest archive copy read, when the site turned the reader away. */
    copiedOn: read.reduce<number | undefined>(
      (oldest, f) => (f.copied && (!oldest || f.copied < oldest) ? f.copied : oldest),
      undefined,
    ),
    groups,
    rivals: rivalsOf(compared, brand),
    // A day on which many pages changed at once is a rebuild or a bulk
    // edit, not news: the pages changed last are taken from the other days.
    latest: datesTell
      ? dated
          .filter((p) => perDay.get(p.day)! <= Math.max(5, dated.length * 0.01))
          .sort(byDate)
          .slice(0, 6)
      : [],
    lastChange: datesTell ? dated.reduce((last, p) => Math.max(last, p.day), 0) : undefined,
    changedLastMonth: datesTell ? dated.filter((p) => p.day > now - 30).length : undefined,
    platform: platformOf(files.map((f) => f.url)),
    datesTell,
  };
}

const dateOf = (day: number) => (day ? new Date(day * 86_400_000).toISOString().slice(0, 10) : "");
const cell = (text: string) => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

/** Every page read, as a CSV file: the address, its kind, its date, its sitemap. */
export function csvOf(reading: Reading) {
  const lines = ["url,type,last_changed,sitemap"];
  for (const page of reading.pages) {
    const kind = page.category.startsWith("/") ? page.category : (nameOf.get(page.category) ?? "");
    lines.push([page.url, kind, dateOf(page.day), page.sitemap].map(cell).join(","));
  }
  return lines.join("\n");
}
