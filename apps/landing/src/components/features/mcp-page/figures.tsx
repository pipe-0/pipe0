import { motion, useTransform } from "motion/react";
import { Fragment, useId } from "react";
import {
  Cell,
  course,
  Outline,
  Resting,
  Ruled,
  Runner,
  Sheet,
  STEP,
  when,
  type Block,
  type Drawn,
  type Pt,
} from "@/components/charts/drafting";
import {
  clamp01,
  ease,
  GREY,
  Hatch,
  INDIGO,
  INK,
  LINE,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";

/**
 * The figures on /mcp (drafting rules: components/charts/drafting.tsx). They
 * name no tool: the page compares kinds of tool, and the brands are on the
 * compare pages. In every one of them the block in ink is the agent's
 * context, and the spark in it is the agent.
 */

/* ---- Table-based tools ------------------------------------------------- */

/* The table stands outside the agent's context. The agent goes over and
   back along the table's own rows, one row a trip, and is not through it
   when it is worn out. */

const NEAR: Block = { x: 2, y: 2, w: 8, h: 12 };
const FAR: Block = { x: 14, y: 2, w: 12, h: 12 };
/** How far into the table each trip goes: 14 is its edge. */
const REACH = [22, 18, 26, 22, 18, 22];
const trips = course([
  [4, 3],
  ...REACH.flatMap((x, i): Pt[] => {
    const y = 3 + i * 2;
    return i < REACH.length - 1
      ? [
          [x, y],
          [x, y + 1],
          [4, y + 1],
          [4, y + 2],
        ]
      : [
          [x, y],
          [4, y],
        ];
  }),
]);

export function TableTool() {
  const id = useId();
  return (
    <Sheet
      w={28}
      h={16}
      seconds={8}
      words={[
        ["context", 2, 14],
        ["table", 14, 14],
      ]}
      shows="A table stands outside the agent's context. The agent goes back and forth along its rows, reading a part of it on every trip, and ends up dizzy."
    >
      {(progress) => (
        <>
          <defs>
            <Hatch id={id} colour={GREY} />
          </defs>
          <Outline {...NEAR} />
          <Outline {...FAR} colour={GREY} />
          {REACH.flatMap((reach, i) =>
            [14, 18, 22]
              .filter((x) => x < reach)
              .map((x) => (
                <Cell
                  key={`${i} ${x}`}
                  progress={progress}
                  at={when(trips, i * 4 + 1)}
                  x={x}
                  y={2 + i * 2}
                  w={STEP}
                  h={2}
                  fill={`url(#${id})`}
                  opacity={0.55}
                />
              )),
          )}
          <Ruled {...FAR} row={2} colour={GREY} weight={1.4} />
          <Runner progress={progress} way={trips} tires colour={INK} />
        </>
      )}
    </Sheet>
  );
}

/* ---- Proxy-based tools ------------------------------------------------- */

/* Four tools in the corners, each with an answer of its own shape. The agent
   fetches one after the other, and they end up in its context side by side,
   fitting nothing. */

const MIDDLE: Block = { x: 10, y: 2, w: 8, h: 12 };
const corners: Block[] = [
  { x: 2, y: 2, w: 4, h: 4 },
  { x: 22, y: 2, w: 4, h: 4 },
  { x: 22, y: 10, w: 4, h: 4 },
  { x: 2, y: 10, w: 4, h: 4 },
];
/** Out along one line, home along the line two cells on. The answer is put
 *  down between the two. */
const errand = (i: number): Pt[] => {
  const left = i === 0 || i === 3;
  const top = i < 2;
  const x = left ? 6 : 22;
  const out = top ? 3 : 13;
  const home = top ? 5 : 11;
  return [
    [14, out],
    [x, out],
    [x, home],
    [14, home],
    [14, 8],
  ];
};
const errands = course([[14, 8], ...corners.flatMap((_, i) => errand(i))]);

/** The four shapes an answer comes in, two cells across. */
const shapes = [
  "M0 -0.8a0.8 0.8 0 1 1 0 1.6a0.8 0.8 0 1 1 0 -1.6z",
  "M0 -1L1 1H-1z",
  "M-1 -0.5H1V0.5H-1z",
  "M0 -1L1 0L0 1L-1 0z",
];

function Shape({
  progress,
  i,
  x,
  y,
  at,
  until,
}: Drawn & { i: number; x: number; y: number; at: number; until?: number }) {
  const opacity = useTransform(progress, (p) =>
    until ? 1 - 0.75 * ease(span(p, at, at + 0.02)) : ease(span(p, at, at + 0.02)),
  );
  return (
    <motion.path
      d={shapes[i]}
      transform={`translate(${x} ${y})`}
      fill="#fff"
      stroke={INK}
      strokeWidth={LINE * 1.2}
      strokeLinejoin="round"
      style={{ opacity }}
    />
  );
}

/** Where each answer is put down, inside the context. */
const put: Pt[] = [
  [12, 4],
  [16, 4],
  [16, 12],
  [12, 12],
];

export function ProxyTool() {
  return (
    <Sheet
      w={28}
      h={16}
      seconds={8}
      words={[
        ["context", 10, 14],
        ["tools", 2, 14],
      ]}
      shows="Four tools stand around the agent's context, each with an answer of a different shape. The agent fetches them one at a time, and the shapes lie in its context without fitting together. It ends up dizzy."
    >
      {(progress) => (
        <>
          {corners.map((c, i) => (
            <Fragment key={i}>
              <Outline {...c} colour={GREY} />
              <Shape
                progress={progress}
                i={i}
                x={c.x + 2}
                y={c.y + 2}
                at={when(errands, i * 5 + 3)}
                until={1}
              />
            </Fragment>
          ))}
          <Outline {...MIDDLE} />
          <Runner progress={progress} way={errands} tires colour={GREY} weight={1.2} />
          {put.map(([x, y], i) => (
            <Shape
              key={i}
              progress={progress}
              i={i}
              x={x}
              y={y}
              at={when(errands, i * 5 + 4)}
            />
          ))}
        </>
      )}
    </Sheet>
  );
}

/* ---- pipe0 ------------------------------------------------------------- */

/* The contract is a row of five cells in the agent's context, one for each
   column of the data under it. The agent steps along the row. With every
   cell it sets, the whole column follows. It never goes down there. */

const ROW: Block = { x: 6, y: 2, w: 20, h: 4 };
const DATA: Block = { x: 6, y: 10, w: 20, h: 12 };
const along = course([
  [4, 4],
  [8, 4],
  [12, 4],
  [16, 4],
  [20, 4],
  [24, 4],
]);

/** The agent is there before the last column is, so that has time to fill. */
const ARRIVED = 0.82;

export function Contract({ className }: { className?: string }) {
  return (
    <Sheet
      w={28}
      h={24}
      seconds={2.6}
      className={className}
      words={[
        ["contract", 6, 1],
        ["data", 6, 22],
      ]}
      shows="The agent steps along a short row of cells, the contract, which stands in its context. Under the row is a large table of data. With every cell the agent sets in the contract, the whole column under it is filled at once. The agent never goes to the data."
    >
      {(progress) => (
        <>
          <Outline x={2} y={2} w={24} h={4} />
          <Outline {...DATA} colour={INDIGO} weight={1} />
          {[0, 1, 2, 3, 4].map((c) => {
            const at = when(along, c + 1, ARRIVED) - 0.03;
            return (
              <Fragment key={c}>
                <Cell progress={progress} at={at} x={ROW.x + c * STEP} y={ROW.y} w={STEP} h={STEP} fill={INDIGO} opacity={0.14} />
                <Drop progress={progress} at={at} x={ROW.x + c * STEP + 2} />
                {Array.from({ length: DATA.h }, (_, r) => (
                  <Cell
                    key={r}
                    progress={progress}
                    at={at + 0.05 + r * 0.004}
                    x={DATA.x + c * STEP}
                    y={DATA.y + r}
                    w={STEP}
                    h={1}
                    fill={INDIGO}
                    opacity={c % 2 ? 0.55 : 0.85}
                    stroke="#fff"
                  />
                ))}
              </Fragment>
            );
          })}
          <Ruled {...DATA} colour={INDIGO} weight={0.8} />
          <Ruled {...ROW} row={STEP} colour={INDIGO} weight={1.4} />
          <Runner progress={progress} way={along} colour={INDIGO} weight={1.8} end={ARRIVED} />
        </>
      )}
    </Sheet>
  );
}

/** The line from a cell of the contract down to its column. */
function Drop({ progress, at, x }: Drawn & { at: number; x: number }) {
  const drawn = useAppear(progress, at, at + 0.05);
  return (
    <motion.path
      d={`M${x} 6V10`}
      stroke={INDIGO}
      strokeWidth={LINE * 1.4}
      style={{ pathLength: drawn }}
    />
  );
}

/* ---- Lists that grow --------------------------------------------------- */

/* The same list, on both sides, growing first long and then wide. Its cells
   are four of the paper's across and two high. */

/** The cells in the order they appear: the first two columns downwards,
 *  then one column after another. */
const growth = (cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    const t =
      col < 2
        ? (row / rows) * 0.55
        : 0.58 + ((col - 2 + row / rows) / Math.max(1, cols - 2)) * 0.42;
    return { col, row, at: 0.05 + 0.86 * clamp01(t) };
  });

