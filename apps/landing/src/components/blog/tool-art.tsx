import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import {
  outline,
  providers,
  ruled,
  sheet,
  tint,
  wire,
} from "@/components/blog/kind-art";
import {
  ease,
  INDIGO,
  INK,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import type { StripArt } from "@/components/features/compare/versus";

/**
 * What sets one tool apart, as a small drawing for its card
 * (blog/explainers.tsx). Each is its kind's drawing (blog/kind-art.tsx)
 * with the one thing the tool adds: the same table, agent, steps and data,
 * in the same lines. Indigo only for what pipe0 adds.
 *
 * Drawn in cells like the kinds' drawings, around the same middle, and run
 * from 0 to 1. The last frame is the drawing at rest.
 */

type Drawn = { progress: MotionValue<number> };
type Point = [x: number, y: number];

/** A part that appears while the run goes from `from` to `to`. With
 *  `until` it goes again from there. */
function Seen({
  progress,
  from,
  to = from + 0.1,
  until,
  children,
}: Drawn & { from: number; to?: number; until?: number; children: ReactNode }) {
  const opacity = useTransform(
    progress,
    (p) =>
      ease(span(p, from, to)) *
      (until === undefined ? 1 : 1 - ease(span(p, until, until + 0.1))),
  );
  return <motion.g style={{ opacity }}>{children}</motion.g>;
}

/** A dot that runs along straight pieces while the run goes from `from`
 *  to `to`. It is there only on the way. */
function Dot({
  progress,
  from,
  to,
  way,
}: Drawn & { from: number; to: number; way: Point[] }) {
  const pieces = way
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - way[i][0], y - way[i][1]));
  const whole = pieces.reduce((sum, piece) => sum + piece, 0);
  const at = (p: number): Point => {
    let left = ease(span(p, from, to)) * whole;
    for (let i = 0; i < pieces.length; i++) {
      if (left <= pieces[i] || i === pieces.length - 1) {
        const share = Math.min(1, left / pieces[i]);
        return [
          way[i][0] + (way[i + 1][0] - way[i][0]) * share,
          way[i][1] + (way[i + 1][1] - way[i][1]) * share,
        ];
      }
      left -= pieces[i];
    }
    return way[0];
  };
  const x = useTransform(progress, (p) => at(p)[0]);
  const y = useTransform(progress, (p) => at(p)[1]);
  const moving = useTransform(progress, (p) => (p > from && p < to ? 1 : 0));
  return <motion.circle r={0.36} fill={INK} style={{ x, y, opacity: moving }} />;
}

/** A table: thin lines between its cells and an ink outline. What is
 *  drawn into its cells (`children`) lies under the lines. */
function Table({
  x,
  y,
  columns,
  rows,
  column = 2,
  row = 1.5,
  children,
}: {
  x: number;
  y: number;
  columns: number;
  rows: number;
  column?: number;
  row?: number;
  children?: ReactNode;
}) {
  const width = columns * column;
  const height = rows * row;
  let inside = "";
  for (let i = 1; i < columns; i++)
    inside += `M${x + i * column} ${y}V${y + height}`;
  for (let i = 1; i < rows; i++) inside += `M${x} ${y + i * row}H${x + width}`;
  const box = { x, y, width, height };
  return (
    <>
      <rect {...box} fill="#fff" />
      {children}
      <path d={inside} {...ruled} />
      <rect {...box} {...outline} />
    </>
  );
}

/** The cells of one column, which get their values from the top down. */
function Fills({
  progress,
  x,
  y,
  rows,
  from,
  column = 2,
  row = 1.5,
  ours,
}: Drawn & {
  x: number;
  y: number;
  rows: number;
  from: number;
  column?: number;
  row?: number;
  /** Filled by pipe0. */
  ours?: boolean;
}) {
  return Array.from({ length: rows }, (_, i) => (
    <Seen key={i} progress={progress} from={from + i * 0.05} to={from + i * 0.05 + 0.06}>
      <rect
        x={x}
        y={y + i * row}
        width={column}
        height={row}
        {...(ours ? { fill: INDIGO, fillOpacity: 0.08 } : tint)}
      />
    </Seen>
  ));
}

/** The agent, as the kinds' drawings have it: a box. */
const agent = { x: 6.5, y: 5, width: 4, height: 6, ...sheet };

/** Data kept somewhere: a box, and in it three rows. */
const kept = [5.85, 7.45, 9.05];
function Rows({ x, width }: { x: number; width: number }) {
  return kept.map((y) => (
    <rect
      key={y}
      x={x}
      y={y}
      width={width}
      height={1.1}
      {...sheet}
    />
  ));
}

