import { decodeEntities } from "@/lib/html-entities";
import type { PageTags, ReadError } from "./types";
import { pageUrl } from "./url";

/**
 * Reads a page the way an app does before it draws a link's card: one GET,
 * redirects followed, the tags taken from the HTML as it arrives. No script
 * on the page runs, so tags a page only adds in the browser are not seen,
 * here or by the apps.
 */

const TIMEOUT_MS = 7000;
const MAX_REDIRECTS = 5;
/** Tags sit in the head; a megabyte is far past it. */
const MAX_BYTES = 1_000_000;

/**
 * Names the tool, then carries the two tokens Apple's Messages also sends:
 * many sites serve their tags only to the crawlers they know by name.
 */
const USER_AGENT =
  "Mozilla/5.0 (compatible; pipe0-tools/1.0; +https://pipe0.com/tools) facebookexternalhit/1.1 Twitterbot/1.0";

export type ReadResult =
  | { ok: true; page: PageTags }
  | { ok: false; status: 400 | 404 | 415 | 502; error: ReadError };

const fail = (status: 400 | 404 | 415 | 502, error: ReadError) =>
  ({ ok: false, status, error }) as const;

/** The first `max` bytes of a body, then the end. */
function start(body: ReadableStream<Uint8Array>, max: number) {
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

const clean = (text: string) => decodeEntities(text).replace(/\s+/g, " ").trim();

/** An address on the page, made absolute; nothing when it is not a link an
 *  app could load. */
function absolute(value: string | undefined, base: string) {
  if (!value) return;
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return;
  }
}

const whole = (value: string | undefined) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

/** What the image's host says about the file, without loading it. */
async function imageFacts(image: string) {
  if (!pageUrl(image)) return;
  const res = await fetch(image, {
    method: "HEAD",
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(4000),
  }).catch(() => undefined);
  if (!res?.ok) return;
  const type = res.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  return { type: type || undefined, bytes: whole(res.headers.get("content-length") ?? undefined) };
}

export async function readPage(first: URL): Promise<ReadResult> {
  let url = first;
  let res: Response | undefined;
  for (let hop = 0; ; hop++) {
    res = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
        "Accept-Language": "en",
      },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch(() => undefined);
    if (!res) return fail(502, "unavailable");
    if (res.status < 300 || res.status >= 400) break;
    const next = pageUrl(absolute(res.headers.get("location") ?? "", url.href) ?? "");
    if (!next || hop === MAX_REDIRECTS) return fail(502, "unavailable");
    url = next;
  }

  if (res.status === 404 || res.status === 410) return fail(404, "not_found");
  if (res.status === 401 || res.status === 403 || res.status === 429) {
    return fail(502, "blocked");
  }
  if (!res.ok || !res.body) return fail(502, "unavailable");
  const kind = res.headers.get("content-type") ?? "";
  if (kind && !/html/i.test(kind)) return fail(415, "not_a_page");

  /** A tag's first value: where a page repeats one, apps take the first. */
  const meta = new Map<string, string>();
  let title = "";
  let titleDone = false;
  const icons: { rel: string; href: string }[] = [];

  await new HTMLRewriter()
    .on("meta", {
      element: (el) => {
        const key = (el.getAttribute("property") ?? el.getAttribute("name") ?? "")
          .trim()
          .toLowerCase();
        const content = clean(el.getAttribute("content") ?? "");
        if (key && content && !meta.has(key)) meta.set(key, content);
      },
    })
    .on("title", {
      element: (el) => {
        el.onEndTag(() => {
          titleDone = true;
        });
      },
      text: (chunk) => {
        if (!titleDone) title += chunk.text;
      },
    })
    .on("link[rel][href]", {
      element: (el) => {
        const rel = (el.getAttribute("rel") ?? "").toLowerCase();
        if (/\bicon\b/.test(rel)) {
          icons.push({ rel, href: decodeEntities(el.getAttribute("href") ?? "") });
        }
      },
    })
    .transform(new Response(start(res.body, MAX_BYTES), { headers: res.headers }))
    .arrayBuffer()
    .catch(() => undefined);

  const base = url.href;
  const icon =
    icons.find((i) => i.rel.includes("apple-touch-icon")) ??
    icons.find((i) => i.rel.split(/\s+/).includes("icon")) ??
    icons[0];

  const page: PageTags = {
    url: base,
    og: {
      title: meta.get("og:title"),
      description: meta.get("og:description"),
      image: absolute(
        meta.get("og:image") ?? meta.get("og:image:url") ?? meta.get("og:image:secure_url"),
        base,
      ),
      imageWidth: whole(meta.get("og:image:width")),
      imageHeight: whole(meta.get("og:image:height")),
      siteName: meta.get("og:site_name"),
      type: meta.get("og:type"),
    },
    twitter: {
      card: meta.get("twitter:card")?.toLowerCase(),
      title: meta.get("twitter:title"),
      description: meta.get("twitter:description"),
      image: absolute(meta.get("twitter:image") ?? meta.get("twitter:image:src"), base),
    },
    html: {
      title: clean(title) || undefined,
      description: meta.get("description"),
      icon: absolute(icon?.href ?? "/favicon.ico", base),
      themeColor: meta.get("theme-color"),
    },
  };

  const image = page.og.image ?? page.twitter.image;
  if (image) page.image = await imageFacts(image);

  return { ok: true, page };
}
