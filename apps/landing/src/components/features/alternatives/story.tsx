import { useId, useRef, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { CORAL, Spark } from "@/components/features/compare/agent-stages";
import {
  ease,
  easeOut,
  GREY,
  INDIGO,
  INK,
  LINE,
  span,
  Stamp,
  Strip,
  useAppear,
  usePlayOnce,
  type Tool,
} from "@/components/features/compare/blueprint";
import {
  land,
  MAP,
  place,
} from "@/components/features/review/treg-figures";
import { paperCard, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * An alternatives page tells one story, a chapter at a time: what the tool
 * it is named for is, then what its data, its price, its team and its
 * paperwork are like, and at every step how the alternatives differ.
 *
 * A chapter is set in the middle of the page. Its title says something
 * about the page's tool; a sentence or two under it finish the thought.
 * Then the comparison, stacked in one column and left-aligned: for each
 * answer the marks and names of the tools that give it, and the answer
 * under them (`Said named`, compare/agent-stages.tsx). Centred was tried
 * and read worse. Under it lies a wide, low sheet of blueprint paper with
 * one drawing on it.
 *
 * The pages share this frame and the drawings that differ only in their
 * numbers (the bars, the columns, the map and the reports below). Which
 * chapters a page has, what they say and the drawings that make its own
 * points are the page's: treg-story.tsx, monid-story.tsx and
 * deepline-story.tsx.
 */
export function Chapter({
  n,
  title,
  lede,
  seconds,
  figure,
  shows,
  children,
}: {
  n: number;
  /** A sentence about the tool the page is named for. */
  title: string;
  /** What finishes the thought, and what the drawing shows where it needs
   *  saying. */
  lede: ReactNode;
  /** The comparison: one `Said` for each answer. */
  children: ReactNode;
} & Played) {
  return (
    // The first chapter stands right under the band's own title.
    <section className="pt-14 first-of-type:pt-0 sm:pt-20 sm:first-of-type:pt-0 lg:pt-24 lg:first-of-type:pt-0">
      <div className="mx-auto max-w-[46rem] px-6 sm:px-10 sm:text-center">
        <h3 className={type.heading}>
          {n}. {title}
        </h3>
        <p className={cn("mt-4 text-pretty sm:text-balance", type.lede)}>
          {lede}
        </p>
      </div>
      <div
        className={cn(
          "mx-auto mt-10 grid gap-y-8 px-6 sm:px-10 lg:mt-12",
          column,
          type.body,
        )}
      >
        {children}
      </div>
      <Sheet seconds={seconds} figure={figure} shows={shows} />
    </section>
  );
}

/** The measure of a stacked column under a centred head: about as wide as
 *  the head's own lines, so the column's left edge stands under theirs. */
export const column = "max-w-[40rem]";

type Played = {
  /** How long the drawing takes to play. */
  seconds: number;
  figure: Art;
  /** What the drawing shows, in words, for readers who do not see it. */
  shows: string;
};

/** The paper under a comparison: wide and low, with one drawing that plays
 *  once when the reader gets to it. */
function Sheet({ seconds, figure: Figure, shows }: Played) {
  const sheet = useRef<HTMLElement>(null);
  const progress = usePlayOnce(sheet, seconds);
  return (
    <Strip
      ref={sheet}
      cells={SHEET}
      air={2}
      place="middle"
      caption={shows}
      className={cn("mt-12 max-sm:mx-4 lg:mt-16", paperCard)}
    >
      <Figure progress={progress} />
    </Strip>
  );
}

/** How wide the paper is from desktop up, in cells. A drawing is made for
 *  the 28 in its middle, which is all a phone shows. */
const SHEET = 56;

export type Drawn = { progress: MotionValue<number> };
/** A drawing for the paper: 28 cells by 12, in SVG. */
export type Art = (props: Drawn) => ReactNode;

/* The paper's stronger lines cut a strip into three bands of four rows.
   A drawing with a row per tool sets each row in the middle of a band. */
export const BANDS = [2, 6, 10];
/** Where a row's mark stands. A second mark stands `BESIDE` further on. */
export const WHOSE = 3;
export const BESIDE = 1.6;

/** What a tool's part of a drawing is drawn in: indigo for pipe0, ink for
 *  the rest. */
export const inkOf = (tool: Tool) => (tool === "pipe0" ? INDIGO : INK);

/* ---- The steps of a job ---------------------------------------------- */

/* The three steps of a job, as pieces: a circle, a triangle and a square,
   each drawn around its own middle. */
export type Kind = "circle" | "triangle" | "square";
export const KINDS: Kind[] = ["circle", "triangle", "square"];
const PIECE = 1.5;

export function Piece({
  kind,
  lit,
  colour = INK,
  scale = PIECE,
}: {
  kind: Kind;
  /** How far the piece is filled in, for one that has been run. */
  lit?: MotionValue<number>;
  colour?: string;
  /** How large it is drawn: a piece is about a cell and a half across. */
  scale?: number;
}) {
  const shape = (fill: string, opacity?: MotionValue<number>) => {
    const drawn = {
      fill,
      stroke: colour,
      strokeWidth: LINE / scale,
      strokeLinejoin: "round" as const,
      style: opacity && { fillOpacity: opacity },
    };
    if (kind === "circle") return <motion.circle r={0.7} {...drawn} />;
    if (kind === "triangle")
      return <motion.path d="M0 -0.74L0.8 0.62H-0.8Z" {...drawn} />;
    return (
      <motion.rect x={-0.62} y={-0.62} width={1.24} height={1.24} {...drawn} />
    );
  };
  return (
    <g transform={`scale(${scale})`}>
      {shape("#fff")}
      {lit && shape(colour, lit)}
    </g>
  );
}

/* ---- What starts a run ------------------------------------------------ */

/** A clock, drawn around its own middle: what starts a run where a
 *  schedule does. `hand` turns its long hand, in degrees. */
export function Dial({
  colour,
  hand,
}: {
  colour: string;
  hand: MotionValue<number>;
}) {
  return (
    <>
      <circle r={0.85} fill="#fff" stroke={colour} strokeWidth={LINE} />
      <path
        d="M0 0H0.42"
        stroke={colour}
        strokeWidth={LINE}
        strokeLinecap="round"
      />
      <motion.path
        d="M0 0V-0.6"
        stroke={colour}
        strokeWidth={LINE}
        strokeLinecap="round"
        style={{ rotate: hand, transformOrigin: "0px 0px" }}
      />
    </>
  );
}

/* ---- A sheet ---------------------------------------------------------- */

/** A sheet: a header row, and under it the rows that have come in. */
export function Table({
  x,
  y,
  width,
  rows,
  row = 1,
  colour = INDIGO,
  filled,
}: {
  x: number;
  y: number;
  width: number;
  /** How many rows it has, the header among them. */
  rows: number;
  /** How high a row is. */
  row?: number;
  colour?: string;
  /** How many rows under the header have come in. */
  filled: MotionValue<number>;
}) {
  const height = rows * row;
  const body = useTransform(filled, (n) => Math.round(n) * row);
  let lines = "";
  for (let r = 1; r < rows; r++) lines += `M${x} ${y + r * row}H${x + width}`;
  for (let col = 1; col < 3; col++)
    lines += `M${x + (col * width) / 3} ${y}V${y + height}`;
  return (
    <>
      <rect x={x} y={y} width={width} height={height} fill="#fff" />
      <rect x={x} y={y} width={width} height={row} fill={colour} fillOpacity={0.28} />
      <motion.rect
        x={x}
        y={y + row}
        width={width}
        height={body}
        fill={colour}
        fillOpacity={0.1}
      />
      <path d={lines} stroke={colour} strokeOpacity={0.45} strokeWidth={LINE} />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        stroke={colour}
        strokeWidth={LINE}
      />
    </>
  );
}

/* ---- The agent's window -------------------------------------------- */

export const WINDOW = { x: 9, width: 5.6, height: 3 };
export const APP = { x: 18, width: 6, row: 0.6, rows: 5 };
/** A pointer, its tip at the origin. */
export const POINTER = "M0 0V1.5L0.42 1.12L0.72 1.78L0.98 1.66L0.68 1.02H1.2Z";

/** The agent's window: a prompt, and the agent on its corner. */
export function Shell({
  progress,
  tool,
  y,
  from,
}: Drawn & { tool: Tool; y: number; from: number }) {
  const colour = inkOf(tool);
  const top = y - WINDOW.height / 2;
  const here = useAppear(progress, from, from + 0.08);
  const spin = useTransform(
    progress,
    (p) => 90 * ease(span(p, from, from + 0.2)),
  );
  const still = useTransform(progress, () => 0);
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <motion.g style={{ opacity: here }}>
        <rect
          x={WINDOW.x}
          y={top}
          width={WINDOW.width}
          height={WINDOW.height}
          fill="#fff"
          stroke={colour}
          strokeWidth={LINE}
        />
        <path
          d={`M${WINDOW.x + 1.5} ${top + 1.05}l0.55 0.45l-0.55 0.45M${WINDOW.x + 2.6} ${top + 1.95}h1.2`}
          stroke={colour}
          strokeWidth={LINE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform={`translate(${WINDOW.x} ${top})`}>
          <Spark r={0.95} spin={spin} dizzy={still} />
        </g>
      </motion.g>
    </>
  );
}

/** The sheet beside the agent's window: the agent's rows come in over a
 *  line from its window, and then a pointer comes to rest on them. It is
 *  pipe0's sheet unless `tool` names another. With `builds`, the person
 *  then adds a step of their own: a new column at the sheet's right. */
export function Opened({
  progress,
  y,
  from,
  tool = "pipe0",
  builds = false,
}: Drawn & { y: number; from: number; tool?: Tool; builds?: boolean }) {
  const colour = inkOf(tool);
  const top = y - (APP.rows * APP.row) / 2;
  const added = useAppear(progress, from + 0.42, from + 0.5);
  const here = useAppear(progress, from, from + 0.08);
  const joined = useTransform(
    progress,
    (p) =>
      WINDOW.x +
      WINDOW.width +
      (APP.x - WINDOW.x - WINDOW.width) * ease(span(p, from, from + 0.1)),
  );
  const filled = useTransform(
    progress,
    (p) => 3 * ease(span(p, from + 0.1, from + 0.24)),
  );
  const arrived = (p: number) => easeOut(span(p, from + 0.26, from + 0.38));
  const pointing = useAppear(progress, from + 0.26, from + 0.3);
  const px = useTransform(progress, (p) => APP.x + 3.7 + 1.8 * (1 - arrived(p)));
  const py = useTransform(progress, (p) => top + 1.55 + 1.1 * (1 - arrived(p)));
  return (
    <>
      <motion.line
        x1={WINDOW.x + WINDOW.width}
        y1={y}
        x2={joined}
        y2={y}
        stroke={colour}
        strokeWidth={LINE}
        style={{ opacity: here }}
      />
      <motion.g style={{ opacity: here }}>
        <Table
          x={APP.x}
          y={top}
          width={APP.width}
          rows={APP.rows}
          row={APP.row}
          filled={filled}
          colour={colour}
        />
      </motion.g>
      {builds && (
        <motion.g style={{ opacity: added }}>
          <rect
            x={APP.x + APP.width}
            y={top}
            width={APP.width / 3}
            height={APP.rows * APP.row}
            fill="#fff"
            stroke={colour}
            strokeWidth={LINE}
          />
          <rect
            x={APP.x + APP.width}
            y={top}
            width={APP.width / 3}
            height={APP.row}
            fill={colour}
            fillOpacity={0.28}
          />
        </motion.g>
      )}
      <motion.path
        d={POINTER}
        fill="#fff"
        stroke={colour}
        strokeWidth={LINE}
        strokeLinejoin="round"
        style={{ x: px, y: py, opacity: pointing }}
      />
    </>
  );
}

/* ---- How much of a job a tool runs ---------------------------------- */

/* The same job of three steps, three times. A gateway fetches one step
   when the agent asks for it. On Deepline a clock starts a Play, the Play
   runs the steps in a row, and every run leaves a small table of its own.
   On pipe0 both runs end in one sheet, and the second adds only the row
   the sheet does not have yet. */
const STARTER = 8.2;
const STAGES = [11.2, 14.4, 17.6];
const STEP = 1.15;
/** Where a run's rows land. */
const LANDS = 20.6;
const OWN = { width: 2.2, gap: 0.4, row: 0.5, rows: 4 };
const SYNCED = { width: 4.8, row: 0.56, rows: 5 };
/** From one run's start to the next, and how long a run is under way. */
const EACH = 0.15;
const UNDER_WAY = 0.1;
const begins = (from: number, run: number) => from + 0.05 + run * EACH;
const lands = (from: number, run: number) => begins(from, run) + UNDER_WAY;

/** A gateway: the agent asks, and one step comes back. */
function Asked({ progress, y }: Drawn & { y: number }) {
  const here = useAppear(progress, 0.03, 0.08);
  const spin = useTransform(progress, (p) => 120 * ease(span(p, 0.03, 0.22)));
  const still = useTransform(progress, () => 0);
  const from = STARTER + 1.2;
  const x2 = useTransform(
    progress,
    (p) => from + (STAGES[0] - from) * ease(span(p, 0.08, 0.15)),
  );
  const fetched = useAppear(progress, 0.14, 0.19);
  return (
    <>
      <motion.line
        x1={from}
        y1={y}
        x2={x2}
        y2={y}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: here }}
      />
      <motion.g style={{ x: STAGES[0], y, opacity: fetched }}>
        <Piece kind="circle" scale={STEP} />
      </motion.g>
      <motion.g style={{ x: STARTER, y, opacity: here }}>
        <Spark r={1} spin={spin} dizzy={still} />
      </motion.g>
    </>
  );
}

