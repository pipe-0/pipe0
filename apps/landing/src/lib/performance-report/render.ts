import googleSans from "@fontsource-variable/google-sans-flex/files/google-sans-flex-latin-wght-normal.woff2?url";
import roboto from "@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url";
import type { Background } from "@/lib/screenshot/backgrounds";
import {
  drawText,
  fit,
  loadImage,
  mark,
  measure,
  paintStage,
  roundRect,
} from "@/lib/screenshot/canvas";
import type { SourceSpec } from "./sources";
import type { Metric, Report } from "./types";

/**
 * Draws a performance report the way Google's consoles show one: the
 * product's mark on a pale ground, and a white panel with a tile per metric
 * over a line chart. A metric whose tile is filled has its line drawn.
 *
 * The chart can also draw itself: `layOut` returns what paints the report
 * with its lines drawn any part of the way, and the tiles counting up with
 * them. The finished image is that film's last frame.
 *
 * Sizes are CSS pixels at 1x. The image is 1008 by 700 of them, so that it
 * has even sides at 1.5x too, which a video needs. The lettering is Google's
 * own (Roboto and Google Sans Flex, both open fonts), loaded when the tool
 * is first used.
 */

const CARD_WIDTH = 880;
const PAD = 24;
const PANEL = CARD_WIDTH - PAD * 2;
const HEADER = 32;
const TILE = 108;
const PLOT = 224;
/** Lines of the grid, the zero line included. */
const STEPS = 3;

const colors = {
  surface: "#f0f4f9",
  panel: "#ffffff",
  ink: "#1f1f1f",
  muted: "#5f6368",
  axis: "#70757a",
  rule: "#dadce0",
  grid: "#e8eaed",
  zero: "#bdc1c6",
};

const SYSTEM =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
const text = (weight: number, size: number) => `${weight} ${size}px Roboto, ${SYSTEM}`;
const display = (weight: number, size: number) =>
  `${weight} ${size}px "Google Sans Flex", Roboto, ${SYSTEM}`;

/* ---- Fonts and images -------------------------------------------------- */

export type Assets = {
  icon: HTMLImageElement | null;
  wordmark: HTMLImageElement | null;
};

let fonts: Promise<unknown> | undefined;
function loadFonts() {
  fonts ??= Promise.all(
    [
      ["Roboto", roboto],
      ["Google Sans Flex", googleSans],
    ].map(async ([family, url]) => {
      const face = new FontFace(family, `url(${url}) format("woff2")`, {
        weight: "100 900",
      });
      document.fonts.add(await face.load());
    }),
    // Without them the system's font stands in.
  ).catch(() => undefined);
  return fonts;
}

const images = new Map<string, Promise<HTMLImageElement | null>>();
function image(url: string) {
  if (!images.has(url)) images.set(url, loadImage(url));
  return images.get(url)!;
}

/** The fonts and the source's marks, loaded once. */
export async function loadAssets(source: SourceSpec): Promise<Assets> {
  const [icon, wordmark] = await Promise.all([
    image(source.icon),
    image(source.wordmark.url),
    loadFonts(),
  ]);
  return { icon, wordmark };
}

/* ---- Numbers ----------------------------------------------------------- */

/**
 * The size of a step on a metric's axis: a round number, three of which
 * reach its largest value. 26 clicks give steps of 10; 2,051 impressions
 * give steps of 750.
 */
function axisStep(metric: Metric) {
  const raw = Math.max(0, ...metric.values) / STEPS;
  if (raw === 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  for (const scale of [magnitude, magnitude * 10]) {
    for (const round of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8]) {
      const step = round * scale;
      const whole = metric.kind !== "count" || Number.isInteger(step);
      if (step >= raw && whole) return step;
    }
  }
  return magnitude * 100;
}

const short = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function tick(metric: Metric, value: number) {
  if (metric.kind === "count") return short.format(value);
  return metric.kind === "percent" ? `${plain.format(value)}%` : plain.format(value);
}

/** 2026-09-07 as Search Console writes it under the chart: 9/7/26. */
function shortDate(iso: string) {
  const [year, month, day] = iso.split("-");
  return `${Number(month)}/${Number(day)}/${year.slice(2)}`;
}

const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** "Sep 7 – Dec 6, 2026" */
function range(dates: string[]) {
  const first = new Date(dates[0]);
  const last = new Date(dates.at(-1)!);
  return dates.length > 1 ? day.formatRange(first, last) : day.format(first);
}

/* ---- The film ----------------------------------------------------------- */

/**
 * The film of a report, in seconds: a beat on the empty chart, the lines
 * drawing themselves, and a hold on the finished image. Six seconds in all;
 * LinkedIn takes nothing under three.
 */
export const film = { lead: 0.4, draw: 3.2, hold: 2.4 };
export const filmSeconds = film.lead + film.draw + film.hold;

/** How much of the chart is drawn `second` seconds into the film, from 0 to
 *  1. The lines set off slowly and arrive slowly. */
