import { decodeEntities } from "@/lib/html-entities";
import { pageUrl } from "@/lib/link-preview/url";
import { TOOLS_AGENT, fetchPublic, upTo } from "@/lib/tools/fetch.server";
import { localeOf } from "./categories";
import { LIMITS, type SitemapEvent, type Source } from "./types";

/**
 * Reads a site's sitemaps the way a search engine finds them: the Sitemap
 * lines of robots.txt, or, when it has none, the addresses sitemaps usually
 * sit at. Indexes are followed. Every file is read as it arrives and never
 * held whole, so a 50 MB sitemap costs no more memory than a small one;
 * what is kept is each page's path and the day it last changed.
 *
 * Big sites list millions of pages over hundreds of files. The reading
 * stops at the limits in types.ts and says why, and an index's own sitemaps
 * are read before its translations, so a stop leaves the site's main
 * language read.
 */

const FILE_TIMEOUT_MS = 15_000;
/** The whole look. The page counts along meanwhile. */
const DEADLINE_MS = 45_000;
/** Files read at once: a Worker keeps six connections open per request,
 *  and some sites throttle a reader that asks for many at once. */
const PARALLEL = 3;
/** Where sitemaps sit when robots.txt names none. */
const GUESSES = ["/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml", "/wp-sitemap.xml"];
/** Sitemaps kept in line to be read; an index can list tens of thousands. */
const MAX_QUEUED = 2_000;
/** Pages per event: small enough to count along, large enough to be cheap. */
const PAGES_PER_EVENT = 2_000;
/**
 * Files read from the Internet Archive in one look. Each takes seconds, and
 * the archive turns away a client that asks for many in a row (it answered
 * 429 and then refused connections in testing, 2026-12-13).
 */
const ARCHIVE_FILES = 12;

/** Answers that mean "not for you", not "not here": bot walls and throttling. */
const refused = (status: number) => status === 401 || status === 403 || status === 429 || status === 503;

/** A file as fetched: the response, where it answered, and, when it is the
 *  archive's copy, the day the copy was taken (days since 1970). */
type Got = { res: Response; url: URL; copied?: number };

const ARCHIVE = "https://web.archive.org";

/** Whether an archive answer is the file, not a refusal the archive kept. */
const kept = (got: { res: Response } | undefined) =>
  got?.res.ok && !/html/i.test(got.res.headers.get("content-type") ?? "");

/**
 * The Internet Archive's latest copy of a file. Its newest snapshot is
 * sometimes the site's refusal page, kept as it was served; then the
 * archive's index is asked for the last snapshot it took with a 200. Says
 * "busy" when the archive turns the reader away, so the look stops asking.
 */
async function fromArchive(url: URL): Promise<Got | "busy" | undefined> {
  const options = { headers: { "User-Agent": TOOLS_AGENT }, timeoutMs: 20_000 };
  let got = await fetchPublic(new URL(`${ARCHIVE}/web/2id_/${url.href}`), options);
  if (!got || got.res.status === 429) return "busy";
  if (!kept(got)) {
    void got.res.body?.cancel();
    const index = await fetch(
      `${ARCHIVE}/cdx/search/cdx?url=${encodeURIComponent(url.href)}&filter=statuscode:200&fl=timestamp&limit=-1`,
      { headers: options.headers, signal: AbortSignal.timeout(10_000) },
    ).catch(() => undefined);
    if (!index || index.status === 429) return "busy";
    const stamp = index.ok ? (await index.text()).trim().split("\n").pop() : undefined;
    if (!stamp || !/^\d{14}$/.test(stamp)) return;
    got = await fetchPublic(new URL(`${ARCHIVE}/web/${stamp}id_/${url.href}`), options);
    if (!got || got.res.status === 429) return "busy";
    if (!kept(got)) {
      void got.res.body?.cancel();
      return;
    }
  }
  // The address it answered at carries the snapshot's time.
  const stamp = /\/web\/(\d{8})\d*id_\//.exec(got.url.pathname)?.[1];
  const taken = stamp ? Date.UTC(+stamp.slice(0, 4), +stamp.slice(4, 6) - 1, +stamp.slice(6, 8)) : NaN;
  return { ...got, copied: Number.isFinite(taken) ? Math.floor(taken / 86_400_000) : undefined };
}