/** A step of a scheduled job. It fills in as the first run passes it. */
function Step({
  progress,
  tool,
  y,
  from,
  index,
}: Drawn & { tool: Tool; y: number; from: number; index: number }) {
  const start = STARTER + 0.85;
  const passed =
    begins(from, 0) +
    (UNDER_WAY * (STAGES[index] - start)) / (LANDS - start);
  const lit = useTransform(
    progress,
    (p) => 0.16 * ease(span(p, passed - 0.02, passed + 0.03)),
  );
  return (
    <g transform={`translate(${STAGES[index]} ${y})`}>
      <Piece kind={KINDS[index]} colour={inkOf(tool)} scale={STEP} lit={lit} />
    </g>
  );
}

/** A clock starts the job twice, and each run passes the three steps. */
function Scheduled({
  progress,
  tool,
  y,
  from,
}: Drawn & { tool: Tool; y: number; from: number }) {
  const colour = inkOf(tool);
  const start = STARTER + 0.85;
  const here = useAppear(progress, from, from + 0.05);
  const under = (p: number, run: number) =>
    span(p, begins(from, run), lands(from, run));
  const x2 = useTransform(
    progress,
    (p) => start + (LANDS - start) * ease(under(p, 0)),
  );
  // The second run travels the line the first one drew.
  const way = (p: number) => (under(p, 1) > 0 ? under(p, 1) : under(p, 0));
  const at = useTransform(
    progress,
    (p) => start + (LANDS - start) * ease(way(p)),
  );
  const moving = useTransform(progress, (p) =>
    way(p) > 0 && way(p) < 1 ? 1 : 0,
  );
  // The long hand goes round once for every run.
  const hand = useTransform(
    progress,
    (p) => 360 * (ease(under(p, 0)) + ease(under(p, 1))),
  );
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <motion.g style={{ opacity: here }}>
        <motion.line
          x1={start}
          y1={y}
          x2={x2}
          y2={y}
          stroke={colour}
          strokeWidth={LINE}
        />
        {KINDS.map((kind, index) => (
          <Step
            key={kind}
            progress={progress}
            tool={tool}
            y={y}
            from={from}
            index={index}
          />
        ))}
        <motion.circle
          cx={at}
          cy={y}
          r={0.28}
          fill={colour}
          style={{ opacity: moving }}
        />
        <g transform={`translate(${STARTER} ${y})`}>
          <Dial colour={colour} hand={hand} />
        </g>
      </motion.g>
    </>
  );
}

