import { motion, useTransform } from "motion/react";
import {
  APP,
  BANDS,
  homes,
  Opened,
  POINTER,
  prices,
  returned,
  Shell,
  trips,
  WHOSE,
  WINDOW,
  type Drawn,
} from "@/components/features/alternatives/story";
import {
  ease,
  easeOut,
  GREY,
  INK,
  LINE,
  span,
  Stamp,
  useAppear,
} from "@/components/features/compare/blueprint";

/**
 * The drawings of the Bitscale alternatives page, one for each chapter of
 * its story (story.tsx): where an enrichment is built, how many calls an
 * agent makes, what the providers in its waterfall found in our test, what
 * a month's list costs and where the teams work.
 */

/* ---- 1. Where an enrichment is built --------------------------------- */

/* On Bitscale a person builds a grid in the browser: the pointer goes to
   the next column, and the column fills down. On Deepline there is the
   agent's window, and where an app would stand an empty dashed frame. On
   pipe0 the agent's window and a sheet a person opens. */
const GRID = { x: 9, cols: 4, col: 2.4, row: 0.6, rows: 5 };
/** When the nth column is added, and how long it takes to fill. */
const added = (nth: number) => 0.06 + nth * 0.09;
const FILLING = 0.07;

function Grid({ progress }: Drawn) {
  const y = BANDS[0];
  const top = y - (GRID.rows * GRID.row) / 2;
  const width = GRID.cols * GRID.col;
  const height = GRID.rows * GRID.row;
  let lines = "";
  for (let r = 1; r < GRID.rows; r++)
    lines += `M${GRID.x} ${top + r * GRID.row}H${GRID.x + width}`;
  for (let c = 1; c < GRID.cols; c++)
    lines += `M${GRID.x + c * GRID.col} ${top}V${top + height}`;
  return (
    <>
      <Stamp tool="Bitscale" x={WHOSE} y={y} />
      <rect x={GRID.x} y={top} width={width} height={height} fill="#fff" />
      <rect
        x={GRID.x}
        y={top}
        width={width}
        height={GRID.row}
        fill={INK}
        fillOpacity={0.18}
      />
      {Array.from({ length: GRID.cols }, (_, nth) => (
        <Column key={nth} progress={progress} nth={nth} top={top} />
      ))}
      <path d={lines} stroke={INK} strokeOpacity={0.45} strokeWidth={LINE} />
      <rect
        x={GRID.x}
        y={top}
        width={width}
        height={height}
        stroke={INK}
        strokeWidth={LINE}
      />
      <Hand progress={progress} top={top} />
    </>
  );
}

/** One column of the grid: a step, filled down the rows once it is added. */
function Column({
  progress,
  nth,
  top,
}: Drawn & { nth: number; top: number }) {
  const from = added(nth) + 0.03;
  const height = useTransform(
    progress,
    (p) => (GRID.rows - 1) * GRID.row * ease(span(p, from, from + FILLING)),
  );
  return (
    <motion.rect
      x={GRID.x + nth * GRID.col}
      y={top + GRID.row}
      width={GRID.col}
      height={height}
      fill={INK}
      fillOpacity={0.12}
    />
  );
}

/** The person's pointer, going from one column's head to the next. */
function Hand({ progress, top }: Drawn & { top: number }) {
  const head = (nth: number) => GRID.x + (nth + 0.55) * GRID.col;
  const x = useTransform(progress, (p) => {
    let at = head(0) + 1.6;
    for (let nth = 0; nth < GRID.cols; nth++) {
      const t = easeOut(span(p, added(nth) - 0.04, added(nth)));
      at = at + (head(nth) - at) * t;
    }
    return at;
  });
  const shown = useAppear(progress, 0.02, 0.05);
  const gone = useAppear(progress, added(GRID.cols - 1) + 0.1, added(GRID.cols - 1) + 0.14);
  const opacity = useTransform([shown, gone], ([a, b]: number[]) => a * (1 - b));
  return (
    <motion.path
      d={POINTER}
      fill="#fff"
      stroke={INK}
      strokeWidth={LINE}
      strokeLinejoin="round"
      style={{ x, y: top + GRID.row * 0.4, opacity }}
    />
  );
}

export function Built({ progress }: Drawn) {
  const missing = useAppear(progress, 0.5, 0.58);
  return (
    <>
      <Grid progress={progress} />
      <Shell progress={progress} tool="Deepline" y={BANDS[1]} from={0.42} />
      <motion.rect
        x={APP.x}
        y={BANDS[1] - WINDOW.height / 2}
        width={APP.width}
        height={WINDOW.height}
        fill="var(--well)"
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
        style={{ opacity: missing }}
      />
      <Shell progress={progress} tool="pipe0" y={BANDS[2]} from={0.56} />
      <Opened progress={progress} y={BANDS[2]} from={0.6} />
    </>
  );
}

/* ---- 2. How many calls a job takes ----------------------------------- */

/* The calls in each tool's own guide to a job of several steps. Bitscale:
   create a grid, add a column, add the rows, run the grid, read the rows.
   Floqer: create a workflow, add its inputs, add an action, configure it,
   add the rows, run, read the rows. pipe0: one request. */
export const Calls = trips([
  { tool: "Bitscale", calls: 5 },
  { tool: "Floqer", calls: 7 },
  { tool: "pipe0", calls: 1 },
]);

/* ---- 3. What the providers found ------------------------------------- */

/* Our benchmark's mobile numbers for 150 LinkedIn profiles. The rows are
   what the providers a tool's phone waterfall carries found together,
   among the eight we tested: Bitscale's Forager, Prospeo and LeadMagic;
   Floqer's the same three and Wiza; pipe0's default waterfall of Wiza,
   Surfe and Crustdata. */
export const Providers = returned(
  [
    { tool: "Bitscale", found: 97 },
    { tool: "Floqer", found: 119 },
    { tool: "pipe0", found: 145 },
  ],
  150,
);

/* ---- 4. What a month's list costs ------------------------------------ */

/* 2,000 contacts a month, each with a work email and a mobile number, in
   dollars, from the Clay alternatives calculator (lib/pricing). */
export const Prices = prices([
  { tool: "Bitscale", cost: 349 },
  { tool: "Clay", cost: 640 },
  { tool: "Floqer", cost: 176 },
  { tool: "Deepline", cost: 404 },
  { tool: "pipe0", cost: 149 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

/* Clay's and Deepline's New York stand too close to Floqer's Toronto at
   this scale; the chapter says where they work in words. */
export const Homes = homes([
  { tool: "Bitscale", lat: 28.46, lon: 77.03 }, // Gurgaon
  { tool: "Floqer", lat: 43.65, lon: -79.38 }, // Toronto
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
  { tool: "pipe0", lat: 37.77, lon: -122.42 }, // San Francisco
]);