const FITS: Block = { x: 2, y: 2, w: 12, h: 8 };

function Overflow({ progress }: Drawn) {
  const id = useId();
  const dizzy = useTransform(progress, (p) => ease(span(p, 0.32, 0.46)));
  return (
    <>
      <defs>
        <Hatch id={id} colour={GREY} />
      </defs>
      <Outline {...FITS} />
      {growth(5, 8).map(({ col, row, at }) => {
        const x = 6 + col * STEP;
        const y = 2 + row * 2;
        const fits = x + STEP <= FITS.x + FITS.w && y + 2 <= FITS.y + FITS.h;
        return fits ? (
          <Cell key={`${col} ${row}`} progress={progress} at={at} x={x} y={y} w={STEP} h={2} fill={`url(#${id})`} stroke={GREY} />
        ) : (
          <Lost key={`${col} ${row}`} progress={progress} at={at} x={x} y={y} />
        );
      })}
      <rect x={FITS.x} y={FITS.y} width={FITS.w} height={FITS.h} stroke={INK} strokeWidth={LINE * 1.4} />
      <Resting progress={progress} x={4} y={6} dizzy={dizzy} />
    </>
  );
}

/** A cell with no room: its corners, and nothing in it. */
function Lost({ progress, at, x, y }: Drawn & { at: number; x: number; y: number }) {
  const opacity = useAppear(progress, at, at + 0.04);
  return (
    <motion.rect
      x={x}
      y={y}
      width={STEP}
      height={2}
      stroke={GREY}
      strokeWidth={LINE}
      strokeDasharray="0.5 0.5"
      strokeDashoffset={0.25}
      style={{ opacity }}
    />
  );
}

