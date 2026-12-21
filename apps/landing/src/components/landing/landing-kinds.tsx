import { motion, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import {
  caption,
  clamp01,
  BEAT,
  ease,
  span,
  takeTurns,
  usePlayOnce,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * The three drawings of the homepage's point of view: why an agent is slow
 * with a table-based tool, why it is slow with a router, and what pipe0 does
 * instead.
 *
 * They say what the figures on /mcp say (features/mcp-page/figures.tsx),
 * in the homepage's own things instead of on blueprint paper. Florian,
 * 2026-12-14: those were noisy here, and not of a piece with the rest of
 * the page. So there is no paper, no grid, no hatching and no face. A
 * drawing is a few soft tiles on the white of its card, and one marble,
 * the agent, in the plastic of the well's marbles (landing-well.tsx),
 * going its way along a hairline as it does there.
 *
 * The way is the argument. To a table it is a fan: one trip for every row.
 * To a router it is a star: one errand for every tool, and what comes back
 * fits nothing. With pipe0 it is one short straight line to the contract,
 * and the same table fills without the agent going there. That shape is
 * still on the card when the drawing has stopped, with the agent at home
 * in every one of them, so the three can be compared as pictures.
 *
 * Grey is what is there anyway, indigo is pipe0, and the marble is the
 * only thing that shines. Each plays once, when it reaches the middle of
 * the screen, and then stands still (`usePlayOnce`); the two slow ones
 * take their time on purpose, and pipe0's is over in a third of it.
 *
 * Where the cards stand side by side the three reach the middle of the
 * screen together. There they start a beat apart, in reading order, and
 * then run at the same time (`turn`). Florian, 2026-12-14, of all three
 * starting in one moment: "it's a lot happening at once for the user."
 * And of one playing after the other had ended, which was tried the same
 * day: "very, very sequential, and the user's probably done reading
 * before any of them run [...] They can run at the same time". Stacked,
 * on a phone, each plays when the page reaches it: "On mobile it's fine."
 */

/** From `lg`, where figure-tile.tsx puts two cards in a row. A beat apart:
 *  the first marble is at the far end of its first trip when the next one
 *  leaves home. */
const turn = takeTurns<object>({ media: "(min-width: 64rem)", hold: BEAT });

/* The kit below (the colours, the ways, `Marble`, `Tile`, `Stage`) is also
   what the product pages' drawings are made of (features/signals-page,
   crm-page and workflows-page), so every drawing on a white card is of one
   piece with these three. */

export type Pt = [x: number, y: number];
export type Drawn = { progress: MotionValue<number> };

export const INK = "#1c2333";
/** A tile: something that is there, in the page's paper on a white card. */
export const TILE = "var(--paper)";
/** Something a tool has touched, and the others' lines. */
export const TOUCHED = "var(--rule-strong)";
export const LINE = "var(--mark-text-large)";
export const INDIGO = "var(--primary)";

/** When the marble sets out, and when it is back or has arrived. */
export const FROM = 0.05;
export const TO = 0.95;

/* ---- Ways ---------------------------------------------------------------- */

/** A way from `a` to `b` that leaves level and arrives level, like a cable
 *  from one socket to another. */
export function sway(a: Pt, b: Pt) {
  const mid = (a[0] + b[0]) / 2;
  const c1: Pt = [mid, a[1]];
  const c2: Pt = [mid, b[1]];
  return {
    d: `M${a[0]} ${a[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`,
    at(t: number): Pt {
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [
        k[0] * a[0] + k[1] * c1[0] + k[2] * c2[0] + k[3] * b[0],
        k[0] * a[1] + k[1] * c1[1] + k[2] * c2[1] + k[3] * b[1],
      ];
    },
  };
}
export type Way = ReturnType<typeof sway>;

/* A trip: out, a moment there, and home again. */
const OUT = 0.4;
const BACK = 0.6;

/** Which trip the run is on at `p`, of `count`, and how far through it. */
function trip(p: number, count: number) {
  const run = span(p, FROM, TO) * count;
  const index = Math.min(count - 1, Math.floor(run));
  return { index, u: clamp01(run - index) };
}
/** How far along its way the marble is, `u` of the way through a trip. */
const reach = (u: number) =>
  u < OUT ? ease(u / OUT) : u < BACK ? 1 : 1 - ease((u - BACK) / (1 - BACK));
/** When trip `i` of `count` gets there, and when it is home, as points of
 *  the run. */
export const there = (i: number, count: number) =>
  FROM + ((i + OUT) / count) * (TO - FROM);
export const home = (i: number, count: number) =>
  FROM + ((i + 1) / count) * (TO - FROM);

/** The marble on its rounds: out along one way after another and home.
 *  How far it is from `seat`, where every way begins. */
export function useRounds(progress: MotionValue<number>, ways: Way[], seat: Pt) {
  const where = (p: number) => {
    const { index, u } = trip(p, ways.length);
    return ways[index].at(reach(u));
  };
  return {
    x: useTransform(progress, (p) => where(p)[0] - seat[0]),
    y: useTransform(progress, (p) => where(p)[1] - seat[1]),
  };
}

/** A way, drawn as the marble first goes along it. It stays. */
export function Trace({
  progress,
  way,
  i,
  count,
}: Drawn & { way: Way; i: number; count: number }) {
  const drawn = useTransform(progress, (p) => {
    const { index, u } = trip(p, count);
    return index > i ? 1 : index < i ? 0 : Math.min(1, reach(Math.min(u, OUT)));
  });
  return <Drawing d={way.d} drawn={drawn} stroke={LINE} />;
}

/** A hairline that is drawn as far as `drawn`. Its weight is in the
 *  picture's units, not fixed on screen: a path that keeps its weight
 *  (non-scaling-stroke) has its dashes measured on screen too, and then a
 *  line drawn "to the end" stops a tenth short of it on a desktop. */
export function Drawing({
  d,
  drawn,
  stroke,
}: {
  d: string;
  drawn: MotionValue<number>;
  stroke: string;
}) {
  // A path of no length still shows its round cap as a dot.
  const seen = useTransform(drawn, (v) => (v > 0.002 ? 1 : 0));
  return (
    <motion.path
      d={d}
      stroke={stroke}
      strokeWidth={1.15}
      strokeLinecap="round"
      style={{ pathLength: drawn, opacity: seen }}
    />
  );
}

/* ---- Parts --------------------------------------------------------------- */

/** The agent: one ball of the pale plastic the page's pictures are cast
 *  in (a render, assets/illustrations/scenes_fal.md, "The ball"). It was a
 *  coral marble drawn here until 2026-12-14; Florian: not red. It sits at
 *  `seat`, which is in the markup, and `x` and `y` are how far it has gone
 *  from there: the server prints no motion values, and a ball placed only
 *  by them lies in the picture's corner until the page's script has run. */
export function Marble({
  seat,
  x,
  y,
}: {
  seat: Pt;
  x: MotionValue<number>;
  y?: MotionValue<number>;
}) {
  return (
    <g transform={`translate(${seat[0]} ${seat[1]})`}>
      <motion.g style={{ x, y }}>
        <ellipse cx="2.5" cy="11" rx="10" ry="3.2" fill="#1c2466" opacity="0.12" />
        <image
          href="/media/website/illustrations/ball-pale.webp"
          x={-11}
          y={-11}
          width={22}
          height={22}
        />
      </motion.g>
    </g>
  );
}

export function Tile({
  x,
  y,
  w,
  h = w,
  r = 18,
  fill = TILE,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  r?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
}

/** A drawing on its card: the picture, the few words on it in the page's
 *  own type, and what it shows for readers who do not see it. The picture
 *  has no margin of its own: its left edge is the left edge of the card's
 *  text, at every width, and the card gives it its room (`className`). */
export function Stage({
  w,
  h,
  seconds,
  shows,
  words,
  className,
  children,
}: {
  w: number;
  h: number;
  seconds: number;
  shows: string;
  /** Each word and where its top left corner is, in the picture's units.
   *  A word that is said only for a part of the run names that part: when
   *  it comes and when it goes, as points of the run. A word that `ends`
   *  at x is set from its right edge, so it stays on a narrow card, where
   *  the words keep their size and the picture does not. */
  words: [
    text: string,
    x: number,
    y: number,
    said?: [number, number] | null,
    ends?: boolean,
  ][];
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const progress = usePlayOnce(ref, seconds, true, turn);
  return (
    <figure ref={ref} className={className}>
      <figcaption className={caption}>{shows}</figcaption>
      <div aria-hidden className="relative">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          fill="none"
          className="block w-full overflow-visible"
        >
          {children(progress)}
        </svg>
        {words.map(([text, x, y, said, ends]) => (
          <Word
            key={text}
            progress={progress}
            said={said ?? undefined}
            left={ends ? undefined : `${(x / w) * 100}%`}
            right={ends ? `${100 - (x / w) * 100}%` : undefined}
            top={`${(y / h) * 100}%`}
          >
            {text}
          </Word>
        ))}
      </div>
    </figure>
  );
}

/** A word on a drawing. One that is `said` for a part of the run is in
 *  ink while it is there: it is what the drawing says at that moment. */
function Word({
  progress,
  said,
  left,
  right,
  top,
  children,
}: Drawn & {
  said?: [number, number];
  left?: string;
  right?: string;
  top: string;
  children: string;
}) {
  const opacity = useTransform(progress, (p) =>
    said
      ? ease(span(p, said[0], said[0] + 0.03)) *
        (1 - ease(span(p, said[1], said[1] + 0.03)))
      : 1,
  );
  return (
    <motion.span
      className={cn(
        "absolute whitespace-nowrap text-[13px] font-medium leading-none",
        said ? "text-foreground" : "text-muted-foreground",
      )}
      style={{ left, right, top, opacity }}
    >
      {children}
    </motion.span>
  );
}

/* ---- Table-based tools --------------------------------------------------- */

/* The table stands apart from the agent. The agent goes over for a row and
   comes back, and goes over for the next. */

const SEAT: Pt = [42, 120];
const rows = Array.from({ length: 6 }, (_, i) => ({
  x: 276,
  y: 27 + i * 33,
  w: 204,
  h: 20,
}));
const trips = rows.map((row) =>
  sway(SEAT, [row.x, row.y + row.h / 2]),
);

function Read({
  progress,
  i,
  row,
}: Drawn & { i: number; row: (typeof rows)[number] }) {
  const from = there(i, rows.length);
  const width = useTransform(
    progress,
    (p) => row.w * ease(span(p, from, from + 0.03)),
  );
  return (
    <motion.rect
      x={row.x}
      y={row.y}
      height={row.h}
      rx={7}
      fill={TOUCHED}
      width={width}
    />
  );
}

export function TableKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={240}
      seconds={7.5}
      className={className}
      words={[
        ["Agent", 0, 174],
        ["Table", 276, 224],
      ]}
      shows="A table stands apart from the agent. The agent goes over to it for one row and comes back, then goes over for the next, six trips for six rows."
    >
      {(progress) => <Trips progress={progress} />}
    </Stage>
  );
}

function Trips({ progress }: Drawn) {
  const { x, y } = useRounds(progress, trips, SEAT);
  return (
    <>
      {trips.map((way, i) => (
        <Trace key={i} progress={progress} way={way} i={i} count={trips.length} />
      ))}
      <Tile x={0} y={78} w={84} />
      {rows.map((row, i) => (
        <g key={i}>
          <Tile {...row} r={7} />
          <Read progress={progress} i={i} row={row} />
        </g>
      ))}
      <Marble seat={SEAT} x={x} y={y} />
    </>
  );
}

/* ---- Router-based tools (proxy-based until 2026-12-14) ------------------- */

/* Four tools around the agent, each with an answer of its own shape. The
   agent fetches them one at a time, and they lie in its context side by
   side, fitting nothing. */

const CENTRE: Pt = [240, 120];
/** A tool: where its tile is, and where the marble stops at it, which is
 *  the tile's own edge, so every way joins two things. */
const tools: { x: number; y: number; stop: Pt }[] = [
  { x: 0, y: 0, stop: [56, 28] },
  { x: 424, y: 0, stop: [424, 28] },
  { x: 424, y: 184, stop: [424, 212] },
  { x: 0, y: 184, stop: [56, 212] },
];
const errands = tools.map((tool) => sway(CENTRE, tool.stop));
/** Where each answer is put down, around the agent. */
const put: Pt[] = [
  [-27, -27],
  [27, -27],
  [27, 27],
  [-27, 27],
];
/** The four shapes an answer comes in, about 22 across. */
const shapes = [
  "M0 -11a11 11 0 1 1 0 22a11 11 0 1 1 0 -22z",
  "M0 -11L12.5 10H-12.5z",
  "M-10 -10H10V10H-10z",
  "M0 -13L13 0L0 13L-13 0z",
];

/** An answer, back in the agent's context. */
function Answer({ progress, i }: Drawn & { i: number }) {
  const at = home(i, tools.length);
  const seen = useTransform(progress, (p) => ease(span(p, at - 0.035, at)));
  const [x, y] = put[i];
  return (
    <motion.path
      d={shapes[i]}
      transform={`translate(${CENTRE[0] + x} ${CENTRE[1] + y})`}
      fill={INK}
      strokeLinejoin="round"
      style={{ opacity: seen }}
    />
  );
}

export function RouterKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={240}
      seconds={7.5}
      className={className}
      words={[["Agent", 172, 200]]}
      shows="Four tools stand around the agent, each with an answer of a different shape. The agent fetches them one at a time, and the four shapes lie in its context without fitting together."
    >
      {(progress) => <Errands progress={progress} />}
    </Stage>
  );
}

