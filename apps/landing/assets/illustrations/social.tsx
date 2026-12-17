/**
 * The social kit: the pictures pipe0 puts at the head of its profiles and
 * under its posts (X, LinkedIn, YouTube), in the homepage's own drawing.
 *
 *   pnpm exec tsx assets/illustrations/social.tsx [name ...] [--check]
 *
 * Every picture is the homepage's gravity well: the site's sheet of
 * hairlines bent into a well (src/components/well-sheet.tsx, drawn here by
 * the component itself), the pale plastic clouds winding into it
 * (assets/illustrations/well_sume.md), the light in its mouth, on the
 * site's paper. One colour, no second accent: the marbles and the tags of
 * the homepage stay there. The claim is the homepage's headline in the
 * headline's own setting.
 *
 * A profile's header is never seen alone: the profile picture lies over
 * its lower left corner. So in a header the well's mouth is where that
 * picture is, and the clouds wind in to pipe0's mark. A picture that goes
 * out on its own (a post, a channel's banner) has the mouth in view.
 *
 * `--check` also writes each header with the profile picture laid over it
 * as the platform does (`check/`).
 *
 * The profile picture and the special logo are pipe0's mark cast in the
 * clouds' plastic (assets/illustrations/logo_sume.md), with the logo's own
 * word where a word stands beside it.
 *
 * The clouds are the homepage's four, cut again at full size from the kept
 * render (well/cloud-N-full.webp), so they hold at twice a large format.
 * Chrome lays each picture out and takes it at twice its size.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MOUTH_Y,
  R_MOUTH,
  TAU,
  WellSheet,
  project,
} from "@/components/well-sheet";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
/** Pixels to a layout pixel. */
const DENSITY = 2;

const root = process.cwd();
const here = join(root, "assets/illustrations");
const out = join(here, "social");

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

/** The homepage's headline, on two lines and on three. */
const CLAIM = ["Agentic GTM", "to scale human ideas"];
const CLAIM_TALL = ["Agentic GTM", "to scale", "human ideas"];

/* ---- The clouds ----------------------------------------------------------
   As on the homepage (landing-well.tsx `drift`): a cloud winds in on a
   spiral whose radius falls by the same factor for every step of angle,
   floats above the sheet far out and comes down onto it, and shrinks as it
   nears the mouth. There the page's scrolling moves six clouds, each on
   its own way. A still picture shows the pull another way: several clouds
   on one way in, each further along it and smaller than the last. */

/** How wide each cloud's picture is for its height. */
const ratio = [0, 920 / 720, 960 / 560, 760 / 560, 960 / 530];

type Spiral = {
  /** Where it starts: the angle on the sheet in degrees (0 is to the
   *  right, 90 is away from the viewer), and how far out. */
  at: number;
  from: number;
  turns: number;
  /** The clouds on it, from the outermost in: which of the four pictures
   *  each is, and how large beside the others (1 is `size`). A row of
   *  clouds all alike reads as a pattern, not as weather. */
  clouds: [img: 1 | 2 | 3 | 4, large: number][];
  /** How wide a cloud is in the scene's units, out at the start. */
  size: number;
  /** How far every second cloud floats above the row, and the others
   *  under it, in the scene's units out at the start. */
  sway: number;
  /** How far along the first cloud is (0 to 1), and the room between one
   *  cloud's middle and the next, in cloud widths. */
  first: number;
  gap: number;
};

function drift(spiral: Spiral, s: number) {
  const end = R_MOUTH * 1.15;
  const r = spiral.from * (end / spiral.from) ** s;
  const theta = (spiral.at * Math.PI) / 180 + spiral.turns * TAU * s;
  const [x, y] = project(r, theta);
  const near = Math.sqrt(r / spiral.from);
  const scale = 0.24 + 0.76 * near;
  return {
    x,
    y: y - 54 * near * scale,
    floor: y,
    scale,
    opacity: Math.min(1, (1 - s) / 0.1),
  };
}

/** Where each cloud of a spiral is along it: one after the other with the
 *  same room between them on screen, measured in their own widths, so the
 *  row tightens as the clouds shrink. */
