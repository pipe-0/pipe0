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

/* ---- One database: every lookup asks the same data ------------------------ */

const LOOKUPS = [
  { y: 6, found: true },
  { y: 8, found: false },
  { y: 10, found: true },
];
const STORE = { left: 16.5, right: 20.5, top: 5.6, bottom: 10.4 };

/** A record asks the database and comes back with an answer, or without. */
function Lookup({
  progress,
  index,
}: Drawn & { index: number }) {
  const { y, found } = LOOKUPS[index];
  const from = 0.04 + index * 0.3;
  const x = useTransform(
    progress,
    [from, from + 0.13, from + 0.15, from + 0.28],
    [11.5, STORE.left, STORE.left, 11.5],
  );
  const moving = useTransform(progress, (p) =>
    p > from && p < from + 0.28 ? 1 : 0,
  );
  const back = useAppear(progress, from + 0.27, from + 0.31);
  return (
    <>
      <path d={`M11.5 ${y}H${STORE.left}`} {...wire} />
      <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      <rect x={8.5} y={y - 0.55} width={3} height={1.1} {...sheet} />
      {found ? (
        <motion.rect
          x={8.5}
          y={y - 0.55}
          width={3}
          height={1.1}
          {...tint}
          style={{ opacity: back }}
        />
      ) : (
        <motion.path
          d={`M9.3 ${y}H10.7`}
          {...ruled}
          style={{ opacity: back }}
        />
      )}
    </>
  );
}

const { left, right, top, bottom } = STORE;
const rx = (right - left) / 2;

const Database: StripArt = ({ progress }) => (
  <>
    {LOOKUPS.map((_, index) => (
      <Lookup key={index} progress={progress} index={index} />
    ))}
    <path
      d={`M${left} ${top}V${bottom}A${rx} 0.6 0 0 0 ${right} ${bottom}V${top}`}
      {...sheet}
    />
    <path
      d={`M${left} ${top}A${rx} 0.6 0 0 1 ${right} ${top}A${rx} 0.6 0 0 1 ${left} ${top}`}
      {...sheet}
    />
  </>
);

/* ---- Embedded waterfall: a contact in, an answer out, the chain unseen ---- */

const BOX = { left: 11.5, right: 16.5, top: 5.5, bottom: 10.5, y: 8 };