function Errands({ progress }: Drawn) {
  const { x, y } = useRounds(progress, errands, CENTRE);
  return (
    <>
      {errands.map((way, i) => (
        <Trace
          key={i}
          progress={progress}
          way={way}
          i={i}
          count={errands.length}
        />
      ))}
      <Tile x={CENTRE[0] - 68} y={CENTRE[1] - 68} w={136} r={24} />
      {tools.map((tool, i) => (
        <g key={i}>
          <Tile x={tool.x} y={tool.y} w={56} r={14} />
          <path
            d={shapes[i]}
            transform={`translate(${tool.x + 28} ${tool.y + 28}) scale(0.8)`}
            stroke={TOUCHED}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <Answer progress={progress} i={i} />
        </g>
      ))}
      <Marble seat={CENTRE} x={x} y={y} />
    </>
  );
}

/* ---- pipe0 --------------------------------------------------------------- */

/* The same agent and the same table as in the first drawing, so the two
   can be told apart at a glance: there a fan of six ways, here one. Over
   the table lies the contract, a short strip with a cell for each column.
   The agent goes to the strip once and comes home. The rows fill without
   it. */

const HOME: Pt = [42, 48];
const strip = Array.from({ length: 5 }, (_, c) => ({
  x: 276 + c * 42,
  y: 30,
  w: 36,
  h: 36,
}));
const data = Array.from({ length: 6 }, (_, i) => ({
  x: 276,
  y: 92 + i * 33,
  w: 204,
  h: 20,
}));
const once = sway(HOME, [276, 48]);
/* The run: out, the cells are set, home, and the rows fill meanwhile. */
const GONE = 0.28;
const TURNS = 0.36;
const BACK_HOME = 0.6;
const FILLS = 0.46;