function row(spiral: Spiral) {
  const places = [spiral.first];
  let s = spiral.first;
  for (let i = 1; i < spiral.clouds.length; i++) {
    const last = drift(spiral, s);
    const large = spiral.clouds[i - 1][1] + spiral.clouds[i][1];
    for (; s < 0.97; s += 0.001) {
      const here = drift(spiral, s);
      const width = (spiral.size * large * (last.scale + here.scale)) / 4;
      if (Math.hypot(here.x - last.x, here.y - last.y) >= spiral.gap * width)
        break;
    }
    places.push(s);
  }
  return places;
}

/* ---- The pictures -------------------------------------------------------- */

type Well = {
  /** Where the well's mouth is, and how many pixels one unit of the scene
   *  is. */
  mouth: [number, number];
  scale: number;
  /** The sheet's box in pixels: its lines are whole in the middle of it
   *  and fade out toward its edges, so this is how far they reach. */
  reach: [number, number];
  /** How strong the light in the mouth is, 0 to 1. */
  light: number;
  spirals: Spiral[];
};

type Picture = {
  /** The size it is laid out at, which is the size the platform asks for. */
  width: number;
  height: number;
  /** What it stands on: the site's paper, unless it is the hero's sky or
   *  nothing at all (a cut-out to set on any ground). */
  ground?: "sky" | "none";
  well?: Well;
  /** pipe0's mark cast in the clouds' plastic (logo_sume.md): its middle,
   *  its width, and which of the two casts. `soft` is the pillowy one in
   *  one pale tone; it is the one that holds on a dark ground. */
  mark?: { x: number; y: number; width: number; soft?: boolean; shade?: boolean };
  /** The logo's own word beside a mark, set as the logo file sets it. */
  word?: boolean;
  claim?: {
    lines: string[];
    size: number;
    /** The block's left edge (or its middle, with `centred`) and the top
     *  of its first line. */
    x: number;
    y: number;
    centred?: boolean;
  };
  /** The logo, for a picture that travels without a profile beside it. */
  logo?: { x: number; y: number; height: number };
  /** Also written without the claim (`-clean`), as a ground for a post's
   *  own words. */
  clean?: boolean;
  /** The profile picture a platform lays over the header, for `--check`:
   *  its middle and its width. A LinkedIn page shows it square. */
  covered?: { x: number; y: number; size: number; square?: boolean };
};

/** The clouds of a row, from the outermost in: no two alike in a row. */
const mixed: Spiral["clouds"] = [
  [2, 1],
  [3, 0.78],
  [1, 1.04],
  [4, 0.8],
  [2, 0.92],
  [3, 0.84],
  [1, 0.9],
  [4, 0.9],
];

/* A header's row comes in from the right, crosses the far side of the
   sheet and comes down into the profile picture. */
const intoThePicture = { at: 5, turns: 0.27, clouds: mixed, sway: 16, gap: 1.3 };
/* Where the mouth is in view, the row goes once around it: large in front
   on the right, across the back, small on the left and in. */
const around = { at: 286, turns: 1.04, clouds: mixed, sway: 8, gap: 1.22 };
/** One cloud by itself, far out: where on the sheet, and which picture. */
const alone = (at: number, from: number, img: 1 | 2 | 3 | 4, size: number) =>
  ({ at, from, turns: 0, clouds: [[img, 1]], size, sway: 0, first: 0, gap: 1 }) satisfies Spiral;

/** The profile picture, as `--check` lays it over a header. */
const PROFILE = "profile-picture";

