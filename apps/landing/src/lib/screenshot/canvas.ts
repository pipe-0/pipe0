import { paintBackground, type Background } from "./backgrounds";

/**
 * What every screenshot tool draws with: images loaded for a canvas, text
 * measured and set on it, and the stage an image is built on, a card lifted
 * off a coloured ground. The canvas the page shows is the image that
 * downloads, so the preview and the file never differ.
 *
 * Sizes are CSS pixels at 1x; the stage's `scale` multiplies all of them.
 */

/** pipe0's mark, set small in the card's bottom right corner. */
export const mark = { text: "pipe0.com", color: "#9aa6b2" };

/** The ground left around the card on every side. */
const FRAME = 64;

/* ---- Images ------------------------------------------------------------ */

export function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    // The image hosts allow cross-origin reads; without this the canvas
    // would be tainted and could not be exported.
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 8000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

/* ---- Text -------------------------------------------------------------- */

let measurer: CanvasRenderingContext2D | null = null;
export function measure(text: string, f: string) {
  measurer ??= document.createElement("canvas").getContext("2d")!;
  measurer.font = f;
  return measurer.measureText(text).width;
}

/** Shortens `text` with an ellipsis until it fits `max`. */
export function fit(text: string, f: string, max: number) {
  if (measure(text, f) <= max) return text;
  const chars = Array.from(text);
  while (chars.length > 0 && measure(`${chars.join("")}…`, f) > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

/** Text whose box starts at `top` and is `height` tall, centred in it. */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  top: number,
  height: number,
  f: string,
  color: string,
  align: CanvasTextAlign = "left",
) {
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, top + height / 2 + 0.5);
}

/* ---- Shapes ------------------------------------------------------------ */

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Sizes the canvas to a card on a frame of ground and paints both: the
 * ground, and the card lifted off it by a soft shadow. Returns the context
 * with the card's top left corner as its origin. A card that is not a plain
 * rounded rectangle brings its `outline`, from that corner too.
 */
export function paintStage(
  canvas: HTMLCanvasElement,
  background: Background,
  card: { width: number; height: number; fill: string; outline?: Path2D },
  scale = 2,
) {
  const width = card.width + FRAME * 2;
  const height = card.height + FRAME * 2;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = "high";
  paintBackground(ctx, background, width, height);

  ctx.save();
  ctx.translate(FRAME, FRAME);
  const outline = card.outline ?? new Path2D();
  if (!card.outline) outline.roundRect(0, 0, card.width, card.height, 24);
  ctx.shadowColor = "rgba(16, 24, 48, 0.14)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = card.fill;
  ctx.fill(outline);
  ctx.shadowColor = "rgba(16, 24, 48, 0.06)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fill(outline);
  ctx.restore();

  ctx.translate(FRAME, FRAME);
  return ctx;
}
