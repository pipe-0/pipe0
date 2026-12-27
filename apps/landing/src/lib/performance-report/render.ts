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
import { drawBurst, drawFuse, drawHalo, heatOf } from "./fuse";
import { changeAt, unitOf, type Period } from "./trends";
import type { Metric, Report } from "./types";
/**
 * Draws a performance report the way Google's consoles show one: the
 * product's mark on the tab of a pale folder, and in the folder a white
 * panel with a tile per metric over a line chart. A metric whose tile is
 * filled has its line drawn. Beside the tab, pills say how it has changed.
 *
 * The chart can also draw itself: `layOut` returns what paints the report
 * at any second of its film, the lines on their way, the numbers counting
 * with them and the weather (weather.ts) that goes  * with them and the first line burning like a fuse (fuse.ts). The finished
 * image is that film's last frame.

 * finished image is that film's last frame.
 *
 * Sizes are CSS pixels at 1x. The image is 1008 by 700 of them, so that it
 * has even sides at 1.5x too, which a video needs. The lettering is Google's
 * own (Roboto and Google Sans Flex, both open fonts), loaded when the tool
 * is first used.
 */

const CARD_WIDTH = 880;
const PAD = 24;
const PANEL = CARD_WIDTH - PAD * 2;
const ICON = 30;
const TILE = 108;
const PLOT = 224;
/** Points from which a line's weekly swings are too fast to follow in the
 *  film. */
const DENSE = 200;
/** Lines of the grid, the zero line included. */
const STEPS = 3;
/** The folder's tab, and the slope from it down to the folder's edge. */
const TAB = { height: 56, slope: 34 };
const PILL = 40;