const pictures: Record<string, Picture> = {
  /* The mark in the clouds' plastic, by itself on nothing. */
  "logo-plastic": {
    width: 900,
    height: 900,
    ground: "none",
    mark: { x: 450, y: 450, width: 800 },
  },
  /* The same beside the logo's word, as the logo file sets the two. */
  "logo-plastic-lockup": {
    width: 1500,
    height: 520,
    ground: "none",
    mark: { x: 290, y: 260, width: 460 },
    word: true,
  },
  /* The profile picture for X and LinkedIn: 400 by 400. X and a person's
     LinkedIn profile cut it to a circle, a LinkedIn page shows the square,
     so the mark keeps inside the circle. On the site's paper, so it goes
     on from the header behind it. */
  [PROFILE]: {
    width: 400,
    height: 400,
    mark: { x: 200, y: 188, width: 256, shade: true },
  },
  /* The same on the hero's sky, which stands out more in a feed. */
  [`${PROFILE}-sky`]: {
    width: 400,
    height: 400,
    ground: "sky",
    mark: { x: 200, y: 198, width: 256, soft: true },
  },
  /* X: 1500 by 500. The profile picture's middle is on the header's lower
     edge, a seventh in from the left, on a phone and on a desk alike. */
  "x-header": {
    width: 1500,
    height: 500,
    well: {
      mouth: [212, 430],
      scale: 1.18,
      reach: [1800, 900],
      light: 0.75,
      spirals: [{ ...intoThePicture, from: 1100, size: 196, first: 0.035 }],
    },
    claim: { lines: CLAIM, size: 64, x: 836, y: 282 },
    covered: { x: 212, y: 500, size: 332 },
  },
  /* The same header with the mouth in view, for comparison. */
  "x-header-vortex": {
    width: 1500,
    height: 500,
    well: {
      mouth: [1100, 268],
      scale: 0.95,
      reach: [1900, 760],
      light: 0.3,
      spirals: [{ ...around, from: 500, size: 150, first: 0.02 }],
    },
    claim: { lines: CLAIM, size: 64, x: 96, y: 138 },
    covered: { x: 212, y: 500, size: 332 },
  },
  /* LinkedIn, a person's profile: 1584 by 396. The photo lies further up
     the banner than on X: about two thirds of it are on the picture. */
  "linkedin-profile": {
    width: 1584,
    height: 396,
    well: {
      mouth: [200, 322],
      scale: 0.94,
      reach: [1700, 760],
      light: 0.75,
      spirals: [{ ...intoThePicture, from: 1280, size: 200, first: 0.04 }],
    },
    claim: { lines: CLAIM, size: 58, x: 968, y: 226 },
    covered: { x: 200, y: 330, size: 320 },
  },
  /* LinkedIn, the company's page: 1128 by 191, a low strip. The logo is a
     square on its lower left. */
  "linkedin-company": {
    width: 1128,
    height: 191,
    well: {
      mouth: [88, 174],
      scale: 0.47,
      reach: [900, 420],
      light: 0.75,
      spirals: [{ ...intoThePicture, from: 1160, size: 200, first: 0.04 }],
    },
    claim: { lines: [CLAIM.join(" ")], size: 40, x: 500, y: 112 },
    covered: { x: 88, y: 191, size: 128, square: true },
  },
  /* YouTube: 2560 by 1440, of which a phone shows the middle 1546 by 423
     and a desk that strip at full width. The claim and the mouth are in
     the strip; the rest is the sheet going on. */
  "youtube-banner": {
    width: 2560,
    height: 1440,
    well: {
      mouth: [1700, 737],
      scale: 0.84,
      reach: [3800, 1700],
      light: 0.3,
      spirals: [
        { ...around, from: 500, size: 150, first: 0.02 },
        // Beyond the strip, for the screens that show more of it.
        alone(8, 820, 1, 230),
        alone(58, 820, 4, 250),
        alone(124, 800, 2, 240),
        alone(318, 700, 3, 240),
      ],
    },
    claim: { lines: CLAIM, size: 84, x: 560, y: 630 },
  },
  /* A picture for a post, a slide or a call's backdrop: 16 to 9. */
  "post-landscape": {
    width: 1600,
    height: 900,
    well: {
      mouth: [990, 496],
      scale: 1.55,
      reach: [2600, 1250],
      light: 0.3,
      spirals: [{ ...around, from: 520, size: 150, first: 0.02 }],
    },
    claim: { lines: CLAIM_TALL, size: 92, x: 104, y: 326 },
    logo: { x: 104, y: 92, height: 56 },
    clean: true,
  },
  /* A square for a post. */
  "post-square": {
    width: 1080,
    height: 1080,
    well: {
      mouth: [500, 712],
      scale: 1.36,
      reach: [2000, 1250],
      light: 0.3,
      spirals: [{ ...around, from: 520, size: 150, first: 0.02 }],
    },
    claim: { lines: CLAIM, size: 84, x: 84, y: 84 },
    logo: { x: 84, y: 948, height: 56 },
    clean: true,
  },
};

/* ---- Drawing ------------------------------------------------------------- */

