import { pageUrl } from "@/lib/link-preview/url";

/**
 * How the free tools read other people's sites: one GET at a time, every
 * redirect followed by hand and checked like the address that was pasted,
 * so no hop lands on a machine the tools should not reach (url.ts).
 */

const MAX_REDIRECTS = 5;

/** Names the tools to the sites they read. */
export const TOOLS_AGENT = "Mozilla/5.0 (compatible; pipe0-tools/1.0; +https://pipe0.com/tools)";

/**
 * GET `first`, following redirects that `pageUrl` allows. Gives the last
 * response and where it answered, or nothing when the site did not answer
 * or redirected somewhere the tools do not go.
 */
export async function fetchPublic(
  first: URL,
  { headers, timeoutMs }: { headers: HeadersInit; timeoutMs: number },
): Promise<{ res: Response; url: URL } | undefined> {
  let url = first;
  for (let hop = 0; ; hop++) {
    const res = await fetch(url, {
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    }).catch(() => undefined);
    if (!res) return;
    if (res.status < 300 || res.status >= 400) return { res, url };
    void res.body?.cancel();
    let next: URL | undefined;
    try {
      next = pageUrl(new URL(res.headers.get("location") ?? "", url).href);
    } catch {
      next = undefined;
    }
    if (!next || hop === MAX_REDIRECTS) return;
    url = next;
  }
}

/** The first `max` bytes of a body, then the end. */
export function upTo(body: ReadableStream<Uint8Array>, max: number) {
  const reader = body.getReader();
  let seen = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) return controller.close();
      seen += value.byteLength;
      controller.enqueue(value);
      if (seen >= max) {
        controller.close();
        void reader.cancel();
      }
    },
    cancel: (reason) => reader.cancel(reason),
  });
}