export function drawnAt(second: number) {
  const t = Math.min(1, Math.max(0, (second - film.lead) / film.draw));
  return t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
}

/** The value at a place in a series, which may lie between two of them. */
function between(values: number[], place: number) {
  const last = values.length - 1;
  const i = Math.min(Math.floor(place), last);
  return values[i] + (values[Math.min(i + 1, last)] - values[i]) * (place - i);
}

/* ---- Drawing ----------------------------------------------------------- */

function drawCheckbox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  checked: boolean,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  roundRect(ctx, x + 0.75, y + 0.75, size - 1.5, size - 1.5, 2);
  ctx.stroke();
  if (!checked) return;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.27, y + size * 0.52);
  ctx.lineTo(x + size * 0.43, y + size * 0.68);
  ctx.lineTo(x + size * 0.74, y + size * 0.33);
  ctx.stroke();
}

/**
 * The row of tiles across the top of the panel, one per metric. `still`
 * draws a tile without its number; `numbers` writes the numbers as they
 * stand with `drawn` of the chart drawn.
 */
function tiles(metrics: Metric[], shown: string[], x: number, y: number) {
  const width = PANEL / metrics.length;
  const ink = (metric: Metric) => (shown.includes(metric.id) ? "#ffffff" : colors.muted);
  return {
    still(ctx: CanvasRenderingContext2D) {
      metrics.forEach((metric, i) => {
        const left = x + i * width;
        const on = shown.includes(metric.id);
        if (on) {
          ctx.fillStyle = metric.color;
          ctx.fillRect(left, y, width, TILE);
        } else {
          // An empty tile is outlined below, and on the right where another
          // follows.
          ctx.fillStyle = colors.rule;
          ctx.fillRect(left, y + TILE - 1, width, 1);
          if (i < metrics.length - 1) ctx.fillRect(left + width - 1, y, 1, TILE);
        }
        drawCheckbox(ctx, left + 20, y + 21, 14, ink(metric), on);
        drawText(ctx, metric.label, left + 43, y + 18, 20, text(400, 13), ink(metric));
      });
    },
    numbers(ctx: CanvasRenderingContext2D, drawn: number) {
      metrics.forEach((metric, i) => {
        const value = between(metric.running, drawn * (metric.running.length - 1));
        drawText(ctx, metric.write(value), x + i * width + 19, y + 46, 44, display(400, 32), ink(metric));
      });
    },
  };
}

/**
 * The chart: a grid of three steps, an axis per metric while there are at
 * most two, the days along the bottom and a line per metric. `still` draws
 * all but the lines; `lines` draws them `drawn` of the way, each with a dot
 * at its head until it arrives.
 */
function chart(report: Report, metrics: Metric[], x: number, y: number) {
  const label = text(400, 12);
  // Like the consoles, the chart names its axes only while each side has one.
  const axes = metrics.length <= 2 ? metrics : [];
  const scales = new Map(metrics.map((m) => [m.id, axisStep(m)]));
  const ticks = (metric: Metric) =>
    Array.from({ length: STEPS + 1 }, (_, line) =>
      tick(metric, scales.get(metric.id)! * (metric.inverted ? line : STEPS - line)),
    );
  const gutter = (metric?: Metric) =>
    metric ? Math.max(...ticks(metric).map((t) => measure(t, label))) + 8 : 0;

  const inner = 20;
  const left = x + inner + gutter(axes[0]);
  const right = x + PANEL - inner - gutter(axes[1]);
  const top = y + 26;
  const bottom = top + PLOT;

  // The first and the last day stand a little inside the grid's ends.
  const count = report.dates.length;
  const inset = 10;
  const at = (i: number) =>
    count > 1
      ? left + inset + (i * (right - left - inset * 2)) / (count - 1)
      : (left + right) / 2;

  return {
    still(ctx: CanvasRenderingContext2D) {
      axes.forEach((metric, side) => {
        const edge = side === 0 ? x + inner : x + PANEL - inner;
        const align = side === 0 ? "left" : "right";
        drawText(ctx, metric.name, edge, y - 8, 16, label, colors.axis, align);
        ticks(metric).forEach((t, line) => {
          const level = top + (line * PLOT) / STEPS;
          if (side === 0) drawText(ctx, t, left - 8, level - 8, 16, label, colors.axis, "right");
          else drawText(ctx, t, right + 8, level - 8, 16, label, colors.axis);
        });
      });

      for (let line = 0; line <= STEPS; line++) {
        ctx.fillStyle = line === STEPS ? colors.zero : colors.grid;
        ctx.fillRect(left, Math.round(top + (line * PLOT) / STEPS), right - left, 1);
      }

      const every = Math.ceil(count / 12);
      report.dates.forEach((date, i) => {
        if (i % every !== 0) return;
        const name = shortDate(date);
        const half = measure(name, label) / 2;
        const centre = Math.min(Math.max(at(i), x + inner + half), x + PANEL - inner - half);
        drawText(ctx, name, centre, bottom + 12, 16, label, colors.axis, "center");
      });
    },

    lines(ctx: CanvasRenderingContext2D, drawn: number) {
      const place = drawn * (count - 1);
      const whole = Math.floor(place);
      // The dot at a line's head shrinks away as the line arrives.
      const dot = 4.5 * Math.min(1, (1 - drawn) / 0.03);
      const heads: { x: number; y: number; color: string }[] = [];

      ctx.save();
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const metric of metrics) {
        const full = scales.get(metric.id)! * STEPS;
        const level = (value: number) =>
          metric.inverted ? top + (value / full) * PLOT : bottom - (value / full) * PLOT;
        const head = { x: at(place), y: level(between(metric.values, place)), color: metric.color };
        ctx.beginPath();
        for (let i = 0; i <= whole; i++) {
          if (i === 0) ctx.moveTo(at(i), level(metric.values[i]));
          else ctx.lineTo(at(i), level(metric.values[i]));
        }
        if (place > whole) ctx.lineTo(head.x, head.y);
        ctx.strokeStyle = metric.color;
        ctx.stroke();
        heads.push(head);
      }
      if (dot > 0) {
        for (const head of heads) {
          ctx.beginPath();
          ctx.arc(head.x, head.y, dot + 2, 0, Math.PI * 2);
          ctx.fillStyle = colors.panel;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x, head.y, dot, 0, Math.PI * 2);
          ctx.fillStyle = head.color;
          ctx.fill();
        }
      }
      ctx.restore();
    },
  };
}

