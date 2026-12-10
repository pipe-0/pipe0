/**
 * Which addresses the tool reads. The same check runs in the browser, and
 * on the server again for the pasted address, every redirect and the
 * picture.
 *
 * On the live site: http or https, on a public host name, on the default
 * port. No app can reach a page on the visitor's own machine or network,
 * and a server that fetched such addresses on request could be pointed at
 * things it should not read.
 *
 * In development the tool also reads local addresses, with their ports, so
 * a page can be checked on the dev server before it is deployed.
 */

/** A pasted address as a URL; a bare "example.com" is read as https, a
 *  bare "localhost:3000" as http. */
function parse(text: string) {
  const pasted = text.trim();
  if (!pasted || /\s/.test(pasted)) return;
  const bare = !/^[a-z][a-z\d+.-]*:\/\//i.test(pasted);
  try {
    const url = new URL(bare ? `https://${pasted}` : pasted);
    if (bare && isLocalHost(url.hostname)) url.protocol = "http:";
    if (url.protocol !== "https:" && url.protocol !== "http:") return;
    if (url.username || url.password) return;
    url.hash = "";
    return url;
  } catch {
    return;
  }
}

/**
 * Whether a host is the machine or the network the visitor sits in, not the
 * internet: localhost, a name that only resolves locally, or an address in
 * the loopback, private and link-local ranges. URL has already brought
 * every way of writing an IPv4 address ("127.1", "2130706433") to four
 * numbers.
 */
function isLocalHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || /\.(localhost|local|internal|lan|test|home\.arpa)$/.test(host)) {
    return true;
  }
  if (host === "::1" || host === "::" || /^(f[cd][\da-f]{2}|fe[89ab][\da-f]):/.test(host)) {
    return true;
  }
  const ip = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
  if (!ip) return false;
  const [a, b] = [Number(ip[1]), Number(ip[2])];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

/** The address, when the tool reads it. */
export function pageUrl(text: string): URL | undefined {
  const url = parse(text);
  if (!url) return;
  if (isLocalHost(url.hostname)) return import.meta.env.DEV ? url : undefined;
  if (url.port) return;
  // Labels, then a top-level name that starts with a letter: no IP address
  // passes, in either notation.
  if (!/^([a-z\d]([a-z\d-]*[a-z\d])?\.)+[a-z][a-z\d-]*$/i.test(url.hostname)) return;
  if (/\.(invalid|arpa)$/i.test(url.hostname)) return;
  return url;
}

/** Whether a pasted address points at the visitor's own machine or network:
 *  the reason to give when `pageUrl` refuses it. */
export function isLocal(text: string) {
  const url = parse(text);
  return url !== undefined && isLocalHost(url.hostname);
}

/** The host as apps print it under a card. */
export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