/** What one run of a Play leaves: a table of its own. */
function Own({
  progress,
  y,
  from,
  run,
}: Drawn & { y: number; from: number; run: number }) {
  const left = useAppear(progress, lands(from, run), lands(from, run) + 0.04);
  const full = useTransform(progress, () => OWN.rows - 1);
  return (
    <motion.g style={{ opacity: left }}>
      <Table
        x={LANDS + run * (OWN.width + OWN.gap)}
        y={y - (OWN.rows * OWN.row) / 2}
        width={OWN.width}
        rows={OWN.rows}
        row={OWN.row}
        colour={INK}
        filled={full}
      />
    </motion.g>
  );
}

/** One sheet for every run: three rows from the first, one more from the
 *  second. */
function Synced({
  progress,
  tool,
  y,
  from,
  again,
}: Drawn & {
  tool: Tool;
  y: number;
  from: number;
  /** The second run goes over the rows the sheet has, instead of adding
   *  the one it lacks. */
  again?: boolean;
}) {
  const here = useAppear(progress, from, from + 0.05);
  const filled = useTransform(
    progress,
    (p) =>
      3 * ease(span(p, lands(from, 0), lands(from, 0) + 0.04)) +
      (again ? 0 : span(p, lands(from, 1), lands(from, 1) + 0.02)),
  );
  // The rows it goes over light up as the second run lands, and settle.
  const over = useTransform(progress, (p) => {
    const t = span(p, lands(from, 1), lands(from, 1) + 0.08);
    return t === 0 || t === 1 ? 0 : 0.3 * Math.sin(Math.PI * t);
  });
  const top = y - (SYNCED.rows * SYNCED.row) / 2;
  return (
    <motion.g style={{ opacity: here }}>
      <Table
        x={LANDS}
        y={top}
        width={SYNCED.width}
        rows={SYNCED.rows}
        row={SYNCED.row}
        colour={inkOf(tool)}
        filled={filled}
      />
      {again && (
        <motion.rect
          x={LANDS}
          y={top + SYNCED.row}
          width={SYNCED.width}
          height={3 * SYNCED.row}
          fill={inkOf(tool)}
          style={{ fillOpacity: over }}
        />
      )}
    </motion.g>
  );
}

/** How much of a job a tool runs, a row for each kind of tool in the
 *  middle of the paper's bands, top to bottom. `asked`: a gateway, which
 *  fetches one step when the agent asks (all its tools in one row).
 *  `own`: a scheduled job whose every run leaves a table of its own.
 *  `synced`: a scheduled job whose runs end in one sheet, the second adding
 *  only the row the sheet does not have yet. `again`: one sheet too, but
 *  the second run goes over the rows it has and adds none. `from` is when
 *  a scheduled row starts playing. */
export type Ran =
  | { runs: "asked"; by: Tool[] }
  | { runs: "own" | "synced" | "again"; by: Tool; from: number };

export const levels = (rows: Ran[]): Art =>
  function Levels({ progress }) {
    return (
      <>
        {rows.map((row, index) => {
          const y = BANDS[index];
          if (row.runs === "asked")
            return (
              <g key={index}>
                {row.by.map((tool, nth) => (
                  <Stamp key={tool} tool={tool} x={WHOSE + nth * BESIDE} y={y} />
                ))}
                <Asked progress={progress} y={y} />
              </g>
            );
          const { by: tool, from } = row;
          return (
            <g key={index}>
              <Scheduled progress={progress} tool={tool} y={y} from={from} />
              {row.runs === "own" ? (
                [0, 1].map((run) => (
                  <Own key={run} progress={progress} y={y} from={from} run={run} />
                ))
              ) : (
                <Synced
                  progress={progress}
                  tool={tool}
                  y={y}
                  from={from}
                  again={row.runs === "again"}
                />
              )}
            </g>
          );
        })}
      </>
    );
  };

/* ---- The calls a job takes ------------------------------------------ */

/* The agent on the left, the sheet its job ends in on the right. A dot
   goes out and back for every call the agent makes, a tick under the line
   counts it, and every call brings the job a step closer: the sheet fills
   in by the share of the calls made. All rows go at one speed, so the row
   with the fewest calls is done first. Two rows stand at a third and two
   thirds of the paper, three in its bands. */
export type Calls = { tool: Tool; calls: number };
const AGENT = 8.2;
const OUT = { from: 9.5, to: 19.6 };
const TARGET = { x: 20, width: 4.8, row: 0.56, rows: 5 };
const TICK = 0.9;
const TRIPS = { from: 0.06, to: 0.92 };

function Trip({
  progress,
  tool,
  calls,
  y,
  each,
}: Drawn & Calls & { y: number; each: number }) {
  const colour = inkOf(tool);
  const made = (p: number) => Math.max(0, (p - TRIPS.from) / each);
  const done = (p: number) => Math.min(calls, made(p));
  const spin = useTransform(progress, (p) => 90 * done(p));
  const still = useTransform(progress, () => 0);
  // Out on the first half of a call, back on the second.
  const at = useTransform(progress, (p) => {
    const n = made(p);
    if (n >= calls) return OUT.from;
    const t = n - Math.floor(n);
    const there = t < 0.5 ? t * 2 : 2 - t * 2;
    return OUT.from + (OUT.to - OUT.from) * ease(there);
  });
  const moving = useTransform(progress, (p) =>
    made(p) > 0 && made(p) < calls ? 1 : 0,
  );
  const filled = useTransform(
    progress,
    (p) => (3 * Math.floor(done(p))) / calls,
  );
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <line
        x1={OUT.from}
        y1={y}
        x2={OUT.to}
        y2={y}
        stroke={colour}
        strokeOpacity={0.45}
        strokeWidth={LINE}
      />
      {Array.from({ length: calls }, (_, nth) => (
        <Ticked
          key={nth}
          progress={progress}
          colour={colour}
          x={OUT.from + 0.4 + nth * TICK}
          y={y}
          at={TRIPS.from + (nth + 1) * each}
        />
      ))}
      <Table
        x={TARGET.x}
        y={y - (TARGET.rows * TARGET.row) / 2}
        width={TARGET.width}
        rows={TARGET.rows}
        row={TARGET.row}
        colour={colour}
        filled={filled}
      />
      <motion.circle
        cx={at}
        cy={y}
        r={0.28}
        fill={colour}
        style={{ opacity: moving }}
      />
      <g transform={`translate(${AGENT} ${y})`}>
        <Spark r={1} spin={spin} dizzy={still} />
      </g>
    </>
  );
}

/** One call made: a short stroke under the line. */
function Ticked({
  progress,
  colour,
  x,
  y,
  at,
}: Drawn & { colour: string; x: number; y: number; at: number }) {
  const opacity = useAppear(progress, at - 0.01, at + 0.02);
  return (
    <motion.path
      d={`M${x} ${y + 0.55}v0.6`}
      stroke={colour}
      strokeWidth={LINE * 1.4}
      strokeLinecap="round"
      style={{ opacity }}
    />
  );
}

/** How many calls an agent makes to get one job done, a row for each tool
 *  in the paper's bands, top to bottom. */
export const trips = (rows: Calls[]): Art =>
  function Trips({ progress }) {
    const most = Math.max(...rows.map(({ calls }) => calls));
    const each = (TRIPS.to - TRIPS.from) / most;
    const ys = rows.length === 2 ? [3.2, 8.8] : BANDS;
    return (
      <>
        {rows.map((row, index) => (
          <Trip
            key={row.tool}
            progress={progress}
            {...row}
            y={ys[index]}
            each={each}
          />
        ))}
      </>
    );
  };

/* ---- What a gateway fetches --------------------------------------- */

