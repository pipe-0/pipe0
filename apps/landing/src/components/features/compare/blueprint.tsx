import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { Image } from "@/components/image";
import { comparePages, type Competitor } from "@/lib/compare/pages";
import { cn } from "@/lib/utils";

/**
 * The drawing kit for the figures of a comparison page: blueprint paper
 * with a grid in cells, the clock that plays a figure once, and the two
 * tools' marks.
 *
 * A figure is drawn on the paper's own grid, in cells, so a shape's edge is
 * a grid line and its size can be read off the paper. It is made of
 * circles, squares and lines, in ink, with indigo for pipe0.
 *
 * A drawing says nothing to a screen reader or a crawler, so every figure
 * that makes a point carries it in words too, as a caption only they read
 * (`caption`); the drawing itself is hidden from them.
 */

/* ---- The marks ------------------------------------------------------- */

export type Tool = "pipe0" | Competitor;

const marks = {
  // The app icon: the same mark as the header's, drawn heavier, so it
  // still reads at the size of a letter.
  pipe0: "/icon.png",
  ...Object.fromEntries(
    comparePages.map((page) => [page.competitor, page.logo]),
  ),
} as Record<Tool, string>;

/**
 * A tool's mark, standing in for its name on screen. It has no alt text of
 * its own: where the name matters, write it beside the mark with `Named`,
 * so it is real text for a screen reader and for a crawler that drops
 * images.
 */
export function Mark({ tool, className }: { tool: Tool; className?: string }) {
  return (
    <Image
      src={marks[tool]}
      alt=""
      width={64}
      height={64}
      className={cn("rounded-[3px] object-contain", className)}
    />
  );
}

/** A tool's name, for readers who do not see its mark. */
export function Named({ tool, colon }: { tool: Tool; colon?: boolean }) {
  return <span className="sr-only">{colon ? `${tool}: ` : tool}</span>;
}

/** What a figure shows, in words, for readers who do not see it. */
export const caption = "sr-only";

/* ---- The clock ------------------------------------------------------- */

/**
 * A figure's run, from 0 to 1 over `seconds`. It starts when the figure
 * reaches the middle of the screen, waits whenever it is not there, and
 * never starts a second time: a figure plays once and then it is still, so
 * nothing moves beside somebody who has stopped to read. With reduced
 * motion it does not play and shows its last frame.
 */
export function usePlayOnce(
  ref: RefObject<HTMLElement | null>,
  seconds: number,
) {
  const progress = useMotionValue(0);
  const reduced = useReducedMotion();
  // A thin band across the middle of the screen: one figure fits in it at
  // a time.
  const reading = useInView(ref, { margin: "-46% 0px -46% 0px" });
  const run = useRef<AnimationPlaybackControls | null>(null);

  useEffect(() => {
    if (reduced) {
      run.current?.stop();
      progress.set(1);
      return;
    }
    if (!reading) {
      run.current?.pause();
      return;
    }
    if (progress.get() >= 1) return;
    if (run.current) run.current.play();
    else {
      run.current = animate(progress, 1, {
        duration: seconds,
        ease: "linear",
      });
    }
  }, [reading, reduced, progress, seconds]);

  useEffect(() => () => run.current?.stop(), []);

  return progress;
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** How far `p` has come from `from` to `to`, as 0 to 1. */
export const span = (p: number, from: number, to: number) =>
  clamp01((p - from) / (to - from));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - (1 - t) ** 2;

/** A value that eases from 0 to 1 while the run goes from `from` to `to`,
 *  for things that appear. */
export function useAppear(
  progress: MotionValue<number>,
  from: number,
  to: number,
) {
  return useTransform(progress, (p) => ease(span(p, from, to)));
}

/* ---- The paper ------------------------------------------------------- */

/* A full sheet, in cells: half the page's width. */
export const W = 28;
export const H = 20;
/** Every fourth line is a shade stronger, as on drafting paper. */
const MAJOR = 4;
/** A sheet's grid runs on below its figure, for a sheet taller than it. */
const DEEP = 120;

export const INK = "#1c2333";
export const GREY = "#8a91a8";
export const INDIGO = "var(--primary)";
/** A line's weight, in cells: about a pixel and a half on a desk screen. */
export const LINE = 0.065;

const ruled = new Map<string, { minor: string; major: string }>();
function rules(width: number, height: number, from: number, phase: number) {
  const key = `${width} ${height} ${from} ${phase}`;
  let found = ruled.get(key);
  if (!found) {
    const draw = (every: (i: number) => boolean) => {
      let d = "";
      for (let x = from; x <= width; x++)
        if (every(x)) d += `M${x} 0V${height}`;
      for (let y = 0; y <= height; y++) if (every(y)) d += `M0 ${y}H${width}`;
      return d;
    };
    found = {
      minor: draw((i) => i % MAJOR !== phase),
      major: draw((i) => i % MAJOR === phase),
    };
    ruled.set(key, found);
  }
  return found;
}

/** The paper's grid for an SVG whose units are cells. `open` leaves out
 *  the line on the left edge, for paper that joins something with a line
 *  of its own there. `phase` is the cell the stronger lines start on. */
export function Grid({
  width,
  height,
  open,
  phase = 0,
}: {
  width: number;
  height: number;
  open?: boolean;
  phase?: number;
}) {
  const { minor, major } = rules(width, height, open ? 1 : 0, phase);
  return (
    <g shapeRendering="crispEdges" strokeWidth={0.0425}>
      <path d={minor} stroke="hsl(228 26% 93.5%)" />
      <path d={major} stroke="hsl(228 22% 88%)" />
    </g>
  );
}

/**
 * A full sheet: the grid, the figure drawn on it, and anything that has to
 * keep its size on every screen (marks, the few words of a chart) laid
 * over it at a cell's position.
 */
export function Plate({
  children,
  over,
}: {
  children: ReactNode;
  over?: ReactNode;
}) {
  return (
    <>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMin meet"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full bg-[var(--well)]"
      >
        <Grid width={W} height={DEEP} />
        {children}
      </svg>
      {over && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{ aspectRatio: `${W} / ${H}` }}
        >
          {over}
        </div>
      )}
    </>
  );
}