/* ---- Table first ----------------------------------------------------------- */

/** pipe0 sheets: the agent holds a small contract, and the table fills. */
const Contract: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H13.5" {...wire} />
    <rect {...agent} />
    <rect x={7.25} y={7.5} width={2.5} height={1} fill="#fff" />
    {[0, 1].map((cell) => (
      <Seen key={cell} progress={progress} from={0.04 + cell * 0.1}>
        <rect
          x={7.25 + cell * 1.25}
          y={7.5}
          width={1.25}
          height={1}
          fill={INDIGO}
          fillOpacity={0.18}
        />
      </Seen>
    ))}
    <path d="M8.5 7.5V8.5" {...ruled} />
    <rect x={7.25} y={7.5} width={2.5} height={1} {...outline} />
    <Table x={13.5} y={5} columns={4} rows={4}>
      {[0, 1, 2, 3].map((column) => (
        <Fills
          key={column}
          progress={progress}
          x={13.5 + column * 2}
          y={5}
          rows={4}
          from={0.42 + column * 0.11}
          ours
        />
      ))}
    </Table>
    <Dot progress={progress} from={0.26} to={0.42} way={[[10.5, 8], [13.5, 8]]} />
  </>
);

/** Clay: a stack of ready-made tables, and the one in front. */
const Templates: StripArt = ({ progress }) => (
  <>
    <Seen progress={progress} from={0.24} to={0.4}>
      <rect x={10.5} y={5} width={8} height={4.5} fill="#fff" {...ruled} strokeWidth={1.5} />
    </Seen>
    <Seen progress={progress} from={0.06} to={0.22}>
      <rect x={9.75} y={5.75} width={8} height={4.5} fill="#fff" {...ruled} strokeWidth={1.5} />
    </Seen>
    <Table x={9} y={6.5} columns={4} rows={3}>
      <Fills progress={progress} x={15} y={6.5} rows={3} from={0.55} />
    </Table>
  </>
);

/** Bitscale: the table stands inside another product. */
const Embedded: StripArt = ({ progress }) => (
  <>
    <rect x={7.5} y={5} width={13} height={6} {...sheet} />
    <path d="M7.5 6.25H20.5M10.5 6.25V11" {...ruled} />
    <path d="M8.25 7.5H9.75M8.25 8.5H9.75M8.25 9.5H9.75" {...wire} />
    <Seen progress={progress} from={0.08} to={0.3}>
      <Table x={11.5} y={7.25} columns={4} rows={3} row={1}>
        <Fills progress={progress} x={17.5} y={7.25} rows={3} row={1} from={0.45} />
      </Table>
    </Seen>
  </>
);

/** Loopster: a database of its own beside the table. */
const Database: StripArt = ({ progress }) => (
  <>
    <path d="M10 8H12.5" {...wire} />
    <path d="M7 6.25V9.75a1.5 0.6 0 0 0 3 0V6.25" {...sheet} />
    <ellipse cx={8.5} cy={6.25} rx={1.5} ry={0.6} {...sheet} />
    <path d="M7 8a1.5 0.6 0 0 0 3 0" {...ruled} />
    <Table x={12.5} y={5} columns={4} rows={4}>
      <Fills progress={progress} x={12.5} y={5} rows={4} from={0.3} />
      <Fills progress={progress} x={14.5} y={5} rows={4} from={0.55} />
    </Table>
    <Dot progress={progress} from={0.08} to={0.3} way={[[10, 8], [12.5, 8]]} />
  </>
);

/** Freckle: a command line in front of the table. */
const Terminal: StripArt = ({ progress }) => {
  const typed = useAppear(progress, 0.04, 0.14);
  return (
    <>
      <path d="M11 8H13" {...wire} />
      <rect x={6.5} y={6} width={4.5} height={4} {...sheet} />
      <path
        d="M7.5 7.3L8.4 8L7.5 8.7"
        {...outline}
        strokeLinecap="square"
      />
      <motion.path
        d="M9 8.7H10"
        {...outline}
        style={{ opacity: typed }}
      />
      <Table x={13} y={5} columns={4} rows={4}>
        <Fills progress={progress} x={17} y={5} rows={4} from={0.4} />
        <Fills progress={progress} x={19} y={5} rows={4} from={0.65} />
      </Table>
      <Dot progress={progress} from={0.2} to={0.4} way={[[11, 8], [13, 8]]} />
    </>
  );
};

/* ---- Agent first ----------------------------------------------------------- */

