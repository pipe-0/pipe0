import { motion, useTransform, type MotionValue } from "motion/react";
import {
  APP,
  BANDS,
  homes,
  inkOf,
  levels,
  Opened,
  prices,
  Shell,
  Table,
  WHOSE,
  WINDOW,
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

/* ---- 1. Where the work is done ---------------------------------------- */

/* What there is to work in. On Deepline: the agent's window, and where an
   app for a person would stand, an empty dashed frame. On pipe0: the
   agent's window and a sheet. The agent fills the sheet and a person opens
   it. */
const DESKS = [3, 9];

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

export const Levels = levels([
  { runs: "asked", by: ["Treg", "Monid"] },
  { runs: "own", by: "Deepline", from: 0.22 },
  { runs: "synced", by: "pipe0", from: 0.58 },
]);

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
  { tool: "Deepline", cost: 41 },
  { tool: "Treg", cost: 11 },
  { tool: "Landbase", cost: 43 },
  { tool: "pipe0", cost: 14 },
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
