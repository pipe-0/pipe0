import type { Metric } from "./types";

/**
 * The fuse in a report's film. The first line burns across the chart like a
 * lit fuse: it flares while the numbers climb and only smoulders where they
 * fall. A line that has gained goes off when it arrives.
 *
 * It follows the course of the numbers, not each day: a quiet weekend does
 * not put it out. Every frame is worked out from its second alone, chance
 * included, so the film on the page and the one in the file are the same.
 */

type Point = { x: number; y: number };
type Ctx = CanvasRenderingContext2D;

/** Chance that is the same every time: 0 to 1 for a number. */
function chance(n: number) {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
}

/** From 0 to 1, with a soft start and a soft stop. */
export function ease(share: number) {
  const t = Math.min(1, Math.max(0, share));
  return t * t * (3 - 2 * t);
}

/**
 * How brightly a metric burns at each point, from a smoulder to 1. The pace
 * is that of its running average over `week` points, so that weekends do not
 * show, against a line that climbs through its whole range over the chart.
 */
export function heatOf(metric: Metric, week: number) {
  const { values } = metric;
  const last = values.length - 1;
  const size = Math.min(week, values.length);
  const smooth = values.map((_, i) => {
    const from = Math.min(Math.max(0, i - (size >> 1)), values.length - size);
    return values.slice(from, from + size).reduce((sum, v) => sum + v, 0) / size;
  });
  const high = Math.max(...smooth);
  // A line that is nearly flat does not flare.
  const range = Math.max(high - Math.min(...smooth), high * 0.3) || 1;
  const reach = Math.max(1, Math.round(values.length * 0.05));
  return smooth.map((_, i) => {
    const from = Math.max(0, i - reach);
    const to = Math.min(last, i + reach);
    const pace = ((smooth[to] - smooth[from]) / range) * (last / Math.max(1, to - from));
    return 0.14 + 0.86 * ease((metric.inverted ? -pace : pace) / 1.7);
  });
}

/**
 * How far a spark has cooled. On white nothing can be brighter than the
 * ground, so a spark is hot by its colour: deep orange first, then paler
 * until it is gone.
 */
const cooling = ["#ff5a00", "#ff7000", "#ff880f", "#ffa02a", "#ffbc55"];

/** One spark `age` seconds after it left `from`: a fine streak along its
 *  way with a hot head, thinning as it cools. */
function spark(
  ctx: Ctx,
  from: Point,
  angle: number,
  speed: number,
  age: number,
  life: number,
  width: number,
  color?: string,
) {
  const at = (t: number) => {
    // Air slows it, and it falls.
    const way = (speed * (1 - Math.exp(-3 * t))) / 3;
    return {
      x: from.x + Math.cos(angle) * way,
      y: from.y + Math.sin(angle) * way + 110 * t * t,
    };
  };
  const spent = age / life;
  const head = at(age);
  const paint = color ?? cooling[Math.floor(spent * cooling.length)];
  const fade = Math.min(1, (1 - spent) * 2);
  for (const [length, share, strength] of [
    [0.1, 0.55, 0.4],
    [0.035, 1, 1],
  ]) {
    const tail = at(Math.max(0, age - length));
    ctx.globalAlpha = fade * strength;
    ctx.strokeStyle = paint;
    ctx.lineWidth = width * share * (1 - 0.6 * spent);
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();
  }
}