const headers = {
  "User-Agent": TOOLS_AGENT,
  Accept: "application/xml,text/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5",
};

/**
 * Where a pasted address starts: a sitemap's own link is read as it is;
 * anything else stands for its site, whose sitemaps are looked for.
 */
export function startOf(text: string): { site: URL; sitemap?: URL } | undefined {
  const url = pageUrl(text);
  if (!url) return;
  const site = new URL(url.origin);
  return /sitemap|\.xml(\.gz)?$/i.test(url.pathname) ? { site, sitemap: url } : { site };
}

const DAY_MS = 86_400_000;
const dayOf = (lastmod: string | undefined) => {
  const ms = lastmod ? Date.parse(lastmod) : NaN;
  return Number.isFinite(ms) && ms > 0 ? Math.floor(ms / DAY_MS) : 0;
};

const block = /<(url|sitemap)(?:\s[^>]*)?>([\s\S]*?)<\/\1\s*>/g;
const locTag = /<loc(?:\s[^>]*)?>\s*(?:<!\[CDATA\[)?\s*([^<\]]+?)\s*(?:\]\]>)?\s*<\/loc>/;
const lastmodTag = /<lastmod(?:\s[^>]*)?>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)\s*(?:\]\]>)?\s*<\/lastmod>/;

type Entry = { tag: "url" | "sitemap"; loc: string; lastmod?: string };

/**
 * Reads one sitemap body, gzipped or not, XML or the plain list of links
 * the protocol also allows, and hands over each entry as it is found.
 * `take` answers false to stop. Says whether the size limit cut the file.
 */
