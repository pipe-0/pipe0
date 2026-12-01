import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import { Spark } from "@/components/features/compare/agent-stages";
import {
  caption,
  ease,
  GREY,
  Grid,
  INK,
  LINE,
  span,
  usePlayOnce,
  word,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * Drafting: figures built on blueprint paper. Used by the product pages
 * (/mcp, /enrichment-api); each figure shows one principle and plays once.
 *
 * The paper is what they are built on, not what they lie on:
 * - Its stronger lines are four cells apart and start two cells in, which is
 *   the left edge of the page's text. Two sheets side by side continue each
 *   other.
 * - A drawing runs from the first strong line to the last, in both
 *   directions. Every block's edge is on a line, and a block's edges are on
 *   strong ones wherever they can be.
 * - A table's rows and columns are the paper's own lines, drawn over. Nothing
 *   is filled so that the paper disappears under it.
 * - Whatever moves, moves along the lines, and turns where they cross.
 *
 * Ink is for what is there anyway, indigo for pipe0, hatching for what is not
 * ours. The spark, two cells across, is an agent.
 */

export type Drawn = { progress: MotionValue<number> };
export type Pt = [x: number, y: number];
export type Block = { x: number; y: number; w: number; h: number };

/** The cell the strong lines start on, and how far apart they are. */
export const PHASE = 2;
export const STEP = 4;

export function Sheet({
  w,
  h,
  seconds,
  shows,
  words = [],
  faded,
  over,
  className,
  children,
}: {
  w: number;
  h: number;
  seconds: number;
  /** Paper that fades out around the drawing and has no edges, for a figure
   *  that stands in white space. */
  faded?: boolean;
  /** Laid over the drawing, in the same box: marks and portraits, placed
   *  with `pinAt`. */
  over?: (progress: MotionValue<number>) => ReactNode;
  /** What it shows, in words, for readers who do not see it. */
  shows: string;
  /** The few words on it. Each starts on a line and stands in the row of
   *  cells under the one named. */
  words?: [text: string, x: number, y: number][];
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const progress = usePlayOnce(ref, seconds);
  const fade = useId();
  return (
    <figure
      ref={ref}
      className={cn(
        "relative",
        !faded && "overflow-hidden bg-[var(--well)]",
        className,
      )}
    >
      <figcaption className={caption}>{shows}</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden className="block w-full">
        {faded ? (
          <>
            <radialGradient id={fade}>
              <stop offset="0.4" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`${fade}-mask`}>
              <rect width={w} height={h} fill={`url(#${fade})`} />
            </mask>
            <g mask={`url(#${fade}-mask)`}>
              <Grid width={w} height={h} open phase={PHASE} />
            </g>
          </>
        ) : (
          <Grid width={w} height={h} open phase={PHASE} />
        )}
        {children(progress)}
      </svg>
      {over && (
        <div aria-hidden className="absolute inset-0">
          {over(progress)}
        </div>
      )}
      {words.map(([text, x, y]) => (
        <span
          key={text}
          aria-hidden
          className={cn(
            "absolute -translate-y-1/2 pr-1.5",
            faded ? "bg-background" : "bg-[var(--well)]",
            word,
          )}
          style={{
            left: `${((x + 0.06) / w) * 100}%`,
            top: `${((y + 0.52) / h) * 100}%`,
          }}
        >
          {text}
        </span>
      ))}
    </figure>
  );
}

/** Where something laid over a sheet of `w` by `h` cells goes. */
export const pinAt = (x: number, y: number, w: number, h: number) => ({
  left: `${(x / w) * 100}%`,
  top: `${(y / h) * 100}%`,
});

/* ---- Parts ------------------------------------------------------------ */

export function Outline({
  x,
  y,
  w,
  h,
  colour = INK,
  weight = 1.4,
}: Block & { colour?: string; weight?: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill="#fff" fillOpacity={0.55} />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        stroke={colour}
        strokeWidth={LINE * weight}
      />
    </>
  );
}

/** A table drawn over the paper's lines: its columns `col` cells wide, its
 *  rows `row` high. */
export function Ruled({
  x,
  y,
  w,
  h,
  col = STEP,
  row = 1,
  colour,
  weight = 1,
}: Block & { col?: number; row?: number; colour: string; weight?: number }) {
  let d = "";
  for (let i = col; i < w; i += col) d += `M${x + i} ${y}v${h}`;
  for (let i = row; i < h; i += row) d += `M${x} ${y + i}h${w}`;
  return (
    <path d={d} stroke={colour} strokeOpacity={0.45} strokeWidth={LINE * weight} />
  );
}

/** One cell of a table, filled. */
export function Cell({
  progress,
  at,
  x,
  y,
  w,
  h,
  fill,
  opacity = 1,
  stroke,
}: Drawn & Block & { at: number; fill: string; opacity?: number; stroke?: string }) {
  const there = useTransform(
    progress,
    (p) => opacity * ease(span(p, at, at + 0.04)),
  );
  return (
    <motion.rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? LINE : undefined}
      style={{ opacity: there }}
    />
  );
}