/* The three steps of a job, as pieces. A gateway fetches them one at a
   time and they lie where they land. Deepline keeps them joined in a
   folder on its side. pipe0 joins them on one line, in one request. */
const STEPS = [11.5, 16, 20.5];
const SMALL = 1.25;
const LOOSE = [
  { y: -0.4, turn: 0 },
  { y: 0.5, turn: -14 },
  { y: -0.2, turn: 17 },
];

function Fetched({ progress, index }: Drawn & { index: number }) {
  const at = LOOSE[index];
  const from = 0.04 + index * 0.09;
  const landed = (p: number) => easeOut(span(p, from, from + 0.12));
  const opacity = useAppear(progress, from, from + 0.04);
  const x = useTransform(progress, (p) => STEPS[index] + 3 * (1 - landed(p)));
  const rotate = useTransform(progress, (p) => at.turn * landed(p));
  return (
    <motion.g style={{ x, y: BANDS[0] + at.y, rotate, opacity }}>
      <Piece kind={KINDS[index]} scale={SMALL} />
    </motion.g>
  );
}

function Saved({ progress }: Drawn) {
  const pieces = useAppear(progress, 0.34, 0.4);
  const joined = useTransform(
    progress,
    (p) => STEPS[0] + (STEPS[2] - STEPS[0]) * ease(span(p, 0.4, 0.52)),
  );
  const folder = useAppear(progress, 0.52, 0.62);
  const y = BANDS[1];
  return (
    <>
      <motion.path
        d={`M9 ${y + 1.5}V${y - 1.5}H11.4L11.9 ${y - 1}H23V${y + 1.5}Z`}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
        strokeLinejoin="round"
        style={{ opacity: folder }}
      />
      <motion.g style={{ opacity: pieces }}>
        <motion.line
          x1={STEPS[0]}
          y1={y + 0.15}
          x2={joined}
          y2={y + 0.15}
          stroke={INK}
          strokeWidth={LINE}
        />
        {KINDS.map((kind, index) => (
          <g key={kind} transform={`translate(${STEPS[index]} ${y + 0.15})`}>
            <Piece kind={kind} scale={1} />
          </g>
        ))}
      </motion.g>
    </>
  );
}

const RUN = { from: 8.5, to: 24 };

function Run({ progress, index }: Drawn & { index: number }) {
  // A piece fills in as the run passes its middle.
  const passed =
    0.7 + (0.24 * (STEPS[index] - RUN.from)) / (RUN.to - RUN.from);
  const lit = useTransform(
    progress,
    (p) => 0.16 * ease(span(p, passed - 0.03, passed + 0.04)),
  );
  return (
    <g transform={`translate(${STEPS[index]} ${BANDS[2]})`}>
      <Piece kind={KINDS[index]} colour={INDIGO} scale={SMALL} lit={lit} />
    </g>
  );
}

function Chained({ progress }: Drawn) {
  const shown = useAppear(progress, 0.64, 0.7);
  const at = useTransform(
    progress,
    (p) => RUN.from + (RUN.to - RUN.from) * ease(span(p, 0.7, 0.94)),
  );
  return (
    <motion.g style={{ opacity: shown }}>
      <motion.line
        x1={RUN.from}
        y1={BANDS[2]}
        x2={at}
        y2={BANDS[2]}
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      {KINDS.map((kind, index) => (
        <Run key={kind} progress={progress} index={index} />
      ))}
      <motion.circle cx={at} cy={BANDS[2]} r={0.28} fill={INDIGO} />
    </motion.g>
  );
}

/** How the steps of a job come back, a row for each kind of tool: loose
 *  from a gateway, joined in a folder on Deepline, on one line from pipe0.
 *  `gateways` are the tools of the first row, the page's own first. */
export const kinds = (gateways: Tool[]): Art =>
  function Kinds({ progress }) {
    return (
      <>
        {gateways.map((tool, index) => (
          <Stamp
            key={tool}
            tool={tool}
            x={WHOSE + index * BESIDE}
            y={BANDS[0]}
          />
        ))}
        <Stamp tool="Deepline" x={WHOSE} y={BANDS[1]} />
        <Stamp tool="pipe0" x={WHOSE} y={BANDS[2]} />
        {KINDS.map((kind, index) => (
          <Fetched key={kind} progress={progress} index={index} />
        ))}
        <Saved progress={progress} />
        <Chained progress={progress} />
      </>
    );
  };

/* ---- What a test returned -------------------------------------------- */

/* The same people, asked for one thing. A bar is the answers a tool
   returned; the red end of it is the ones that could not be used. The
   dashed line stands where a bar would end had everyone been found. A tool
   we have not tested has a row and no bar: an empty, dashed frame. */
export type Answered = {
  tool: Tool;
  /** How many answers came back; null for a tool we have not tested. */
  found: number | null;
  /** How many of them could not be used. */
  unusable?: number;
};
const ASKED = { x: 7, width: 19 };

type Row = { y: number; height: number };

function Answers({
  progress,
  tool,
  found,
  unusable,
  asked,
  row,
  from,
  marking,
}: Drawn & {
  tool: Tool;
  found: number;
  unusable: number;
  asked: number;
  row: Row;
  from: number;
  marking: number;
}) {
  const cells = (people: number) => (people / asked) * ASKED.width;
  const colour = inkOf(tool);
  const length = useTransform(
    progress,
    (p) => cells(found) * ease(span(p, from, from + 0.24)),
  );
  // The unusable ones turn red once every bar is drawn.
  const marked = useAppear(progress, marking, marking + 0.08);
  return (
    <>
      <motion.rect
        x={ASKED.x}
        {...row}
        width={length}
        fill="#fff"
        stroke={colour}
        strokeWidth={LINE}
      />
      <motion.rect
        x={ASKED.x}
        {...row}
        width={length}
        fill={colour}
        fillOpacity={0.14}
      />
      {unusable > 0 && (
        <motion.rect
          x={ASKED.x + cells(found - unusable)}
          {...row}
          width={cells(unusable)}
          fill={CORAL.light}
          stroke={CORAL.shade}
          strokeWidth={LINE}
          style={{ opacity: marked }}
        />
      )}
    </>
  );
}

function Unasked({ progress, row, from }: Drawn & { row: Row; from: number }) {
  const opacity = useAppear(progress, from, from + 0.12);
  return (
    <motion.rect
      x={ASKED.x}
      {...row}
      width={ASKED.width}
      stroke={GREY}
      strokeWidth={LINE}
      strokeDasharray="0.3 0.24"
      style={{ opacity }}
    />
  );
}

export const returned = (rows: Answered[], asked = 120): Art =>
  function Returned({ progress }) {
    const n = rows.length;
    const height = Math.min(2, 12 / n - 1.4);
    const step = 0.6 / n;
    // The marking starts when the last bar is drawn, and is over by the end.
    const marking = Math.max(0.72, 0.06 + step * (n - 1) + 0.26);
    const pause = Math.min(0.06, (0.92 - marking) / (n - 1));
    return (
      <>
        <path
          d={`M${ASKED.x + ASKED.width} 0.5V11.5`}
          stroke={GREY}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.24"
        />
        {rows.map(({ tool, found, unusable = 0 }, index) => {
          const middle = (12 * (index + 0.5)) / n;
          const row = { y: middle - height / 2, height };
          const from = 0.06 + index * step;
          return (
            <g key={tool}>
              <Stamp tool={tool} x={WHOSE} y={middle} />
              {found === null ? (
                <Unasked progress={progress} row={row} from={from} />
              ) : (
                <Answers
                  progress={progress}
                  tool={tool}
                  found={found}
                  unusable={unusable}
                  asked={asked}
                  row={row}
                  from={from}
                  marking={marking + index * pause}
                />
              )}
            </g>
          );
        })}
      </>
    );
  };

/* ---- Where an answer comes from ------------------------------------- */

/* The same five people, looked up one after another. A database answers
   from its own data: a person it does not have is lost, and their row
   turns red. A waterfall asks its sources in turn, and a person the
   first one does not have goes on to the next, which has them. A
   `gated` waterfall starts with its own database and passes on only the
   people that database knows: the fourth person, whom it does not know at
   all, is lost at the first source like a database's miss. */
