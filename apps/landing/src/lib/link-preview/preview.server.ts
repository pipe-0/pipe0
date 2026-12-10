import { env } from "cloudflare:workers";
import { readPage } from "./page.server";
import { isLocal, pageUrl } from "./url";

/** Short: someone fixing their tags checks again within the minute. */
const CACHE_SECONDS = 60;

const json = (body: unknown, status: number, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers });

/**
 * GET /api/link-preview?url=, for the link preview tool. Answers from the
 * edge cache when it can; otherwise reads the page, within the free tools'
 * per-client rate limit.
 */
export async function handleLinkPreview(request: Request) {
  const here = new URL(request.url);
  const asked = here.searchParams.get("url") ?? "";
  const url = pageUrl(asked);
  if (!url) return json({ error: isLocal(asked) ? "local" : "invalid" }, 400);

  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(
    `${here.origin}/api/link-preview?url=${encodeURIComponent(url.href)}`,
  );
  const hit = await cache.match(key);
  if (hit) return hit;

  const client = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success } = await env.TOOLS_RATE_LIMIT.limit({ key: client });
  if (!success) {
    return json({ error: "rate_limited" }, 429, { "Retry-After": "60" });
  }

  const result = await readPage(url);
  if (!result.ok) return json({ error: result.error }, result.status);

  const response = json({ page: result.page }, 200, {
    "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
  });
  await cache.put(key, response.clone());
  return response;
}
