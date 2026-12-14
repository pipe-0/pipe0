/**
 * The social card: the one picture every page shares as its Open Graph and
 * Twitter image (SITE_CARD in src/lib/seo.ts).
 *
 *   pnpm exec tsx assets/illustrations/card.tsx
 *
 * It is the homepage's first screen, set for a card: on the left, on the
 * site's paper, the logo and the claim; on the right the sky as a rounded
 * panel, and on it the product, a sheet of people an agent is being asked
 * about, running off the panel's edges. The split (name and claim beside a
 * cropped look at the product) is how Notion's card is built, which
 * Florian pointed at on 2026-12-14; every part in it is pipe0's own.
 *
 * The panel is not drawn here. It is a picture of the hero film on one
 * frame, taken from the running site by card_panel.mjs (card/panel.webp),
 * so the sheet and the sky on the card are the ones on the homepage.
 *
 * It is drawn at twice the size a card is laid out at (2400 by 1260), so it
 * is sharp on the screens it is mostly seen on.
 *
 * The file is named by SITE_CARD. A changed card gets a new name there, in
 * the three card lines of public/_redirects and in scripts/parity/contract.mjs:
 * chat apps and social sites keep their copy of a picture by its URL.
 *
 * Chrome lays it out and takes the picture, ffmpeg writes the JPEG.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SITE_CARD } from "@/lib/seo";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTH = 1200;
const HEIGHT = 630;
/** Pixels to a layout pixel. */
const DENSITY = 2;

const root = process.cwd();

/* The site's own colours and type, read from where the site keeps them. */
const sheet = readFileSync(join(root, "src/styles/globals.css"), "utf8");
const token = (name: string) => {
  const value = sheet.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];
  if (!value) throw new Error(`src/styles/globals.css has no ${name}`);
  return value;
};
const FONT = join(
  root,
  "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
);

/* The sky: a rounded panel with a slim strip of paper above, beside and
   under it, as the hero has on the homepage (grid.tsx `skyGap`, `panel`).
   card_panel.mjs takes its picture at this size. */
const STRIP = 12;
const PANEL = {
  file: join(root, "assets/illustrations/card/panel.webp"),
  width: 760,
  height: HEIGHT - 2 * STRIP,
  radius: 26,
};

/* The column beside it: the logo at the top, the claim at the foot.

   - The logo is the site's, as it stands on a light page, at the size of
     the header's.
   - The claim is the first two words of the homepage's headline, in the
     headline's own setting (Schibsted Grotesk, regular, tight), on one
     line as wide as the column. Florian cut it to these two words on
     2026-12-14; the whole line is the page's title, which the apps print
     beside the card.
   - The claim stops well above the card's foot. X prints the page's title
     in a strip over the picture's bottom left, from about a sixth up, and
     the line stays clear of it (seen in /tools/open-graph-preview). */
const EDGE = 56;
const LOGO = { height: 60 };
const CLAIM = {
  lines: ["Agentic GTM"],
  size: 60,
  /** From the card's foot to the baseline. */
  foot: 146,
};

const html = `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "Schibsted Grotesk";
    src: url("file://${FONT}") format("woff2");
    font-weight: 400 900;
  }
  html, body { margin: 0; }
  body {
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    overflow: hidden;
    background: ${token("--paper")};
    color: ${token("--foreground")};
    font-family: "Schibsted Grotesk", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .panel {
    position: absolute;
    right: ${STRIP}px;
    top: ${STRIP}px;
    width: ${PANEL.width}px;
    height: ${PANEL.height}px;
    border-radius: ${PANEL.radius}px;
    background: url("file://${PANEL.file}") 0 0 / 100% 100% no-repeat;
  }
  .logo {
    position: absolute;
    left: ${EDGE}px;
    top: ${EDGE}px;
    height: ${LOGO.height}px;
    /* The file has room around the mark: its backing starts 40 units in
       from the left and 34 down, of 400. Set the backing on the edge. */
    margin: ${(-34 / 400) * LOGO.height}px 0 0 ${(-40 / 400) * LOGO.height}px;
  }
  .claim {
    position: absolute;
    left: ${EDGE}px;
    bottom: ${CLAIM.foot}px;
    margin: 0;
    font-size: ${CLAIM.size}px;
    font-weight: 400;
    /* The line's box is the type's own height, so the block ends on the
       last baseline. */
    line-height: 1.04;
    letter-spacing: -0.045em;
    white-space: nowrap;
  }
  .claim span { display: block; }
  .claim span:last-child { height: 0.76em; }
</style>
<div class="panel"></div>
<img class="logo" src="file://${join(root, "public/logo-light.svg")}" alt="">
<p class="claim">${CLAIM.lines.map((line) => `<span>${line}</span>`).join("")}</p>`;

const tmp = mkdtempSync(join(tmpdir(), "card-"));
writeFileSync(join(tmp, "card.html"), html);
execFileSync(
  CHROME,
  [
    "--headless=new",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    `--force-device-scale-factor=${DENSITY}`,
    `--screenshot=${join(tmp, "card.png")}`,
    `file://${join(tmp, "card.html")}`,
  ],
  { stdio: "ignore" },
);
/* JPEG: a tenth of the PNG's weight. Colour is kept at full resolution, or
   the letters fringe. A fine grain goes over everything first: the smooth
   night sky breaks into bands when chat apps squeeze it again, and grain
   keeps it whole. */
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-i",
    join(tmp, "card.png"),
    "-vf",
    "noise=alls=3:allf=u",
    "-pix_fmt",
    "yuvj444p",
    "-q:v",
    "2",
    join(root, "public", SITE_CARD),
  ],
  { stdio: "inherit" },
);
rmSync(tmp, { recursive: true });
console.log(`Wrote public${SITE_CARD}`);