/** pipe0's API: one call through blocks that fit each other, and back. */
const Blocks: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H13" {...wire} />
    <rect {...agent} />
    {providers.map((provider, i) => {
      const block = { x: 13 + i * 2.5, y: 6.75, width: 2.5, height: 2.5 };
      return (
        <g key={provider.y}>
          <rect {...block} fill="#fff" />
          <Seen progress={progress} from={0.2 + i * 0.16}>
            <rect {...block} fill={INDIGO} fillOpacity={0.14} />
          </Seen>
          <path
            d={provider.d}
            transform={`translate(${block.x + 1.25} 8) scale(0.6)`}
            fill="#fff"
            {...outline}
          />
          <rect {...block} {...outline} />
        </g>
      );
    })}
    <Dot progress={progress} from={0.04} to={0.2} way={[[10.5, 8], [13, 8]]} />
    <Dot progress={progress} from={0.74} to={0.92} way={[[13, 8], [10.5, 8]]} />
  </>
);

/** A provider's shape at the end of a branch, and its answer. */
function Provider({
  progress,
  shape,
  y,
  from,
}: Drawn & { shape: string; y: number; from: number }) {
  const place = `translate(19.5 ${y}) scale(0.62)`;
  return (
    <>
      <path d={shape} transform={place} fill="#fff" {...outline} />
      <Seen progress={progress} from={from} until={from + 0.22}>
        <path d={shape} transform={place} fill={INK} fillOpacity={0.2} />
      </Seen>
    </>
  );
}

const many = [5.4, 6.7, 8, 9.3, 10.6];

/** Treg: one key, and through it every provider. */
const Gateway: StripArt = ({ progress }) => (
  <>
    <path
      d={`M10.5 8H15.5M15.5 5.4V10.6${many.map((y) => `M15.5 ${y}H18.8`).join("")}`}
      {...wire}
    />
    <rect {...agent} />
    <circle cx={13} cy={8} r={0.5} {...sheet} />
    {many.map((y, i) => (
      <Provider
        key={y}
        progress={progress}
        shape={providers[i % providers.length].d}
        y={y}
        from={0.28 + i * 0.09}
      />
    ))}
    <Dot progress={progress} from={0.04} to={0.3} way={[[10.5, 8], [15.5, 8]]} />
  </>
);

const code: [from: number, to: number, y: number][] = [
  [12.25, 14.25, 6.2],
  [13, 15.25, 7.1],
  [13, 14.5, 8],
  [13, 15.25, 8.9],
  [12.25, 13.25, 9.8],
];

/** Deepline: the agent writes code, the code runs, the results are kept. */
const Plays: StripArt = ({ progress }) => (
  <>
    <path d="M9.5 8H11.5M16 8H18" {...wire} />
    <rect {...agent} width={3} />
    <rect x={11.5} y={5} width={4.5} height={6} {...sheet} />
    {code.map(([from, to, y], i) => (
      <Seen key={y} progress={progress} from={0.05 + i * 0.08}>
        <path d={`M${from} ${y}H${to}`} {...wire} />
      </Seen>
    ))}
    <rect x={18} y={5} width={3.5} height={6} {...sheet} />
    <Seen progress={progress} from={0.66} to={0.8}>
      <Rows x={18.6} width={2.3} />
    </Seen>
    <Dot progress={progress} from={0.5} to={0.66} way={[[16, 8], [18, 8]]} />
  </>
);

/* ---- Workflow first -------------------------------------------------------- */

/** Cargo: the data comes first, and a record that changes runs the steps. */
const Warehouse: StripArt = ({ progress }) => (
  <>
    <path d="M11 8H18.5" {...wire} />
    {[13.5, 16.5, 19.5].map((x) => (
      <rect key={x} x={x - 1} y={7} width={2} height={2} {...sheet} />
    ))}
    <rect x={7} y={5} width={4} height={6} {...sheet} />
    <Rows x={7.6} width={2.8} />
    <Seen progress={progress} from={0.04} to={0.14}>
      <rect x={7.6} y={kept[1]} width={2.8} height={1.1} {...tint} />
    </Seen>
    <Dot progress={progress} from={0.18} to={0.9} way={[[11, 8], [20.5, 8]]} />
  </>
);