const size = ({ x, y, w, h }: (typeof strip)[number]) => ({
  x,
  y,
  width: w,
  height: h,
});

/** A cell of the contract: an outline in indigo, solid once it is set.
 *  The contract is pipe0's, so it is the one indigo thing in the three
 *  drawings. */
function Set({ progress, c }: Drawn & { c: number }) {
  const at = GONE + c * 0.035;
  const set = useTransform(progress, (p) => ease(span(p, at, at + 0.04)));
  return (
    <>
      <rect {...size(strip[c])} rx={9} fill="#fff" />
      <motion.rect
        {...size(strip[c])}
        rx={9}
        fill={INDIGO}
        style={{ opacity: set }}
      />
      <rect
        {...size(strip[c])}
        rx={9}
        stroke={INDIGO}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

/** A row of the data, filling by itself, in the grey the table's rows
 *  take in the first drawing: the same table, filled, with one trip
 *  instead of six. (In indigo the six rows were the heaviest thing in the
 *  section, and they are the thing the agent never looks at.) */
function Filled({ progress, i }: Drawn & { i: number }) {
  const row = data[i];
  const from = FILLS + i * 0.07;
  const width = useTransform(
    progress,
    (p) => row.w * ease(span(p, from, from + 0.1)),
  );
  return (
    <>
      <Tile {...row} r={7} />
      <motion.rect
        x={row.x}
        y={row.y}
        height={row.h}
        rx={7}
        fill={TOUCHED}
        width={width}
      />
    </>
  );
}

export function ContractKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={304}
      seconds={3}
      className={className}
      words={[
        ["Agent", 0, 102],
        ["Contract", 276, 8],
        ["Data", 276, 289],
      ]}
      shows="The same agent and the same table of six rows. Over the table lies a short strip of five cells, the contract. The agent goes to the strip once and comes home, and the six rows fill by themselves. The agent never goes to the data."
    >
      {(progress) => <Once progress={progress} />}
    </Stage>
  );
}

function Once({ progress }: Drawn) {
  const far = (p: number) =>
    p < TURNS
      ? ease(span(p, FROM, GONE))
      : 1 - ease(span(p, TURNS, BACK_HOME));
  const x = useTransform(progress, (p) => once.at(far(p))[0] - HOME[0]);
  const drawn = useTransform(progress, (p) => ease(span(p, FROM, GONE)));
  return (
    <>
      <Drawing d={once.d} drawn={drawn} stroke={INDIGO} />
      <Tile x={0} y={6} w={84} />
      {strip.map((_, c) => (
        <Set key={c} progress={progress} c={c} />
      ))}
      {data.map((_, i) => (
        <Filled key={i} progress={progress} i={i} />
      ))}
      <Marble seat={HOME} x={x} />
    </>
  );
}
