import { env } from "cloudflare:workers";
import { fetchLinkedInPost } from "./linkedin.server";
import { fetchXPost, type FetchResult } from "./x.server";
import type { Platform } from "./types";

/** One fetcher per platform. A new platform adds its fetcher here. */
const fetchers: Record<
  Platform,
  { id: RegExp; fetch: (id: string) => Promise<FetchResult> }
> = {
  x: { id: /^\d{1,25}$/, fetch: fetchXPost },
  linkedin: {
    id: /^((activity|ugcPost|share):\d{15,25}|lnkd:[\w-]{4,20})$/,
    fetch: fetchLinkedInPost,
  },
};

/** Counts move, so a post is kept for a few minutes, not longer. */
const CACHE_SECONDS = 300;

const json = (body: unknown, status: number, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers });

/**
 * GET /api/posts/:platform/:id, for the screenshot tools. Answers from the
 * edge cache when it can; otherwise fetches, within a per-client rate limit.
 */
export async function handlePost(
  request: Request,
  platform: string,
  id: string,
) {
  const fetcher = fetchers[platform as Platform];
  if (!fetcher || !fetcher.id.test(id)) {
    return json({ error: "not_found" }, 404);
  }

  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(new URL(request.url).origin + `/api/posts/${platform}/${id}`);
  const hit = await cache.match(key);
  if (hit) return hit;

  const client = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success } = await env.TOOLS_RATE_LIMIT.limit({ key: client });
  if (!success) {
    return json({ error: "rate_limited" }, 429, { "Retry-After": "60" });
  }

  const result = await fetcher.fetch(id);
  if (!result.ok) {
    return json(
      { error: result.status === 404 ? "not_found" : "unavailable" },
      result.status,
    );
  }

  const response = json({ post: result.post }, 200, {
    "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
  });
  await cache.put(key, response.clone());
  return response;
}