/** A way along the lines, through these crossings. */
export function course(points: Pt[]) {
  const lengths = points.map((p, i) =>
    i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0,
  );
  const total = lengths.reduce((a, b) => a + b, 0);
  const at = (d: number): Pt => {
    let left = Math.min(total, Math.max(0, d));
    for (let i = 1; i < points.length; i++) {
      if (left <= lengths[i] || i === points.length - 1) {
        const t = lengths[i] ? Math.min(1, left / lengths[i]) : 0;
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        return [ax + (bx - ax) * t, ay + (by - ay) * t];
      }
      left -= lengths[i];
    }
    return points[0];
  };
  /** How far it is to the nth crossing. */
  const to = (n: number) =>
    lengths.slice(0, n + 1).reduce((a, b) => a + b, 0);
  return { d: `M${points.map((p) => p.join(" ")).join("L")}`, at, to, total };
}

/** When something on the way happens, as a point of the run. */
export const RUN = { from: 0.03, to: 0.97 };
export const when = (way: ReturnType<typeof course>, n: number, end = RUN.to) =>
  RUN.from + (way.to(n) / way.total) * (end - RUN.from);

export function Runner({
  progress,
  way,
  tires,
  colour = GREY,
  weight = 1,
  end = RUN.to,
}: Drawn & {
  way: ReturnType<typeof course>;
  tires?: boolean;
  colour?: string;
  weight?: number;
  /** When it arrives, if not at the end of the run. */
  end?: number;
}) {
  const covered = (p: number) => way.total * span(p, RUN.from, end);
  const x = useTransform(progress, (p) => way.at(covered(p))[0]);
  const y = useTransform(progress, (p) => way.at(covered(p))[1]);
  const drawn = useTransform(progress, (p) => span(p, RUN.from, end));
  const spin = useTransform(progress, (p) => covered(p) * 22);
  const dizzy = useTransform(progress, (p) =>
    tires ? ease(span(p, 0.5, 0.68)) : 0,
  );
  return (
    <>
      <motion.path
        d={way.d}
        stroke={colour}
        strokeWidth={LINE * weight}
        style={{ pathLength: drawn }}
      />
      <motion.g style={{ x, y }}>
        <Spark r={1} spin={spin} dizzy={dizzy} />
      </motion.g>
    </>
  );
}

/** The agent where it has nothing to do but be there. */
export function Resting({ progress, x, y, dizzy }: Drawn & { x: number; y: number; dizzy?: MotionValue<number> }) {
  const spin = useTransform(progress, (p) => (dizzy ? 160 : 24) * ease(p));
  const fine = useTransform(progress, () => 0);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Spark r={1} spin={spin} dizzy={dizzy ?? fine} />
    </g>
  );
}