/** Paints the report into a canvas, sizing the canvas to fit it. `drawn` is
 *  how much of the chart is drawn, from 0 to 1; left out, all of it is. */
export type Paint = (canvas: HTMLCanvasElement, drawn?: number) => void;

/**
 * Lays the report out and returns what paints it. Everything that stands
 * still is drawn once, to a canvas of its own; a frame is that picture with
 * the lines and the tiles' numbers over it. `shown` names the metrics whose
 * tiles are filled and whose lines are drawn.
 */
export function layOut(
  report: Report,
  shown: string[],
  background: Background,
  assets: Assets,
  source: SourceSpec,
  scale = 2,
): Paint {
  const panelTop = PAD + HEADER + 20;
  const chartTop = panelTop + TILE + 34;
  const panelHeight = TILE + 34 + 26 + PLOT + 12 + 16 + 22;
  const footTop = panelTop + panelHeight + 14;
  const height = footTop + 20 + 20;

  const still = document.createElement("canvas");
  const ctx = paintStage(
    still,
    background,
    { width: CARD_WIDTH, height, fill: colors.surface },
    scale,
  );

  // Header: the product's icon and name, and whose numbers these are.
  if (assets.icon) ctx.drawImage(assets.icon, PAD, PAD + 1, HEADER - 2, HEADER - 2);
  if (assets.wordmark) {
    const h = 21;
    ctx.drawImage(assets.wordmark, PAD + HEADER + 8, PAD + 7, h * source.wordmark.ratio, h);
  } else {
    drawText(ctx, source.name, PAD + HEADER + 8, PAD, HEADER, display(400, 20), colors.muted);
  }
  if (report.subject) {
    const f = display(500, 14);
    const name = fit(report.subject, f, 300);
    const width = measure(name, f) + 28;
    const left = CARD_WIDTH - PAD - width;
    roundRect(ctx, left + 0.5, PAD + 0.5, width - 1, HEADER - 1, HEADER / 2);
    ctx.fillStyle = colors.panel;
    ctx.fill();
    ctx.strokeStyle = colors.rule;
    ctx.lineWidth = 1;
    ctx.stroke();
    drawText(ctx, name, left + 14, PAD, HEADER, f, colors.ink);
  }

  // The panel: tiles flush with its top, the chart under them.
  const row = tiles(report.metrics, shown, PAD, panelTop);
  const plot = chart(
    report,
    report.metrics.filter((m) => shown.includes(m.id)),
    PAD,
    chartTop,
  );
  ctx.save();
  roundRect(ctx, PAD, panelTop, PANEL, panelHeight, 16);
  ctx.fillStyle = colors.panel;
  ctx.fill();
  ctx.clip();
  row.still(ctx);
  ctx.restore();
  plot.still(ctx);

  // Under it: the days the report covers, and pipe0's mark.
  drawText(ctx, range(report.dates), PAD + 4, footTop, 20, text(400, 13), colors.muted);
  drawText(ctx, mark.text, CARD_WIDTH - PAD - 4, footTop, 20, text(500, 13), mark.color, "right");

  const card = ctx.getTransform();
  return (canvas, drawn = 1) => {
    if (canvas.width !== still.width || canvas.height !== still.height) {
      canvas.width = still.width;
      canvas.height = still.height;
    }
    const to = canvas.getContext("2d")!;
    to.setTransform(1, 0, 0, 1, 0, 0);
    to.drawImage(still, 0, 0);
    to.setTransform(card);
    row.numbers(to, drawn);
    plot.lines(to, drawn);
  };
}
