import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import {
  caption,
  clamp01,
  ease,
  easeOut,
  GREY,
  H,
  Hatch,
  INDIGO,
  INK,
  LINE,
  Mark,
  Named,
  Pin,
  pinned,
  Plate,
  span,
  useAppear,
  usePlayOnce,
  W,
  word,
  type Tool,
} from "@/components/features/compare/blueprint";
import { type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * A limitation, set like a page of an article: the words on the left half,
 * and the right half a sheet of blueprint paper with one figure on it.
 * Stacked, the right halves of the rows make one long sheet beside the
 * text.
 *
 * A figure teaches the principle behind the passage, not the product. It
 * is drawn on the paper's own grid, in cells: a box is ten cells wide, a
 * ball rolls fifteen. It is made of circles, squares and lines, in ink,
 * with indigo for pipe0 and the two marks where a side needs a name.
 *
 * A figure plays once, when the reader gets to it, and then it is still.
 * It only runs while it stands across the middle of the screen, so two
 * never move at once and nothing moves beside somebody who has stopped to
 * read. With reduced motion it does not play and shows its last frame.
 */
export function Limitation({
  n,
  title,
  them,
  seconds,
  figure: Figure,
  shows,
  children,
}: {
  n: number;
  title: string;
  /** The tool pipe0 is compared with. */
  them: Tool;
  /** How long the figure takes to play. */
  seconds: number;
  figure: (props: Shown) => ReactNode;
  /** What the figure shows and what it stands for, in a sentence or two.
   *  Read by screen readers and crawlers in place of the drawing. */
  shows: string;
  /** The passage: what the other tool does, then what pipe0 does. */
  children: ReactNode;
}) {
  const sheet = useRef<HTMLElement>(null);
  const progress = usePlayOnce(sheet, seconds);

  return (
    <section className="lg:grid lg:grid-cols-2">
      <div className="px-6 pb-10 pt-12 sm:px-10 lg:px-12 lg:py-16">
        <h3 className={type.heading}>
          {n}. {title}
        </h3>
        <div className={cn("mt-6 max-w-[52ch] space-y-5", type.body)}>
          {children}
        </div>
      </div>
      {/* The sheet is at least as tall as its figure, and as tall as the
          words beside it when they run longer; the grid goes on under the
          figure either way. */}
      <figure ref={sheet} className="relative">
        <figcaption className={caption}>{shows}</figcaption>
        <div style={{ aspectRatio: `${W} / ${H}` }} />
        <Figure progress={progress} them={them} />
      </figure>
    </section>
  );
}

/** What every figure is given: the clock of its one run, and the tool
 *  that stands beside pipe0 in it. */
export type Shown = { progress: MotionValue<number>; them: Tool };

/**
 * One side of a passage, opened with the tool's mark in place of its
 * name.
 *
 * On a page with more than two tools a mark alone does not say whose it
 * is. `named` writes the name beside the mark, on a line above the text,
 * and tools that give the same answer share one side: `by` takes several.
 */
export function Said({
  by,
  named,
  children,
}: {
  by: Tool | Tool[];
  named?: boolean;
  children: ReactNode;
}) {
  const tools = Array.isArray(by) ? by : [by];
  if (named || tools.length > 1)
    return (
      <div>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {tools.map((tool) => (
            <span key={tool} className="flex items-center gap-2.5">
              <Mark tool={tool} className="size-6" />
              <span className={cn(type.small, "font-medium text-foreground")}>
                {tool}
              </span>
            </span>
          ))}
        </p>
        <p className="mt-2">{children}</p>
      </div>
    );
  const [tool] = tools;
  return (
    <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3.5">
      <Mark tool={tool} className="mt-px size-6" />
      <p>
        <Named tool={tool} colon />
        {children}
      </p>
    </div>
  );
}

/* ---- The agent ------------------------------------------------------- */

/* The coral of the illustrations: light, body, shade, and the ink on it. */
export const CORAL = { light: "#ffa091", body: "#f0593f", shade: "#cc432c" };
const FACE = "#5a1a0e";

/**
 * The agent: a spark with a face, `r` cells in radius, drawn around the
 * origin. The rays turn as it travels; the face stays upright, and goes
 * dizzy when it has been at it too long.
 */
export function Spark({
  r,
  spin,
  dizzy,
}: {
  r: number;
  spin: MotionValue<number>;
  dizzy: MotionValue<number>;
}) {
  const id = useId();
  const fine = useTransform(dizzy, (d) => 1 - d);

  return (
    <g transform={`scale(${(2 * r) / 48}) translate(-24 -24)`}>
      <defs>
        <radialGradient id={id} cx="36%" cy="28%" r="80%">
          <stop offset="0" stopColor={CORAL.light} />
          <stop offset="0.55" stopColor={CORAL.body} />
          <stop offset="1" stopColor={CORAL.shade} />
        </radialGradient>
      </defs>
      <motion.g style={{ rotate: spin }}>
        {[0, 45, 90, 135].map((turn) => (
          <rect
            key={turn}
            x="2.5"
            y="19.25"
            width="43"
            height="9.5"
            rx="4.75"
            transform={`rotate(${turn} 24 24)`}
            fill={`url(#${id})`}
          />
        ))}
        <circle cx="24" cy="24" r="13" fill={`url(#${id})`} />
      </motion.g>
      {/* The gloss every object on this site has. */}
      <ellipse
        cx="19"
        cy="16.5"
        rx="4.6"
        ry="2.1"
        fill="#fff"
        opacity="0.5"
        transform="rotate(-24 19 16.5)"
      />
      <motion.g style={{ opacity: fine }}>
        <ellipse cx="19.6" cy="23.6" rx="1.9" ry="2.5" fill={FACE} />
        <ellipse cx="28.4" cy="23.6" rx="1.9" ry="2.5" fill={FACE} />
        <path
          d="M20.6 28.4 Q24 31 27.4 28.4"
          stroke={FACE}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </motion.g>
      {/* Dizzy: eyes gone to rings, a mouth that wobbles, a bead of sweat. */}
      <motion.g style={{ opacity: dizzy }}>
        <circle cx="19.4" cy="23.4" r="2.5" stroke={FACE} strokeWidth="1.3" />
        <circle cx="28.6" cy="23.4" r="2.5" stroke={FACE} strokeWidth="1.3" />
        <circle cx="19.9" cy="23.9" r="0.8" fill={FACE} />
        <circle cx="28.1" cy="22.9" r="0.8" fill={FACE} />
        <path
          d="M20 29.6 q1.3 -1.6 2.6 0 t2.6 0 t2.6 0"
          stroke={FACE}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M36.5 12.5 q2.2 3.3 0 4.6 q-2.2 -1.3 0 -4.6z"
          fill="#9ecbff"
          stroke="#fff"
          strokeWidth="0.6"
        />
      </motion.g>
    </g>
  );
}

/* ---- 1. The loop ----------------------------------------------------- */

/* A box ten cells square, and the agent set off inside it. It reflects
   off the walls like a billiard ball, mostly side to side, and comes to
   rest about where it began: a lot of travel, no distance covered. */
const BOX = { x: 9, y: 5, size: 10 };
const BALL = 1.15;

const course = (() => {
  const x0 = BOX.x + BALL;
  const x1 = BOX.x + BOX.size - BALL;
  const y0 = BOX.y + BALL;
  const y1 = BOX.y + BOX.size - BALL;
  let [x, y, vx, vy] = [x0 + 0.9, y0 + 1.1, 1, 0.42];
  const points: [number, number][] = [[x, y]];
  for (let i = 0; i < 9; i++) {
    const tx = ((vx > 0 ? x1 : x0) - x) / vx;
    const ty = ((vy > 0 ? y1 : y0) - y) / vy;
    // The last run stops short: it comes to rest, it does not arrive.
    const t = Math.min(tx, ty) * (i === 8 ? 0.4 : 1);
    x += vx * t;
    y += vy * t;
    if (tx <= ty) vx = -vx;
    else vy = -vy;
    points.push([x, y]);
  }
  const lengths = points.map((p, i) =>
    i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0,
  );
  const total = lengths.reduce((a, b) => a + b, 0);
  /** Where the ball is when it has covered `f` of the course. */
  const at = (f: number): [number, number] => {
    let left = clamp01(f) * total;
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
  return { d: `M${points.map((p) => p.join(" ")).join("L")}`, at, total };
})();

export function Loop({ progress, them }: Shown) {
  // It sets off briskly and tires.
  const covered = (p: number) => 1 - (1 - span(p, 0.03, 0.97)) ** 1.5;
  const x = useTransform(progress, (p) => course.at(covered(p))[0]);
  const y = useTransform(progress, (p) => course.at(covered(p))[1]);
  const drawn = useTransform(progress, covered);
  const spin = useTransform(
    progress,
    (p) => ((covered(p) * course.total) / BALL) * 22,
  );
  const dizzy = useTransform(progress, (p) => ease(span(covered(p), 0.5, 0.7)));

  return (
    <Plate over={<Corner tool={them} />}>
      <rect
        x={BOX.x}
        y={BOX.y}
        width={BOX.size}
        height={BOX.size}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.path
        d={course.d}
        stroke={GREY}
        strokeWidth={LINE * 0.8}
        strokeLinejoin="round"
        style={{ pathLength: drawn }}
      />
      <motion.g style={{ x, y }}>
        <Spark r={BALL} spin={spin} dizzy={dizzy} />
      </motion.g>
    </Plate>
  );
}

/** Whose figure this is, in the sheet's top corner. */
function Corner({ tool }: { tool: Tool }) {
  return (
    <Pin x={2} y={2}>
      <Mark tool={tool} className={pinned} />
    </Pin>
  );
}

/* ---- 2. The weight --------------------------------------------------- */

/* Two balls on two floors, given the same push. The empty one rolls
   fifteen cells. The one that carries its state inside it rolls two and
   settles back. */
const ROLL = { x: 7, r: 2, floors: [9, 16] };
const cargo: [number, number][] = [
  [-0.95, 0.85],
  [0, 1.3],
  [0.95, 0.85],
  [-0.48, 0.2],
  [0.48, 0.2],
];

function Ball({
  floor,
  travel,
  colour,
  children,
}: {
  floor: number;
  travel: MotionValue<number>;
  colour: string;
  children?: ReactNode;
}) {
  const cy = floor - ROLL.r;
  const turn = useTransform(travel, (d) => (d / ROLL.r) * (180 / Math.PI));
  return (
    <motion.g style={{ x: travel }}>
      <circle
        cx={ROLL.x}
        cy={cy}
        r={ROLL.r}
        fill="#fff"
        stroke={colour}
        strokeWidth={LINE}
      />
      {/* A mark on the rim, so the rolling shows. */}
      <motion.g style={{ rotate: turn }}>
        <circle cx={ROLL.x} cy={cy} r={ROLL.r} />
        <path
          d={`M${ROLL.x} ${cy - ROLL.r}v0.7`}
          stroke={colour}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      </motion.g>
      {children}
    </motion.g>
  );
}

export function Weight({ progress, them }: Shown) {
  const [upper, lower] = ROLL.floors;
  const heavy = useTransform(
    progress,
    (p) => 2.3 * easeOut(span(p, 0.08, 0.36)) - 0.4 * ease(span(p, 0.36, 0.52)),
  );
  const light = useTransform(progress, (p) => 15 * ease(span(p, 0.08, 0.72)));
  // What it carries lags behind as it starts, and slides back as it stops.
  const lag = useTransform(
    progress,
    (p) => -0.28 * Math.sin(Math.PI * span(p, 0.08, 0.52)),
  );

  return (
    <Plate
      over={
        <>
          <Pin x={2.5} y={upper - ROLL.r}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={2.5} y={lower - ROLL.r}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <path
        d={`M4 ${upper}H25M4 ${lower}H25`}
        stroke={INK}
        strokeWidth={LINE}
      />
      <Ball floor={upper} travel={heavy} colour={INK}>
        <motion.g style={{ x: lag }}>
          {cargo.map(([dx, dy]) => (
            <circle
              key={`${dx} ${dy}`}
              cx={ROLL.x + dx}
              cy={upper - ROLL.r + dy}
              r={0.44}
              fill={GREY}
            />
          ))}
        </motion.g>
      </Ball>
      <Ball floor={lower} travel={light} colour={INDIGO} />
    </Plate>
  );
}

/* ---- 3. The vessel --------------------------------------------------- */

/* Two vessels of the same size. A heavy row takes a quarter of one: four
   and it is full, and the fifth has nowhere to go. A thin row takes a
   hair's width of the other. */
const VESSEL = { top: 7, bottom: 15, width: 6, left: [6, 16] };
const ROW = 2;
/** When each heavy row is let go, as a point of the run. */
const DROPS = [0.05, 0.15, 0.25, 0.35];
/** How far a row let go at `at` has fallen: 0 above the rim, 1 in place. */
const landed = (p: number, at: number) => ease(span(p, at, at + 0.09));

/** A row falling into place from above. */
function useDrop(progress: MotionValue<number>, at: number) {
  return {
    opacity: useTransform(progress, (p) => span(p, at, at + 0.03)),
    y: useTransform(progress, (p) => -2.6 * (1 - landed(p, at))),
  };
}

export function Vessels({ progress, them }: Shown) {
  const id = useId();
  const [a, b] = VESSEL.left;
  // Each block falls into place from above the rim.
  const blocks = [
    useDrop(progress, DROPS[0]),
    useDrop(progress, DROPS[1]),
    useDrop(progress, DROPS[2]),
    useDrop(progress, DROPS[3]),
  ];
  const spare = useDrop(progress, 0.5);
  // The thin rows keep time with the heavy ones, a hair each, and then
  // keep coming.
  const level = useTransform(
    progress,
    (p) =>
      -0.2 * DROPS.reduce((sum, at) => sum + landed(p, at), 0) -
      6.9 * ease(span(p, 0.5, 0.95)),
  );
  const inner = VESSEL.width - 0.4;

  return (
    <Plate
      over={
        <>
          <Pin x={a + VESSEL.width / 2} y={VESSEL.bottom + 1.7}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={b + VESSEL.width / 2} y={VESSEL.bottom + 1.7}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <defs>
        <Hatch id={`${id}-heavy`} colour={GREY} />
        <pattern
          id={`${id}-thin`}
          width={1}
          height={0.2}
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0.1"
            x2="1"
            y2="0.1"
            stroke={INDIGO}
            strokeWidth={0.075}
          />
        </pattern>
        <clipPath id={`${id}-inside`}>
          <rect
            x={b}
            y={VESSEL.top}
            width={VESSEL.width}
            height={VESSEL.bottom - VESSEL.top}
          />
        </clipPath>
      </defs>

      {blocks.map((style, i) => (
        <motion.g key={i} style={style}>
          <rect
            x={a + 0.2}
            y={VESSEL.bottom - ROW * (i + 1) + 0.1}
            width={inner}
            height={ROW - 0.2}
            fill="#fff"
          />
          <rect
            x={a + 0.2}
            y={VESSEL.bottom - ROW * (i + 1) + 0.1}
            width={inner}
            height={ROW - 0.2}
            fill={`url(#${id}-heavy)`}
            stroke={GREY}
            strokeWidth={LINE}
          />
        </motion.g>
      ))}
      {/* The fifth: it rests on the rim, outside. */}
      <motion.rect
        x={a + 0.2}
        y={VESSEL.top - ROW + 0.1}
        width={inner}
        height={ROW - 0.2}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={spare}
      />
      <g clipPath={`url(#${id}-inside)`}>
        <motion.rect
          x={b + 0.2}
          y={VESSEL.bottom}
          width={inner}
          height={VESSEL.bottom - VESSEL.top}
          fill={`url(#${id}-thin)`}
          style={{ y: level }}
        />
      </g>
      {VESSEL.left.map((x) => (
        <path
          key={x}
          d={`M${x} ${VESSEL.top}V${VESSEL.bottom}h${VESSEL.width}V${VESSEL.top}`}
          stroke={INK}
          strokeWidth={LINE}
          strokeLinejoin="round"
        />
      ))}
    </Plate>
  );
}

/* ---- 4. The curves --------------------------------------------------- */

/* Price against volume, both from the same list price. Contact data falls
   away with volume. AI tokens stay level. One credit that buys both can
   only fall as far as the level one allows; the hatched area is what that
   costs on data. */
const AXIS = { x: 5, y: 15, top: 3.4, right: 24.5 };
const FROM: [number, number] = [5.6, 4.6];
const END = 23.6;
const data = `M${FROM.join(" ")}C8.6 11.2 14.5 13.2 ${END} 13.7`;
const tokens = `M${FROM.join(" ")}H${END}`;
const credit = `M${FROM.join(" ")}L${END} 6.1`;
const overpaid = `M${FROM.join(" ")}L${END} 6.1V13.7C14.5 13.2 8.6 11.2 ${FROM.join(" ")}Z`;

export function Curves({ progress, them }: Shown) {
  const id = useId();
  const drawData = useAppear(progress, 0.04, 0.3);
  const drawTokens = useAppear(progress, 0.3, 0.46);
  const drawCredit = useAppear(progress, 0.5, 0.68);
  const gap = useAppear(progress, 0.72, 0.9);
  const named = useAppear(progress, 0.28, 0.36);
  const levelNamed = useAppear(progress, 0.44, 0.52);
  const theirs = useAppear(progress, 0.66, 0.74);

  return (
    <Plate
      over={
        <>
          <Pin x={AXIS.x} y={AXIS.top - 0.9} className={word}>
            price
          </Pin>
          <Pin x={AXIS.right - 0.9} y={AXIS.y + 0.9} className={word}>
            volume
          </Pin>
          <Pin
            x={END - 1.7}
            y={FROM[1] - 0.8}
            className={word}
            style={{ opacity: levelNamed }}
          >
            AI tokens
          </Pin>
          <Pin x={10.6} y={12.9} className={word} style={{ opacity: named }}>
            contact data
          </Pin>
          <Pin x={END + 1.9} y={6.1} style={{ opacity: theirs }}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={END + 1.9} y={13.7} style={{ opacity: named }}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <defs>
        <Hatch id={`${id}-gap`} colour={GREY} />
      </defs>
      <motion.path
        d={overpaid}
        fill={`url(#${id}-gap)`}
        style={{ opacity: gap }}
      />
      <path
        d={`M${AXIS.x} ${AXIS.top}V${AXIS.y}H${AXIS.right}`}
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.path
        d={tokens}
        stroke={GREY}
        strokeWidth={LINE}
        style={{ pathLength: drawTokens }}
      />
      <motion.path
        d={credit}
        stroke={INK}
        strokeWidth={LINE * 1.3}
        strokeLinecap="round"
        style={{ pathLength: drawCredit }}
      />
      <motion.path
        d={data}
        stroke={INDIGO}
        strokeWidth={LINE * 1.5}
        strokeLinecap="round"
        style={{ pathLength: drawData }}
      />
      <circle
        cx={FROM[0]}
        cy={FROM[1]}
        r={0.2}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
    </Plate>
  );
}

/* ---- 5. The cover ---------------------------------------------------- */

/* The square is everyone a search is looking for. A circle is what one
   dataset knows; the hatching is where the two meet. One circle covers a
   part and leaves the rest white. More circles take the white away. */
const FIELD = { x: 9, y: 5, size: 10 };
const ONE = { cx: 12.5, cy: 9, r: 4.4 };
const MORE = [
  { cx: 17, cy: 8, r: 3.6 },
  { cx: 16.5, cy: 13, r: 3.4 },
  { cx: 11.5, cy: 13.5, r: 3 },
];

export function Cover({ progress, them }: Shown) {
  const id = useId();
  const one = useAppear(progress, 0.05, 0.2);
  const found = useAppear(progress, 0.18, 0.3);
  const more = [
    useAppear(progress, 0.5, 0.6),
    useAppear(progress, 0.62, 0.72),
    useAppear(progress, 0.74, 0.84),
  ];
  const ours = useAppear(progress, 0.5, 0.58);

  return (
    <Plate
      over={
        <>
          <Pin x={6.3} y={6.2} style={{ opacity: one }}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={22} y={10.5} style={{ opacity: ours }}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <defs>
        <Hatch id={`${id}-one`} colour={GREY} />
        <Hatch id={`${id}-more`} colour={INDIGO} />
        <clipPath id={`${id}-field`}>
          <rect
            x={FIELD.x}
            y={FIELD.y}
            width={FIELD.size}
            height={FIELD.size}
          />
        </clipPath>
      </defs>
      <rect
        x={FIELD.x}
        y={FIELD.y}
        width={FIELD.size}
        height={FIELD.size}
        fill="#fff"
      />
      <g clipPath={`url(#${id}-field)`}>
        {MORE.map((c, i) => (
          <motion.circle
            key={i}
            {...c}
            fill={`url(#${id}-more)`}
            style={{ opacity: more[i] }}
          />
        ))}
        <motion.g style={{ opacity: found }}>
          <circle {...ONE} fill="#fff" />
          <circle {...ONE} fill={`url(#${id}-one)`} />
        </motion.g>
      </g>
      {MORE.map((c, i) => (
        <motion.circle
          key={i}
          {...c}
          stroke={INDIGO}
          strokeWidth={LINE}
          style={{ opacity: more[i] }}
        />
      ))}
      <motion.circle
        {...ONE}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: one }}
      />
      <rect
        x={FIELD.x}
        y={FIELD.y}
        width={FIELD.size}
        height={FIELD.size}
        stroke={INK}
        strokeWidth={LINE}
      />
    </Plate>
  );
}

/* ---- The sieves ------------------------------------------------------ */

/* A waterfall is a stack of sieves: what falls through one may be caught
   by the next. A line is a provider, and a gap is who it does not know.
   Sieves with the same gaps catch nothing new, however many are stacked.
   A few with different gaps leave no way through. */
const SIEVE = { width: 9, top: 4, gaps: [1, 4, 7] };
type Stack = { x: number; step: number; lines: number[][] };
/** Which gaps each line leaves open, top to bottom. Fourteen lines, nearly
 *  all with the same two gaps. */
const LONG: Stack = {
  x: 3,
  step: 1,
  lines: Array.from({ length: 14 }, (_, i) => (i === 2 ? [2] : [1, 2])),
};
/** Four lines, no two with the same gaps. */
const SHORT: Stack = {
  x: 16,
  step: 4,
  lines: [
    [1, 2],
    [0, 2],
    [0, 1],
    [1, 2],
  ],
};
const DOT = 0.34;

const drawn = ({ x, step, lines }: Stack) =>
  lines
    .map((open, i) => {
      const y = SIEVE.top + i * step;
      let d = "";
      let from = 0;
      for (const gap of open) {
        d += `M${x + from} ${y}H${x + SIEVE.gaps[gap]}`;
        from = SIEVE.gaps[gap] + 1;
      }
      return `${d}M${x + from} ${y}H${x + SIEVE.width}`;
    })
    .join("");
const long = drawn(LONG);
const short = drawn(SHORT);

/** Somebody to find, dropped over one gap. It comes to rest on the first
 *  line that is closed there, or falls out of the bottom. */
function Dot({
  progress,
  stack,
  gap,
  from,
  to,
  wrong,
}: {
  progress: MotionValue<number>;
  stack: Stack;
  gap: number;
  from: number;
  to: number;
  /** It is caught, but by an answer that is not the right one. */
  wrong?: boolean;
}) {
  const start = SIEVE.top - 1.3;
  const caught = stack.lines.findIndex((open) => !open.includes(gap));
  const end =
    caught < 0
      ? SIEVE.top + (stack.lines.length - 1) * stack.step + 1.7
      : SIEVE.top + caught * stack.step - DOT - LINE / 2;
  const cx = stack.x + SIEVE.gaps[gap] + 0.5;

  const y = useTransform(
    progress,
    (p) => (end - start) * span(p, from, to) ** 2,
  );
  const there = useTransform(progress, (p) => span(p, from - 0.02, from));
  const lost = useTransform(progress, (p) =>
    caught < 0 ? span(p, to - 0.03, to + 0.02) : 0,
  );
  const mistaken = useTransform(progress, (p) =>
    wrong ? span(p, to, to + 0.05) : 0,
  );

  return (
    <motion.g style={{ y, opacity: there }}>
      <circle cx={cx} cy={start} r={DOT} fill={INK} />
      {/* Not found: it ends as an outline. */}
      <motion.circle
        cx={cx}
        cy={start}
        r={DOT}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
        style={{ opacity: lost }}
      />
      {/* Found, and wrong: it ends crossed out. */}
      <motion.g style={{ opacity: mistaken }}>
        <circle
          cx={cx}
          cy={start}
          r={DOT}
          fill="#fff"
          stroke={GREY}
          strokeWidth={LINE}
        />
        <path
          d={`M${cx - 0.36} ${start - 0.36}l0.72 0.72m0 -0.72l-0.72 0.72`}
          stroke={INK}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      </motion.g>
    </motion.g>
  );
}

/** A figure of the sieves. Without `them` it has no marks, for a post that
 *  explains a waterfall and compares no tools. */
type Sifting = Omit<Shown, "them"> & { them?: Tool };

export function Sieves({ progress, them }: Sifting) {
  return (
    <Plate
      over={
        them && <>
          <Pin x={LONG.x + SIEVE.width / 2} y={1.5}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={SHORT.x + SIEVE.width / 2} y={1.5}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <path d={long} stroke={GREY} strokeWidth={LINE} />
      <path d={short} stroke={INDIGO} strokeWidth={LINE * 2.2} />
      <Dot progress={progress} stack={LONG} gap={0} from={0.04} to={0.1} />
      <Dot progress={progress} stack={LONG} gap={1} from={0.12} to={0.22} />
      <Dot progress={progress} stack={LONG} gap={2} from={0.24} to={0.5} />
      <Dot progress={progress} stack={SHORT} gap={0} from={0.56} to={0.62} />
      <Dot progress={progress} stack={SHORT} gap={1} from={0.64} to={0.74} />
      <Dot progress={progress} stack={SHORT} gap={2} from={0.76} to={0.9} />
    </Plate>
  );
}

/* ---- The first answer wins ------------------------------------------- */

/* The same four providers twice. A waterfall stops at the first answer,
   so the order decides what you get. On one side the provider that always
   answers stands first: nothing gets past it, right or wrong. On the
   other it stands last, behind three that say nothing when they do not
   know. */
const EAGER: Stack = { x: 3, step: 4, lines: [[], [1, 2], [0, 2], [0, 1]] };
const CAREFUL: Stack = { x: 16, step: 4, lines: [[1, 2], [0, 2], [0, 1], []] };
const eager = drawn(EAGER);
const careful = drawn(CAREFUL);

export function FirstAnswer({ progress, them }: Sifting) {
  return (
    <Plate
      over={
        them && <>
          <Pin x={EAGER.x + SIEVE.width / 2} y={1.5}>
            <Mark tool={them} className={pinned} />
          </Pin>
          <Pin x={CAREFUL.x + SIEVE.width / 2} y={1.5}>
            <Mark tool="pipe0" className={pinned} />
          </Pin>
        </>
      }
    >
      <path d={eager} stroke={GREY} strokeWidth={LINE * 1.6} />
      <path d={careful} stroke={INDIGO} strokeWidth={LINE * 2.2} />
      <Dot progress={progress} stack={EAGER} gap={0} from={0.04} to={0.1} />
      <Dot
        progress={progress}
        stack={EAGER}
        gap={1}
        from={0.14}
        to={0.2}
        wrong
      />
      <Dot progress={progress} stack={EAGER} gap={2} from={0.24} to={0.3} />
      <Dot progress={progress} stack={CAREFUL} gap={0} from={0.52} to={0.58} />
      <Dot progress={progress} stack={CAREFUL} gap={1} from={0.62} to={0.72} />
      <Dot progress={progress} stack={CAREFUL} gap={2} from={0.76} to={0.9} />
    </Plate>
  );
}
