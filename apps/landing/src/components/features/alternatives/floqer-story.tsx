import { motion, useTransform } from "motion/react";
import {
  homes,
  KINDS,
  levels,
  Piece,
  prices,
  Table,
  trips,
  WHOSE,
  type Drawn,
} from "@/components/features/alternatives/story";
import {
  ease,
  GREY,
  INDIGO,
  INK,
  LINE,
  span,
  Stamp,
  useAppear,
} from "@/components/features/compare/blueprint";

/**
 * The drawings of the Floqer alternatives page, one for each chapter of
 * its story (story.tsx): where the steps of a job live, how much of a job
 * Floqer runs, how many calls an agent makes, what a month's list costs
 * and where the teams work.
 */

/* ---- 1. Where the steps live ----------------------------------------- */

/* On Floqer the steps are built first, as a chain on a canvas of their
   own, and the table beside it only receives what comes out: a row at a
   time, plain values. On pipe0 the steps are the sheet's columns, and each
   fills down its own column. */
const ROWS = { floqer: 3.2, pipe0: 8.8 };
const CANVAS = { x: 8, width: 8.4, height: 3.6 };
const CHAIN = [9.7, 12.2, 14.7];
const FLAT = { x: 18.6, width: 6.4, row: 0.6, rows: 5 };
/** When the nth step of the chain is set down. */
const set = (nth: number) => 0.05 + nth * 0.06;
/** When the nth row comes out of the chain into the table. */
const out = (nth: number) => 0.3 + nth * 0.08;
const SHEET = { x: 8, width: 16.8, head: 1.5, row: 0.55, rows: 4 };

function Chain({ progress }: Drawn) {
  const y = ROWS.floqer;
  const canvas = useAppear(progress, 0.02, 0.06);
  const joined = useTransform(
    progress,
    (p) => CHAIN[0] + (CHAIN[2] - CHAIN[0]) * ease(span(p, set(0), set(2))),
  );
  return (
    <>
      <Stamp tool="Floqer" x={WHOSE} y={y} />
      <motion.rect
        x={CANVAS.x}
        y={y - CANVAS.height / 2}
        width={CANVAS.width}
        height={CANVAS.height}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
        style={{ opacity: canvas }}
      />
      <motion.line
        x1={CHAIN[0]}
        y1={y}
        x2={joined}
        y2={y}
        stroke={INK}
        strokeWidth={LINE}
      />
      {KINDS.map((kind, nth) => (
        <Step key={kind} progress={progress} nth={nth} />
      ))}
    </>
  );
}

function Step({ progress, nth }: Drawn & { nth: number }) {
  const opacity = useAppear(progress, set(nth), set(nth) + 0.04);
  return (
    <motion.g style={{ x: CHAIN[nth], y: ROWS.floqer, opacity }}>
      <Piece kind={KINDS[nth]} scale={1.1} />
    </motion.g>
  );
}

/** The table beside the chain: rows come out of the chain one at a time,
 *  each whole. */
function Flat({ progress }: Drawn) {
  const y = ROWS.floqer;
  const shown = useAppear(progress, 0.22, 0.28);
  const filled = useTransform(progress, (p) =>
    [0, 1, 2].reduce((n, nth) => n + (p >= out(nth) + 0.05 ? 1 : 0), 0),
  );
  const travel = (p: number) => {
    for (let nth = 0; nth < 3; nth++) {
      const t = span(p, out(nth), out(nth) + 0.05);
      if (t > 0 && t < 1) return t;
    }
    return -1;
  };
  const x = useTransform(progress, (p) => {
    const t = travel(p);
    return CHAIN[2] + 0.9 + (FLAT.x - CHAIN[2] - 0.9) * ease(Math.max(0, t));
  });
  const moving = useTransform(progress, (p) => (travel(p) >= 0 ? 1 : 0));
  return (
    <>
      <motion.line
        x1={CHAIN[2] + 0.9}
        y1={y}
        x2={FLAT.x}
        y2={y}
        stroke={INK}
        strokeOpacity={0.45}
        strokeWidth={LINE}
        style={{ opacity: shown }}
      />
      <motion.g style={{ opacity: shown }}>
        <Table
          x={FLAT.x}
          y={y - (FLAT.rows * FLAT.row) / 2}
          width={FLAT.width}
          rows={FLAT.rows}
          row={FLAT.row}
          colour={INK}
          filled={filled}
        />
      </motion.g>
      <motion.circle cx={x} cy={y} r={0.28} fill={INK} style={{ opacity: moving }} />
    </>
  );
}

