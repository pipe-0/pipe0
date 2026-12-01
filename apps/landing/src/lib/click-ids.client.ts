/**
 * Keeps the ad click IDs of the landing URL in a cookie on `.pipe0.com`, so
 * app.pipe0.com can send them along at signup. A newer ad click replaces the
 * whole set. PostHog's own cookie can't do this: its first-party copy lives in
 * sessionStorage, and values registered on it go stale on the app.
 *
 * The names and the cookie are read by `packages/common/src/click-ids.ts` in
 * the closed repo. Keep both lists in sync.
 */
const CLICK_ID_NAMES = [
  "gclid", // Google
  "gbraid", // Google
  "wbraid", // Google
  "msclkid", // Microsoft
  "fbclid", // Meta
  "li_fat_id", // LinkedIn
  "rdt_cid", // Reddit
  "ttclid", // TikTok
  "sccid", // Snapchat
  "epik", // Pinterest
];
const COOKIE = "pipe0_click_ids";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 90;

const PRODUCTION_HOSTS = new Set(["pipe0.com", "www.pipe0.com"]);

if (PRODUCTION_HOSTS.has(window.location.hostname)) {
  const params = new URLSearchParams(window.location.search);
  const ids = new URLSearchParams();
  for (const name of CLICK_ID_NAMES) {
    const id = params.get(name);
    if (id && id.length <= 512) ids.set(name, id);
  }
  if (ids.size > 0) {
    document.cookie = `${COOKIE}=${ids}; domain=pipe0.com; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax; secure`;
  }
}
