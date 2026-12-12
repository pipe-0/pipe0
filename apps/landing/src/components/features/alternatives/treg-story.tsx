import { motion, useTransform } from "motion/react";
import {
  homes,
  kinds,
  prices,
  reports,
  returned,
  type Drawn,
} from "@/components/features/alternatives/story";
import { Spark } from "@/components/features/compare/agent-stages";
import {
  ease,
  GREY,
  INK,
  LINE,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";

/**
 * The drawings of the Treg alternatives page, one for each chapter of its
 * story (story.tsx): what Treg is, what its data and its price are like,
 * what happens to a long list, where its team works and what it has been
 * audited for.
 */

/* ---- 1. A gateway ---------------------------------------------------- */

/* The steps of a job, as they come back from each kind of tool. Treg's
   page names Monid beside it: both are gateways. */
export const Kinds = kinds(["Treg", "Monid"]);

/* ---- 2. What a test returned ----------------------------------------- */

/* The same 120 people, asked for a work email. */
export const Returned = returned([
  { tool: "Treg", found: 103, unusable: 8 },
  { tool: "Deepline", found: 74 },
  { tool: "pipe0", found: 101, unusable: 1 },
]);

/* ---- 3. What a result costs ----------------------------------------- */

/* What one usable mobile number cost in our tests, in cents. */
export const Prices = prices([
  { tool: "Treg", cents: 11 },
  { tool: "Deepline", cents: 41 },
  { tool: "pipe0", cents: 14 },
]);

/* ---- 4. A list larger than the agent -------------------------------- */

/* A list, kept in four files of four rows. The agent holds one file's
   worth: its frame fits around one of them, and the rows inside it are the
   only ones in ink. The first rows arrive inside the frame. The rest land
   outside it, and the agent has to move from file to file. */
const FILES = 4;
const KEPT = 4;
const FILE = { x: 3.5, y: 3.7, width: 4.2, height: 4.6, pitch: 5.6, fold: 0.8 };
const LIST_ROW = { inset: 0.65, top: 1.25, pitch: 0.75, height: 0.42 };
/** How far the frame stands off a file. */
const AROUND = 0.45;
/** Where the frame is, counted in files, at a point of the run. It starts
 *  on the first, and has got to the third by the end. */
const held = (p: number) =>
  ease(span(p, 0.58, 0.7)) + ease(span(p, 0.78, 0.9));

function ListFile({ progress, index }: Drawn & { index: number }) {
  const x = FILE.x + index * FILE.pitch;
  // The first rows come one by one; the other files come whole.
  const from = index === 0 ? 0.04 : 0.24 + (index - 1) * 0.09;
  const rows = useAppear(progress, from, from + (index === 0 ? 0.18 : 0.08));
  // A file's page is drawn once its rows are no longer in the frame. The
  // first rows have none until the list has outgrown the frame.
  const page = useAppear(
    progress,
    index === 0 ? 0.46 : from,
    index === 0 ? 0.54 : from + 0.08,
  );
  const inFrame = useTransform(progress, (p) =>
    Math.max(0, 1 - Math.abs(held(p) - index) * 2),
  );
  const lines = Array.from({ length: KEPT }, (_, row) => (
    <rect
      key={row}
      x={x + LIST_ROW.inset}
      y={FILE.y + LIST_ROW.top + row * LIST_ROW.pitch}
      width={FILE.width - LIST_ROW.inset * 2}
      height={LIST_ROW.height}
    />
  ));
  return (
    <>
      <motion.path
        d={`M${x} ${FILE.y}H${x + FILE.width - FILE.fold}L${x + FILE.width} ${FILE.y + FILE.fold}V${FILE.y + FILE.height}H${x}ZM${x + FILE.width - FILE.fold} ${FILE.y}V${FILE.y + FILE.fold}H${x + FILE.width}`}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
        strokeLinejoin="round"
        style={{ opacity: page }}
      />
      <motion.g fill={GREY} fillOpacity={0.45} style={{ opacity: rows }}>
        {lines}
      </motion.g>
      <motion.g fill={INK} style={{ opacity: inFrame }}>
        <motion.g style={{ opacity: rows }}>{lines}</motion.g>
      </motion.g>
    </>
  );
}

export function Outgrown({ progress }: Drawn) {
  const shown = useAppear(progress, 0, 0.05);
  const x = useTransform(progress, (p) => held(p) * FILE.pitch);
  const spin = useTransform(progress, (p) => held(p) * 240);
  const dizzy = useAppear(progress, 0.88, 0.97);
  return (
    <>
      {Array.from({ length: FILES }, (_, index) => (
        <ListFile key={index} progress={progress} index={index} />
      ))}
      <motion.g style={{ x, opacity: shown }}>
        <rect
          x={FILE.x - AROUND}
          y={FILE.y - AROUND}
          width={FILE.width + AROUND * 2}
          height={FILE.height + AROUND * 2}
          fill="none"
          stroke={INK}
          strokeWidth={LINE * 1.6}
        />
        {/* The agent rides on the frame's corner. */}
        <g transform={`translate(${FILE.x - AROUND} ${FILE.y - AROUND})`}>
          <Spark r={1.15} spin={spin} dizzy={dizzy} />
        </g>
      </motion.g>
    </>
  );
}

/* ---- 5. Where the teams work ----------------------------------------- */

export const Homes = homes([
  { tool: "Treg", lat: 32.06, lon: 118.8 }, // Nanjing
  { tool: "Treg", lat: 23.81, lon: 90.41 }, // Dhaka
  { tool: "Treg", lat: -33.87, lon: 151.21 }, // New South Wales
  { tool: "Monid", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "Deepline", lat: 40.71, lon: -74.01 }, // New York
  { tool: "pipe0", lat: 52.52, lon: 13.4 }, // Berlin
]);

/* ---- 6. The audit ---------------------------------------------------- */

/* Only Deepline's report carries an auditor's seal. */
export const Reports = reports(
  ["Treg", "Monid", "Deepline", "pipe0"],
  ["Deepline"],
);
