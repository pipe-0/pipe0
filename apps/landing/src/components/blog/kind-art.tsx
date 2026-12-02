import { motion, useTransform, type MotionValue } from "motion/react";
import {
  ease,
  GREY,
  INDIGO,
  INK,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import type { StripArt } from "@/components/features/compare/versus";

/**
 * How a kind of tool works, as a small drawing for its card
 * (blog/explainers.tsx): the section's figure reduced to its parts, in the
 * lines of the figures. Ink outlines on white, grey for a connection, and
 * indigo only for what pipe0 adds.
 *
 * Each is drawn in cells on a strip of the paper 28 cells by 16, around its
 * middle, and runs from 0 to 1. Its last frame is the drawing at rest.
 */

type Drawn = { progress: MotionValue<number> };

/** The paper's height, in cells. */
export const ROWS = 16;
/** How long a drawing plays, in seconds. */
export const SECONDS = 2.8;

/* The drawings are shown at several sizes: small on a kind's card, larger
   where a section opens. Their lines keep one weight at every size, a
   pixel and a half for an outline. */
const pen = { vectorEffect: "non-scaling-stroke" as const };
export const outline = { stroke: INK, strokeWidth: 1.5, ...pen };
export const sheet = { fill: "#fff", ...outline };
export const ruled = {
  stroke: INK,
  strokeOpacity: 0.45,
  strokeWidth: 0.9,
  ...pen,
};
export const wire = { stroke: GREY, strokeWidth: 1.5, ...pen };
export const tint = { fill: INK, fillOpacity: 0.12 };

/* ---- Table first: one more column, filled cell by cell -------------------- */

const TABLE = { x: 10, y: 5, column: 2, row: 1.5, rows: [0, 1, 2, 3] };

/** A cell that gets its value. `until` is when the next column takes over
 *  and this one is ordinary again. */
function Filled({
  progress,
  x,
  y,
  from,
  until,
}: Drawn & { x: number; y: number; from: number; until?: number }) {
  const opacity = useTransform(
    progress,
    (p) =>
      ease(span(p, from, from + 0.05)) *
      (until === undefined ? 1 : 1 - ease(span(p, until, until + 0.08))),
  );
  return (
    <motion.rect
      x={x}
      y={y}
      width={TABLE.column}
      height={TABLE.row}
      {...tint}
      style={{ opacity }}
    />
  );
}

/* The table's outline is ink and the lines inside it are thin. The right
   edge moves out as columns are added, so it is drawn as the edge of the
   last column: a column's own right edge thins out when the next arrives. */
const edge = { ...outline, strokeLinecap: "square" as const };
const BOTTOM = TABLE.y + TABLE.rows.length * TABLE.row;

/** A column that is added to the table and then filled from the top. */
function Added({
  progress,
  index,
  from,
  until,
}: Drawn & { index: number; from: number; until?: number }) {
  const x = TABLE.x + index * TABLE.column;
  const right = x + TABLE.column;
  const seen = useAppear(progress, from, from + 0.1);
  const last = useTransform(progress, (p) =>
    until === undefined ? 1 : 1 - ease(span(p, until, until + 0.1)),
  );
  return (
    <motion.g style={{ opacity: seen }}>
      <rect
        x={x}
        y={TABLE.y}
        width={TABLE.column}
        height={BOTTOM - TABLE.y}
        fill="#fff"
      />
      {TABLE.rows.map((row) => (
        <Filled
          key={row}
          progress={progress}
          x={x}
          y={TABLE.y + row * TABLE.row}
          from={from + 0.12 + row * 0.06}
          until={until}
        />
      ))}
      <path
        d={
          [1, 2, 3]
            .map((row) => `M${x} ${TABLE.y + row * TABLE.row}h${TABLE.column}`)
            .join("") + `M${x} ${TABLE.y}V${BOTTOM}M${right} ${TABLE.y}V${BOTTOM}`
        }
        {...ruled}
      />
      <path
        d={`M${x} ${TABLE.y}H${right}M${x} ${BOTTOM}H${right}`}
        {...edge}
      />
      <motion.path
        d={`M${right} ${TABLE.y}V${BOTTOM}`}
        {...edge}
        style={{ opacity: last }}
      />
    </motion.g>
  );
}

/** The right edge of the two columns the table starts with: ink until the
 *  first column is added. */
function Start({ progress }: Drawn) {
  const last = useTransform(progress, (p) => 1 - ease(span(p, 0.04, 0.14)));
  return (
    <motion.path d={`M14 ${TABLE.y}V${BOTTOM}`} {...edge} style={{ opacity: last }} />
  );
}

const Table: StripArt = ({ progress }) => (
  <>
    <rect x={10} y={5} width={4} height={6} fill="#fff" />
    <path d="M12 5V11M10 6.5H14M10 8H14M10 9.5H14" {...ruled} />
    <path d="M14 5H10V11H14" {...edge} />
    <Start progress={progress} />
    <Added progress={progress} index={2} from={0.04} until={0.5} />
    <Added progress={progress} index={3} from={0.5} />
  </>
);

/* ---- Agent first: one call after another, each answer its own shape ------- */

const AGENT = { right: 12.5, to: 17.75 };
/* The providers' shapes are the ones the figures use (review/figures.tsx). */
export const providers = [
  { y: 6, d: "M-0.7 0a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0" },
  { y: 8, d: "M0 -0.75L0.8 0.6H-0.8Z" },
  { y: 10, d: "M0 -0.8L0.8 0L0 0.8L-0.8 0Z" },
];

/** A call goes out along its line, the provider answers, the answer comes
 *  back. */
function Call({
  progress,
  provider,
  from,
}: Drawn & { provider: (typeof providers)[number]; from: number }) {
  const at = (p: number) => span(p, from, from + 0.3);
  const x = useTransform(progress, (p) => {
    const t = at(p);
    const out = t < 0.4 ? ease(t / 0.4) : t < 0.6 ? 1 : 1 - ease((t - 0.6) / 0.4);
    return AGENT.right + (AGENT.to - AGENT.right) * out;
  });
  const moving = useTransform(progress, (p) => (at(p) > 0 && at(p) < 1 ? 1 : 0));
  const answering = useTransform(
    progress,
    (p) => ease(span(at(p), 0.32, 0.42)) * (1 - ease(span(at(p), 0.8, 1))),
  );
  const place = `translate(18.5 ${provider.y})`;
  return (
    <>
      <path d={`M${AGENT.right} ${provider.y}H18.5`} {...wire} />
      <motion.circle
        cy={provider.y}
        r={0.36}
        fill={INK}
        style={{ x, opacity: moving }}
      />
      <path d={provider.d} transform={place} {...sheet} />
      <motion.path
        d={provider.d}
        transform={place}
        fill={INK}
        fillOpacity={0.2}
        style={{ opacity: answering }}
      />
    </>
  );
}

const Agent: StripArt = ({ progress }) => (
  <>
    {providers.map((provider, i) => (
      <Call
        key={provider.y}
        progress={progress}
        provider={provider}
        from={0.04 + i * 0.31}
      />
    ))}
    <rect x={8.5} y={5} width={4} height={6} {...sheet} />
  </>
);

/* ---- Workflow first: every record through the steps, into the data -------- */

const FLOW = { y: 8, from: 6.5, to: 17.5 };
const landings = [5.85, 7.45, 9.05];

/** A record runs through the workflow and lands as a row of the data. */
function Record({ progress, index }: Drawn & { index: number }) {
  const from = 0.04 + index * 0.28;
  const x = useTransform(
    progress,
    (p) => FLOW.from + (FLOW.to - FLOW.from) * ease(span(p, from, from + 0.3)),
  );
  const moving = useTransform(progress, (p) =>
    p > from && p < from + 0.3 ? 1 : 0,
  );
  const landed = useAppear(progress, from + 0.29, from + 0.34);
  return (
    <>
      <motion.circle
        cy={FLOW.y}
        r={0.36}
        fill={INK}
        style={{ x, opacity: moving }}
      />
      <motion.rect
        x={18.1}
        y={landings[index]}
        width={2.8}
        height={1.1}
        {...outline}
        {...tint}
        style={{ opacity: landed }}
      />
    </>
  );
}

const Workflow: StripArt = ({ progress }) => (
  <>
    <path d={`M${FLOW.from} ${FLOW.y}H${FLOW.to}`} {...wire} />
    {[8.5, 11.5, 14.5].map((x) => (
      <rect key={x} x={x - 1} y={FLOW.y - 1} width={2} height={2} {...sheet} />
    ))}
    <rect x={17.5} y={5} width={4} height={6} {...sheet} />
    {landings.map((_, index) => (
      <Record key={index} progress={progress} index={index} />
    ))}
  </>
);

/* ---- Universal engine: a cell of the contract, a column of the table ------ */

/** A cell of the contract is set, and the column under it fills. */
function Term({ progress, index }: Drawn & { index: number }) {
  const from = 0.06 + index * 0.22;
  const x = 10 + index * 2;
  const set = useAppear(progress, from, from + 0.06);
  const drawn = useAppear(progress, from + 0.05, from + 0.12);
  const first = useAppear(progress, from + 0.11, from + 0.16);
  const second = useAppear(progress, from + 0.15, from + 0.2);
  return (
    <>
      <motion.rect
        x={x}
        y={5}
        width={2}
        height={1.5}
        fill={INDIGO}
        fillOpacity={0.18}
        style={{ opacity: set }}
      />
      <motion.path
        d={`M${x + 1} 6.5V8`}
        {...outline}
        stroke={INDIGO}
        style={{ opacity: drawn }}
      />
      {[first, second].map((opacity, row) => (
        <motion.rect
          key={row}
          x={x}
          y={8 + row * 1.5}
          width={2}
          height={1.5}
          fill={INDIGO}
          fillOpacity={0.08}
          style={{ opacity }}
        />
      ))}
    </>
  );
}

const Engine: StripArt = ({ progress }) => (
  <>
    <rect x={10} y={5} width={8} height={1.5} fill="#fff" />
    <rect x={10} y={8} width={8} height={3} fill="#fff" />
    {[0, 1, 2, 3].map((index) => (
      <Term key={index} progress={progress} index={index} />
    ))}
    <path d="M12 5V6.5M14 5V6.5M16 5V6.5" {...ruled} />
    <rect x={10} y={5} width={8} height={1.5} {...outline} />
    <path d="M12 8V11M14 8V11M16 8V11M10 9.5H18" {...ruled} />
    <rect x={10} y={8} width={8} height={3} {...outline} />
  </>
);

/** The drawing of each kind, and what it shows in words. */
export const kindArt = {
  table: {
    Drawing: Table,
    shows: "A table gets one more column, and the column fills cell by cell.",
  },
  agent: {
    Drawing: Agent,
    shows:
      "An agent calls three providers one after another. Each answers in a shape of its own.",
  },
  workflow: {
    Drawing: Workflow,
    shows: "Records run through three steps in a row and land in the data.",
  },
  engine: {
    Drawing: Engine,
    shows:
      "A slim contract over a table. Each cell that is set fills the column under it.",
  },
};
