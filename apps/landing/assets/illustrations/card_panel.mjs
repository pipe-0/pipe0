/**
 * The picture on the right of the social card: the homepage's hero film,
 * held on one frame, on its own sky (card/panel.webp). card.tsx sets it
 * beside the logo and the claim.
 *
 *   node assets/illustrations/card_panel.mjs [http://localhost:3000]
 *
 * It is not drawn again here. The dev server serves the homepage with the
 * film held on a frame (`?film=<frame>`, see film-kit.tsx `useFilmFrame`),
 * a style sheet laid over it takes everything but the sky and the film out
 * and gives the sky the size of the card's panel, and Chrome takes the
 * picture. So the sheet, its type, the portraits and the night behind it
 * are the site's own, whatever they are on the day this is run.
 *
 * The frame: the sheet is full and the question is typed in its bar, just
 * before the view pulls back. It is looked for, not written down, so it
 * holds when the film's timing changes.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const site = process.argv[2] ?? "http://localhost:3000";
const here = dirname(fileURLToPath(import.meta.url));

/* The panel on the card (card.tsx `PANEL`), in the card's layout pixels,
   and how the sheet lies in it: its top left corner in the sky, and from
   there it runs off to the right and off the bottom, large enough that
   the people can be made out where a card is shown small. The right edge
   cuts through the reasons to write, so it reads as a part of something
   wider. */
const PANEL = { width: 760, height: 606 };
/* 46 from the left: one of the night's stars stands at 7% across, and the
   sheet's edge would cut it in half. */
const SHEET = { left: 46, top: 116, scale: 0.9 };
/* The film is authored 1200 wide, and the sheet stands at 80, 92 in it
   (hero-morph.tsx `B`). */
const FILM = {
  left: SHEET.left - 80 * SHEET.scale,
  top: SHEET.top - 92 * SHEET.scale,
  width: 1200 * SHEET.scale,
};
/** Pixels to a layout pixel: the card is drawn at 2, and this leaves room. */
const DENSITY = 4;
/** The last words typed into the sheet's bar. */
const QUESTION = "Who should I write to first?";

/* A window wide and tall enough for the hero to lay the film out at its
   full 1200px before the style sheet below resizes it. */
const WINDOW = { width: 1717, height: 1049 };

const css = `
  html, body { background: #fff !important; overflow: hidden !important; }
  /* Everything but the sky goes. Not its children by name: the film keeps
     hidden copies of its strings, and they stay hidden. */
  body { visibility: hidden !important; }
  [data-sky] {
    visibility: visible !important;
    position: fixed !important; left: 0 !important; top: 0 !important;
    width: ${PANEL.width}px !important; height: ${PANEL.height}px !important;
    max-width: none !important; margin: 0 !important;
    border-radius: 0 !important; z-index: 2147483647 !important;
  }
  /* The claim and the buttons go; the film is set where the card wants it. */
  [data-sky] > .relative { position: static !important; padding: 0 !important; }
  [data-sky] > .relative > * { display: none !important; }
  [data-sky] > .relative > :last-child {
    display: block !important; position: absolute !important;
    left: ${FILM.left}px !important; top: ${FILM.top}px !important;
    padding: 0 !important;
  }
  .hero-scene {
    width: ${FILM.width}px !important; max-width: none !important;
    margin: 0 !important;
  }
`;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), "card-panel-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--hide-scrollbars",
    "--no-first-run",
    `--window-size=${WINDOW.width},${WINDOW.height}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = list.find((entry) => entry.type === "page");
  } catch {}
}
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((open) => (socket.onopen = open));
let id = 0;
const waiting = new Map();
socket.onmessage = (message) => {
  const data = JSON.parse(message.data);
  if (data.id && waiting.has(data.id)) {
    waiting.get(data.id)(data.result ?? data);
    waiting.delete(data.id);
  }
};
const send = (method, params = {}) =>
  new Promise((done) => {
    const call = ++id;
    waiting.set(call, done);
    socket.send(JSON.stringify({ id: call, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true }))
    .result?.value;

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  ...WINDOW,
  deviceScaleFactor: DENSITY,
  mobile: false,
});

/* What the film shows on a frame, as text. Its hidden copies for measuring
   type (hero-morph.tsx `Measure`) hold every string from the first frame
   on, so they are left out. */
const show = async (frame) => {
  await send("Page.navigate", { url: `${site}/?film=${frame}` });
  await sleep(1800);
  return (
    (await evaluate(
      `(() => {
        const scene = document.querySelector(".hero-scene-inner")?.cloneNode(true);
        if (!scene) return "";
        for (const copy of scene.querySelectorAll("[data-measure]")) copy.remove();
        return scene.textContent;
      })()`,
    )) ?? ""
  );
};

/* The first frame on which the whole question stands in the bar, then a
   few more, so the caret has come to rest after it. The film is a little
   over 600 frames; the question is typed in its last third. */
const STEP = 8;
let frame = -1;
for (let at = 300; at < 900 && frame < 0; at += STEP) {
  if ((await show(at)).includes(QUESTION)) frame = at;
}
if (frame < 0) throw new Error(`No frame of the film shows "${QUESTION}"`);
for (let back = 0; back < STEP; back++) {
  if (!(await show(frame - 1)).includes(QUESTION)) break;
  frame--;
}
frame += 3;
await show(frame);

await evaluate(
  `(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.append(s); })()`,
);
/* The film measures its own width and scales to it, and the portraits and
   the type have to be there. */
await sleep(1500);
await evaluate("document.fonts.ready.then(() => true)");

const shot = await send("Page.captureScreenshot", {
  format: "png",
  clip: { x: 0, y: 0, ...PANEL, scale: 1 },
});
socket.close();
chrome.kill();

const png = join(profile, "panel.png");
writeFileSync(png, Buffer.from(shot.data, "base64"));
const out = join(here, "card", "panel.webp");
execFileSync("cwebp", ["-quiet", "-q", "92", "-m", "6", "-sharp_yuv", png, "-o", out]);
rmSync(profile, { recursive: true, force: true });
console.log(`Wrote ${out} (frame ${frame})`);
process.exit(0);