const Embedded: StripArt = ({ progress }) => {
  const into = useTransform(progress, [0.05, 0.28], [9.5, BOX.left]);
  const going = useTransform(progress, (p) => (p > 0.05 && p < 0.28 ? 1 : 0));
  const busy = useTransform(
    progress,
    (p) => ease(span(p, 0.28, 0.38)) * (1 - ease(span(p, 0.6, 0.7))),
  );
  const out = useTransform(progress, [0.66, 0.86], [BOX.right, 18.5]);
  const coming = useTransform(progress, (p) => (p > 0.66 && p < 0.86 ? 1 : 0));
  const answered = useAppear(progress, 0.85, 0.9);
  return (
    <>
      <path d={`M9.5 ${BOX.y}H${BOX.left}M${BOX.right} ${BOX.y}H18.5`} {...wire} />
      <rect x={6.5} y={BOX.y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.circle cy={BOX.y} r={0.36} fill={INK} style={{ x: into, opacity: going }} />
      <rect
        x={BOX.left}
        y={BOX.top}
        width={BOX.right - BOX.left}
        height={BOX.bottom - BOX.top}
        {...sheet}
      />
      <motion.rect
        x={BOX.left}
        y={BOX.top}
        width={BOX.right - BOX.left}
        height={BOX.bottom - BOX.top}
        {...tint}
        style={{ opacity: busy }}
      />
      {/* The chain is there, but only as a trace: the buyer does not see it. */}
      {providers.map((provider, i) => (
        <path
          key={provider.y}
          d={provider.d}
          transform={`translate(${12.5 + i * 1.5} ${BOX.y}) scale(0.85)`}
          {...ruled}
          fill="none"
          strokeDasharray="2 1.5"
          strokeOpacity={0.5}
        />
      ))}
      <motion.circle cy={BOX.y} r={0.36} fill={INK} style={{ x: out, opacity: coming }} />
      <rect x={18.5} y={BOX.y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.rect
        x={18.5}
        y={BOX.y - 0.55}
        width={3}
        height={1.1}
        {...tint}
        style={{ opacity: answered }}
      />
    </>
  );
};

/* ---- Open waterfall: providers in a row you can see, first answer wins ---- */

const ROW = { y: 8, stops: [11, 14, 17] };

/** A provider on the line: it looks, and the last one answers. */
function Stop({
  progress,
  index,
}: Drawn & { index: number }) {
  const at = [0.25, 0.45, 0.65][index];
  const answers = index === ROW.stops.length - 1;
  const looked = useTransform(
    progress,
    (p) =>
      ease(span(p, at, at + 0.04)) *
      (answers ? 1 : 1 - ease(span(p, at + 0.06, at + 0.1))),
  );
  const shape = providers[index];
  const place = `translate(${ROW.stops[index]} ${ROW.y})`;
  return (
    <>
      <path d={shape.d} transform={place} {...sheet} />
      <motion.path
        d={shape.d}
        transform={place}
        fill={INK}
        fillOpacity={answers ? 0.35 : 0.12}
        style={{ opacity: looked }}
      />
    </>
  );
}

const Open: StripArt = ({ progress }) => {
  const x = useTransform(
    progress,
    [0.05, 0.25, 0.31, 0.45, 0.51, 0.65, 0.71, 0.86],
    [8.5, 11, 11, 14, 14, 17, 17, 19.5],
  );
  const moving = useTransform(progress, (p) => (p > 0.05 && p < 0.86 ? 1 : 0));
  const answered = useAppear(progress, 0.85, 0.9);
  return (
    <>
      <path d={`M8.5 ${ROW.y}H19.5`} {...wire} />
      <rect x={5.5} y={ROW.y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.circle cy={ROW.y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      {ROW.stops.map((_, index) => (
        <Stop key={index} progress={progress} index={index} />
      ))}
      <rect x={19.5} y={ROW.y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.rect
        x={19.5}
        y={ROW.y - 0.55}
        width={3}
        height={1.1}
        {...tint}
        style={{ opacity: answered }}
      />
    </>
  );
};

/* ---- Remote control: a command line, a table on a server, trip by trip ---- */

const REMOTE = { from: 9.5, to: 15.5, y: 8, column: 2, top: 5, row: 1.5 };

/** One round trip along the line: out to the table and back again. */
function Trip({ progress, from }: Drawn & { from: number }) {
  const x = useTransform(progress, (p) => {
    const t = span(p, from, from + 0.2);
    const out = t < 0.45 ? ease(t / 0.45) : t < 0.55 ? 1 : 1 - ease((t - 0.55) / 0.45);
    return REMOTE.from + (REMOTE.to - REMOTE.from) * out;
  });
  const moving = useTransform(progress, (p) =>
    p > from && p < from + 0.2 ? 1 : 0,
  );
  return (
    <motion.circle
      cy={REMOTE.y}
      r={0.36}
      fill={INK}
      style={{ x, opacity: moving }}
    />
  );
}

/** A column of the table on the server, filled from the top. */
function Served({
  progress,
  index,
  from,
  step,
}: Drawn & { index: number; from: number; step: number }) {
  return [0, 1, 2, 3].map((row) => (
    <Filled
      key={row}
      progress={progress}
      x={REMOTE.to + index * REMOTE.column}
      y={REMOTE.top + row * REMOTE.row}
      from={from + row * step}
    />
  ));
}

/** A line of output in the command line. */
function Printed({
  progress,
  from,
  d,
}: Drawn & { from: number; d: string }) {
  const seen = useAppear(progress, from, from + 0.05);
  return <motion.path d={d} {...wire} style={{ opacity: seen }} />;
}

const Remote: StripArt = ({ progress }) => {
  const typed = useAppear(progress, 0.02, 0.06);
  return (
    <>
      <path d={`M${REMOTE.from} ${REMOTE.y}H${REMOTE.to}`} {...wire} />
      {/* The vendor's server, around the table: not on your machine. */}
      <rect
        x={14}
        y={3.75}
        width={9}
        height={8.5}
        {...ruled}
        fill="none"
        strokeDasharray="3 3"
      />
      <rect x={REMOTE.to} y={REMOTE.top} width={6} height={6} fill="#fff" />
      {/* First the rows are handed over, then a run fills the last column
          while the command line waits. */}
      <Served progress={progress} index={0} from={0.14} step={0.025} />
      <Served progress={progress} index={2} from={0.44} step={0.07} />
      <path
        d="M17.5 5V11M19.5 5V11M15.5 6.5H21.5M15.5 8H21.5M15.5 9.5H21.5"
        {...ruled}
      />
      <rect x={REMOTE.to} y={REMOTE.top} width={6} height={6} {...outline} />
      <rect x={5.5} y={5.5} width={4} height={5} {...sheet} />
      <path d="M6.3 6.4L7.1 7L6.3 7.6" {...outline} strokeLinecap="square" />
      <motion.path d="M7.6 7.6H8.6" {...outline} style={{ opacity: typed }} />
      {[0.04, 0.34, 0.68].map((from) => (
        <Trip key={from} progress={progress} from={from} />
      ))}
      <Printed progress={progress} from={0.86} d="M6.3 8.9H8.7" />
      <Printed progress={progress} from={0.89} d="M6.3 9.7H7.9" />
    </>
  );
};

/* ---- Mailbox check: the mail server's answer is the verdict --------------- */

/* The mail server is a rack of four mailboxes. An address asks it whether
   one of them exists, and the answer comes back as the verdict. */
const RACK = { x: 17.5, y: 5, width: 4, slot: 1.5 };
const ASKING = [
  { y: 6, slot: 0, open: false },
  { y: 10, slot: 3, open: true },
];
/* A line of dashes for an answer that does not commit, in pixels, since
   the lines keep their weight at every size. */
const dashed = { ...wire, fill: "none", strokeDasharray: "3 2.5" };

/** An address card whose answer comes in at `at`: it fills when the answer
 *  is yes, or its line turns to dashes when the answer stays open. */
function Answered({
  progress,
  x,
  y,
  at,
  open,
}: Drawn & { x: number; y: number; at: number; open?: boolean }) {
  const answered = useAppear(progress, at, at + 0.05);
  const firm = useTransform(answered, (v) => (open ? 1 - v : 1));
  const card = { x, y: y - 0.55, width: 3, height: 1.1 };
  return (
    <>
      <rect {...card} fill="#fff" />
      {!open && <motion.rect {...card} {...tint} style={{ opacity: answered }} />}
      <motion.rect {...card} {...outline} fill="none" style={{ opacity: firm }} />
      {open && <motion.rect {...card} {...dashed} style={{ opacity: answered }} />}
    </>
  );
}

/** An address asks the server and comes back with what the server said.
 *  The second is on a domain that takes every name: the whole rack says
 *  yes, so the answer stays open. */
function Asked({ progress, index }: Drawn & { index: number }) {
  const { y, slot, open } = ASKING[index];
  const from = 0.04 + index * 0.44;
  const x = useTransform(
    progress,
    [from, from + 0.15, from + 0.2, from + 0.35],
    [9.5, RACK.x, RACK.x, 9.5],
  );
  const moving = useTransform(progress, (p) =>
    p > from && p < from + 0.35 ? 1 : 0,
  );
  const lit = useTransform(
    progress,
    (p) =>
      ease(span(p, from + 0.14, from + 0.18)) *
      (open ? 1 - 0.5 * ease(span(p, from + 0.3, from + 0.4)) : 1),
  );
  return (
    <>
      <path d={`M9.5 ${y}H${RACK.x}`} {...wire} />
      <motion.rect
        x={RACK.x}
        y={open ? RACK.y : RACK.y + slot * RACK.slot}
        width={RACK.width}
        height={open ? RACK.slot * 4 : RACK.slot}
        {...tint}
        style={{ opacity: lit }}
      />
      <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      <Answered progress={progress} x={6.5} y={y} at={from + 0.34} open={open} />
    </>
  );
}

const Mailbox: StripArt = ({ progress }) => (
  <>
    <rect x={RACK.x} y={RACK.y} width={RACK.width} height={RACK.slot * 4} fill="#fff" />
    {ASKING.map((_, index) => (
      <Asked key={index} progress={progress} index={index} />
    ))}
    <path
      d={`M${RACK.x} 6.5H21.5M${RACK.x} 8H21.5M${RACK.x} 9.5H21.5${[5.75, 7.25, 8.75, 10.25]
        .map((y) => `M18.5 ${y}H20.5`)
        .join("")}`}
      {...ruled}
    />
    <rect x={RACK.x} y={RACK.y} width={RACK.width} height={RACK.slot * 4} {...outline} fill="none" />
  </>
);

/* ---- Catch-all resolution: the server's yes, then other evidence ---------- */

/* The address asks the server, which says yes to any name, so the answer
   is open. Then it asks a second source, and the answer settles. */
const SETTLE = {
  times: [0.04, 0.1, 0.14, 0.24, 0.28, 0.36, 0.4, 0.46, 0.5, 0.56, 0.6, 0.7, 0.74, 0.8, 0.84, 0.9],
  xs: [9.5, 12.5, 12.5, 17.5, 17.5, 12.5, 12.5, 9.5, 9.5, 12.5, 12.5, 17.5, 17.5, 12.5, 12.5, 9.5],
  ys: [8, 8, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 8, 8],
};

const Resolution: StripArt = ({ progress }) => {
  const x = useTransform(progress, SETTLE.times, SETTLE.xs);
  const y = useTransform(progress, SETTLE.times, SETTLE.ys);
  const moving = useTransform(progress, (p) =>
    (p > 0.04 && p < 0.46) || (p > 0.5 && p < 0.9) ? 1 : 0,
  );
  const everyone = useTransform(
    progress,
    (p) => ease(span(p, 0.22, 0.27)) * (1 - 0.5 * ease(span(p, 0.3, 0.4))),
  );
  const open = useTransform(
    progress,
    (p) => ease(span(p, 0.44, 0.49)) * (1 - ease(span(p, 0.88, 0.93))),
  );
  const settled = useAppear(progress, 0.88, 0.93);
  const firm = useTransform(open, (v) => 1 - v);
  const found = useAppear(progress, 0.68, 0.74);
  const card = { x: 6.5, y: 7.45, width: 3, height: 1.1 };
  return (
    <>
      <path d="M9.5 8H12.5M12.5 6V10M12.5 6H17.5M12.5 10H17.5" {...wire} />
      {/* The mail server, whose mailboxes all say yes. */}
      <rect x={17.5} y={4.75} width={4} height={2.5} fill="#fff" />
      <motion.rect x={17.5} y={4.75} width={4} height={2.5} {...tint} style={{ opacity: everyone }} />
      <path d="M18.5 4.75V7.25M19.5 4.75V7.25M20.5 4.75V7.25" {...ruled} />
      <rect x={17.5} y={4.75} width={4} height={2.5} {...outline} fill="none" />
      {/* The other evidence: a stack of records, one of which answers. */}
      <rect x={18.2} y={8.05} width={4} height={2.5} {...sheet} />
      <rect x={17.85} y={8.4} width={4} height={2.5} {...sheet} />
      <rect x={17.5} y={8.75} width={4} height={2.5} fill="#fff" />
      <motion.rect x={17.5} y={9.6} width={4} height={0.8} {...tint} style={{ opacity: found }} />
      <path d="M17.5 9.6H21.5M17.5 10.4H21.5" {...ruled} />
      <rect x={17.5} y={8.75} width={4} height={2.5} {...outline} fill="none" />
      <motion.circle r={0.36} fill={INK} style={{ x, y, opacity: moving }} />
      <rect {...card} fill="#fff" />
      <motion.rect {...card} {...tint} style={{ opacity: settled }} />
      <motion.rect {...card} {...outline} fill="none" style={{ opacity: firm }} />
      <motion.rect {...card} {...dashed} style={{ opacity: open }} />
    </>
  );
};

/* ---- Verification inside a finder: found and checked in one go ------------ */

const FINDER = { left: 10.5, right: 15, top: 5.5, bottom: 10.5, gate: 16.85 };

const Finder: StripArt = ({ progress }) => {
  const asked = useTransform(progress, [0.04, 0.18], [8, FINDER.left]);
  const asking = useTransform(progress, (p) => (p > 0.04 && p < 0.18 ? 1 : 0));
  const looked = useTransform(
    progress,
    (p) => ease(span(p, 0.18, 0.24)) * (1 - ease(span(p, 0.32, 0.4))),
  );
  const out = useTransform(
    progress,
    [0.34, 0.46, 0.56, 0.7],
    [FINDER.right, FINDER.gate, FINDER.gate + 0.6, 19.5],
  );
  const going = useTransform(progress, (p) => (p > 0.34 && p < 0.7 ? 1 : 0));
  const checked = useTransform(
    progress,
    (p) => ease(span(p, 0.45, 0.5)) * (1 - ease(span(p, 0.58, 0.66))),
  );
  const landed = useAppear(progress, 0.7, 0.76);
  const ticked = useAppear(progress, 0.76, 0.84);
  const cylinder = { left: 11.75, right: 13.75, top: 6.7, bottom: 9.3, ry: 0.45 };
  const half = (cylinder.right - cylinder.left) / 2;
  return (
    <>
      <path d={`M8 8H${FINDER.left}M${FINDER.right} 8H19.5`} {...wire} />
      {/* The person to find: a card with a portrait at its start. */}
      <rect x={5} y={7.45} width={3} height={1.1} {...sheet} />
      <circle cx={5.6} cy={8} r={0.28} {...ruled} fill="none" />
      <motion.circle cy={8} r={0.36} fill={INK} style={{ x: asked, opacity: asking }} />
      {/* The finder, with its own data inside. */}
      <rect
        x={FINDER.left}
        y={FINDER.top}
        width={FINDER.right - FINDER.left}
        height={FINDER.bottom - FINDER.top}
        {...sheet}
      />
      <path
        d={`M${cylinder.left} ${cylinder.top}V${cylinder.bottom}A${half} ${cylinder.ry} 0 0 0 ${cylinder.right} ${cylinder.bottom}V${cylinder.top}`}
        {...sheet}
      />
      <motion.path
        d={`M${cylinder.left} ${cylinder.top}V${cylinder.bottom}A${half} ${cylinder.ry} 0 0 0 ${cylinder.right} ${cylinder.bottom}V${cylinder.top}Z`}
        {...tint}
        style={{ opacity: looked }}
      />
      <ellipse
        cx={(cylinder.left + cylinder.right) / 2}
        cy={cylinder.top}
        rx={half}
        ry={cylinder.ry}
        {...sheet}
      />
      {/* The check every address passes on its way out. */}
      <rect x={FINDER.gate} y={6} width={0.6} height={4} {...sheet} />
      <motion.rect x={FINDER.gate} y={6} width={0.6} height={4} {...tint} style={{ opacity: checked }} />
      <motion.circle cy={8} r={0.36} fill={INK} style={{ x: out, opacity: going }} />
      <rect x={19.5} y={7.45} width={3} height={1.1} {...sheet} />
      <motion.rect x={19.5} y={7.45} width={3} height={1.1} {...tint} style={{ opacity: landed }} />
      <motion.path
        d="M20.55 8.05L20.9 8.35L21.5 7.7"
        {...outline}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: ticked }}
      />
    </>
  );
};

/* ---- The layers of a stack: source, home, runner, destination ------------ */

/** A dot that moves through `frames` of [when, x, y]. It is there only on
 *  the way. */
function Moving({
  progress,
  frames,
}: Drawn & { frames: [at: number, x: number, y: number][] }) {
  const times = frames.map(([at]) => at);
  const x = useTransform(progress, times, frames.map(([, x]) => x));
  const y = useTransform(progress, times, frames.map(([, , y]) => y));
  const [first, last] = [times[0], times[times.length - 1]];
  const moving = useTransform(progress, (p) => (p > first && p < last ? 1 : 0));
  return <motion.circle r={0.36} fill={INK} style={{ x, y, opacity: moving }} />;
}

/* Source: a record has two cells and asks for a third. The question goes to
   the providers one by one; the first has nothing, the second answers. */
const ASK = { x: 6.5, y: 7.25, cell: 2, height: 1.5, fork: 15.5, at: 17.7 };
const ASKED_END = ASK.x + 3 * ASK.cell;

/** A provider that is asked: it looks, and keeps its tint if it answers. */
function Looked({
  progress,
  index,
  from,
  answers,
}: Drawn & { index: number; from: number; answers?: boolean }) {
  const { d, y } = providers[index];
  const place = `translate(18.5 ${y})`;
  const looked = useTransform(
    progress,
    (p) =>
      ease(span(p, from, from + 0.04)) *
      (answers ? 1 : 1 - ease(span(p, from + 0.08, from + 0.12))),
  );
  return (
    <motion.path
      d={d}
      transform={place}
      fill={INK}
      fillOpacity={answers ? 0.35 : 0.12}
      style={{ opacity: looked }}
    />
  );
}

const Source: StripArt = ({ progress }) => {
  const filled = useAppear(progress, 0.8, 0.86);
  const { x, y, cell, height, fork, at } = ASK;
  return (
    <>
      <path
        d={`M${ASKED_END} 8H${fork}M${fork} 6V10${providers
          .map((provider) => `M${fork} ${provider.y}H${at}`)
          .join("")}`}
        {...wire}
      />
      <Moving
        progress={progress}
        frames={[
          [0.04, ASKED_END, 8],
          [0.12, fork, 8],
          [0.18, fork, 6],
          [0.26, at, 6],
          [0.32, at, 6],
          [0.38, fork, 6],
          [0.44, fork, 8],
          [0.52, at, 8],
          [0.6, at, 8],
          [0.68, fork, 8],
          [0.8, ASKED_END, 8],
        ]}
      />
      {providers.map((provider) => (
        <path
          key={provider.y}
          d={provider.d}
          transform={`translate(18.5 ${provider.y})`}
          {...sheet}
        />
      ))}
      <Looked progress={progress} index={0} from={0.26} />
      <Looked progress={progress} index={1} from={0.52} answers />
      <rect x={x} y={y} width={3 * cell} height={height} fill="#fff" />
      <rect x={x} y={y} width={2 * cell} height={height} {...tint} />
      <motion.rect
        x={x + 2 * cell}
        y={y}
        width={cell}
        height={height}
        {...tint}
        style={{ opacity: filled }}
      />
      <path
        d={`M${x + cell} ${y}v${height}M${x + 2 * cell} ${y}v${height}`}
        {...ruled}
      />
      <rect x={x} y={y} width={3 * cell} height={height} {...outline} />
    </>
  );
};

/* Home: a list that is kept between runs. The first run fills two rows; the
   second adds two more and fills only those. */

/** A row of the list, filled cell by cell from `from`. */
function Kept({ progress, row, from }: Drawn & { row: number; from: number }) {
  return [0, 1, 2, 3].map((column) => (
    <Filled
      key={column}
      progress={progress}
      x={10 + column * TABLE.column}
      y={5 + row * TABLE.row}
      from={from + column * 0.05}
    />
  ));
}

const Home: StripArt = ({ progress }) => {
  const more = useAppear(progress, 0.46, 0.54);
  const closed = useTransform(progress, (p) => 1 - ease(span(p, 0.46, 0.54)));
  const first = useTransform(
    progress,
    (p) => ease(span(p, 0.04, 0.08)) * (1 - ease(span(p, 0.36, 0.42))),
  );
  const second = useTransform(
    progress,
    (p) => ease(span(p, 0.54, 0.58)) * (1 - ease(span(p, 0.88, 0.94))),
  );
  return (
    <>
      <rect x={10} y={5} width={8} height={3} fill="#fff" />
      <Kept progress={progress} row={0} from={0.08} />
      <Kept progress={progress} row={1} from={0.12} />
      <path d="M12 5V8M14 5V8M16 5V8M10 6.5H18" {...ruled} />
      <path d="M10 8V5H18V8" {...edge} />
      <motion.path d="M10 8H18" {...edge} style={{ opacity: closed }} />
      <motion.g style={{ opacity: more }}>
        <rect x={10} y={8} width={8} height={3} fill="#fff" />
        <Kept progress={progress} row={2} from={0.58} />
        <Kept progress={progress} row={3} from={0.62} />
        <path d="M12 8V11M14 8V11M16 8V11M10 8H18M10 9.5H18" {...ruled} />
        <path d="M10 8V11H18V8" {...edge} />
      </motion.g>
      {/* Which rows a run works on, beside them while it runs. */}
      <motion.path d="M8.75 5.2V7.8" {...outline} style={{ opacity: first }} />
      <motion.path d="M8.75 8.2V10.8" {...outline} style={{ opacity: second }} />
    </>
  );
};

/* Runner: four starters, a person, your code, an agent and a clock, start
   the same stored work, one after another. */
const STARTERS = [5.75, 7.25, 8.75, 10.25];
const WORK = { x: 15, y: 6, width: 5.5, height: 4, steps: [16.3, 17.75, 19.2] };
const arrivals = STARTERS.map((_, i) => 0.18 + i * 0.22);

/** A start, from one starter along its line to the work. */
function Begun({ progress, index }: Drawn & { index: number }) {
  const y = STARTERS[index];
  const from = arrivals[index] - 0.14;
  return (
    <>
      <path d={`M9.4 ${y}L${WORK.x} 8`} {...wire} />
      <Moving
        progress={progress}
        frames={[
          [from, 9.4, y],
          [arrivals[index], WORK.x, 8],
        ]}
      />
    </>
  );
}

/** A step of the stored work, which runs each time a start arrives. */
function Step({ progress, index }: Drawn & { index: number }) {
  const opacity = useTransform(progress, (p) =>
    Math.max(
      ...arrivals.map(
        (at) =>
          ease(span(p, at + index * 0.025, at + index * 0.025 + 0.03)) *
          (1 - ease(span(p, at + 0.1, at + 0.14))),
      ),
    ),
  );
  const x = WORK.steps[index];
  return (
    <>
      <rect x={x - 0.45} y={7.55} width={0.9} height={0.9} {...sheet} />
      <motion.rect
        x={x - 0.45}
        y={7.55}
        width={0.9}
        height={0.9}
        fill={INK}
        fillOpacity={0.35}
        style={{ opacity }}
      />
    </>
  );
}

const Runner: StripArt = ({ progress }) => (
  <>
    {STARTERS.map((_, index) => (
      <Begun key={index} progress={progress} index={index} />
    ))}
    {/* A person, code, an agent and a clock. */}
    <circle cx={8.2} cy={5.4} r={0.3} {...sheet} />
    <path d="M7.6 6.35a0.6 0.5 0 0 1 1.2 0" {...outline} fill="none" />
    <path
      d="M7.9 6.8L7.45 7.25L7.9 7.7M8.5 6.8L8.95 7.25L8.5 7.7"
      {...outline}
      fill="none"
    />
    <rect x={7.55} y={8.2} width={1.3} height={1.1} {...sheet} />
    <circle cx={8.2} cy={10.25} r={0.55} {...sheet} />
    <path d="M8.2 9.9V10.25H8.5" {...outline} fill="none" />
    <rect {...WORK} {...sheet} />
    <path d={`M${WORK.x + 0.6} 8H${WORK.x + WORK.width - 0.6}`} {...wire} />
    {WORK.steps.map((_, index) => (
      <Step key={index} progress={progress} index={index} />
    ))}
  </>
);

/* Destination: a finished record is checked against the CRM on its way in.
   The first is already there and its row is updated; the second is new and
   is added. */
const CRM = { x: 15, y: 5, width: 6, height: 6, rows: [5.5, 6.9, 8.3, 9.7] };

const Destination: StripArt = ({ progress }) => {
  const checking = useTransform(
    progress,
    (p) =>
      ease(span(p, 0.16, 0.19)) * (1 - ease(span(p, 0.22, 0.25))) +
      ease(span(p, 0.62, 0.65)) * (1 - ease(span(p, 0.68, 0.71))),
  );
  const updated = useAppear(progress, 0.32, 0.38);
  const added = useAppear(progress, 0.78, 0.84);
  const row = { x: CRM.x + 0.6, width: CRM.width - 1.2, height: 1 };
  return (
    <>
      <path d="M9.5 8H11.9M13.1 8H15" {...wire} />
      {[0.04, 0.5].map((from) => (
        <Moving
          key={from}
          progress={progress}
          frames={[
            [from, 9.5, 8],
            [from + 0.12, 12.5, 8],
            [from + 0.2, 12.5, 8],
            [from + 0.28, 15, 8],
          ]}
        />
      ))}
      <rect x={6.5} y={7.45} width={3} height={1.1} {...sheet} />
      <rect x={6.5} y={7.45} width={3} height={1.1} {...tint} />
      <circle cx={12.5} cy={8} r={0.6} {...sheet} />
      <motion.circle cx={12.5} cy={8} r={0.6} {...tint} style={{ opacity: checking }} />
      <rect x={CRM.x} y={CRM.y} width={CRM.width} height={CRM.height} {...sheet} />
      {CRM.rows.slice(0, 3).map((y) => (
        <rect key={y} x={row.x} y={y} width={row.width} height={row.height} {...sheet} />
      ))}
      <motion.rect
        x={row.x}
        y={CRM.rows[1]}
        width={row.width}
        height={row.height}
        {...tint}
        style={{ opacity: updated }}
      />
      <motion.g style={{ opacity: added }}>
        <rect x={row.x} y={CRM.rows[3]} width={row.width} height={row.height} {...sheet} />
        <rect x={row.x} y={CRM.rows[3]} width={row.width} height={row.height} {...tint} />
      </motion.g>
    </>
  );
};

/* ---- Database with a waterfall: its own data first, outside providers after */

const BACKED = { y: 8, left: 9, right: 12, top: 6.4, bottom: 9.6 };

/** An outside provider after the database: it looks when the record
 *  reaches it, and the one that `answers` stays dark. */
function Outside({
  progress,
  x,
  shape,
  at,
  answers,
}: Drawn & { x: number; shape: string; at: number; answers?: boolean }) {
  const looked = useTransform(
    progress,
    (p) =>
      ease(span(p, at, at + 0.04)) *
      (answers ? 1 : 1 - ease(span(p, at + 0.06, at + 0.1))),
  );
  const place = `translate(${x} ${BACKED.y})`;
  return (
    <>
      <path d={shape} transform={place} {...sheet} />
      <motion.path
        d={shape}
        transform={place}
        fill={INK}
        fillOpacity={answers ? 0.35 : 0.12}
        style={{ opacity: looked }}
      />
    </>
  );
}

const Fallback: StripArt = ({ progress }) => {
  const { y, left, right, top, bottom } = BACKED;
  const r = (right - left) / 2;
  const x = useTransform(
    progress,
    [0.05, 0.18, 0.32, 0.46, 0.52, 0.64, 0.7, 0.86],
    [8, 10.5, 10.5, 15, 15, 17.75, 17.75, 20],
  );
  const moving = useTransform(progress, (p) => (p > 0.05 && p < 0.86 ? 1 : 0));
  const looked = useTransform(
    progress,
    (p) => ease(span(p, 0.2, 0.24)) * (1 - ease(span(p, 0.28, 0.34))),
  );
  const answered = useAppear(progress, 0.85, 0.9);
  return (
    <>
      <path d={`M8 ${y}H20`} {...wire} />
      <rect x={5} y={y - 0.55} width={3} height={1.1} {...sheet} />
      {/* The record goes into the database and out the other side. */}
      <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      <path
        d={`M${left} ${top}V${bottom}A${r} 0.6 0 0 0 ${right} ${bottom}V${top}`}
        {...sheet}
      />
      <path
        d={`M${left} ${top}A${r} 0.6 0 0 1 ${right} ${top}A${r} 0.6 0 0 1 ${left} ${top}`}
        {...sheet}
      />
      <motion.path
        d={`M${left} ${top}V${bottom}A${r} 0.6 0 0 0 ${right} ${bottom}V${top}A${r} 0.6 0 0 1 ${left} ${top}Z`}
        {...tint}
        style={{ opacity: looked }}
      />
      <Outside progress={progress} x={15} shape={providers[0].d} at={0.46} />
      <Outside progress={progress} x={17.75} shape={providers[1].d} at={0.64} answers />
      <rect x={20} y={y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.rect
        x={20}
        y={y - 0.55}
        width={3}
        height={1.1}
        {...tint}
        style={{ opacity: answered }}
      />
    </>
  );
};

/* ---- Routed waterfall: a gateway asks the cheapest provider first ---------- */

/* The providers stand in a row behind the gateway, each over a bar for its
   price, cheapest first. The answer goes back through the gate in the same
   call; the dearest provider is never asked. */
const ROUTE = { y: 8, gate: 9.5, stops: [12.5, 15.5, 18.5], prices: [0.6, 1.2, 1.8] };
const PRICE_FLOOR = 11.2;

const Routed: StripArt = ({ progress }) => {
  const { y, gate, stops, prices } = ROUTE;
  const x = useTransform(
    progress,
    [0.05, 0.25, 0.31, 0.45, 0.52, 0.74],
    [7.5, stops[0], stops[0], stops[1], stops[1], 7.5],
  );
  const moving = useTransform(progress, (p) => (p > 0.05 && p < 0.74 ? 1 : 0));
  const missed = useTransform(
    progress,
    (p) => ease(span(p, 0.25, 0.29)) * (1 - ease(span(p, 0.31, 0.35))),
  );
  const answered = useAppear(progress, 0.45, 0.49);
  const back = useAppear(progress, 0.73, 0.78);
  return (
    <>
      <path d={`M7.5 ${y}H${stops[2]}`} {...wire} />
      <rect x={4.5} y={y - 0.55} width={3} height={1.1} {...sheet} />
      <motion.rect
        x={4.5}
        y={y - 0.55}
        width={3}
        height={1.1}
        {...tint}
        style={{ opacity: back }}
      />
      {stops.map((stop, i) => (
        <rect
          key={stop}
          x={stop - 0.45}
          y={PRICE_FLOOR - prices[i]}
          width={0.9}
          height={prices[i]}
          {...ruled}
          fill="none"
        />
      ))}
      {stops.map((stop, i) => (
        <path
          key={stop}
          d={providers[i].d}
          transform={`translate(${stop} ${y})`}
          {...sheet}
        />
      ))}
      <motion.path
        d={providers[0].d}
        transform={`translate(${stops[0]} ${y})`}
        fill={INK}
        fillOpacity={0.12}
        style={{ opacity: missed }}
      />
      <motion.path
        d={providers[1].d}
        transform={`translate(${stops[1]} ${y})`}
        fill={INK}
        fillOpacity={0.35}
        style={{ opacity: answered }}
      />
      <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      {/* The gateway: a gate one cell thin that every call passes. */}
      <rect x={gate} y={5} width={0.6} height={6} {...sheet} />
    </>
  );
};

/** The drawing of each kind, and what it shows in words. */
export const kindArt = {
  routed: {
    Drawing: Routed,
    shows:
      "A record passes a gateway to providers that stand over bars for their prices, cheapest first. The cheapest has nothing, the next answers, and the answer comes back through the gateway. The dearest is never asked.",
  },
  fallback: {
    Drawing: Fallback,
    shows:
      "A record asks a database first. The database holds nothing for it, so the record goes on to outside providers in a row, and the second one answers.",
  },
  source: {
    Drawing: Source,
    shows:
      "A record has two of its cells and asks for a third. The question goes to providers one by one: the first has nothing, the second answers, and the cell fills.",
  },
  home: {
    Drawing: Home,
    shows:
      "A list kept between runs. The first run fills two rows. The second adds two more and fills only those; the first two stay as they were.",
  },
  runner: {
    Drawing: Runner,
    shows:
      "A person, your code, an agent and a clock each start the same stored work, one after another, and its steps run each time.",
  },
  destination: {
    Drawing: Destination,
    shows:
      "A finished record goes to the CRM and is checked on the way. The first time the person is already there and that row is updated; the second time the person is new and a row is added.",
  },
  mailbox: {
    Drawing: Mailbox,
    shows:
      "Two addresses ask a mail server whether their mailbox exists. The first gets a yes from its own mailbox and is confirmed. The second is on a server where every mailbox says yes, so its answer stays open.",
  },
  resolution: {
    Drawing: Resolution,
    shows:
      "An address asks a mail server that says yes to any name, so its answer is open. It then asks a second source of evidence, which answers, and the address is confirmed.",
  },
  finder: {
    Drawing: Finder,
    shows:
      "A person goes into a finder with its own data. The address it finds passes a check on the way out and lands confirmed.",
  },
  remote: {
    Drawing: Remote,
    shows:
      "A command line on your machine and a table on the vendor's server. Every step is a trip along the line: the rows go over, a run fills a column while the command line waits, and a last trip reads the result.",
  },
  database: {
    Drawing: Database,
    shows:
      "Three records ask one database. Two come back with an answer; the one it does not hold comes back empty.",
  },
  embedded: {
    Drawing: Embedded,
    shows:
      "A contact goes into a closed box and an answer comes out. The providers inside are not shown.",
  },
  open: {
    Drawing: Open,
    shows:
      "A record passes providers in an order you can see. The first two have nothing; the third answers, and the answer lands.",
  },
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