/** A round light: its colours from the middle outwards. */
function light(
  ctx: Ctx,
  { x, y }: Point,
  radius: number,
  strength: number,
  stops: [number, string][],
) {
  const round = ctx.createRadialGradient(x, y, 0, x, y, radius);
  for (const [place, color] of stops) round.addColorStop(place, color);
  ctx.globalAlpha = strength;
  ctx.fillStyle = round;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

const halo: [number, string][] = [
  [0, "rgba(255, 150, 20, 0.6)"],
  [0.35, "rgba(255, 176, 60, 0.28)"],
  [1, "rgba(255, 200, 110, 0)"],
];
/** White in the middle, and hot around it: that is what glows on white. */
const core: [number, string][] = [
  [0, "#ffffff"],
  [0.3, "#fffbe0"],
  [0.48, "#ffd23a"],
  [0.68, "rgba(255, 122, 0, 0.85)"],
  [1, "rgba(255, 122, 0, 0)"],
];

/** A line on its way: where its head is and how it burns at a second, from
 *  the second it is lit to the one it arrives. */
export type Fuse = {
  lit: number;
  arrives: number;
  head: (second: number) => Point;
  /** Where its light and its sparks come from: the head, or a steadier place
   *  close to it when the line swings too fast to follow. */
  source: (second: number) => Point;
  heat: (second: number) => number;
};

const RATE = 420;
const LONGEST = 1.1;

/** The burning end's state at a second. It flares up when it is lit and
 *  goes out once it has arrived. */
function burning(fuse: Fuse, second: number) {
  const now = Math.min(fuse.arrives, Math.max(fuse.lit, second));
  return {
    now,
    alight:
      ease((second - fuse.lit + 0.3) / 0.3) * ease(1 - (second - fuse.arrives) / 0.3),
    heat: fuse.heat(now),
    flicker: 1 + 0.06 * Math.sin(second * 23) + 0.04 * Math.sin(second * 37),
  };
}

/** The light the burning end throws on the chart, under the lines. */
export function drawHalo(ctx: Ctx, fuse: Fuse, second: number) {
  const { now, alight, heat, flicker } = burning(fuse, second);
  if (alight <= 0) return;
  ctx.save();
  light(ctx, fuse.source(now), (34 + 62 * heat) * flicker, alight, halo);
  ctx.restore();
}

/** The burning end: the stretch still hot behind it, its sparks, its core. */
export function drawFuse(ctx: Ctx, fuse: Fuse, second: number) {
  const { now, alight, heat, flicker } = burning(fuse, second);
  ctx.save();
  ctx.lineCap = "round";
  if (alight > 0) {
    const parts = 26;
    for (let i = parts - 1; i >= 0; i--) {
      const from = fuse.head(Math.max(fuse.lit, now - i * 0.025));
      const to = fuse.head(Math.max(fuse.lit, now - (i + 1) * 0.025));
      ctx.globalAlpha = alight * (1 - i / parts);
      ctx.strokeStyle = cooling[Math.floor((i / parts) * cooling.length)];
      ctx.lineWidth = 4 - (2 * i) / parts;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
  }

  const first = Math.ceil(Math.max(fuse.lit, second - LONGEST) * RATE);
  const last = Math.floor(Math.min(fuse.arrives, second) * RATE);
  for (let i = first; i <= last; i++) {
    const n = i * 5;
    const born = i / RATE;
    const hot = fuse.heat(born);
    if (chance(n) > hot) continue;
    const life = LONGEST * (0.25 + 0.75 * chance(n + 1) ** 1.5) * (0.6 + 0.4 * hot);
    const age = second - born;
    if (age >= life) continue;
    // Thrown every way, most of them up and back.
    const angle = -Math.PI * (0.62 + 1.5 * (chance(n + 2) - 0.5));
    const speed = (80 + 400 * chance(n + 3) ** 2) * (0.55 + 0.45 * hot);
    spark(ctx, fuse.source(born), angle, speed, age, life, 1 + 1.1 * chance(n + 4));
  }
  if (alight > 0) light(ctx, fuse.source(now), (9 + 8 * heat) * flicker, alight, core);
  ctx.restore();
}

/** Seconds until the last spark of the burst is out. */
export const BURST = 1.7;

/** The line going off: a flash and a ball of sparks, a few of them in the
 *  line's own colour. */
export function drawBurst(ctx: Ctx, at: Point, age: number, color: string) {
  if (age < 0 || age >= BURST) return;
  ctx.save();
  ctx.lineCap = "round";
  const flash = ease(1 - age / 0.6);
  light(ctx, at, 80 + 150 * ease(age / 0.35), flash, halo);
  light(ctx, at, 20 + 26 * ease(age / 0.2), ease(1 - age / 0.35), core);
  const sparks = 280;
  for (let i = 0; i < sparks; i++) {
    const n = i * 5 + 900_001;
    const life = 0.6 + (BURST - 0.6) * chance(n);
    if (age >= life) continue;
    const angle = (i / sparks) * Math.PI * 2 + chance(n + 1) * 0.4;
    const speed = 120 + 660 * Math.sqrt(chance(n + 2));
    const width = 1.1 + 1.3 * chance(n + 3);
    spark(ctx, at, angle, speed, age, life, width, i % 6 === 0 ? color : undefined);
  }
  ctx.restore();
}