export type Asks = { tool: Tool; sources: 1 | 3; gated?: boolean };
const LIST = { x: 6.6, width: 2.8, row: 0.5, people: 5 };
const STORES = [14.2, 18.8, 23.4];
/** Which source has each of the five people: the first has three of
 *  them, the second the second person, the third the fourth. */
const HAS = [0, 1, 0, 2, 0];
/** Cells a person travels in one unit of the drawing's run. */
const PACE = 52;
const sets = (person: number) => 0.08 + person * 0.1;

/** A database: a cylinder, drawn around its own middle. */
function Store({ x, y, colour }: { x: number; y: number; colour: string }) {
  const rx = 0.9;
  const ry = 0.3;
  const h = 1.7;
  const top = y - h / 2;
  return (
    <>
      <path
        d={`M${x - rx} ${top}V${top + h}A${rx} ${ry} 0 0 0 ${x + rx} ${top + h}V${top}`}
        fill="#fff"
        stroke={colour}
        strokeWidth={LINE}
      />
      <ellipse cx={x} cy={top} rx={rx} ry={ry} fill="#fff" stroke={colour} strokeWidth={LINE} />
      <path
        d={`M${x - rx} ${top + h / 2}A${rx} ${ry} 0 0 0 ${x + rx} ${top + h / 2}`}
        stroke={colour}
        strokeOpacity={0.45}
        strokeWidth={LINE}
      />
    </>
  );
}

function Person({
  progress,
  person,
  y,
  sources,
  gated,
  colour,
}: Drawn & {
  person: number;
  y: number;
  sources: number;
  gated?: boolean;
  colour: string;
}) {
  const start = LIST.x + LIST.width;
  const has = HAS[person];
  const lostAtFirst = gated && person === 3;
  const found = has < sources && !lostAtFirst;
  // A person nobody asked has goes past the last source asked and fades.
  const end = found
    ? STORES[has]
    : lostAtFirst
      ? STORES[0] + 2
      : STORES[sources - 1] + 2.6;
  const t0 = sets(person);
  const t1 = t0 + (end - start) / PACE;
  const top = y - (LIST.people * LIST.row) / 2;
  const own = top + (person + 0.5) * LIST.row;
  const x = useTransform(progress, (p) => start + (end - start) * span(p, t0, t1));
  // Off its own row and onto the line in the first cell and a half.
  const cy = useTransform(x, (at) => own + (y - own) * Math.min(1, (at - start) / 1.5));
  const shown = useTransform(progress, (p) =>
    p < t0 || p > t1 ? 0 : found ? 1 : 1 - span(p, t1 - 0.06, t1),
  );
  const filled = useAppear(progress, t1, t1 + 0.04);
  // A person no source had turns red in the list once their dot is gone,
  // like an answer that could not be used.
  return (
    <>
      <motion.rect
        x={LIST.x}
        y={own - LIST.row / 2}
        width={LIST.width}
        height={LIST.row}
        fill={found ? colour : CORAL.light}
        fillOpacity={found ? 0.16 : 0.7}
        style={{ opacity: filled }}
      />
      <motion.circle cx={x} cy={cy} r={0.2} fill={colour} style={{ opacity: shown }} />
    </>
  );
}

function Asking({ progress, tool, sources, gated, y }: Drawn & Asks & { y: number }) {
  const colour = inkOf(tool);
  const height = LIST.people * LIST.row;
  const top = y - height / 2;
  let lines = "";
  for (let r = 1; r < LIST.people; r++)
    lines += `M${LIST.x} ${top + r * LIST.row}H${LIST.x + LIST.width}`;
  const reach = sources === 1 ? STORES[0] + 2.6 : STORES[sources - 1];
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <path
        d={`M${LIST.x + LIST.width + 1.5} ${y}H${reach}`}
        stroke={colour}
        strokeOpacity={0.35}
        strokeWidth={LINE}
        strokeDasharray={sources === 1 ? undefined : "0.3 0.24"}
      />
      <rect x={LIST.x} y={top} width={LIST.width} height={height} fill="#fff" />
      {Array.from({ length: LIST.people }, (_, person) => (
        <Person
          key={person}
          progress={progress}
          person={person}
          y={y}
          sources={sources}
          gated={gated}
          colour={colour}
        />
      ))}
      <path d={lines} stroke={colour} strokeOpacity={0.45} strokeWidth={LINE} />
      <rect
        x={LIST.x}
        y={top}
        width={LIST.width}
        height={height}
        stroke={colour}
        strokeWidth={LINE}
      />
      {STORES.slice(0, sources).map((x) => (
        <Store key={x} x={x} y={y} colour={colour} />
      ))}
    </>
  );
}

/** Where a lookup's answer comes from, a row for each tool: one database
 *  (`sources: 1`), or a waterfall of three. Two rows stand at a third and
 *  two thirds of the paper, three in its bands. */
export const asks = (rows: Asks[]): Art =>
  function Asks({ progress }) {
    const ys = rows.length === 3 ? BANDS : [3.2, 8.8];
    return (
      <>
        {rows.map((row, index) => (
          <Asking key={row.tool} progress={progress} {...row} y={ys[index]} />
        ))}
      </>
    );
  };

/* ---- What a verifier says -------------------------------------------- */

/* A list of addresses, checked one after another. Each goes from the list
   to the mail server, and the verifier's verdict lands in a row beside it:
   a filled circle for valid, a cross for invalid, a dashed ring where the
   verifier can't tell (a catch-all domain says yes to every address), and
   a red circle for a fake it passed as valid. */
export type Verdict = "valid" | "invalid" | "unsure" | "passed";
export type Says = { tool: Tool; verdicts: Verdict[] };
const CHECKS = { x: 6.6, width: 2.8, row: 0.5 };
const SERVER = 13.4;
const RULED = { x: 17.2, pitch: 1.5 };
const checked = (address: number) => 0.08 + address * 0.11;

function Ruling({
  progress,
  verdict,
  x,
  y,
  at,
  colour,
}: Drawn & { verdict: Verdict; x: number; y: number; at: number; colour: string }) {
  const opacity = useAppear(progress, at, at + 0.05);
  const r = 0.42;
  return (
    <motion.g style={{ opacity }}>
      {verdict === "valid" && (
        <circle cx={x} cy={y} r={r} fill={colour} fillOpacity={0.16} stroke={colour} strokeWidth={LINE} />
      )}
      {verdict === "invalid" && (
        <path
          d={`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`}
          stroke={colour}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      )}
      {verdict === "unsure" && (
        <circle cx={x} cy={y} r={r} fill="#fff" stroke={GREY} strokeWidth={LINE} strokeDasharray="0.2 0.16" />
      )}
      {verdict === "passed" && (
        <circle cx={x} cy={y} r={r} fill={CORAL.light} stroke={CORAL.shade} strokeWidth={LINE} />
      )}
    </motion.g>
  );
}

function Address({
  progress,
  address,
  y,
  colour,
}: Drawn & { address: number; y: number; colour: string }) {
  const start = CHECKS.x + CHECKS.width;
  const end = SERVER - 0.9;
  const t0 = checked(address);
  const t1 = t0 + 0.07;
  const x = useTransform(progress, (p) => start + (end - start) * span(p, t0, t1));
  const shown = useTransform(progress, (p) => (p < t0 || p > t1 ? 0 : 1));
  return <motion.circle cx={x} cy={y} r={0.2} fill={colour} style={{ opacity: shown }} />;
}

