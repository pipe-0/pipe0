/**
 * The social card: the one picture every page shares as its Open Graph and
 * Twitter image (SITE_CARD in src/lib/seo.ts).
 *
 *   pnpm exec tsx assets/illustrations/card.tsx
 *
 * A place, someone in it, and the name. The place is the night from the
 * hero film: the helper asleep, alone, first light on the horizon
 * (card/night.webp, made as card_fal.md says). The name is the logo's
 * wordmark, small, in the sky above the helper, in the picture's own
 * lavender. Nothing else is on it: whatever shows the card prints the page's
 * title and description beside it.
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

/* The render, and where things are in it, as fractions of its size. */
const NIGHT = {
  file: join(root, "assets/illustrations/card/night.webp"),
  ratio: 2304 / 4128,
  /** The helper's middle, and how wide it is from arm to arm. */
  helper: 0.4989,
  wide: 0.102,
  /** The horizon, and the floor under the helper's feet. */
  horizon: 0.7188,
  feet: 0.7865,
};

/* How wide the helper is on the card, and how far down it stands.

   - Wide enough to be someone at the size a card is mostly seen: in a chat
     it is a third as wide as here, in LinkedIn's small picture an eighth.
   - No lower than this: X prints the page's title over the bottom sixth of
     the picture, and the helper stands clear of it. */
const HELPER = { width: 195, feet: 500 };

const width = HELPER.width / NIGHT.wide;
const height = width * NIGHT.ratio;
const left = WIDTH / 2 - NIGHT.helper * width;
const top = HELPER.feet - NIGHT.feet * height;
const horizon = top + NIGHT.horizon * height;
if (left > 0 || top > 0 || left + width < WIDTH || top + height < HEIGHT) {
  throw new Error("The render does not cover the card at this size and place");
}

/* The name: the wordmark from the site's logo, without the mark.

   The mark is a sticker, grey blocks on a white backing, and has no
   one-colour form. Over a picture the sticker is a patch of white with its
   own colours, and a one-colour mark made up for a card is not the brand's.
   The wordmark is: it is one shape in one colour already.

   - Colour: the lavender of the helper and the floor, lightened. White is
     the loudest thing on a night sky; this is 7 to 1 on the sky and belongs
     to the picture.
   - Size: the 0 is 42px tall, the word 158px wide, an eighth of the card
     and narrower than the helper under it.
   - Place: on the card's middle axis, so it stays centred wherever a card is
     cropped to a square, in the dark of the sky above the helper. */
const letters = [
  ...readFileSync(join(root, "public/logo-dark.svg"), "utf8").matchAll(
    /<path d="([^"]+)"/g,
  ),
]
  .map((match) => match[1])
  /* Before them: the backing and the two blocks (eight shapes). */
  .slice(8);
if (letters.length !== 5) {
  throw new Error("public/logo-dark.svg is not drawn the way this expects");
}
const NAME = {
  colour: "#d9d3f6",
  /** The height of the 0 on the card. */
  height: 42,
  /** How far down the card the middle of the letters' x-height is. */
  y: 190,
  /* Where the word is in the file, which is 1100 by 400: its left and right,
     the top of the 0, the x-height's top, the baseline, the descenders. */
  left: 474.2,
  right: 1089,
  top: 98,
  xTop: 140.7,
  base: 258.9,
  bottom: 301.4,
};
const unit = NAME.height / (NAME.base - NAME.top);
const name = {
  width: (NAME.right - NAME.left) * unit,
  height: (NAME.bottom - NAME.top) * unit,
  /** From the word's top to the middle of its x-height. */
  middle: ((NAME.xTop + NAME.base) / 2 - NAME.top) * unit,
};

const html = `<!doctype html>
<meta charset="utf-8">
<style>
  html, body { margin: 0; }
  body {
    position: relative;
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    overflow: hidden;
  }
  .night {
    position: absolute;
    inset: 0;
    background: url("file://${NIGHT.file}") ${left}px ${top}px / ${width}px ${height}px no-repeat;
  }
  /* The light has a place: brightest behind the helper, falling off towards
     the corners into the sky's own dark blue. */
  .falloff {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      75% 120% at 50% ${(horizon / HEIGHT) * 100}%,
      rgba(20, 22, 90, 0) 45%,
      rgba(20, 22, 90, 0.34) 100%
    );
  }
  .name {
    position: absolute;
    left: ${(WIDTH - name.width) / 2}px;
    top: ${NAME.y - name.middle}px;
    width: ${name.width}px;
    height: ${name.height}px;
    fill: ${NAME.colour};
  }
</style>
<div class="night"></div>
<div class="falloff"></div>
<svg class="name" xmlns="http://www.w3.org/2000/svg" viewBox="${NAME.left} ${NAME.top} ${NAME.right - NAME.left} ${NAME.bottom - NAME.top}">${letters.map((d) => `<path d="${d}"/>`).join("")}</svg>`;

const tmp = mkdtempSync(join(tmpdir(), "card-"));
writeFileSync(join(tmp, "card.html"), html);
execFileSync(
  CHROME,
  [
    "--headless=new",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--hide-scrollbars",
    `--force-device-scale-factor=${DENSITY}`,
    `--screenshot=${join(tmp, "card.png")}`,
    `file://${join(tmp, "card.html")}`,
  ],
  { stdio: "ignore" },
);
/* A photograph-like picture, so JPEG: a tenth of the PNG's weight. Colour is
   kept at full resolution, or the letters fringe on the blue. A fine grain
   goes over everything first: a smooth dark sky breaks into bands when chat
   apps squeeze it again, and grain keeps it whole. It also puts the letters
   in the same air as the render. */
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-i",
    join(tmp, "card.png"),
    "-vf",
    "noise=alls=4:allf=u",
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