export function Overflows() {
  return (
    <Sheet
      w={28}
      h={20}
      seconds={5}
      words={[["context", 2, 10]]}
      shows="A list stands in the agent's context. It gets longer until it runs out of the bottom, and wider until it runs out of the side. What is outside does not count, and the agent is dizzy."
    >
      {(progress) => <Overflow progress={progress} />}
    </Sheet>
  );
}

const HOLDS: Block = { x: 2, y: 2, w: 8, h: 8 };
/** The list in small: four of the paper's cells each way. */
const SMALL: Block = { x: 6, y: 2, w: 4, h: 4 };

export function Models() {
  return (
    <Sheet
      w={28}
      h={20}
      seconds={5}
      words={[["context", 2, 10]]}
      shows="The agent's context holds the list in small. The list itself stands outside and gets longer and wider, past the edges of the paper. The context stays as it was, and the agent is fine."
    >
      {(progress) => (
        <>
          <Outline {...HOLDS} />
          {growth(4, 9).map(({ col, row, at }) => (
            <Cell
              key={`${col} ${row}`}
              progress={progress}
              at={at}
              x={14 + col * STEP}
              y={2 + row * 2}
              w={STEP}
              h={2}
              fill={INDIGO}
              opacity={col % 2 ? 0.55 : 0.85}
              stroke="#fff"
            />
          ))}
          <rect x={SMALL.x} y={SMALL.y} width={SMALL.w} height={SMALL.h} fill={INDIGO} fillOpacity={0.14} />
          <Ruled {...SMALL} col={1} colour={INDIGO} />
          <rect x={SMALL.x} y={SMALL.y} width={SMALL.w} height={SMALL.h} stroke={INDIGO} strokeWidth={LINE * 1.4} />
          <path d="M10 4H14" stroke={INDIGO} strokeWidth={LINE * 1.8} />
          <Resting progress={progress} x={4} y={8} />
        </>
      )}
    </Sheet>
  );
}