const colors = {
  surface: "#f0f4f9",
  panel: "#ffffff",
  ink: "#1f1f1f",
  muted: "#5f6368",
  axis: "#70757a",
  rule: "#dadce0",
  grid: "#e8eaed",
  zero: "#bdc1c6",
  better: "#188038",
  worse: "#d93025",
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

/** What a film lasts, in seconds. */
export type Film = { lead: number; draw: number; hold: number; total: number };

/**
 * The film of a report: a beat on the empty chart, the lines drawing
 * themselves, and a hold on the finished image. A longer report takes
 * longer to draw, so that its days do not rush by.
 */
export function filmOf(report: Report): Film {
  const lead = 0.6;
  const draw = Math.min(12, Math.max(6, report.dates.length / 10));
  const hold = 3;
  return { lead, draw, hold, total: lead + draw + hold };
}

/** How much of the chart is drawn at a second, from 0 to 1: an even pace,
 *  but for a soft start and a soft stop. */
function drawnAt(film: Film, second: number) {
  const t = Math.min(1, Math.max(0, (second - film.lead) / film.draw));
  const soft = 0.12;
  const pace = 1 / (1 - soft);
  if (t < soft) return (pace * t * t) / (2 * soft);
  if (t > 1 - soft) return 1 - (pace * (1 - t) ** 2) / (2 * soft);
  return pace * (t - soft / 2);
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
 * most two, the days along the bottom and a line per metric. `grid` draws
 * all but the lines; `lines` draws them `drawn` of the way, each with a dot
 * at its head until it arrives.  `head` is where a metric's line has got to.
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
  const level = (metric: Metric, value: number) => {
    const height = (value / (scales.get(metric.id)! * STEPS)) * PLOT;
    return metric.inverted ? top + height : bottom - height;
  };
  const head = (metric: Metric, drawn: number) => {
    const place = drawn * (count - 1);
    return { x: at(place), y: level(metric, between(metric.values, place)) };
  };

  return {
    head,
    still(ctx: CanvasRenderingContext2D) {
      axes.forEach((metric, side) => {
        const edge = side === 0 ? x + inner : x + PANEL - inner;
        const align = side === 0 ? "left" : "right";
        drawText(ctx, metric.name, edge, y - 8, 16, label, colors.axis, align);
        ticks(metric).forEach((t, line) => {
          const height = top + (line * PLOT) / STEPS;
          if (side === 0) drawText(ctx, t, left - 8, height - 8, 16, label, colors.axis, "right");
          else drawText(ctx, t, right + 8, height - 8, 16, label, colors.axis);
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
      const dot = count > DENSE ? 0 : 4.5 * Math.min(1, (1 - drawn) / 0.03);
      const heads: { x: number; y: number; color: string }[] = [];

      ctx.save();
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const metric of metrics) {
        const end = { ...head(metric, drawn), color: metric.color };
        ctx.beginPath();
        for (let i = 0; i <= whole; i++) {
          if (i === 0) ctx.moveTo(at(i), level(metric, metric.values[i]));
          else ctx.lineTo(at(i), level(metric, metric.values[i]));
        }
        if (place > whole) ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = metric.color;
        ctx.stroke();
        heads.push(end);
      }
      if (dot > 0) {
        for (const end of heads) {
          ctx.beginPath();
          ctx.arc(end.x, end.y, dot + 2, 0, Math.PI * 2);
          ctx.fillStyle = colors.panel;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(end.x, end.y, dot, 0, Math.PI * 2);
          ctx.fillStyle = end.color;
          ctx.fill();
        }
      }
      ctx.restore();
    },
  };
}

/** The folder: a card with a tab `width` wide on its top left. */
function folder(width: number, height: number) {
  const { height: tab, slope } = TAB;
  const r = 24;
  const path = new Path2D();
  path.moveTo(0, r);
  path.arcTo(0, 0, r, 0, r);
  path.lineTo(width - 12, 0);
  path.bezierCurveTo(width + slope * 0.45, 0, width + slope * 0.4, tab, width + slope + 12, tab);
  path.lineTo(CARD_WIDTH - r, tab);
  path.arcTo(CARD_WIDTH, tab, CARD_WIDTH, tab + r, r);
  path.arcTo(CARD_WIDTH, height, CARD_WIDTH - r, height, r);
  path.arcTo(0, height, 0, height - r, r);
  path.closePath();
  return path;
}

/**
 * The pills beside the folder's tab, up against the card's right edge: one
 * per metric drawn with how much it has changed, and one that says between
 * which two stretches. In the film each change is the one up to where the
 * lines have got to. A pill is as wide as its widest number, so that none
 * moves while they count. `pop` enlarges them for a moment.
 */
function pills(metrics: Metric[], period: Period, points: number, room: number) {
  const name = text(400, 15);
  const number = display(600, 19);
  const gap = 8;
  const pad = 15;
  const arrow = 18;
  const changes = metrics.map((metric) =>
    Array.from({ length: points }, (_, point) => changeAt(metric, period, point)),
  );
  const captionWidth = measure(period.caption, name) + pad * 2;
  const measured = (named: boolean) =>
    metrics.map((metric, i) => {
      const label = 10 + (named ? 7 + measure(metric.name, name) : 0) + 10;
      const widest = Math.max(
        ...changes[i].map((c) => (c ? arrow + measure(c.text, number) : 12)),
      );
      return { label, width: pad * 2 + label + widest };
    });
  const total = (all: { width: number }[]) =>
    all.reduce((sum, pill) => sum + pill.width + gap, captionWidth);
  // The row may be set a little smaller to fit. Where that is not enough for
  // the metrics' names, the colours of the tiles tell the
  // metrics apart.
  const named = total(measured(true)) * 0.86 <= room;
  const sizes = measured(named);
  const start = CARD_WIDTH - total(sizes);
  const fitted = Math.min(1, room / total(sizes));
  const top = (TAB.height - PILL) / 2 - 4;

  const pill = (ctx: CanvasRenderingContext2D, x: number, width: number) => {
    ctx.save();
    ctx.shadowColor = "rgba(16, 24, 48, 0.12)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    roundRect(ctx, x, top, width, PILL, PILL / 2);
    ctx.fillStyle = colors.panel;
    ctx.fill();
    ctx.restore();
  };

  return (ctx: CanvasRenderingContext2D, drawn: number, pop: number) => {
    ctx.save();
    ctx.translate(CARD_WIDTH, top + PILL / 2);
    ctx.scale(fitted, fitted);
    ctx.translate(-CARD_WIDTH, -top - PILL / 2);
    let x = start;
    metrics.forEach((metric, i) => {
      const { label, width } = sizes[i];
      const change = changes[i][Math.round(drawn * (points - 1))];
      ctx.save();
      const middle = { x: x + width / 2, y: top + PILL / 2 };
      ctx.translate(middle.x, middle.y);
      ctx.scale(1 + pop, 1 + pop);
      ctx.translate(-middle.x, -middle.y);
      pill(ctx, x, width);
      ctx.beginPath();
      ctx.arc(x + pad + 5, middle.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = metric.color;
      ctx.fill();
      if (named) drawText(ctx, metric.name, x + pad + 17, top, PILL, name, colors.muted);

      const left = x + pad + label;
      const color =
        !change || change.direction === 0
          ? colors.muted
          : change.direction > 0
            ? colors.better
            : colors.worse;
      if (change?.direction) {
        const tip = change.direction * -5;
        ctx.beginPath();
        ctx.moveTo(left + 6, middle.y + tip);
        ctx.lineTo(left + 12, middle.y - tip);
        ctx.lineTo(left, middle.y - tip);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
      const at = change?.direction ? left + arrow : left;
      drawText(ctx, change?.text ?? "–", at, top, PILL, number, color);
      ctx.restore();
      x += width + gap;
    });
    pill(ctx, x, captionWidth);
    drawText(ctx, period.caption, x + pad, top, PILL, name, colors.muted);
    ctx.restore();
  };
}

/** Paints the report into a canvas, sizing the canvas to fit it: a second of
 *  its film or, with none given, the finished image. */
export type Paint = (canvas: HTMLCanvasElement, second?: number) => void;

/**
 * Lays the report out and returns what paints it. Everything that stands
 * still is drawn once, to a canvas of its own; a frame is that picture with
 * the chart and the numbers over it. `shown` names the metrics whose tiles
 * are filled and whose lines are drawn; `report` is cut to `period`, and `changed`
 * shows beside the folder's tab how it has changed.
 */
export function layOut(
  report: Report,
  shown: string[],
  period: Period,
  changed: boolean,
  background: Background,
  assets: Assets,
  source: SourceSpec,
  scale = 2,
): Paint {
  const panelTop = TAB.height + 20;
  const chartTop = panelTop + TILE + 34;
  const panelHeight = TILE + 34 + 26 + PLOT + 12 + 16 + 22;
  const footTop = panelTop + panelHeight + 14;
  const height = footTop + 20 + 20;

  const wordmark = { height: 21, width: 21 * source.wordmark.ratio };
  const tab = PAD + ICON + 8 + wordmark.width + 14;

  const still = document.createElement("canvas");
  const ctx = paintStage(
    still,
    background,
    { width: CARD_WIDTH, height, fill: colors.surface, outline: folder(tab, height) },
    scale,
  );

  // On the tab: the product's icon and name.
  const line = 10;
  if (assets.icon) ctx.drawImage(assets.icon, PAD, line + 5, ICON, ICON);
  const nameLeft = PAD + ICON + 8;
  if (assets.wordmark) {
    ctx.drawImage(assets.wordmark, nameLeft, line + 11, wordmark.width, wordmark.height);
  } else {
    drawText(ctx, source.name, nameLeft, line + 4, 32, display(400, 20), colors.muted);
  }

  // The panel: tiles flush with its top, the chart under them.
  const row = tiles(report.metrics, shown, PAD, panelTop);
  const drawnMetrics = report.metrics.filter((m) => shown.includes(m.id));
  const points = report.dates.length;
  const plot = chart(report, drawnMetrics, PAD, chartTop);
  const room = CARD_WIDTH - tab - TAB.slope - 12;
  const changes = changed && pills(drawnMetrics, period, points, room);
  ctx.save();
  roundRect(ctx, PAD, panelTop, PANEL, panelHeight, 16);
  ctx.fillStyle = colors.panel;
  ctx.fill();
  ctx.clip();
  row.still(ctx);
  ctx.restore();

  plot.still(ctx);

  // Under it: whose numbers these are, the days they cover, and pipe0's mark.
  let foot = PAD + 4;
  if (report.subject) {
    const f = text(500, 14);
    const name = fit(report.subject, f, 340);
    drawText(ctx, name, foot, footTop, 20, f, colors.ink);
    foot += measure(name, f) + 12;
  }
  drawText(ctx, range(report.dates), foot, footTop, 20, text(400, 13), colors.muted);
  drawText(ctx, mark.text, CARD_WIDTH - PAD - 4, footTop, 20, text(500, 13), mark.color, "right");

  const film = filmOf(report);
  const arrives = film.lead + film.draw;
  const days = unitOf(report.dates) === "day" && points >= 14;
  const [first] = drawnMetrics;
  const heat = heatOf(first, days ? 7 : Math.ceil(points / 20));
  const head = (second: number) => plot.head(first, drawnAt(film, second));
  /** The head's height averaged over the week around it. */
  const steady = (second: number) => {
    const drawn = drawnAt(film, second);
    const week = [-3, -2, -1, 0, 1, 2, 3].map((i) =>
      plot.head(first, Math.min(1, Math.max(0, drawn + i / (points - 1)))),
    );
    return { x: head(second).x, y: week.reduce((sum, at) => sum + at.y, 0) / week.length };
  };
  const fuse = {
    lit: film.lead,
    arrives,
    head,
    source: points > DENSE ? steady : head,
    heat: (second: number) => between(heat, drawnAt(film, second) * (points - 1)),
  };
  const gained = changeAt(first, period, points - 1)?.direction === 1;
  const card = ctx.getTransform();
  return (canvas, second) => {
    if (canvas.width !== still.width || canvas.height !== still.height) {
      canvas.width = still.width;
      canvas.height = still.height;
    }
    const to = canvas.getContext("2d")!;
    to.setTransform(1, 0, 0, 1, 0, 0);
    to.drawImage(still, 0, 0);
    to.setTransform(card);

    const drawn = second === undefined ? 1 : drawnAt(film, second);
    row.numbers(to, drawn);
    if (second !== undefined) {
      to.save();
      roundRect(to, PAD, panelTop + TILE, PANEL, panelHeight - TILE, [0, 0, 16, 16]);
      to.clip();
      drawHalo(to, fuse, second);
      to.restore();
    }
    plot.lines(to, drawn);
    if (second !== undefined) {
      drawFuse(to, fuse, second);
      if (gained) drawBurst(to, fuse.head(arrives), second - arrives, first.color);
    }
    // The result answers the burst.
    const beat = second === undefined || !gained ? 0 : (second - arrives) / 0.5;
    if (changes) changes(to, drawn, beat > 0 && beat < 1 ? 0.045 * Math.sin(beat * Math.PI) : 0);
  };
}