function Checking({ progress, tool, verdicts, y }: Drawn & Says & { y: number }) {
  const colour = inkOf(tool);
  const n = verdicts.length;
  const height = n * CHECKS.row;
  const top = y - height / 2;
  let lines = "";
  for (let r = 1; r < n; r++)
    lines += `M${CHECKS.x} ${top + r * CHECKS.row}H${CHECKS.x + CHECKS.width}`;
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <path
        d={`M${CHECKS.x + CHECKS.width} ${y}H${SERVER - 0.9}M${SERVER + 0.9} ${y}H${RULED.x - 0.9}`}
        stroke={colour}
        strokeOpacity={0.35}
        strokeWidth={LINE}
      />
      <rect x={CHECKS.x} y={top} width={CHECKS.width} height={height} fill="#fff" />
      <path d={lines} stroke={colour} strokeOpacity={0.45} strokeWidth={LINE} />
      <rect x={CHECKS.x} y={top} width={CHECKS.width} height={height} stroke={colour} strokeWidth={LINE} />
      {verdicts.map((verdict, address) => (
        <g key={address}>
          <Address progress={progress} address={address} y={y} colour={colour} />
          <Ruling
            progress={progress}
            verdict={verdict}
            x={RULED.x + address * RULED.pitch}
            y={y}
            at={checked(address) + 0.07}
            colour={colour}
          />
        </g>
      ))}
      <Store x={SERVER} y={y} colour={colour} />
    </>
  );
}

/** What each verifier says about the same addresses, a row for each tool:
 *  two rows at a third and two thirds of the paper, three in its bands. */
export const verdicts = (rows: Says[]): Art =>
  function Verdicts({ progress }) {
    const ys = rows.length === 3 ? BANDS : [3.2, 8.8];
    return (
      <>
        {rows.map((row, index) => (
          <Checking key={row.tool} progress={progress} {...row} y={ys[index]} />
        ))}
      </>
    );
  };

/* ---- The ways into a verifier --------------------------------------- */

/* What an email verifier is, in one picture: two ways in on the left, a
   list uploaded in its app (a browser window) and one address at a time
   through its API (a terminal), both going to the same check against the
   mail server, and its answers landing in a row on the right, with the
   marks of `verdicts`. Addresses come from the app and the API in turn. */
const UPLOADS = { x: 5.4, y: 1.4, width: 4, height: 3.6 };
const API = { x: 5.8, y: 7.4, width: 3.2, height: 2.4 };
const MEETS = { x: SERVER - 0.9, y: 6 };

function Way({
  progress,
  address,
  from,
  colour,
}: Drawn & { address: number; from: { x: number; y: number }; colour: string }) {
  const t0 = checked(address);
  const t1 = t0 + 0.07;
  const cx = useTransform(progress, (p) => from.x + (MEETS.x - from.x) * span(p, t0, t1));
  const cy = useTransform(progress, (p) => from.y + (MEETS.y - from.y) * span(p, t0, t1));
  const shown = useTransform(progress, (p) => (p < t0 || p > t1 ? 0 : 1));
  return <motion.circle cx={cx} cy={cy} r={0.2} fill={colour} style={{ opacity: shown }} />;
}

export const ways = (tool: Tool, said: Verdict[]): Art =>
  function Ways({ progress }) {
    const colour = inkOf(tool);
    const stroke = { stroke: colour, strokeWidth: LINE };
    const faint = { stroke: colour, strokeOpacity: 0.45, strokeWidth: LINE };
    const fromApp = { x: UPLOADS.x + UPLOADS.width, y: UPLOADS.y + UPLOADS.height / 2 };
    const fromApi = { x: API.x + API.width, y: API.y + API.height / 2 };
    let rows = "";
    for (let r = 1; r < 5; r++)
      rows += `M${UPLOADS.x + 0.5} ${UPLOADS.y + 0.8 + r * 0.5}H${UPLOADS.x + UPLOADS.width - 0.5}`;
    return (
      <>
        <Stamp tool={tool} x={WHOSE} y={MEETS.y} />
        <path
          d={`M${fromApp.x} ${fromApp.y}L${MEETS.x} ${MEETS.y}M${fromApi.x} ${fromApi.y}L${MEETS.x} ${MEETS.y}M${SERVER + 0.9} ${MEETS.y}H${RULED.x - 0.9}`}
          stroke={colour}
          strokeOpacity={0.35}
          strokeWidth={LINE}
        />
        {/* The app: a browser window with a list in it. */}
        <rect x={UPLOADS.x} y={UPLOADS.y} width={UPLOADS.width} height={UPLOADS.height} rx={0.2} fill="#fff" {...stroke} />
        <path d={`M${UPLOADS.x} ${UPLOADS.y + 0.55}H${UPLOADS.x + UPLOADS.width}`} {...stroke} />
        <path d={rows} {...faint} />
        <rect x={UPLOADS.x + 0.5} y={UPLOADS.y + 1.3} width={UPLOADS.width - 1} height={2} fill="none" {...faint} />
        {/* The API: a terminal with its prompt. */}
        <rect x={API.x} y={API.y} width={API.width} height={API.height} rx={0.2} fill="#fff" {...stroke} />
        <path
          d={`M${API.x + 0.6} ${API.y + 0.8}L${API.x + 1.1} ${API.y + 1.2}L${API.x + 0.6} ${API.y + 1.6}M${API.x + 1.4} ${API.y + 1.7}H${API.x + 2.2}`}
          {...stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {said.map((verdict, address) => (
          <g key={address}>
            <Way
              progress={progress}
              address={address}
              from={address % 2 ? fromApi : fromApp}
              colour={colour}
            />
            <Ruling
              progress={progress}
              verdict={verdict}
              x={RULED.x + address * RULED.pitch}
              y={MEETS.y}
              at={checked(address) + 0.07}
              colour={colour}
            />
          </g>
        ))}
        <Store x={SERVER} y={MEETS.y} colour={colour} />
      </>
    );
  };

/* ---- What a source can see ------------------------------------------- */

/* A company's tools, as six pieces: the three left of the dashed line
   show on its website (a shop platform, analytics, an ad pixel), the three
   right of it work inside the company (accounting, HR, a data warehouse).
   A source is read from left to right, and a tool it can see fills in as
   the reading passes it; one it can't see stays a grey outline. A website
   source is drawn as a browser window, job posts as a page of text, and
   several sources behind one interface as a fanned stack of the two. */
export type Reads = { tool: Tool; from: "site" | "posts" | "many"; sees: boolean[] };
const SOURCE = { x: 6.4, width: 3, height: 2.4 };
const TOOLS = { x: 13.2, pitch: 2.1, scale: 0.85 };
const read = (piece: number) => 0.16 + piece * 0.11;

function Source({ from, y, colour }: { from: Reads["from"]; y: number; colour: string }) {
  if (from === "many")
    // A website in front of a job post in front of a third page, each set
    // back up and to the left of the one before.
    return (
      <>
        {[2, 1, 0].map((back) => (
          <g key={back} transform={`translate(${-0.45 * back} ${-0.4 * back})`}>
            <Source from={back === 1 ? "posts" : "site"} y={y} colour={colour} />
          </g>
        ))}
      </>
    );
  const { x, width, height } = SOURCE;
  const top = y - height / 2;
  const stroke = { stroke: colour, strokeWidth: LINE };
  if (from === "site")
    return (
      <>
        <rect x={x} y={top} width={width} height={height} rx={0.2} fill="#fff" {...stroke} />
        <path d={`M${x} ${top + 0.55}H${x + width}`} {...stroke} />
        <path
          d={`M${x + 0.4} ${top + 1.1}H${x + width - 0.4}M${x + 0.4} ${top + 1.55}H${x + width - 1}M${x + 0.4} ${top + 2}H${x + width - 0.7}`}
          stroke={colour}
          strokeOpacity={0.45}
          strokeWidth={LINE}
        />
      </>
    );
  // A job post: a page with a folded corner and lines of text.
  const left = x + 0.4;
  const right = x + width - 0.4;
  return (
    <>
      <path
        d={`M${left} ${top}H${right - 0.6}L${right} ${top + 0.6}V${top + height}H${left}Z`}
        fill="#fff"
        {...stroke}
        strokeLinejoin="round"
      />
      <path
        d={`M${left + 0.35} ${top + 0.7}H${right - 0.35}M${left + 0.35} ${top + 1.15}H${right - 0.35}M${left + 0.35} ${top + 1.6}H${right - 0.7}M${left + 0.35} ${top + 2.05}H${right - 0.5}`}
        stroke={colour}
        strokeOpacity={0.45}
        strokeWidth={LINE}
      />
    </>
  );
}

function Seen({
  progress,
  piece,
  seen,
  y,
  colour,
}: Drawn & { piece: number; seen: boolean; y: number; colour: string }) {
  const lit = useTransform(progress, (p) => (seen ? 0.16 * span(p, read(piece), read(piece) + 0.05) : 0));
  const x = TOOLS.x + piece * TOOLS.pitch + (piece > 2 ? 0.6 : 0);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Piece kind={KINDS[piece % 3]} lit={lit} colour={seen ? colour : GREY} scale={TOOLS.scale} />
    </g>
  );
}