/* ---- A strip --------------------------------------------------------- */

/** A strip's height, in cells. A figure on one is ten cells by four and
 *  stands two cells in and four down, between two of the stronger lines. */
export const STRIP = 12;

/**
 * A strip of the same paper, at the same cell size as a full sheet: the
 * band over a comparison's columns. From desktop up it is `cells` wide;
 * below that it shows its first 28 cells, a full sheet's width, so a
 * figure keeps its size against the grid on every screen.
 *
 * Its `caption` says in words what the drawing shows.
 */
export function Strip({
  ref,
  cells,
  caption: shows,
  className,
  children,
}: {
  ref?: Ref<HTMLElement>;
  cells: number;
  caption: string;
  className?: string;
  /** The drawing, in cells, as SVG. */
  children: ReactNode;
}) {
  const across = Math.max(cells, W);
  return (
    <figure
      ref={ref}
      className={cn(
        "relative aspect-[var(--phone)] overflow-hidden bg-[var(--well)] lg:aspect-[var(--desk)]",
        className,
      )}
      style={
        {
          "--phone": `${W} / ${STRIP}`,
          "--desk": `${cells} / ${STRIP}`,
        } as CSSProperties
      }
    >
      <figcaption className={caption}>{shows}</figcaption>
      <svg
        viewBox={`0 0 ${across} ${STRIP}`}
        preserveAspectRatio="xMinYMin slice"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <Grid width={across} height={STRIP} open />
        {children}
      </svg>
    </figure>
  );
}

/** Something laid over a full sheet, centred on a cell position. */
export function Pin({
  x,
  y,
  children,
  className,
  style,
}: {
  x: number;
  y: number;
  children: ReactNode;
  className?: string;
  style?: { opacity: MotionValue<number> };
}) {
  return (
    <motion.div
      className={cn("absolute -translate-x-1/2 -translate-y-1/2", className)}
      style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, ...style }}
    >
      {children}
    </motion.div>
  );
}

/** The size of a mark pinned to a sheet. */
export const pinned = "size-[18px] sm:size-6";
/** A word on a sheet. */
export const word =
  "whitespace-nowrap text-[12px] leading-none text-[var(--mark-text)] sm:text-[13px]";

/** Diagonal hatching, for an area that is taken. */
export function Hatch({ id, colour }: { id: string; colour: string }) {
  return (
    <pattern
      id={id}
      width={0.34}
      height={0.34}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <line x1="0" y1="0" x2="0" y2="0.34" stroke={colour} strokeWidth={0.07} />
    </pattern>
  );
}
