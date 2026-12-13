import { env } from "cloudflare:workers";
import { isLocal } from "@/lib/link-preview/url";
import { readSitemaps, startOf } from "./read.server";
import type { SitemapEvent } from "./types";

/** Sitemaps change slowly; someone looking at a rival comes back within the hour. */
const CACHE_SECONDS = 1800;

const NDJSON = "application/x-ndjson; charset=utf-8";

/**
 * GET /api/sitemaps?site=, for the sitemap tool: a line of JSON for every
 * step of the reading (types.ts), sent as it happens. A whole reading is
 * kept in the edge cache and answers from there next time; one reading is
 * one request against the free tools' per-client rate limit.
 */
export async function handleSitemaps(request: Request) {
  const here = new URL(request.url);
  const asked = here.searchParams.get("site") ?? "";
  const start = startOf(asked);
  if (!start) {
    return Response.json({ error: isLocal(asked) ? "local" : "invalid" }, { status: 400 });
  }

  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(
    `${here.origin}/api/sitemaps?site=${encodeURIComponent((start.sitemap ?? start.site).href)}`,
  );
  // "no-cache" (a hard reload, or a test) reads the site again.
  const fresh = /no-cache/i.test(request.headers.get("cache-control") ?? "");
  const hit = fresh ? undefined : await cache.match(key);
  // The edge keeps a reading; the browser does not: its own copy would
  // outlive a fix on the site, and nothing here could refresh it.
  if (hit) return new Response(hit.body, { headers: { "Content-Type": NDJSON, "Cache-Control": "no-store" } });

  const client = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success } = await env.TOOLS_RATE_LIMIT.limit({ key: client });
  if (!success) {
    return Response.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let failed = false;
  let pages = 0;
  const emit = (event: SitemapEvent) => {
    if (event.t === "error") failed = true;
    if (event.t === "pages") pages += event.pages.length;
    const line = `${JSON.stringify(event)}\n`;
    lines.push(line);
    writer.write(encoder.encode(line)).catch(() => {});
  };

  void (async () => {
    try {
      await readSitemaps(start, emit);
    } catch {
      emit({ t: "error", error: "unavailable" });
    }
    // Kept before the stream ends: the Worker may stop once it has. Only a
    // reading that found pages is kept; a failure is tried again next time.
    if (!failed && pages) {
      await cache
        .put(
          key,
          new Response(lines.join(""), {
            headers: { "Content-Type": NDJSON, "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
          }),
        )
        .catch(() => {});
    }
    await writer.close().catch(() => {});
  })();

  return new Response(readable, {
    headers: { "Content-Type": NDJSON, "Cache-Control": "no-store" },
  });
}
