import { motion, useTransform, type MotionValue } from "motion/react";
import {
  BANDS,
  BESIDE,
  Dial,
  homes,
  inkOf,
  KINDS,
  Piece,
  prices,
  WHOSE,
  type Drawn,
} from "@/components/features/alternatives/story";
import { Spark } from "@/components/features/compare/agent-stages";
import {
  ease,
  easeOut,
  GREY,
  INDIGO,
  INK,
  LINE,
  span,
  Stamp,
  useAppear,
  type Tool,
} from "@/components/features/compare/blueprint";
import { Block } from "@/components/features/review/kit";

/**
 * The drawings of the Deepline alternatives page, one for each chapter of
 * its story (story.tsx): where the work is done, how much of a job
 * Deepline runs, how long a lookup waits, what our test returned, what a
 * result costs, where results are kept and where the team and the data
 * are.
 */

/* ---- A sheet ---------------------------------------------------------- */

/** A sheet: a header row, and under it the rows that have come in. */
function Table({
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

/* ---- 1. Where the work is done ---------------------------------------- */

/* What there is to work in. On Deepline: the agent's window, and where an
   app for a person would stand, an empty dashed frame. On pipe0: the
   agent's window and a sheet. The agent fills the sheet and a person opens
   it. */
const DESKS = [3, 9];
const WINDOW = { x: 9, width: 5.6, height: 3 };
const APP = { x: 18, width: 6, row: 0.6, rows: 5 };
/** A pointer, its tip at the origin. */
const POINTER = "M0 0V1.5L0.42 1.12L0.72 1.78L0.98 1.66L0.68 1.02H1.2Z";

/** The agent's window: a prompt, and the agent on its corner. */
function Shell({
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
 *  line from its window, and then a pointer comes to rest on them. */
function Opened({ progress, y, from }: Drawn & { y: number; from: number }) {
  const top = y - (APP.rows * APP.row) / 2;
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
        stroke={INDIGO}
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
        />
      </motion.g>
      <motion.path
        d={POINTER}
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
        strokeLinejoin="round"
        style={{ x: px, y: py, opacity: pointing }}
      />
    </>
  );
}

export function Worked({ progress }: Drawn) {
  const missing = useAppear(progress, 0.26, 0.36);
  return (
    <>
      <Shell progress={progress} tool="Deepline" y={DESKS[0]} from={0.04} />
      <motion.rect
        x={APP.x}
        y={DESKS[0] - WINDOW.height / 2}
        width={APP.width}
        height={WINDOW.height}
        fill="var(--well)"
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
        style={{ opacity: missing }}
      />
      <Shell progress={progress} tool="pipe0" y={DESKS[1]} from={0.44} />
      <Opened progress={progress} y={DESKS[1]} from={0.52} />
    </>
  );
}

/* ---- 2. How much of a job a tool runs --------------------------------- */

/* The same job of three steps, three times. A gateway fetches one step
   when the agent asks for it. On Deepline a clock starts a Play, the Play
   runs the steps in a row, and every run leaves a small table of its own.
   On pipe0 both runs end in one sheet, and the second adds only the row
   the sheet does not have yet. */
const STARTER = 8.2;
const STEPS = [11.2, 14.4, 17.6];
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
function Asked({ progress }: Drawn) {
  const y = BANDS[0];
  const here = useAppear(progress, 0.03, 0.08);
  const spin = useTransform(progress, (p) => 120 * ease(span(p, 0.03, 0.22)));
  const still = useTransform(progress, () => 0);
  const from = STARTER + 1.2;
  const x2 = useTransform(
    progress,
    (p) => from + (STEPS[0] - from) * ease(span(p, 0.08, 0.15)),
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
      <motion.g style={{ x: STEPS[0], y, opacity: fetched }}>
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
    (UNDER_WAY * (STEPS[index] - start)) / (LANDS - start);
  const lit = useTransform(
    progress,
    (p) => 0.16 * ease(span(p, passed - 0.02, passed + 0.03)),
  );
  return (
    <g transform={`translate(${STEPS[index]} ${y})`}>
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
function Synced({ progress, y, from }: Drawn & { y: number; from: number }) {
  const here = useAppear(progress, from, from + 0.05);
  const filled = useTransform(
    progress,
    (p) =>
      3 * ease(span(p, lands(from, 0), lands(from, 0) + 0.04)) +
      span(p, lands(from, 1), lands(from, 1) + 0.02),
  );
  return (
    <motion.g style={{ opacity: here }}>
      <Table
        x={LANDS}
        y={y - (SYNCED.rows * SYNCED.row) / 2}
        width={SYNCED.width}
        rows={SYNCED.rows}
        row={SYNCED.row}
        filled={filled}
      />
    </motion.g>
  );
}

export function Levels({ progress }: Drawn) {
  return (
    <>
      <Stamp tool="Treg" x={WHOSE} y={BANDS[0]} />
      <Stamp tool="Monid" x={WHOSE + BESIDE} y={BANDS[0]} />
      <Asked progress={progress} />
      <Scheduled progress={progress} tool="Deepline" y={BANDS[1]} from={0.22} />
      {[0, 1].map((run) => (
        <Own key={run} progress={progress} y={BANDS[1]} from={0.22} run={run} />
      ))}
      <Scheduled progress={progress} tool="pipe0" y={BANDS[2]} from={0.58} />
      <Synced progress={progress} y={BANDS[2]} from={0.58} />
    </>
  );
}

/* ---- 3. How long a lookup waits -------------------------------------- */

/* The seconds it took to find one mobile number through each tool's own
   agent, as bars that grow at the same speed: the first to stop has its
   answer first. The shorter, the faster. */
const WAITED: { tool: Tool; seconds: number }[] = [
  { tool: "Deepline", seconds: 145 },
  { tool: "Landbase", seconds: 62 },
  { tool: "pipe0", seconds: 17 },
];
const TRACK = { x: 7, width: 18.4, height: 1.2 };
const SLOWEST = Math.max(...WAITED.map(({ seconds }) => seconds));
const CLOCK = { from: 0.06, to: 0.92 };

function Wait({ progress, row }: Drawn & { row: number }) {
  const { tool, seconds } = WAITED[row];
  const colour = inkOf(tool);
  const full = (TRACK.width * seconds) / SLOWEST;
  const width = useTransform(progress, (p) =>
    Math.min(full, TRACK.width * span(p, CLOCK.from, CLOCK.to)),
  );
  const done = CLOCK.from + ((CLOCK.to - CLOCK.from) * seconds) / SLOWEST;
  const answered = useAppear(progress, done, done + 0.04);
  const bar = {
    x: TRACK.x,
    y: BANDS[row] - TRACK.height / 2,
    height: TRACK.height,
  };
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={BANDS[row]} />
      <motion.rect {...bar} width={width} fill="#fff" stroke={colour} strokeWidth={LINE} />
      <motion.rect {...bar} width={width} fill={colour} fillOpacity={0.14} />
      {/* The answer, at the end of the wait. */}
      <motion.circle
        cx={TRACK.x + full + 0.95}
        cy={BANDS[row]}
        r={0.42}
        fill={colour}
        style={{ opacity: answered }}
      />
    </>
  );
}

export function Waits({ progress }: Drawn) {
  return (
    <>
      {WAITED.map(({ tool }, row) => (
        <Wait key={tool} progress={progress} row={row} />
      ))}
    </>
  );
}

/* ---- 4. What a test returned ----------------------------------------- */

/* The 120 people of our test, a cell each, thirty to a row: one block for
   each tool, filled where a usable work email came back. */
const FOUND: { tool: Tool; usable: number }[] = [
  { tool: "Deepline", usable: 74 },
  { tool: "Treg", usable: 95 },
  { tool: "pipe0", usable: 100 },
];
const PEOPLE = { x: 7, cols: 30, total: 120, size: 0.6 };
const ROWS = PEOPLE.total / PEOPLE.cols;

function Usable({ progress, row }: Drawn & { row: number }) {
  const { tool, usable } = FOUND[row];
  const from = 0.06 + row * 0.3;
  const filled = useTransform(
    progress,
    (p) => usable * ease(span(p, from, from + 0.24)),
  );
  return (
    <>
      <Stamp tool={tool} x={WHOSE} y={BANDS[row]} />
      <Block
        x={PEOPLE.x}
        y={BANDS[row] - (ROWS * PEOPLE.size) / 2}
        cols={PEOPLE.cols}
        total={PEOPLE.total}
        filled={filled}
        size={PEOPLE.size}
        colour={inkOf(tool)}
      />
    </>
  );
}

export function Found({ progress }: Drawn) {
  return (
    <>
      {FOUND.map(({ tool }, row) => (
        <Usable key={tool} progress={progress} row={row} />
      ))}
    </>
  );
}

/* ---- 5. What a result costs ------------------------------------------ */

/* What one mobile number cost in our tests, in cents. */
export const Prices = prices([
  { tool: "Deepline", cents: 41 },
  { tool: "Treg", cents: 11 },
  { tool: "Landbase", cents: 43 },
  { tool: "pipe0", cents: 14 },
]);

/* ---- 6. Where results are kept --------------------------------------- */

/* Four ways to keep what a run returns, side by side: Deepline's
   database, the agent's own context on Treg, a new dataset for every
   workflow on Landbase, and a sheet on pipe0. */
const KEEP = { xs: [3, 9, 15, 21], y: 1.5, width: 4, height: 5 };
const keeping = (index: number) => 0.05 + index * 0.22;
/** When the nth thing inside a keeper comes on. */
const filling = (index: number, nth: number) =>
  keeping(index) + 0.08 + nth * 0.04;

function Whose({ tool, index }: { tool: Tool; index: number }) {
  return (
    <Stamp
      tool={tool}
      x={KEEP.xs[index] + KEEP.width / 2}
      y={KEEP.y + KEEP.height + 2.5}
    />
  );
}

/** A database: a drum, and a ring for everything written into it. */
function Database({ progress, index }: Drawn & { index: number }) {
  const cx = KEEP.xs[index] + KEEP.width / 2;
  const r = { x: 1.7, y: 0.55 };
  const top = KEEP.y + 0.75;
  const bottom = KEEP.y + KEEP.height - 0.75;
  const shown = useAppear(progress, keeping(index), keeping(index) + 0.08);
  const first = useAppear(progress, filling(index, 0), filling(index, 0) + 0.04);
  const second = useAppear(progress, filling(index, 1), filling(index, 1) + 0.04);
  const ring = (y: number) =>
    `M${cx - r.x} ${y}A${r.x} ${r.y} 0 0 0 ${cx + r.x} ${y}`;
  const third = (bottom - top) / 3;
  return (
    <motion.g style={{ opacity: shown }} stroke={INK} strokeWidth={LINE}>
      <path
        d={`M${cx - r.x} ${top}V${bottom}A${r.x} ${r.y} 0 0 0 ${cx + r.x} ${bottom}V${top}`}
        fill="#fff"
      />
      <ellipse cx={cx} cy={top} rx={r.x} ry={r.y} fill="#fff" />
      <motion.path d={ring(top + third)} style={{ opacity: first }} />
      <motion.path d={ring(top + 2 * third)} style={{ opacity: second }} />
    </motion.g>
  );
}

/** The agent's own context: a dashed frame with the agent on its corner,
 *  and the answers inside it. */
function Context({ progress, index }: Drawn & { index: number }) {
  const x = KEEP.xs[index];
  const shown = useAppear(progress, keeping(index), keeping(index) + 0.08);
  const rows = useAppear(progress, filling(index, 0), filling(index, 2));
  const spin = useTransform(
    progress,
    (p) => 90 * ease(span(p, keeping(index), keeping(index) + 0.2)),
  );
  const still = useTransform(progress, () => 0);
  return (
    <motion.g style={{ opacity: shown }}>
      <rect
        x={x}
        y={KEEP.y}
        width={KEEP.width}
        height={KEEP.height}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
      />
      <motion.g fill={GREY} fillOpacity={0.6} style={{ opacity: rows }}>
        {[0, 1, 2].map((row) => (
          <rect
            key={row}
            x={x + 0.7}
            y={KEEP.y + 1.9 + row * 0.85}
            width={KEEP.width - 1.4}
            height={0.42}
          />
        ))}
      </motion.g>
      <g transform={`translate(${x} ${KEEP.y})`}>
        <Spark r={0.95} spin={spin} dizzy={still} />
      </g>
    </motion.g>
  );
}

/** Datasets: a small file for every workflow that ran. */
const DATASET = { width: 1.7, height: 2.2, fold: 0.45 };
const DATASETS = [
  { x: 0.1, y: 0.1 },
  { x: 2.2, y: 0.1 },
  { x: 1.15, y: 2.7 },
];

function Dataset({
  progress,
  index,
  nth,
}: Drawn & { index: number; nth: number }) {
  const x = KEEP.xs[index] + DATASETS[nth].x;
  const y = KEEP.y + DATASETS[nth].y;
  const from = keeping(index) + nth * 0.05;
  const shown = useAppear(progress, from, from + 0.06);
  return (
    <motion.g style={{ opacity: shown }} stroke={INK} strokeWidth={LINE}>
      <path
        d={`M${x} ${y}H${x + DATASET.width - DATASET.fold}L${x + DATASET.width} ${y + DATASET.fold}V${y + DATASET.height}H${x}Z`}
        fill="#fff"
        strokeLinejoin="round"
      />
      <path
        d={`M${x + 0.35} ${y + 1}h1m-1 0.55h0.7`}
        strokeOpacity={0.5}
        strokeLinecap="round"
      />
    </motion.g>
  );
}

/** A sheet: one table, and a row for every answer. */
function Sheet({ progress, index }: Drawn & { index: number }) {
  const shown = useAppear(progress, keeping(index), keeping(index) + 0.08);
  const filled = useTransform(
    progress,
    (p) => 3 * ease(span(p, filling(index, 0), filling(index, 3))),
  );
  return (
    <motion.g style={{ opacity: shown }}>
      <Table
        x={KEEP.xs[index]}
        y={KEEP.y}
        width={KEEP.width}
        rows={KEEP.height}
        filled={filled}
      />
    </motion.g>
  );
}

export function Kept({ progress }: Drawn) {
  return (
    <>
      <Database progress={progress} index={0} />
      <Whose tool="Deepline" index={0} />
      <Context progress={progress} index={1} />
      <Whose tool="Treg" index={1} />
      {DATASETS.map((_, nth) => (
        <Dataset key={nth} progress={progress} index={2} nth={nth} />
      ))}
      <Whose tool="Landbase" index={2} />
      <Sheet progress={progress} index={3} />
      <Whose tool="pipe0" index={3} />
    </>
  );
}

/* ---- 7. Where the teams work ----------------------------------------- */

export const Homes = homes([
  { tool: "Deepline", lat: 40.71, lon: -74.01 }, // New York
  { tool: "Landbase", lat: 37.44, lon: -122.14 }, // Palo Alto
  { tool: "Treg", lat: 32.06, lon: 118.8 }, // Nanjing
  { tool: "Treg", lat: 23.81, lon: 90.41 }, // Dhaka
  { tool: "Treg", lat: -33.87, lon: 151.21 }, // New South Wales
  { tool: "pipe0", lat: 52.52, lon: 13.4 }, // Berlin
]);