/** The well, the light in its mouth and the clouds. */
function scene({ mouth, scale, reach, light, spirals }: Well) {
  const [mx, my] = mouth;
  // The sheet's box in the scene's units, with the mouth where the
  // homepage has it: half way across and 74% of the way down, which is
  // where the well's lines start to fade as they go down.
  const view = {
    w: reach[0] / scale,
    h: reach[1] / scale,
    x: -reach[0] / scale / 2,
    y: MOUTH_Y - (0.744 * reach[1]) / scale,
  };
  const well = renderToStaticMarkup(<WellSheet view={view} />);
  /** A place in the scene, in the picture's pixels. */
  const px = (x: number, y: number) =>
    [mx + x * scale, my + (y - MOUTH_Y) * scale] as const;

  const clouds = spirals
    .flatMap((spiral) => {
      const places = row(spiral);
      return spiral.clouds.map(([img, large], i) => {
        const at = drift(spiral, places[i]);
        const sway = (i % 2 ? -1 : 1) * spiral.sway * at.scale ** 2;
        return {
          img,
          size: spiral.size * large,
          at: { ...at, y: at.y - sway },
        };
      });
    })
    // Nearer the viewer, further forward.
    .sort((a, b) => a.at.floor - b.at.floor)
    .map(({ img, size, at }) => {
      const w = size * at.scale * scale;
      const h = w / ratio[img];
      const [x, y] = px(at.x, at.y);
      const [, floor] = px(at.x, at.floor);
      return `
        <span class="shade" style="left:${x - w * 0.43}px;top:${floor - w * 0.1}px;width:${w * 0.86}px;height:${w * 0.2}px;opacity:${at.opacity * 0.9 * Math.min(1, Math.max(0, (1.04 - at.scale) / 0.3))}"></span>
        <img class="cloud" src="file://${join(here, `well/cloud-${img}-full.webp`)}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;opacity:${at.opacity}" alt="">`;
    })
    .join("");

  const glow = 300 * scale * (0.7 + 0.8 * light);

  return `
<div class="well" style="left:${mx - reach[0] / 2}px;top:${my - 0.744 * reach[1]}px;width:${reach[0]}px;height:${reach[1]}px">${well}</div>
<span class="glow" style="left:${mx - glow / 2}px;top:${my - glow / 2}px;width:${glow}px;height:${glow}px;opacity:${0.15 + 0.85 * light}"></span>
${clouds}`;
}

/* The logo file sets the mark and the word like this, in its own units:
   the mark's backing is 365 across from 40, 37 down; the word's letters
   are the paths in ink, from 474 across and 98 down, 615 by 204. */
