import { type Client, targets } from "@readme/httpsnippet/targets";

/*
 * A request to the pipe0 API, written out in every language the docs offer.
 *
 * It runs in two places and must say the same in both: at prerender, for the
 * request a page opens with, and in the browser, when a reader changes the
 * request on the page. So it calls the code writers directly and builds the
 * one request they need by hand. The library's own entry point parses the URL
 * with Node's `url` module, which a browser does not have.
 */

const API = "https://api.pipe0.com";

const HEADERS = {
  "content-type": "application/json",
  authorization: "Bearer <TOKEN>",
};

/**
 * The headers of the raw HTTP request. Its writer adds these two itself, and
 * counts the body with Node's `Buffer` to do it. Given both, it adds neither.
 */
const wireHeaders = (body: string) => ({
  ...HEADERS,
  host: new URL(API).host,
  "content-length": String(new TextEncoder().encode(body).length),
});

/** Each language, and the client its code is written for. */
const WRITERS: Record<
  string,
  { client: Client; options?: object; wire?: boolean }
> = {
  javascript: { client: targets.javascript.clientsById.fetch },
  python: { client: targets.python.clientsById.requests },
  shell: {
    client: targets.shell.clientsById.curl,
    options: { escapeBrackets: true, indent: "     " },
  },
  go: { client: targets.go.clientsById.native },
  php: { client: targets.php.clientsById.guzzle },
  http: { client: targets.http.clientsById["http1.1"], wire: true },
};

export type CodeExample = { language: string; code: string };

const isEmpty = (value: unknown) =>
  typeof value === "object" && value !== null && Object.keys(value).length === 0;

/**
 * A body without the parts that say nothing: empty objects and empty lists.
 * `config: {}` is the same request as no config at all.
 */
export function prune<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== null)
      .map(prune)
      .filter((item) => !isEmpty(item)) as T;
  }
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .map(([key, item]) => [key, prune(item)] as const)
      .filter(([, item]) => !isEmpty(item)),
  ) as T;
}

export function requestSnippets(
  path: string,
  body: unknown,
  /** Keep the parts that say nothing, where the request spells out all. */
  whole = false,
): CodeExample[] {
  const url = API + path;
  const text = JSON.stringify(whole ? body : prune(body));
  const request = {
    method: "POST",
    url,
    fullUrl: url,
    httpVersion: "HTTP/1.1",
    bodySize: 0,
    headersSize: 0,
    cookies: [],
    queryString: [],
    headers: Object.entries(HEADERS).map(([name, value]) => ({ name, value })),
    headersObj: HEADERS,
    allHeaders: HEADERS,
    cookiesObj: {},
    queryObj: {},
    uriObj: {
      protocol: "https:",
      host: new URL(API).host,
      hostname: new URL(API).hostname,
      port: null,
      pathname: path,
      path,
      search: null,
      query: {},
      hash: null,
      href: url,
    },
    postData: {
      mimeType: "application/json",
      text,
      jsonObj: JSON.parse(text),
    },
  };
  type Request = Parameters<Client["convert"]>[0];

  return Object.entries(WRITERS).map(
    ([language, { client, options, wire }]) => ({
      language,
      code: client.convert(
        (wire
          ? { ...request, allHeaders: wireHeaders(text) }
          : request) as unknown as Request,
        options,
      ),
    }),
  );
}