function Reading({ progress, tool, from, sees, y }: Drawn & Reads & { y: number }) {
  const colour = inkOf(tool);
  const start = SOURCE.x + SOURCE.width;
  const end = TOOLS.x + 5 * TOOLS.pitch + 0.6 + 1.2;
  const x = useTransform(progress, (p) => start + (end - start) * span(p, 0.1, 0.84));
  const shown = useTransform(progress, (p) => (p < 0.1 || p > 0.84 ? 0 : 1));
  const divider = TOOLS.x + 2.5 * TOOLS.pitch + 0.3;
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <path
        d={`M${start} ${y}H${end}`}
        stroke={colour}
        strokeOpacity={0.25}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
      />
      <path
        d={`M${divider} ${y - 1.5}V${y + 1.5}`}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
      />
      <Source from={from} y={y} colour={colour} />
      {sees.map((seen, piece) => (
        <Seen key={piece} progress={progress} piece={piece} seen={seen} y={y} colour={colour} />
      ))}
      <motion.circle cx={x} cy={y + 1.3} r={0.2} fill={colour} style={{ opacity: shown }} />
    </>
  );
}

/** Which of a company's tools each source sees, a row for each tool: two
 *  rows at a third and two thirds of the paper, three in its bands. */
export const scans = (rows: Reads[]): Art =>
  function Scans({ progress }) {
    const ys = rows.length === 3 ? BANDS : [3.2, 8.8];
    return (
      <>
        {rows.map((row, index) => (
          <Reading key={row.tool} progress={progress} {...row} y={ys[index]} />
        ))}
      </>
    );
  };

/* ---- What a sequence sends ------------------------------------------- */

/* A sequence, as the steps it takes with one person, joined in order: an
   email is a square, a LinkedIn step a circle, a call a triangle. Tools
   that send the same sequence draw the same row. */
export type Channel = "email" | "linkedin" | "call";
const SHAPE: Record<Channel, Kind> = {
  email: "square",
  linkedin: "circle",
  call: "triangle",
};
export type Sends = { tool: Tool; steps: Channel[] };
const SENDS = { x: 8.4, pitch: 2.9 };

function Sequence({ progress, tool, steps, y, from }: Drawn & Sends & { y: number; from: number }) {
  const colour = inkOf(tool);
  const last = SENDS.x + (steps.length - 1) * SENDS.pitch;
  const joined = useTransform(
    progress,
    (p) => SENDS.x + (last - SENDS.x) * ease(span(p, from, from + 0.3)),
  );
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={y} />
      <motion.line x1={SENDS.x} y1={y} x2={joined} y2={y} stroke={colour} strokeWidth={LINE} />
      {steps.map((step, nth) => (
        <Sent
          key={nth}
          progress={progress}
          kind={SHAPE[step]}
          x={SENDS.x + nth * SENDS.pitch}
          y={y}
          colour={colour}
          at={from + (0.3 * nth) / Math.max(1, steps.length - 1)}
        />
      ))}
    </>
  );
}

function Sent({
  progress,
  kind,
  x,
  y,
  colour,
  at,
}: Drawn & { kind: Kind; x: number; y: number; colour: string; at: number }) {
  const opacity = useAppear(progress, at, at + 0.05);
  const lit = useTransform(progress, (p) => 0.18 * span(p, at + 0.04, at + 0.1));
  return (
    <motion.g style={{ x, y, opacity }}>
      <Piece kind={kind} colour={colour} lit={lit} scale={1} />
    </motion.g>
  );
}

/** The sequences tools send, a row for each, top to bottom; each row
 *  starts a little after the one above. */
export const sequences = (rows: Sends[]): Art =>
  function Sequences({ progress }) {
    const n = rows.length;
    return (
      <>
        {rows.map((row, index) => (
          <Sequence
            key={row.tool}
            progress={progress}
            {...row}
            y={(12 * (index + 0.5)) / n}
            from={0.06 + index * (0.5 / n)}
          />
        ))}
      </>
    );
  };

/* ---- How fresh a list is when it is sent to -------------------------- */

/* Three months of a campaign, left to right, and ten people written to
   along it. `once`: the list is built at the start, and the people written
   to late have changed jobs by then: their dots turn red. `fresh`: a small
   list is pulled from the search every two weeks, and each batch is
   written to while it is new. A row without a tool is the usual way, not
   any one tool's: it has no mark and is drawn in ink. */
export type Fresh = { tool?: Tool; lists: "once" | "fresh" };
const TIME = { from: 7.4, to: 26.4 };
const PEOPLE = 10;
const WRITTEN = (nth: number) => 9.4 + nth * 1.8;
/** The people on a list built once who have changed jobs by the time they
 *  are written to: among the later half. */
const MOVED = [5, 7, 9];
const CURSOR = { from: 0.08, to: 0.9 };
const reached = (x: number) =>
  CURSOR.from + ((x - TIME.from) / (TIME.to - TIME.from)) * (CURSOR.to - CURSOR.from);

/** A list, drawn as a few rows of a sheet: `rows` tall. */
function List({ x, y, rows, colour }: { x: number; y: number; rows: number; colour: string }) {
  const row = 0.4;
  const width = 1.3;
  const top = y - rows * row - 0.5;
  let lines = "";
  for (let r = 1; r < rows; r++) lines += `M${x - width / 2} ${top + r * row}h${width}`;
  return (
    <>
      <rect x={x - width / 2} y={top} width={width} height={rows * row} fill="#fff" />
      <path d={lines} stroke={colour} strokeOpacity={0.45} strokeWidth={LINE} />
      <rect
        x={x - width / 2}
        y={top}
        width={width}
        height={rows * row}
        stroke={colour}
        strokeWidth={LINE}
      />
    </>
  );
}

function Pulled({ progress, x, y, rows, colour }: Drawn & { x: number; y: number; rows: number; colour: string }) {
  const at = reached(x) - 0.03;
  const opacity = useAppear(progress, at, at + 0.04);
  return (
    <motion.g style={{ opacity }}>
      <List x={x} y={y} rows={rows} colour={colour} />
    </motion.g>
  );
}

function Written({
  progress,
  x,
  y,
  colour,
  moved,
}: Drawn & { x: number; y: number; colour: string; moved: boolean }) {
  const at = reached(x);
  const opacity = useAppear(progress, at, at + 0.03);
  return (
    <motion.circle
      cx={x}
      cy={y}
      r={0.34}
      fill={moved ? CORAL.light : "#fff"}
      stroke={moved ? CORAL.shade : colour}
      strokeWidth={LINE}
      style={{ opacity }}
    />
  );
}

function Campaign({ progress, tool, lists, y }: Drawn & Fresh & { y: number }) {
  const colour = tool ? inkOf(tool) : INK;
  const x2 = useTransform(
    progress,
    (p) => TIME.from + (TIME.to - TIME.from) * span(p, CURSOR.from, CURSOR.to),
  );
  const batches = [0, 2, 4, 6, 8];
  return (
    <>
      {tool && <Stamp tool={tool} x={WHOSE} y={y} />}
      <path
        d={`M${TIME.from} ${y}H${TIME.to}`}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
      />
      <motion.line x1={TIME.from} y1={y} x2={x2} y2={y} stroke={colour} strokeWidth={LINE} />
      {lists === "once" ? (
        <Pulled progress={progress} x={TIME.from + 0.9} y={y} rows={5} colour={colour} />
      ) : (
        batches.map((nth) => (
          <Pulled
            key={nth}
            progress={progress}
            x={WRITTEN(nth)}
            y={y}
            rows={2}
            colour={colour}
          />
        ))
      )}
      {Array.from({ length: PEOPLE }, (_, nth) => (
        <Written
          key={nth}
          progress={progress}
          x={WRITTEN(nth)}
          y={y}
          colour={colour}
          moved={lists === "once" && MOVED.includes(nth)}
        />
      ))}
    </>
  );
}