/* ---- Here and there ---------------------------------------------------- */

/* One table, in two places. It slides out of the agent's context along the
   paper's lines and becomes the first rows of a sheet in the cloud, where
   things that happen write more of them. */

const HERE: Block = { x: 2, y: 2, w: 20, h: 12 };
const FROM: Block = { x: 10, y: 6, w: 8, h: 4 };
const THERE: Block = { x: 34, y: 2, w: 8, h: 12 };

function TableRow({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x} y={y} width={STEP} height={1} fill={INDIGO} fillOpacity={0.85} stroke="#fff" strokeWidth={LINE} />
      <rect x={x + STEP} y={y} width={STEP} height={1} fill={INDIGO} fillOpacity={0.55} stroke="#fff" strokeWidth={LINE} />
    </>
  );
}

const SOURCES = [4, 8, 12];

function Moving({ progress }: Drawn) {
  // Across first, then up: it keeps to the lines.
  const x = useTransform(progress, (p) => (THERE.x - FROM.x) * ease(span(p, 0.1, 0.36)));
  const y = useTransform(progress, (p) => (THERE.y - FROM.y) * ease(span(p, 0.36, 0.46)));
  return (
    <>
      <Outline {...HERE} />
      <path d={`M${HERE.x + HERE.w} 8H${THERE.x}`} stroke={GREY} strokeWidth={LINE} strokeDasharray="0.5 0.5" strokeDashoffset={0.25} />
      <Outline {...THERE} colour={INDIGO} />
      <Ruled {...THERE} colour={INDIGO} weight={0.8} />
      <rect x={FROM.x} y={FROM.y} width={FROM.w} height={FROM.h} stroke={GREY} strokeWidth={LINE} strokeDasharray="0.5 0.5" strokeDashoffset={0.25} />
      {SOURCES.map((source) => (
        <path key={source} d={`M42 ${source}H46`} stroke={INDIGO} strokeWidth={LINE * 1.4} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Written
          key={i}
          progress={progress}
          from={0.48 + i * 0.055}
          source={SOURCES[i % 3]}
          row={THERE.y + 4 + i}
        />
      ))}
      <motion.g style={{ x, y }}>
        {[0, 1, 2, 3].map((i) => (
          <TableRow key={i} x={FROM.x} y={FROM.y + i} />
        ))}
      </motion.g>
      <Resting progress={progress} x={6} y={8} />
    </>
  );
}

/** Something arrives along a source's line, and is a row. */
function Written({
  progress,
  from,
  source,
  row,
}: Drawn & { from: number; source: number; row: number }) {
  const cx = useTransform(progress, (p) => 46 - 4 * ease(span(p, from, from + 0.07)));
  const dot = useTransform(progress, (p) => (p > from && p < from + 0.07 ? 1 : 0));
  const there = useAppear(progress, from + 0.06, from + 0.1);
  return (
    <>
      <motion.circle cy={source} r={0.34} fill={INDIGO} cx={cx} style={{ opacity: dot }} />
      <motion.g style={{ opacity: there }}>
        <TableRow x={THERE.x} y={row} />
      </motion.g>
    </>
  );
}

export function Cloud() {
  return (
    <Sheet
      w={56}
      h={16}
      seconds={5}
      words={[
        ["webhooks", 46.4, 3.5],
        ["signals", 46.4, 7.5],
        ["schedules", 46.4, 11.5],
      ]}
      shows="A table slides out of the agent's context and becomes the first rows of a sheet in the cloud. There, webhooks, signals and schedules write more rows under it."
    >
      {(progress) => <Moving progress={progress} />}
    </Sheet>
  );
}
