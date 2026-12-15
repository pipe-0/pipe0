import {
  animate,
  hover,
  inView,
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
  useId,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { Image } from "@/components/image";
import { logos } from "@/components/tool-mark";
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

/* Tools an alternatives page sets beside the others that have no
   comparison page of their own. Their marks are the blog's
   (tool-mark.tsx). */
const uncompared = [
  "Bitscale",
  "Freckle",
  "Floqer",
  "RocketReach",
  "Cognism",
  "Lusha",
  "Surfe",
  "Crustdata",
  "Wiza",
  "Instantly",
  "lemlist",
  "Amplemarket",
  "Nooks",
  "HeyReach",
  "AI Ark",
  "Blitz",
  "ZeroBounce",
  "Bouncer",
  "LeadMagic",
  "MillionVerifier",
  "BuiltWith",
  "Wappalyzer",
  "TheirStack",
  "DataForSEO",
  "Emailable",
] as const;

/** A tool a figure can stand for. */
export type Tool = "pipe0" | Competitor | (typeof uncompared)[number];
/** Any tool but ours. */
export type Rival = Exclude<Tool, "pipe0">;

const marks = {
  // The app icon: the same mark as the header's, drawn heavier, so it
  // still reads at the size of a letter.
  pipe0: "/icon.png",
  ...Object.fromEntries(
    comparePages.map((page) => [page.competitor, page.logo]),
  ),
  ...Object.fromEntries(uncompared.map((tool) => [tool, logos[tool]])),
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

/** The middle half of the screen, where a drawing starts to play. */
const READING = "-25% 0px -25% 0px";

/**
 * Not all at once. Things that would start in the same moment, such as
 * drawings side by side that reach the middle of the screen together, take
 * turns in the order they asked: `ask` runs `go` at once if nobody has the
 * turn, or when the turn comes; `leave` gives the turn up, or the place in
 * the line.
 *
 * A turn lasts until it is given up, so one thing moves at a time. With
 * `hold` it lasts that many seconds and no longer: the things start a beat
 * apart and then run together. With `media`, turns are taken only where it
 * matches, and everywhere else each one goes when it asks.
 */
export function takeTurns<T>({
  media,
  hold,
}: { media?: string; hold?: number } = {}) {
  let holder: T | null = null;
  let line: { who: T; go: VoidFunction }[] = [];
  const ask = (who: T, go: VoidFunction) => {
    if (media && !window.matchMedia(media).matches) return go();
    if (holder === who || line.some((next) => next.who === who)) return;
    if (holder !== null) return void line.push({ who, go });
    holder = who;
    go();
    if (hold !== undefined) window.setTimeout(() => leave(who), hold * 1000);
  };
  const pass = () => {
    if (holder !== null) return;
    const next = line.shift();
    if (next) ask(next.who, next.go);
  };
  const leave = (who: T) => {
    line = line.filter((next) => next.who !== who);
    if (holder !== who) return;
    holder = null;
    // Not at once: whoever leaves in the same moment (two drawings in one
    // row, scrolled out of the middle together) is out of the line before
    // the turn is passed on, and is not started on its way out.
    queueMicrotask(pass);
  };
  return { ask, leave };
}
export type Turns<T> = ReturnType<typeof takeTurns<T>>;
/** The beat between two things that would have started in the same
 *  moment, in seconds: a `hold` for `takeTurns`. */
export const BEAT = 0.7;

/**
 * A figure's run, from 0 to 1 over `seconds`. It starts when the figure
 * reaches the middle half of the screen, waits only while it is off the
 * screen, and never starts a second time: a figure plays once and then it
 * is still, so nothing moves beside somebody who has stopped to read. With
 * reduced motion it does not play and shows its last frame.
 *
 * A figure that is not shown yet (one behind a tab) passes `ready` as
 * false, and its run starts when it is shown.
 *
 * Figures that share a `turn` (`takeTurns`) do not start in the same
 * moment: one starts when it is in the middle of the screen and it is its
 * turn. A figure that has been scrolled out of the middle runs on to its
 * end, but nobody waits for it any more.
 */
export function usePlayOnce(
  ref: RefObject<HTMLElement | null>,
  seconds: number,
  ready = true,
  turn?: Turns<object>,
) {
  const progress = useMotionValue(0);
  const reduced = useReducedMotion();
  // It starts in the middle of the screen, so it is not half over by the
  // time a reader gets to it, and once started it runs on wherever the
  // figure is on the screen: a reader who scrolls it up to read the table
  // below still sees it finish.
  const reached = useInView(ref, { margin: READING });
  const onScreen = useInView(ref);
  const run = useRef<AnimationPlaybackControls | null>(null);
  /** Whether the run has started, wherever the figure is now. */
  const begun = useRef(false);

  useEffect(() => {
    // The turn, or a place in the line for it, is held only in the middle
    // of the screen.
    if (reduced || !onScreen || !ready || !reached) turn?.leave(progress);
    if (reduced) {
      run.current?.stop();
      progress.set(1);
      return;
    }
    if (!onScreen || !ready) {
      // Stopped, not paused: Motion goes on calling a paused run on every
      // frame, so one figure left half played kept a script running sixty
      // times a second on the whole page until the reader went back to it
      // (measured 2026-12-15). The run is linear, so a new one over what
      // is left carries on from the same place.
      run.current?.stop();
      run.current = null;
      return;
    }
    if (progress.get() >= 1) return;
    const start = () => {
      begun.current = true;
      run.current = animate(progress, 1, {
        duration: seconds * (1 - progress.get()),
        ease: "linear",
        onComplete: () => turn?.leave(progress),
      });
    };
    if (begun.current) {
      if (!run.current) start();
      // Back in the middle with its run unfinished: the others wait again.
      if (reached) turn?.ask(progress, () => {});
      return;
    }
    if (!reached) return;
    if (turn) turn.ask(progress, start);
    else start();
  }, [reached, onScreen, ready, reduced, progress, seconds, turn]);

  useEffect(
    () => () => {
      run.current?.stop();
      run.current = null;
      turn?.leave(progress);
    },
    [progress, turn],
  );

  return progress;
}

/**
 * The run of a small drawing on a card, from 0 to 1 over `seconds`. With a
 * mouse the card shows the drawing's last frame, and the drawing plays each
 * time the pointer comes onto the card. Nothing hovers on a touch screen:
 * there it plays once, when the card reaches the middle of the screen, as a
 * figure does, and a card on the right waits for the one on its left. With
 * reduced motion it shows its last frame.
 */
export function usePlayOnHover(
  ref: RefObject<HTMLElement | null>,
  seconds: number,
) {
  const progress = useMotionValue(1);
  const reduced = useReducedMotion();

  useEffect(() => {
    const card = ref.current;
    if (!card || reduced) return;
    let run: AnimationPlaybackControls | undefined;
    const play = (delay = 0) => {
      run?.stop();
      progress.set(0);
      run = animate(progress, 1, { duration: seconds, ease: "linear", delay });
    };
    let leave: VoidFunction;
    if (window.matchMedia("(hover: hover)").matches) {
      leave = hover(card, () => play());
    } else {
      const { top, left } = card.getBoundingClientRect();
      // Not read yet: it comes onto the screen at its first frame.
      if (top > window.innerHeight) progress.set(0);
      leave = inView(
        card,
        () => {
          play(left > window.innerWidth / 2 ? seconds : 0);
          leave();
        },
        { margin: READING },
      );
    }
    return () => {
      leave();
      run?.stop();
    };
  }, [ref, reduced, progress, seconds]);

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

type Box = { x: number; y: number; width: number; height: number };

/** The paper's grid for an SVG whose units are cells. `open` leaves out
 *  the line on the left edge, for paper that joins something with a line
 *  of its own there. `phase` is the cell the stronger lines start on.
 *  `fade` is the box the paper fades out in, from its middle to its edges.
 *
 *  Its lines are one pixel at every size of the paper. A line drawn
 *  thinner than a pixel is left out by browsers that do not smooth it. */
export function Grid({
  width,
  height,
  open,
  phase = 0,
  fade,
}: {
  width: number;
  height: number;
  open?: boolean;
  phase?: number;
  fade?: Box;
}) {
  const id = useId();
  const { minor, major } = rules(width, height, open ? 1 : 0, phase);
  const lines = (
    <g shapeRendering="crispEdges" strokeWidth={1}>
      <path
        d={minor}
        stroke="hsl(228 26% 93.5%)"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={major}
        stroke="hsl(228 22% 88%)"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
  if (!fade) return lines;
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0.4" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <mask id={`${id}-mask`}>
        <rect {...fade} fill={`url(#${id})`} />
      </mask>
      <g mask={`url(#${id}-mask)`}>{lines}</g>
    </>
  );
}

/**
 * A full sheet: the grid, the figure drawn on it, and anything that has to
 * keep its size on every screen (marks, the few words of a chart) laid
 * over it at a cell's position. It fills the box it is in.
 *
 * With `cells` it shows that many cells of the sheet's width, around its
 * middle column: fewer than a sheet has makes the drawing larger. `middle`
 * is then the row of the drawing held at the middle of the box, whatever
 * the box's height is.
 */
export function Plate({
  children,
  over,
  phase,
  cells,
  middle = H / 2,
}: {
  children: ReactNode;
  over?: ReactNode;
  /** The cell the stronger lines start on, to meet a drafting sheet
   *  (charts/drafting.tsx) that stands on this paper. */
  phase?: number;
  cells?: number;
  middle?: number;
}) {
  if (cells)
    return (
      // Two rows around the middle are the view, so the width alone sets
      // the size. The paper goes on above and below them.
      <svg
        viewBox={`${(W - cells) / 2} ${middle - 1} ${cells} 2`}
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full bg-white"
      >
        <g transform={`translate(0 ${-DEEP / 2})`}>
          <Grid width={W} height={DEEP} phase={phase} />
        </g>
        {children}
      </svg>
    );
  return (
    <>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMin meet"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full bg-white"
      >
        <Grid width={W} height={DEEP} phase={phase} />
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
 * figure keeps its size against the grid on every screen. `rows` makes it
 * taller than a strip is, for the top of a card.
 *
 * A drawing is made for those first 28 cells. On a strip wider than that,
 * `place` moves it from desktop up: to the middle, or to the last 28 cells
 * when something else stands on the first ones.
 *
 * `air` is paper added above and below the drawing, in cells, for a strip
 * that stands alone under text. The drawing and the grid's stronger lines
 * keep their places against each other.
 *
 * `faded` paper has no ground and no edges: the drawing stands in white
 * space. Its `caption` says in words what the drawing shows.
 */
export function Strip({
  ref,
  cells,
  rows = STRIP,
  air = 0,
  place = "start",
  faded,
  caption: shows,
  className,
  children,
}: {
  ref?: Ref<HTMLElement>;
  cells: number;
  rows?: number;
  air?: number;
  place?: "start" | "middle" | "end";
  faded?: boolean;
  caption: string;
  className?: string;
  /** The drawing, in cells, as SVG. */
  children: ReactNode;
}) {
  const over = place === "start" ? 0 : (cells - W) / (place === "end" ? 1 : 2);
  const height = rows + 2 * air;
  // The grid starts a whole number of stronger lines above the drawing, so
  // those lines stay where the drawing expects them.
  const lift = Math.ceil(air / MAJOR) * MAJOR;
  return (
    <figure
      ref={ref}
      className={cn(
        "relative aspect-[var(--phone)] overflow-hidden lg:aspect-[var(--desk)]",
        !faded && "bg-white",
        className,
      )}
      style={
        {
          "--phone": `${W} / ${height}`,
          "--desk": `${cells} / ${height}`,
        } as CSSProperties
      }
    >
      <figcaption className={caption}>{shows}</figcaption>
      <svg
        viewBox={`0 ${-air} ${cells} ${height}`}
        preserveAspectRatio="xMinYMin slice"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <g transform={lift ? `translate(0 ${-lift})` : undefined}>
          <Grid
            width={cells}
            height={rows + 2 * lift}
            open
            fade={
              faded
                ? { x: 0, y: lift - air, width: cells, height }
                : undefined
            }
          />
        </g>
        {over ? (
          // In an SVG a pixel is a unit of the drawing: a cell.
          <g
            className="lg:[translate:var(--over)]"
            style={{ "--over": `${over}px` } as CSSProperties}
          >
            {children}
          </g>
        ) : (
          children
        )}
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

/**
 * A tool's mark drawn on the paper itself, a cell across and centred on a
 * cell position. For a strip: its drawing moves as a whole from desktop
 * up, so nothing can be pinned over it.
 */
export function Stamp({
  tool,
  x,
  y,
  size = 1.1,
  style,
}: {
  tool: Tool;
  x: number;
  y: number;
  size?: number;
  style?: { opacity: MotionValue<number> };
}) {
  const id = useId();
  return (
    <>
      {/* The corners are rounded by a clip of the drawing's own, measured
          in the mark's box: that reads the same in every browser. */}
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <rect width={1} height={1} rx={0.13} />
      </clipPath>
      <motion.image
        href={marks[tool]}
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        clipPath={`url(#${id})`}
        style={style}
      />
    </>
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