const LOGO = readFileSync(join(root, "public/logo-light.svg"), "utf8");
const WORD = (LOGO.match(/<path d="[^"]+" fill="#2B2B2B"\/>/g) ?? []).join("");
if (!WORD) throw new Error("public/logo-light.svg has no word in #2B2B2B");

/** The plastic mark, with the logo's word beside it if asked for. */
function cast(mark: NonNullable<Picture["mark"]>, word: boolean) {
  const file = join(here, `logo/${mark.soft ? "mark-soft" : "mark"}.webp`);
  // Both casts are 1.12 wide for their height, as the logo's mark is.
  const height = mark.width / 1.12;
  const left = mark.x - mark.width / 2;
  const top = mark.y - height / 2;
  const unit = mark.width / 365;
  return `${
    mark.shade
      ? `<span class="shade" style="left:${mark.x - mark.width * 0.36}px;top:${top + height * 1.02}px;width:${mark.width * 0.72}px;height:${mark.width * 0.15}px"></span>`
      : ""
  }
<img class="mark" src="file://${file}" style="left:${left}px;top:${top}px;width:${mark.width}px" alt="">${
    word
      ? `<svg class="word" viewBox="474 98 615 204" style="left:${left + (474 - 40) * unit}px;top:${top + (98 - 37) * unit}px;width:${615 * unit}px;height:${204 * unit}px">${WORD}</svg>`
      : ""
  }`;
}

const GROUND = {
  // The top of the hero's sky (`.hero-sky` in globals.css).
  sky: "linear-gradient(180deg, #2c37a4 0%, #3a49c4 55%, #4d61d6 100%)",
  none: "transparent",
};

/** How far the profile picture hangs out under a header. */
const under = ({ height, covered }: Picture) =>
  covered ? Math.max(0, covered.y + covered.size / 2 - height) + 24 : 0;

function page(picture: Picture, check: boolean) {
  const { width, height, well, claim, logo, mark, covered } = picture;

  return `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "Schibsted Grotesk";
    src: url("file://${FONT}") format("woff2");
    font-weight: 400 900;
  }
  html, body { margin: 0; }
  body { position: relative; background: ${check ? "#fff" : "transparent"}; }
  .picture {
    --well-line: ${token("--well-line")};
    position: relative;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: ${picture.ground ? GROUND[picture.ground] : token("--paper")};
    color: ${token("--foreground")};
    font-family: "Schibsted Grotesk", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .well { position: absolute; }
  .well svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  /* The light, as the homepage has it when things have arrived in it. */
  .glow {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(59,73,224,0.5) 0%, rgba(95,106,232,0.2) 38%, rgba(143,160,255,0) 100%);
  }
  .cloud, .mark, .word { position: absolute; max-width: none; }
  .shade {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(28,36,102,0.2), rgba(28,36,102,0));
  }
  .claim {
    position: absolute;
    margin: 0;
    font-weight: 400;
    line-height: 1.06;
    letter-spacing: -0.045em;
    white-space: nowrap;
  }
  .claim span { display: block; }
  .logo { position: absolute; }
  /* The profile picture as a platform sets it, in a white ring. */
  .covered {
    position: absolute;
    background: #fff url("file://${join(out, `${PROFILE}.png`)}") center / cover;
    box-shadow: 0 0 0 ${Math.round(width / 300)}px #fff;
  }
</style>
<div class="picture">
${well ? scene(well) : ""}
${mark ? cast(mark, picture.word ?? false) : ""}
${
  claim
    ? `<p class="claim" style="font-size:${claim.size}px;top:${claim.y}px;${
        claim.centred
          ? `left:${claim.x}px;transform:translateX(-50%);text-align:center`
          : `left:${claim.x}px`
      }">${claim.lines.map((line) => `<span>${line}</span>`).join("")}</p>`
    : ""
}
${
  logo
    ? // The file has room around the mark: its backing starts 40 units in
      // from the left and 34 down, of 400 (as on the share card). The
      // backing goes on the claim's left edge.
      `<img class="logo" src="file://${join(root, "public/logo-light.svg")}" style="left:${logo.x - (40 / 400) * logo.height}px;top:${logo.y - (34 / 400) * logo.height}px;height:${logo.height}px" alt="">`
    : ""
}
</div>
${
  check && covered
    ? `<span class="covered" style="left:${covered.x - covered.size / 2}px;top:${covered.y - covered.size / 2}px;width:${covered.size}px;height:${covered.size}px;border-radius:${covered.square ? "6%" : "50%"}"></span>`
    : ""
}`;
}

function take(name: string, picture: Picture, check: boolean, density: number) {
  const tmp = mkdtempSync(join(tmpdir(), "social-"));
  const file = join(check ? join(out, "check") : out, `${name}.png`);
  mkdirSync(check ? join(out, "check") : out, { recursive: true });
  writeFileSync(join(tmp, "page.html"), page(picture, check));
  // Chrome's window is never under 500 across or down; a low strip is
  // taken in a taller window and cut to size.
  const tall = picture.height + (check ? under(picture) : 0);
  const window = [Math.max(picture.width, 500), Math.max(tall, 500)];
  execFileSync(
    CHROME,
    [
      "--headless=new",
      `--window-size=${window[0]},${window[1]}`,
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      `--force-device-scale-factor=${density}`,
      ...(picture.ground === "none" ? ["--default-background-color=00000000"] : []),
      `--screenshot=${join(tmp, "page.png")}`,
      `file://${join(tmp, "page.html")}`,
    ],
    { stdio: "ignore" },
  );
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      join(tmp, "page.png"),
      "-vf",
      `crop=${picture.width * density}:${tall * density}:0:0`,
      file,
    ],
    { stdio: "inherit" },
  );
  rmSync(tmp, { recursive: true });
  console.log(`Wrote ${file.slice(root.length + 1)}`);
}

const args = process.argv.slice(2);
const check = args.includes("--check");
const draft = args.includes("--draft");
const names = args.filter((arg) => !arg.startsWith("--"));
for (const [name, picture] of Object.entries(pictures)) {
  if (names.length > 0 && !names.includes(name)) continue;
  take(name, picture, false, draft ? 1 : DENSITY);
  if (picture.clean)
    take(`${name}-clean`, { ...picture, claim: undefined }, false, draft ? 1 : DENSITY);
  if (check && picture.covered) take(name, picture, true, 1);
}
