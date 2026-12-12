import { useId, useRef, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { CORAL } from "@/components/features/compare/agent-stages";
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
import { type } from "@/components/grid";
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
      className="mt-12 lg:mt-16"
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

/* ---- What a result costs --------------------------------------------- */

/* What one result cost in our tests, in cents: a column for each tool we
   tested, standing on one line. The shorter, the cheaper. */
export type Cost = { tool: Tool; cents: number };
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
    const dearest = Math.max(...costs.map(({ cents }) => cents));
    return (
      <>
        {costs.map(({ tool, cents }, index) => (
          <Column
            key={tool}
            progress={progress}
            tool={tool}
            x={first + index * pitch}
            tall={((PRICE.floor - PRICE.top) * cents) / dearest}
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
const REPORT = { xs: [3, 9, 15, 21], y: 1.5, width: 4, height: 5 };

function Report({
  progress,
  tool,
  index,
  sealed,
}: Drawn & {
  tool: Tool;
  index: number;
  /** When the seal comes down, or undefined for a report without one. */
  sealed?: number;
}) {
  const x = REPORT.xs[index];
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

/** Four tools, in the order given, and the ones among them that hold an
 *  audit report. */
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
              sealed={nth < 0 ? undefined : 0.56 + nth * 0.14}
            />
          );
        })}
      </>
    );
  };