async function scan(body: ReadableStream<Uint8Array>, take: (entry: Entry) => boolean) {
  const raw = body.getReader();
  const first = await raw.read();
  const gzipped = first.value?.[0] === 0x1f && first.value?.[1] === 0x8b;
  let source: ReadableStream<Uint8Array> = new ReadableStream<Uint8Array>({
    start(controller) {
      if (first.done) controller.close();
      else controller.enqueue(first.value);
    },
    async pull(controller) {
      const { done, value } = await raw.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel: (reason) => raw.cancel(reason),
  });
  if (gzipped) {
    source = source.pipeThrough(
      new DecompressionStream("gzip") as unknown as TransformStream<Uint8Array, Uint8Array>,
    );
  }

  const reader = upTo(source, LIMITS.bytes).getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let buffer = "";
  let plain: boolean | undefined;
  let going = true;

  const flush = (last: boolean) => {
    if (plain === undefined) {
      const start = buffer.trimStart();
      if (!start) return;
      plain = !start.startsWith("<");
    }
    if (plain) {
      const lines = buffer.split(/\r?\n/);
      buffer = last ? "" : lines.pop()!;
      for (const line of lines) {
        const loc = line.trim();
        if (/^https?:\/\//i.test(loc) && !(going = take({ tag: "url", loc }))) return;
      }
      return;
    }
    block.lastIndex = 0;
    let end = 0;
    for (let m; (m = block.exec(buffer)); ) {
      end = block.lastIndex;
      const loc = locTag.exec(m[2])?.[1];
      if (!loc) continue;
      const entry = {
        tag: m[1] as Entry["tag"],
        loc: decodeEntities(loc),
        lastmod: lastmodTag.exec(m[2])?.[1],
      };
      if (!(going = take(entry))) return;
    }
    buffer = buffer.slice(end);
    // A file with no entries in its first megabyte is not a sitemap.
    if (buffer.length > 1_000_000) buffer = buffer.slice(-100_000);
  };

  while (going) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    buffer += decoder.decode(value, { stream: true });
    flush(false);
  }
  if (going) {
    buffer += decoder.decode();
    flush(true);
  }
  void reader.cancel().catch(() => {});
  return { partial: bytes >= LIMITS.bytes };
}

/**
 * Reads the sitemaps of `start` and tells `emit` about each step. Resolves
 * once it has said "done" or "error".
 */
export async function readSitemaps(
  start: { site: URL; sitemap?: URL },
  emit: (event: SitemapEvent) => void,
) {
  const deadline = Date.now() + DEADLINE_MS;
  const known = new Set<string>();
  const queue: { url: string; prefetched?: Got }[] = [];
  const seenPages = new Set<string>();
  let read = 0;
  let active = 0;
  let stopped: "pages" | "sitemaps" | "time" | undefined;

  // Workers wait here for an index to list more sitemaps.
  let wake = () => {};
  let changed = new Promise<void>((resolve) => (wake = resolve));
  const nudge = () => {
    wake();
    changed = new Promise<void>((resolve) => (wake = resolve));
  };

  const add = (text: string, from: Source, prefetched?: Got) => {
    const url = pageUrl(text)?.href;
    if (!url || known.has(url) || queue.length >= MAX_QUEUED) return;
    known.add(url);
    queue.push({ url, prefetched });
    emit({ t: "sitemap", url, from });
    nudge();
  };

  /** Hosts that turned the reader away: the rest of their files come from
   *  the archive, without knocking again. */
  const walled = new Set<string>();
  let archived = 0;
  let archiveBusy = false;

  /**
   * A file from the site, or, when the site turns the reader away, the
   * Internet Archive's latest good copy of it, with the day it was taken.
   * A file the site says is gone (404) is not looked for in the archive.
   */
  async function fetchFile(url: URL, timeoutMs = FILE_TIMEOUT_MS): Promise<Got | undefined> {
    if (!walled.has(url.host)) {
      let got = await fetchPublic(url, { headers, timeoutMs });
      // "Too many" or "busy" can pass: one more try after the wait the site
      // asks for, two seconds at most.
      if (got && (got.res.status === 429 || got.res.status === 503)) {
        void got.res.body?.cancel();
        const wait = Math.min(Number(got.res.headers.get("retry-after")) || 1, 2);
        await new Promise((resolve) => setTimeout(resolve, wait * 1000));
        got = await fetchPublic(url, { headers, timeoutMs });
      }
      if (got && !refused(got.res.status)) return got;
      void got?.res.body?.cancel();
      walled.add(url.host);
    }
    if (archiveBusy || archived >= ARCHIVE_FILES || Date.now() > deadline - 5_000) return;
    archived++;
    const copy = await fromArchive(url);
    if (copy === "busy") archiveBusy = true;
    return copy === "busy" ? undefined : copy;
  }

  if (start.sitemap) add(start.sitemap.href, "pasted");
  else {
    let answered = false;
    // Some sites answer on www only, or send the bare domain's robots.txt
    // somewhere broken: the other one of the two is tried as well.
    const twin = start.site.hostname.startsWith("www.")
      ? start.site.hostname.slice(4)
      : `www.${start.site.hostname}`;
    const sites = [start.site, pageUrl(`${start.site.protocol}//${twin}/`)].filter(
      (site): site is URL => site !== undefined,
    );

    for (const site of sites) {
      const robotsUrl = new URL("/robots.txt", site);
      const robots = await fetchFile(robotsUrl, 8_000);
      if (robots || walled.has(site.host)) answered = true;
      if (robots?.res.ok && robots.res.body) {
        const text = await new Response(upTo(robots.res.body, 500_000)).text().catch(() => "");
        for (const m of text.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)) {
          // A Sitemap line may be a path ("/sitemap.xml"): it is read
          // against robots.txt's own address.
          try {
            add(new URL(m[1], robots.url).href, "robots");
          } catch {}
        }
      } else void robots?.res.body?.cancel();
      if (known.size) break;
    }

    for (const site of known.size ? [] : sites) {
      // From the archive, each guess takes seconds: only the two usual ones.
      for (const path of walled.has(site.host) ? GUESSES.slice(0, 2) : GUESSES) {
        const got = await fetchFile(new URL(path, site), 8_000);
        if (got) answered = true;
        const kind = got?.res.headers.get("content-type") ?? "";
        if (got?.res.ok && got.res.body && !/html/i.test(kind)) {
          add(new URL(path, site).href, "guess", got);
          break;
        }
        void got?.res.body?.cancel();
      }
      if (known.size) break;
    }
    if (!known.size) {
      const error = walled.size ? "blocked" : answered ? "none" : "unavailable";
      return emit({ t: "error", error });
    }
  }

  async function readOne(url: string, prefetched?: Got) {
    const got = prefetched ?? (await fetchFile(new URL(url)));
    const kind = got?.res.headers.get("content-type") ?? "";
    if (!got?.res.ok || !got.res.body || /html/i.test(kind)) {
      void got?.res.body?.cancel();
      return emit({ t: "failed", url });
    }

    let index = false;
    let count = 0;
    const children: string[] = [];
    const batches = new Map<string, [string, number][]>();
    const send = (origin: string) => {
      const pages = batches.get(origin);
      if (pages?.length) emit({ t: "pages", sitemap: url, origin, pages });
      batches.delete(origin);
    };

    const { partial } = await scan(got.res.body, ({ tag, loc, lastmod }) => {
      if (stopped === "pages" || Date.now() > deadline) {
        stopped ??= "time";
        return false;
      }
      if (tag === "sitemap") {
        index = true;
        count++;
        if (children.length < MAX_QUEUED) children.push(loc);
        return true;
      }
      let page: URL;
      try {
        page = new URL(loc);
      } catch {
        return true;
      }
      if (page.protocol !== "https:" && page.protocol !== "http:") return true;
      page.hash = "";
      count++;
      if (seenPages.has(page.href)) return true;
      seenPages.add(page.href);
      const batch = batches.get(page.origin) ?? [];
      batch.push([page.pathname + page.search, dayOf(lastmod)]);
      batches.set(page.origin, batch);
      if (batch.length >= PAGES_PER_EVENT) send(page.origin);
      if (seenPages.size >= LIMITS.pages) {
        stopped = "pages";
        return false;
      }
      return true;
    }).catch(() => ({ partial: true }));

    for (const origin of [...batches.keys()]) send(origin);
    emit({
      t: "read",
      url,
      kind: index ? "index" : "pages",
      count,
      ...(partial ? { partial } : {}),
      ...(got.copied ? { copied: got.copied } : {}),
    });

    // A sitemap's own language first: translations are read last.
    const order = (child: string) => {
      try {
        return localeOf(new URL(child).pathname) ? 1 : 0;
      } catch {
        return 2;
      }
    };
    children.sort((a, b) => order(a) - order(b));
    for (const child of children) add(child, "index");
  }

  async function worker() {
    for (;;) {
      if (stopped) return;
      const next = queue.shift();
      if (!next) {
        if (!active) return;
        await changed;
        continue;
      }
      if (read >= LIMITS.sitemaps || Date.now() > deadline) {
        stopped = read >= LIMITS.sitemaps ? "sitemaps" : "time";
        queue.unshift(next);
        return nudge();
      }
      read++;
      active++;
      try {
        await readOne(next.url, next.prefetched);
      } finally {
        active--;
        nudge();
      }
    }
  }

  await Promise.all(Array.from({ length: PARALLEL }, worker));
  for (const { prefetched } of queue) void prefetched?.res.body?.cancel();
  // Nothing read because the site turned the reader away: said as such.
  if (!seenPages.size && walled.size) return emit({ t: "error", error: "blocked" });
  emit({ t: "done", ...(stopped ? { stopped } : {}) });
}