/** Floqer: a row leaves the sheet, runs the chain and comes back. */
const Around: StripArt = ({ progress }) => {
  const way: Point[] = [
    [13, 5.75],
    [20.5, 5.75],
    [20.5, 10.25],
    [13, 10.25],
  ];
  return (
    <>
      <path d="M13 5.75H20.5V10.25H13" {...wire} />
      {[
        [15.5, 5.75],
        [18.5, 5.75],
        [17, 10.25],
      ].map(([x, y]) => (
        <rect key={x} x={x - 0.75} y={y - 0.75} width={1.5} height={1.5} {...sheet} />
      ))}
      <Table x={7} y={5} columns={3} rows={4}>
        <Fills progress={progress} x={11} y={5} rows={4} from={0.78} />
      </Table>
      <Dot progress={progress} from={0.06} to={0.78} way={way} />
    </>
  );
};

/* ---- Universal engine ------------------------------------------------------ */

const label = {
  fontSize: 0.62,
  textAnchor: "middle" as const,
  fill: "var(--mark-text)",
};

/** pipe0: one contract, used as a table, as an API and by an agent. */
const Uses: StripArt = ({ progress }) => {
  const drawn = useAppear(progress, 0.4, 0.55);
  return (
    <>
      <rect x={7} y={5} width={14} height={1.5} fill="#fff" />
      {[0, 1, 2, 3, 4, 5, 6].map((cell) => (
        <Seen key={cell} progress={progress} from={0.04 + cell * 0.05} to={0.1 + cell * 0.05}>
          <rect
            x={7 + cell * 2}
            y={5}
            width={2}
            height={1.5}
            fill={INDIGO}
            fillOpacity={0.18}
          />
        </Seen>
      ))}
      <path d="M9 5V6.5M11 5V6.5M13 5V6.5M15 5V6.5M17 5V6.5M19 5V6.5" {...ruled} />
      <rect x={7} y={5} width={14} height={1.5} {...outline} />
      {[9, 14, 19].map((x) => (
        <motion.path
          key={x}
          d={`M${x} 6.5V7.75`}
          {...outline}
          stroke={INDIGO}
          style={{ opacity: drawn }}
        />
      ))}
      <Seen progress={progress} from={0.55} to={0.7}>
        <Table x={7.5} y={7.75} columns={3} rows={2} column={1} row={1.25} />
        <text x={9} y={11.25} {...label}>
          table
        </text>
      </Seen>
      <Seen progress={progress} from={0.65} to={0.8}>
        <path
          d="M13.55 7.9c-0.45 0 -0.6 0.2 -0.6 0.55v0.2c0 0.25 -0.15 0.35 -0.45 0.35c0.3 0 0.45 0.1 0.45 0.35v0.2c0 0.35 0.15 0.55 0.6 0.55M14.45 7.9c0.45 0 0.6 0.2 0.6 0.55v0.2c0 0.25 0.15 0.35 0.45 0.35c-0.3 0 -0.45 0.1 -0.45 0.35v0.2c0 0.35 -0.15 0.55 -0.6 0.55"
          {...outline}
        />
        <text x={14} y={11.25} {...label}>
          API
        </text>
      </Seen>
      <Seen progress={progress} from={0.75} to={0.9}>
        <rect x={17.5} y={7.75} width={3} height={2.5} {...sheet} />
        <text x={19} y={11.25} {...label}>
          agent
        </text>
      </Seen>
    </>
  );
};

/** The drawing of each tool, and what it shows in words. */
export const toolArt = {
  contract: {
    Drawing: Contract,
    shows:
      "An agent holds a small contract. A large table beside it fills without the agent reading it.",
  },
  templates: {
    Drawing: Templates,
    shows: "A stack of ready-made tables, and the one in front being filled.",
  },
  embedded: {
    Drawing: Embedded,
    shows: "A table that stands inside the window of another product.",
  },
  database: {
    Drawing: Database,
    shows: "A database beside a table, which fills the table's first columns.",
  },
  terminal: {
    Drawing: Terminal,
    shows: "A command line in front of a table. A command fills the table's columns.",
  },
  blocks: {
    Drawing: Blocks,
    shows:
      "An agent sends one call through three blocks that fit each other, and gets one answer back.",
  },
  gateway: {
    Drawing: Gateway,
    shows: "An agent's calls go through one key and branch out to many providers.",
  },
  plays: {
    Drawing: Plays,
    shows:
      "An agent writes a piece of code. The code runs outside the agent, and its results are kept as rows.",
  },
  warehouse: {
    Drawing: Warehouse,
    shows:
      "Data in a warehouse comes first. A record that changes runs through three steps.",
  },
  around: {
    Drawing: Around,
    shows:
      "A row leaves a sheet, runs through a chain of three steps around it and comes back as a filled column.",
  },
  uses: {
    Drawing: Uses,
    shows: "One contract, used three ways: as a table, as an API and by an agent.",
  },
};