/** A campaign of three months for each tool, two rows: a list built once,
 *  and lists pulled fresh along the way. */
export const freshness = (rows: Fresh[]): Art =>
  function Freshness({ progress }) {
    return (
      <>
        {rows.map((row, index) => (
          <Campaign key={index} progress={progress} {...row} y={[4, 9.4][index]} />
        ))}
      </>
    );
  };

/* ---- What a result costs --------------------------------------------- */

/* What each tool costs for the same thing, a column for each, standing on
   one line. The shorter, the cheaper. Only the proportions are drawn, so
   one unit for every column is all it needs: cents for one result from our
   tests, dollars for a month's list. */
export type Cost = { tool: Tool; cost: number };
const PRICE = { floor: 8.5, top: 1.25, width: 3, gap: 2 };

function Column({
  progress,
  tool,
  x,
  tall,
  from,
}: Drawn & { tool: Tool; x: number; tall: number; from: number }) {
  const colour = inkOf(tool);
  const height = useTransform(
    progress,
    (p) => tall * ease(span(p, from, from + 0.3)),
  );
  const y = useTransform(height, (h) => PRICE.floor - h);
  const column = { x, width: PRICE.width };
  return (
    <>
      <motion.rect
        {...column}
        y={y}
        height={height}
        fill="#fff"
        stroke={colour}
        strokeWidth={LINE}
      />
      <motion.rect
        {...column}
        y={y}
        height={height}
        fill={colour}
        fillOpacity={0.14}
      />
      <Stamp tool={tool} x={x + PRICE.width / 2} y={PRICE.floor + 1.7} />
    </>
  );
}

export const prices = (costs: Cost[]): Art =>
  function Prices({ progress }) {
    const n = costs.length;
    const pitch = PRICE.width + PRICE.gap;
    // The columns stand in the middle of the drawing's 28 cells.
    const first = (28 - (n * pitch - PRICE.gap)) / 2;
    const last = first + (n - 1) * pitch + PRICE.width;
    const dearest = Math.max(...costs.map(({ cost }) => cost));
    return (
      <>
        {costs.map(({ tool, cost }, index) => (
          <Column
            key={tool}
            progress={progress}
            tool={tool}
            x={first + index * pitch}
            tall={((PRICE.floor - PRICE.top) * cost) / dearest}
            from={0.1 + (index * 0.44) / (n - 1)}
          />
        ))}
        <path
          d={`M${first - 1.5} ${PRICE.floor}H${last + 1.5}`}
          stroke={INK}
          strokeWidth={LINE}
        />
      </>
    );
  };

/* ---- Where the teams work -------------------------------------------- */

/* The world of the Treg review's map (review/treg-figures.tsx), with each
   tool's mark on the places its team works from. The map is nine cells
   high and stands in the middle of the strip. */
export type Home = { tool: Tool; lat: number; lon: number };
const UP = MAP.y - 1.5;
const arriving = (index: number) => 0.08 + index * 0.13;

function Arrived({ progress, home, index }: Drawn & { home: Home; index: number }) {
  const [x, y] = place(home.lat, home.lon);
  const at = arriving(index);
  const here = useAppear(progress, at, at + 0.06);
  const r = useTransform(progress, (p) => 0.6 + 1.2 * span(p, at, at + 0.2));
  const ring = useTransform(
    progress,
    (p) => span(p, at, at + 0.03) * (1 - span(p, at + 0.06, at + 0.2)),
  );
  return (
    <>
      {/* The land's dots are cleared under a mark, so it stands on plain
          paper. */}
      <circle cx={x} cy={y} r={0.85} fill="var(--well)" />
      <motion.circle
        cx={x}
        cy={y}
        r={r}
        stroke={inkOf(home.tool)}
        strokeWidth={LINE}
        style={{ opacity: ring }}
      />
      <Stamp tool={home.tool} x={x} y={y} style={{ opacity: here }} />
    </>
  );
}

export const homes = (list: Home[]): Art =>
  function Homes({ progress }) {
    const id = useId();
    return (
      <g transform={`translate(0 ${-UP})`}>
        <defs>
          <pattern
            id={id}
            x={MAP.x}
            y={MAP.y}
            width={MAP.dot}
            height={MAP.dot}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={MAP.dot / 2} cy={MAP.dot / 2} r={0.075} fill={GREY} />
          </pattern>
        </defs>
        <path d={land} fill={`url(#${id})`} />
        {list.map((home, index) => (
          <Arrived
            key={`${home.lat} ${home.lon}`}
            progress={progress}
            home={home}
            index={index}
          />
        ))}
      </g>
    );
  };

/* ---- The audit ------------------------------------------------------- */

/* A report for each tool, and an auditor's seal on the ones that have been
   reported on. */
const REPORT = { pitch: 6, y: 1.5, width: 4, height: 5 };
/** Where the nth of `n` reports stands: four fill the paper from the
 *  third cell, fewer stand in its middle. */
const reportAt = (nth: number, n: number) =>
  (28 - (n * REPORT.pitch - (REPORT.pitch - REPORT.width))) / 2 + nth * REPORT.pitch;

function Report({
  progress,
  tool,
  index,
  of,
  sealed,
}: Drawn & {
  tool: Tool;
  index: number;
  /** How many reports stand on the paper. */
  of: number;
  /** When the seal comes down, or undefined for a report without one. */
  sealed?: number;
}) {
  const x = reportAt(index, of);
  const colour = inkOf(tool);
  const page = useAppear(progress, 0.06 + index * 0.08, 0.16 + index * 0.08);
  const at = sealed ?? 0;
  const stamped = useTransform(progress, (p) => {
    const t = span(p, at, at + 0.16);
    // It comes down a little too large and settles.
    return t === 0 ? 0 : 1 + 0.5 * (1 - easeOut(t));
  });
  const seal = useAppear(progress, at, at + 0.06);
  return (
    <>
      <motion.g style={{ opacity: page }}>
        <rect
          x={x}
          y={REPORT.y}
          width={REPORT.width}
          height={REPORT.height}
          fill="#fff"
          stroke={colour}
          strokeWidth={LINE}
        />
        <path
          d={`M${x + 0.8} ${REPORT.y + 1.2}h2.4m-2.4 0.9h2.4m-2.4 0.9h1.3`}
          stroke={colour}
          strokeOpacity={0.5}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      </motion.g>
      {sealed !== undefined && (
        <motion.g
          style={{
            x: x + REPORT.width,
            y: REPORT.y + REPORT.height - 1,
            scale: stamped,
            opacity: seal,
          }}
        >
          <circle r={1.2} fill="#fff" stroke={colour} strokeWidth={LINE * 1.6} />
          <path
            d="M-0.52 0.02l0.38 0.4l0.7 -0.78"
            stroke={colour}
            strokeWidth={LINE * 1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      )}
      <Stamp
        tool={tool}
        x={x + REPORT.width / 2}
        y={REPORT.y + REPORT.height + 2.5}
      />
    </>
  );
}

/** Up to four tools, in the order given, and the ones among them that
 *  hold an audit report. */
export const reports = (tools: Tool[], audited: Tool[]): Art =>
  function Reports({ progress }) {
    return (
      <>
        {tools.map((tool, index) => {
          const nth = audited.indexOf(tool);
          return (
            <Report
              key={tool}
              progress={progress}
              tool={tool}
              index={index}
              of={tools.length}
              sealed={nth < 0 ? undefined : 0.56 + nth * 0.14}
            />
          );
        })}
      </>
    );
  };