/** pipe0's sheet: the steps stand in its head, one a column, and each
 *  fills down its own column. */
function Columns({ progress }: Drawn) {
  const y = ROWS.pipe0;
  const height = SHEET.head + SHEET.rows * SHEET.row;
  const top = y - height / 2;
  const col = SHEET.width / 3;
  const shown = useAppear(progress, 0.58, 0.64);
  let lines = `M${SHEET.x} ${top + SHEET.head}H${SHEET.x + SHEET.width}`;
  for (let r = 1; r < SHEET.rows; r++)
    lines += `M${SHEET.x} ${top + SHEET.head + r * SHEET.row}H${SHEET.x + SHEET.width}`;
  for (let c = 1; c < 3; c++)
    lines += `M${SHEET.x + c * col} ${top}V${top + height}`;
  return (
    <>
      <Stamp tool="pipe0" x={WHOSE} y={y} />
      <motion.g style={{ opacity: shown }}>
        <rect x={SHEET.x} y={top} width={SHEET.width} height={height} fill="#fff" />
        <rect
          x={SHEET.x}
          y={top}
          width={SHEET.width}
          height={SHEET.head}
          fill={INDIGO}
          fillOpacity={0.12}
        />
        {KINDS.map((kind, nth) => (
          <g key={kind}>
            <Down progress={progress} nth={nth} top={top} col={col} />
            <g transform={`translate(${SHEET.x + (nth + 0.5) * col} ${top + SHEET.head / 2})`}>
              <Piece kind={kind} colour={INDIGO} scale={0.8} />
            </g>
          </g>
        ))}
        <path d={lines} stroke={INDIGO} strokeOpacity={0.45} strokeWidth={LINE} />
        <rect
          x={SHEET.x}
          y={top}
          width={SHEET.width}
          height={height}
          stroke={INDIGO}
          strokeWidth={LINE}
        />
      </motion.g>
    </>
  );
}

function Down({
  progress,
  nth,
  top,
  col,
}: Drawn & { nth: number; top: number; col: number }) {
  const from = 0.66 + nth * 0.09;
  const height = useTransform(
    progress,
    (p) => SHEET.rows * SHEET.row * ease(span(p, from, from + 0.08)),
  );
  return (
    <motion.rect
      x={SHEET.x + nth * col}
      y={top + SHEET.head}
      width={col}
      height={height}
      fill={INDIGO}
      fillOpacity={0.1}
    />
  );
}

export function Apart({ progress }: Drawn) {
  return (
    <>
      <Chain progress={progress} />
      <Flat progress={progress} />
      <Columns progress={progress} />
    </>
  );
}

/* ---- 2. How much of a job Floqer runs -------------------------------- */

/* Deepline: every run of a Play leaves a table of its own. Floqer: one
   sheet, and a scheduled run goes over every row again. pipe0: one sheet,
   and the second run adds only the row it does not have yet. */
export const Levels = levels([
  { runs: "own", by: "Deepline", from: 0.04 },
  { runs: "again", by: "Floqer", from: 0.34 },
  { runs: "synced", by: "pipe0", from: 0.64 },
]);

/* ---- 3. How many calls a job takes ----------------------------------- */

/* The calls in each tool's own guide to a job of several steps, as on the
   Bitscale page (bitscale-story.tsx). */
export const Calls = trips([
  { tool: "Floqer", calls: 7 },
  { tool: "Bitscale", calls: 5 },
  { tool: "pipe0", calls: 1 },
]);

/* ---- 4. What a month's list costs ------------------------------------ */

/* 2,000 contacts a month, each with a work email and a mobile number, in
   dollars, from the Clay alternatives calculator (lib/pricing). */
export const Prices = prices([
  { tool: "Floqer", cost: 176 },
  { tool: "Clay", cost: 640 },
  { tool: "Bitscale", cost: 349 },
  { tool: "Deepline", cost: 404 },
  { tool: "pipe0", cost: 149 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

/* Clay's and Deepline's New York stand too close to Toronto at this
   scale; the chapter says where they work in words. */
export const Homes = homes([
  { tool: "Floqer", lat: 43.65, lon: -79.38 }, // Toronto
  { tool: "Bitscale", lat: 28.46, lon: 77.03 }, // Gurgaon
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
  { tool: "pipe0", lat: 37.77, lon: -122.42 }, // San Francisco
]);
