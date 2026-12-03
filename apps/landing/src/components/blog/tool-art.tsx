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

/* ---- Enrichment APIs ------------------------------------------------------- */

/** The chain inside a vendor's closed box, as a dashed trace. */
function Hidden({
  x,
  y,
  step = 1.2,
  size = 0.7,
}: {
  x: number;
  y: number;
  step?: number;
  size?: number;
}) {
  return providers.map((provider, i) => (
    <path
      key={provider.y}
      d={provider.d}
      transform={`translate(${x + i * step} ${y}) scale(${size})`}
      {...ruled}
      fill="none"
      strokeDasharray="2 1.5"
      strokeOpacity={0.5}
    />
  ));
}

/** Crustdata: a record comes from the dataset, then fresh from the web. */
const Live: StripArt = ({ progress }) => (
  <>
    <path d="M10 8H12.5M16.5 8H18.5" {...wire} />
    <path d="M7 6.25V9.75a1.5 0.6 0 0 0 3 0V6.25" {...sheet} />
    <ellipse cx={8.5} cy={6.25} rx={1.5} ry={0.6} {...sheet} />
    <path d="M7 8a1.5 0.6 0 0 0 3 0" {...ruled} />
    <rect x={12.5} y={7.45} width={4} height={1.1} {...sheet} />
    <Seen progress={progress} from={0.22} to={0.3}>
      <rect x={12.5} y={7.45} width={4} height={1.1} {...tint} />
    </Seen>
    <Seen progress={progress} from={0.72} to={0.8}>
      <rect x={12.5} y={7.45} width={4} height={1.1} {...tint} />
    </Seen>
    <rect x={18.5} y={5.5} width={3.5} height={5} {...sheet} />
    <path d="M18.5 6.5H22" {...ruled} />
    {[7.4, 8.3, 9.2].map((y, i) => (
      <Seen key={y} progress={progress} from={0.34 + i * 0.06}>
        <path d={`M19.1 ${y}H${i === 2 ? 20.6 : 21.4}`} {...wire} />
      </Seen>
    ))}
    <Dot progress={progress} from={0.05} to={0.22} way={[[10, 8], [12.5, 8]]} />
    <Dot progress={progress} from={0.55} to={0.72} way={[[18.5, 8], [16.5, 8]]} />
  </>
);

/** FullEnrich: a batch goes into the vendor's box, and the results are
 *  posted to an address of yours when all of them are done. */
const Webhook: StripArt = ({ progress }) => {
  const busy = useTransform(
    progress,
    (p) => ease(span(p, 0.2, 0.3)) * (1 - ease(span(p, 0.55, 0.62))),
  );
  return (
    <>
      <path d="M9.5 8H12M16 8H18.5" {...wire} />
      <rect x={6.5} y={5} width={3} height={6} {...sheet} />
      <Rows x={7.1} width={1.8} />
      <rect x={12} y={5.5} width={4} height={5} {...sheet} />
      <motion.rect x={12} y={5.5} width={4} height={5} {...tint} style={{ opacity: busy }} />
      <Hidden x={12.8} y={8} />
      <rect x={18.5} y={5} width={3} height={6} {...sheet} />
      <Seen progress={progress} from={0.7} to={0.78}>
        <Rows x={19.1} width={1.8} />
      </Seen>
      {kept.map((y, i) => (
        <Seen key={y} progress={progress} from={0.78 + i * 0.05} to={0.84 + i * 0.05}>
          <rect x={19.1} y={y} width={1.8} height={1.1} {...tint} />
        </Seen>
      ))}
      <Dot progress={progress} from={0.04} to={0.2} way={[[9.5, 8], [12, 8]]} />
      <Dot progress={progress} from={0.62} to={0.78} way={[[16, 8], [18.5, 8]]} />
    </>
  );
};

/** BetterContact: an answer counts only after it passes a check. */
const Validated: StripArt = ({ progress }) => {
  const busy = useTransform(
    progress,
    (p) => ease(span(p, 0.2, 0.28)) * (1 - ease(span(p, 0.42, 0.48))),
  );
  return (
    <>
      <path
        d="M9.5 8H11M14.5 8H16M17.5 8H18.25V6.5H19M18.25 8V9.5H19"
        {...wire}
      />
      <rect x={6.5} y={7.45} width={3} height={1.1} {...sheet} />
      <rect x={11} y={5.75} width={3.5} height={4.5} {...sheet} />
      <motion.rect x={11} y={5.75} width={3.5} height={4.5} {...tint} style={{ opacity: busy }} />
      <Hidden x={11.75} y={8} step={1} size={0.55} />
      <rect x={16} y={7.25} width={1.5} height={1.5} {...sheet} />
      <Seen progress={progress} from={0.58} to={0.64}>
        <path d="M16.35 8.05L16.7 8.4L17.2 7.65" {...outline} fill="none" />
      </Seen>
      <rect x={19} y={5.95} width={3} height={1.1} {...sheet} />
      <Seen progress={progress} from={0.72} to={0.78}>
        <rect x={19} y={5.95} width={3} height={1.1} {...tint} />
      </Seen>
      <rect x={19} y={8.95} width={3} height={1.1} {...sheet} />
      <Seen progress={progress} from={0.78} to={0.86}>
        <path d="M19.8 9.5H21.2" {...ruled} />
      </Seen>
      <Dot progress={progress} from={0.04} to={0.2} way={[[9.5, 8], [11, 8]]} />
      <Dot progress={progress} from={0.45} to={0.58} way={[[14.5, 8], [16, 8]]} />
      <Dot
        progress={progress}
        from={0.6}
        to={0.72}
        way={[[17.5, 8], [18.25, 8], [18.25, 6.5], [19, 6.5]]}
      />
    </>
  );
};

/* ---- One database ------------------------------------------------------------ */

/** A database, as the kinds' drawings have it: a can. */
function Can({
  x,
  y,
  width,
  height,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  const rx = width / 2;
  const right = x + width;
  const bottom = y + height;
  return (
    <>
      <path
        d={`M${x} ${y}V${bottom}A${rx} 0.6 0 0 0 ${right} ${bottom}V${y}`}
        {...sheet}
      />
      <path
        d={`M${x} ${y}A${rx} 0.6 0 0 1 ${right} ${y}A${rx} 0.6 0 0 1 ${x} ${y}`}
        {...sheet}
      />
    </>
  );
}

/** ZoomInfo: three ways in to one database, which fills from them. */
const Sources: StripArt = ({ progress }) => (
  <>
    <path d="M9.5 5.6H13V10.4H9.5M9.5 8H16" {...wire} />
    {/* A web page, read by machine. */}
    <rect x={7.7} y={4.7} width={1.6} height={1.8} {...sheet} />
    <path d="M8.05 5.25H8.95M8.05 5.75H8.95M8.05 6.15H8.6" {...ruled} />
    {/* Contacts shared from users' email. */}
    <rect x={7.6} y={7.4} width={1.8} height={1.2} {...sheet} />
    <path d="M7.6 7.4L8.5 8.1L9.4 7.4" {...ruled} />
    {/* A researcher who checks records by hand. */}
    <circle cx={8.5} cy={9.95} r={0.38} {...sheet} />
    <path d="M7.8 11.2a0.7 0.62 0 0 1 1.4 0" {...outline} fill="none" />
    <Can x={16} y={5.6} width={4} height={4.8} />
    <Rows x={16.6} width={2.8} />
    {[5.6, 8, 10.4].map((y, i) => (
      <g key={y}>
        <Dot
          progress={progress}
          from={0.05 + i * 0.25}
          to={0.27 + i * 0.25}
          way={[
            [9.5, y],
            [13, y],
            [13, 8],
            [16, 8],
          ]}
        />
        <Seen progress={progress} from={0.26 + i * 0.25}>
          <rect x={16.6} y={kept[i]} width={2.8} height={1.1} {...tint} />
        </Seen>
      </g>
    ))}
  </>
);

/** Apollo: a contact from the database goes straight into a sequence. */
const Sequence: StripArt = ({ progress }) => (
  <>
    <path d="M9 8H11M14 8H21.6" {...wire} />
    <Can x={6} y={5.6} width={3} height={4.8} />
    <rect x={11} y={7.45} width={3} height={1.1} {...sheet} />
    <Seen progress={progress} from={0.22}>
      <rect x={11} y={7.45} width={3} height={1.1} {...tint} />
    </Seen>
    {[15, 17.5, 20].map((x, i) => (
      <g key={x}>
        <rect x={x} y={7.45} width={1.6} height={1.1} {...sheet} />
        <Seen progress={progress} from={0.46 + i * 0.17}>
          <rect x={x} y={7.45} width={1.6} height={1.1} {...tint} />
        </Seen>
        <path d={`M${x} 7.45L${x + 0.8} 8.05L${x + 1.6} 7.45`} {...ruled} />
      </g>
    ))}
    <Dot progress={progress} from={0.05} to={0.22} way={[[9, 8], [11, 8]]} />
    {[14, 16.6, 19.1].map((x, i) => (
      <Dot
        key={x}
        progress={progress}
        from={0.3 + i * 0.17}
        to={0.46 + i * 0.17}
        way={[
          [x, 8],
          [[15, 17.5, 20][i], 8],
        ]}
      />
    ))}
  </>
);

/** Cognism: mobile numbers in the database, each checked by a call. */
const numbers = [6, 8, 10];
const Verified: StripArt = ({ progress }) => (
  <>
    <path
      d={`M10.5 8H12V6H13.5M12 8H13.5M12 8V10H13.5${numbers
        .map((y) => `M17.5 ${y}H18.6`)
        .join("")}`}
      {...wire}
    />
    <Can x={7.5} y={5.6} width={3} height={4.8} />
    {numbers.map((y, i) => (
      <g key={y}>
        <rect x={13.5} y={y - 0.55} width={4} height={1.1} {...sheet} />
        {/* A handset, and the number beside it. */}
        <rect
          x={13.9}
          y={y - 0.35}
          width={0.45}
          height={0.7}
          rx={0.1}
          {...outline}
          fill="none"
        />
        <path d={`M14.8 ${y}H16.9`} {...ruled} />
        <Seen progress={progress} from={0.2 + i * 0.24}>
          <path
            d={`M18.8 ${y}l0.4 0.4l0.8 -0.8`}
            {...outline}
            fill="none"
            strokeLinecap="square"
          />
        </Seen>
        <Dot
          progress={progress}
          from={0.06 + i * 0.24}
          to={0.2 + i * 0.24}
          way={[
            [17.5, y],
            [18.6, y],
          ]}
        />
      </g>
    ))}
  </>
);

/* ---- Packaged waterfall ------------------------------------------------------ */

/** Surfe: a panel beside a profile in the browser fills from the waterfall. */
const Sidebar: StripArt = ({ progress }) => (
  <>
    <rect x={6} y={5} width={16} height={6} {...sheet} />
    <path d="M6 6H22" {...ruled} />
    <circle cx={8.6} cy={7.7} r={0.8} {...sheet} />
    <path d="M10.2 7.3H14M10.2 8.1H13M7.6 9.5H14M7.6 10.2H12.5" {...ruled} />
    <Seen progress={progress} from={0.06} to={0.24}>
      <rect x={16} y={6} width={6} height={5} fill="#fff" />
      <path d="M16 6V11" {...outline} />
      {[7, 8.6].map((y) => (
        <rect key={y} x={16.7} y={y} width={4.6} height={1.1} {...sheet} />
      ))}
    </Seen>
    {[7, 8.6].map((y, i) => (
      <Seen key={y} progress={progress} from={0.48 + i * 0.2}>
        <rect x={16.7} y={y} width={4.6} height={1.1} {...tint} />
      </Seen>
    ))}
  </>
);

/** FullEnrich: a list goes through the closed box; only the rows that come
 *  back filled are paid for. */
const found = [true, true, false, true];
const List: StripArt = ({ progress }) => (
  <>
    <path d="M8.5 8H11.5M16.5 8H18.5" {...wire} />
    <Table x={6} y={5} columns={1} rows={4} column={2.5} />
    <rect x={11.5} y={5.5} width={5} height={5} {...sheet} />
    <Seen progress={progress} from={0.24} to={0.32} until={0.5}>
      <rect x={11.5} y={5.5} width={5} height={5} {...tint} />
    </Seen>
    <Hidden x={12.8} y={8} />
    <Table x={18.5} y={5} columns={1} rows={4} column={2.5}>
      {found.map((hit, i) =>
        hit ? (
          <Seen key={i} progress={progress} from={0.62 + i * 0.07}>
            <rect x={18.5} y={5 + i * 1.5} width={2.5} height={1.5} {...tint} />
          </Seen>
        ) : null,
      )}
    </Table>
    {found.map((hit, i) => (
      <Seen key={i} progress={progress} from={0.62 + i * 0.07}>
        {hit ? (
          <circle cx={22.1} cy={5.75 + i * 1.5} r={0.4} {...sheet} />
        ) : (
          <path d={`M19.25 ${5.75 + i * 1.5}H20.25`} {...ruled} />
        )}
      </Seen>
    ))}
    <Dot progress={progress} from={0.04} to={0.24} way={[[8.5, 8], [11.5, 8]]} />
    <Dot progress={progress} from={0.48} to={0.62} way={[[16.5, 8], [18.5, 8]]} />
  </>
);

/* ---- Your own waterfall ------------------------------------------------------ */

/** pipe0: providers in an order you set, and every row marked with the one
 *  that answered it. */
const slots = [6, 8, 10];
const answeredBy = [1, 1, 0, 2];
const Order: StripArt = ({ progress }) => {
  const down = useTransform(progress, (p) => ease(span(p, 0.06, 0.24)) * 2);
  const up = useTransform(down, (d) => -d);
  return (
    <>
      <path d="M10 8H14" {...wire} />
      {slots.map((y) => (
        <rect
          key={y}
          x={8}
          y={y - 0.8}
          width={2}
          height={1.6}
          fill="#fff"
          {...outline}
          stroke={INDIGO}
        />
      ))}
      {/* The first two providers change places: the order is yours. */}
      <motion.g style={{ y: down }}>
        <path d={providers[0].d} transform="translate(9 6) scale(0.7)" {...sheet} />
      </motion.g>
      <motion.g style={{ y: up }}>
        <path d={providers[1].d} transform="translate(9 8) scale(0.7)" {...sheet} />
      </motion.g>
      <path d={providers[2].d} transform="translate(9 10) scale(0.7)" {...sheet} />
      <Table x={14} y={5} columns={2} rows={4} column={2.5}>
        <Fills progress={progress} x={14} y={5} rows={4} from={0.42} column={2.5} ours />
      </Table>
      {answeredBy.map((shape, i) => (
        <Seen key={i} progress={progress} from={0.46 + i * 0.05}>
          <path
            d={providers[shape].d}
            transform={`translate(17.75 ${5.75 + i * 1.5}) scale(0.55)`}
            fill={INDIGO}
            fillOpacity={0.18}
            {...outline}
          />
        </Seen>
      ))}
      <Dot progress={progress} from={0.26} to={0.42} way={[[10, 8], [14, 8]]} />
    </>
  );
};

/* ---- MCP servers ------------------------------------------------------------- */

/** ZoomInfo over MCP: a batch goes to the database, and the answers come
 *  back into the agent until it is full. */
const answers = [5.45, 6.35, 7.25, 8.15, 9.05, 9.95];
const Batch: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H17" {...wire} />
    <rect {...agent} />
    {answers.map((y, i) => {
      const from = 0.42 + Math.floor(i / 2) * 0.16 + (i % 2) * 0.05;
      return (
        <Seen key={y} progress={progress} from={from} to={from + 0.06}>
          <rect x={7.1} y={y} width={2.8} height={0.6} {...tint} />
        </Seen>
      );
    })}
    <Can x={17} y={5.6} width={4} height={4.8} />
    <Rows x={17.6} width={2.8} />
    <Seen progress={progress} from={0.2} to={0.24} until={0.3}>
      {kept.map((y) => (
        <rect key={y} x={17.6} y={y} width={2.8} height={1.1} {...tint} />
      ))}
    </Seen>
    <Dot progress={progress} from={0.04} to={0.2} way={[[10.5, 8], [17, 8]]} />
    {[0, 1, 2].map((i) => (
      <Dot
        key={i}
        progress={progress}
        from={0.3 + i * 0.16}
        to={0.42 + i * 0.16}
        way={[
          [17, 8],
          [10.5, 8],
        ]}
      />
    ))}
  </>
);

/** Databar over MCP: the agent builds the table from outside, a column at a
 *  time, and each column fills. */
const Builds: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H12.5" {...wire} />
    <rect {...agent} x={7.5} width={3} />
    <Table x={12.5} y={5} columns={2} rows={4} />
    {[0, 1].map((k) => (
      <Seen key={k} progress={progress} from={0.2 + k * 0.35} to={0.28 + k * 0.35}>
        <Table x={16.5 + k * 2} y={5} columns={1} rows={4}>
          <Fills
            progress={progress}
            x={16.5 + k * 2}
            y={5}
            rows={4}
            from={0.3 + k * 0.35}
          />
        </Table>
      </Seen>
    ))}
    {[0, 1].map((k) => (
      <Dot
        key={k}
        progress={progress}
        from={0.04 + k * 0.35}
        to={0.2 + k * 0.35}
        way={[
          [10.5, 8],
          [12.5, 8],
        ]}
      />
    ))}
  </>
);

/* ---- Remote control ---------------------------------------------------------- */

/** Clay's CLI: it reads a table and leaves it as it is, and it builds and
 *  runs a workflow beside it. */
const steps = [14, 16.5, 19];
const Workflows: StripArt = ({ progress }) => {
  const typed = useAppear(progress, 0.02, 0.06);
  return (
    <>
      <path d="M10 6.75H14M10 9.25H14" {...wire} />
      <Table x={14} y={4.5} columns={3} rows={2}>
        {[0, 1].map((column) =>
          [0, 1].map((row) => (
            <rect
              key={`${column} ${row}`}
              x={14 + column * 2}
              y={4.5 + row * 1.5}
              width={2}
              height={1.5}
              {...tint}
            />
          )),
        )}
      </Table>
      <rect x={6} y={6} width={4} height={4} {...sheet} />
      <path d="M6.8 6.9L7.6 7.4L6.8 7.9" {...outline} strokeLinecap="square" />
      <motion.path d="M8.1 7.9H9.1" {...outline} style={{ opacity: typed }} />
      <Seen progress={progress} from={0.3} to={0.36}>
        <path d="M6.8 9H9.2" {...wire} />
      </Seen>
      {steps.map((x, i) => (
        <Seen key={x} progress={progress} from={0.36 + i * 0.08}>
          {i > 0 && <path d={`M${x - 1} 9.25H${x}`} {...wire} />}
          <rect x={x} y={8.5} width={1.5} height={1.5} {...sheet} />
        </Seen>
      ))}
      {steps.map((x, i) => (
        <Seen key={x} progress={progress} from={0.66 + i * 0.09} to={0.7 + i * 0.09}>
          <rect x={x} y={8.5} width={1.5} height={1.5} {...tint} />
        </Seen>
      ))}
      <Dot
        progress={progress}
        from={0.06}
        to={0.3}
        way={[
          [10, 6.75],
          [14, 6.75],
          [10, 6.75],
        ]}
      />
      <Dot
        progress={progress}
        from={0.6}
        to={0.88}
        way={[
          [10, 9.25],
          [20.5, 9.25],
        ]}
      />
    </>
  );
};

/** Landbase: the agent asks Landbase's own database, and every request
 *  writes a new dataset. The one before stays as it was. */
const written = [
  { y: 4.8, from: 0.04 },
  { y: 8.6, from: 0.5 },
];
const Datasets: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H12.5" {...wire} />
    <rect {...agent} />
    <Can x={12.5} y={5.6} width={3} height={4.8} />
    {written.map(({ y, from }) => (
      <g key={y}>
        <Seen progress={progress} from={from + 0.16} to={from + 0.2}>
          <path d={`M15.5 8H16.5V${y + 1.3}H17.5`} {...wire} />
        </Seen>
        <Seen progress={progress} from={from + 0.3} to={from + 0.36}>
          <rect x={17.5} y={y} width={4} height={2.6} {...sheet} />
          <path
            d={`M18 ${y + 0.85}H21M18 ${y + 1.75}H20.2`}
            {...ruled}
          />
        </Seen>
        <Seen progress={progress} from={from + 0.36} to={from + 0.42}>
          <rect x={17.5} y={y} width={4} height={2.6} {...tint} />
        </Seen>
        <Dot
          progress={progress}
          from={from}
          to={from + 0.14}
          way={[
            [10.5, 8],
            [12.5, 8],
          ]}
        />
        <Dot
          progress={progress}
          from={from + 0.18}
          to={from + 0.3}
          way={[
            [15.5, 8],
            [16.5, 8],
            [16.5, y + 1.3],
            [17.5, y + 1.3],
          ]}
        />
      </g>
    ))}
  </>
);

/* ---- Waterfalls -------------------------------------------------------------- */

/** A record on its way down a chain: it runs to each stop, waits there
 *  while the stop looks, and runs on. Moving only between `at`'s ends. */
function Runner({
  progress,
  at,
  xs,
  y = 8,
}: Drawn & { at: number[]; xs: number[]; y?: number }) {
  const x = useTransform(progress, at, xs);
  const moving = useTransform(progress, (p) =>
    p > at[0] && p < at[at.length - 1] ? 1 : 0,
  );
  return <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />;
}

/** A value at the end of a chain: an empty cell that fills at `from`. */
function Answer({ progress, x, from }: Drawn & { x: number; from: number }) {
  return (
    <>
      <rect x={x} y={7.45} width={3} height={1.1} {...sheet} />
      <Seen progress={progress} from={from} to={from + 0.06}>
        <rect x={x} y={7.45} width={3} height={1.1} {...tint} />
      </Seen>
    </>
  );
}

/** A provider on the line that looks when the record reaches it. The one
 *  that `answers` stays dark; the others light up and go out again. */
function Looks({
  progress,
  shape,
  x,
  y = 8,
  from,
  answers,
  scale = 1,
}: Drawn & {
  shape: string;
  x: number;
  y?: number;
  from: number;
  answers?: boolean;
  scale?: number;
}) {
  const place = `translate(${x} ${y}) scale(${scale})`;
  return (
    <>
      <path d={shape} transform={place} {...sheet} />
      <Seen progress={progress} from={from} to={from + 0.05} until={answers ? undefined : from + 0.08}>
        <path d={shape} transform={place} fill={INK} fillOpacity={answers ? 0.35 : 0.12} />
      </Seen>
    </>
  );
}

const checked = [12, 14.5, 17];

/** FullEnrich: the email that comes out of the box passes three checks. */
const Checks: StripArt = ({ progress }) => {
  const busy = useTransform(progress, (p) => 1 - ease(span(p, 0.06, 0.12)));
  return (
    <>
      <path d="M9.5 8H20" {...wire} />
      <rect x={5.5} y={5.75} width={4} height={4.5} {...sheet} />
      <motion.rect x={5.5} y={5.75} width={4} height={4.5} {...tint} style={{ opacity: busy }} />
      <Hidden x={6.3} y={8} />
      {checked.map((x, i) => (
        <g key={x}>
          <rect x={x - 0.5} y={6.75} width={1} height={2.5} {...sheet} />
          <Seen progress={progress} from={0.24 + i * 0.18} to={0.3 + i * 0.18}>
            <path
              d={`M${x - 0.4} 5.55L${x - 0.1} 5.9L${x + 0.45} 5.15`}
              {...outline}
              fill="none"
            />
          </Seen>
        </g>
      ))}
      <Runner
        progress={progress}
        at={[0.1, 0.24, 0.3, 0.42, 0.48, 0.6, 0.66, 0.8]}
        xs={[9.5, 12, 12, 14.5, 14.5, 17, 17, 20]}
      />
      <Answer progress={progress} x={20} from={0.8} />
    </>
  );
};

/** BetterContact: the closed box works inside another product's table. */
const Host: StripArt = ({ progress }) => {
  const busy = useTransform(
    progress,
    (p) => ease(span(p, 0.02, 0.08)) * (1 - ease(span(p, 0.14, 0.2))),
  );
  return (
    <>
      <rect x={5} y={4.75} width={17.5} height={6.5} {...sheet} />
      <path d="M5 5.85H22.5" {...ruled} />
      <path d="M14.25 8.6H17.5" {...wire} />
      <Table x={6.25} y={6.75} columns={4} rows={3} row={1.25}>
        <Fills progress={progress} x={12.25} y={6.75} rows={3} row={1.25} from={0.38} />
      </Table>
      <rect x={17.5} y={6.6} width={4} height={4} {...sheet} />
      <motion.rect x={17.5} y={6.6} width={4} height={4} {...tint} style={{ opacity: busy }} />
      <Hidden x={18.3} y={8.6} />
      <Dot progress={progress} from={0.16} to={0.38} way={[[17.5, 8.6], [14.25, 8.6]]} />
    </>
  );
};

const stops = [15.5, 18, 20.5];

/** Clay: the waterfall is a column, with its providers set on it in order. */
const Column: StripArt = ({ progress }) => (
  <>
    <path d="M13.5 5.75H21.5" {...wire} />
    <Table x={5.5} y={5} columns={4} rows={4}>
      <Seen progress={progress} from={0.02} to={0.1}>
        <rect x={11.5} y={5} width={2} height={1.5} {...tint} />
      </Seen>
      <Fills progress={progress} x={11.5} y={6.5} rows={3} from={0.52} />
    </Table>
    {stops.map((x, i) => (
      <Looks
        key={x}
        progress={progress}
        shape={providers[i].d}
        x={x}
        y={5.75}
        scale={0.7}
        from={0.14 + i * 0.12}
      />
    ))}
  </>
);

/** Apollo: the database is fixed in the first place; outside sources
 *  follow. */
const Pinned: StripArt = ({ progress }) => (
  <>
    <path d="M8 8H20" {...wire} />
    <rect x={5} y={7.45} width={3} height={1.1} {...sheet} />
    <Runner
      progress={progress}
      at={[0.05, 0.16, 0.3, 0.42, 0.48, 0.6, 0.66, 0.8]}
      xs={[8, 10.5, 10.5, 15, 15, 17.75, 17.75, 20]}
    />
    <Can x={9} y={6.4} width={3} height={3.2} />
    <Seen progress={progress} from={0.18} to={0.22} until={0.26}>
      <path d="M9 6.4V9.6A1.5 0.6 0 0 0 12 9.6V6.4A1.5 0.6 0 0 1 9 6.4Z" {...tint} />
    </Seen>
    {/* The lock: the database's place can't be moved. */}
    <path d="M10.25 4.85V4.5a0.25 0.25 0 0 1 0.5 0V4.85" {...outline} fill="none" />
    <rect x={10.05} y={4.85} width={0.9} height={0.7} {...sheet} />
    <Looks progress={progress} shape={providers[0].d} x={15} from={0.42} />
    <Looks progress={progress} shape={providers[1].d} x={17.75} from={0.6} answers />
    <Answer progress={progress} x={20} from={0.8} />
  </>
);

/** ZoomInfo: after its own data, many vendors at once, and the best answer
 *  is kept. */
const Parallel: StripArt = ({ progress }) => (
  <>
    <path
      d={`M7.5 8H14M14 5.4V10.6${many.map((y) => `M14 ${y}H16.4M17.6 ${y}H18.8`).join("")}M18.8 5.4V10.6M18.8 8H20`}
      {...wire}
    />
    <rect x={4.5} y={7.45} width={3} height={1.1} {...sheet} />
    <Runner progress={progress} at={[0.04, 0.14]} xs={[7.5, 10.25]} />
    <Can x={8.75} y={6.4} width={3} height={3.2} />
    <Seen progress={progress} from={0.16} to={0.2} until={0.24}>
      <path d="M8.75 6.4V9.6A1.5 0.6 0 0 0 11.75 9.6V6.4A1.5 0.6 0 0 1 8.75 6.4Z" {...tint} />
    </Seen>
    <Runner progress={progress} at={[0.28, 0.4]} xs={[11.75, 14]} />
    {many.map((y, i) => (
      <Looks
        key={y}
        progress={progress}
        shape={providers[i % providers.length].d}
        x={17}
        y={y}
        scale={0.62}
        from={i === 2 ? 0.5 : 0.42}
        answers={i === 2}
      />
    ))}
    <Runner progress={progress} at={[0.62, 0.78]} xs={[17.6, 20]} />
    <Answer progress={progress} x={20} from={0.78} />
  </>
);

/* ---- Sources and destinations of a stack ------------------------------------ */

/** Exa: a query goes out over pages of the open web, and the pages that
 *  match become rows of a list. */
const pages: Point[] = [
  [12.2, 5.3],
  [14.4, 5],
  [16.5, 5.5],
  [12, 7.4],
  [14.2, 7.7],
  [16.4, 7.3],
  [12.4, 9.6],
  [14.6, 9.4],
  [16.7, 9.8],
];
const matched = [1, 5, 6];

const Web: StripArt = ({ progress }) => (
  <>
    <path d="M9.5 8H11.4" {...wire} />
    <rect x={5.5} y={7.25} width={4} height={1.5} {...sheet} />
    <circle cx={6.35} cy={7.9} r={0.35} {...outline} fill="none" />
    <path d="M6.6 8.15L6.95 8.5" {...outline} />
    <path d="M7.5 8H9" {...ruled} />
    {pages.map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={1.1} height={1.4} {...sheet} />
        {matched.includes(i) && (
          <Seen progress={progress} from={0.26 + matched.indexOf(i) * 0.08}>
            <rect x={x} y={y} width={1.1} height={1.4} {...tint} />
          </Seen>
        )}
        <path
          d={`M${x + 0.25} ${y + 0.45}H${x + 0.85}M${x + 0.25} ${y + 0.85}H${x + 0.7}`}
          {...ruled}
        />
      </g>
    ))}
    <rect x={19} y={5} width={3.5} height={6} {...sheet} />
    {matched.map((page, i) => {
      const [x, y] = pages[page];
      const row = kept[i];
      return (
        <g key={page}>
          <Dot
            progress={progress}
            from={0.5 + i * 0.1}
            to={0.6 + i * 0.1}
            way={[
              [x + 1.1, y + 0.7],
              [19.6, row + 0.55],
            ]}
          />
          <Seen progress={progress} from={0.6 + i * 0.1} to={0.66 + i * 0.1}>
            <rect x={19.6} y={row} width={2.3} height={1.1} {...sheet} />
            <rect x={19.6} y={row} width={2.3} height={1.1} {...tint} />
          </Seen>
        </g>
      );
    })}
    <Dot progress={progress} from={0.04} to={0.2} way={[[9.5, 8], [11.4, 8]]} />
  </>
);

/** HubSpot over MCP: an agent's write waits at a gate until it is approved,
 *  then lands in the CRM, and the change is written to a log. */
const Approval: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H12.55M13.95 8H16M13.25 8.7V9.5" {...wire} />
    <rect {...agent} />
    <rect x={12.55} y={7.3} width={1.4} height={1.4} {...sheet} />
    <Seen progress={progress} from={0.3} to={0.4}>
      <path d="M12.95 8.05L13.2 8.3L13.6 7.75" {...outline} fill="none" />
    </Seen>
    <rect x={12.25} y={9.5} width={2} height={1.5} {...sheet} />
    <Seen progress={progress} from={0.62} to={0.7}>
      <path d="M12.6 10.25H13.9" {...ruled} />
    </Seen>
    <rect x={16} y={5} width={5} height={6} {...sheet} />
    <Rows x={16.6} width={3.8} />
    <Seen progress={progress} from={0.56} to={0.62}>
      <rect x={16.6} y={kept[1]} width={3.8} height={1.1} {...tint} />
    </Seen>
    <Dot progress={progress} from={0.06} to={0.24} way={[[10.5, 8], [12.55, 8]]} />
    <Dot progress={progress} from={0.42} to={0.56} way={[[13.95, 8], [16, 8]]} />
  </>
);

/** Attio: a record in the CRM fills its own empty fields. */
const fields = [6.9, 8.3, 9.7];

const SelfFill: StripArt = ({ progress }) => (
  <>
    <rect x={9} y={5} width={10} height={6} {...sheet} />
    <path d="M9 6.5H19" {...ruled} />
    <circle cx={10} cy={5.75} r={0.4} {...sheet} />
    <path d="M11 5.75H14" {...wire} />
    {/* While the record fills itself, a turning arrow in its corner. */}
    <Seen progress={progress} from={0.18} to={0.26} until={0.84}>
      <path d="M18.35 5.75a0.45 0.45 0 1 1 -0.45 -0.45" {...outline} fill="none" />
      <path d="M17.7 5.1L17.95 5.3L17.7 5.5" {...outline} fill="none" />
    </Seen>
    {fields.map((y, i) => (
      <g key={y}>
        <path d={`M9.75 ${y + 0.5}H11.75`} {...ruled} />
        <rect x={12.5} y={y} width={5.75} height={1} fill="#fff" />
        {i === 0 ? (
          <rect x={12.5} y={y} width={5.75} height={1} {...tint} />
        ) : (
          <Seen progress={progress} from={0.2 + i * 0.25} to={0.3 + i * 0.25}>
            <rect x={12.5} y={y} width={5.75} height={1} {...tint} />
          </Seen>
        )}
        <rect x={12.5} y={y} width={5.75} height={1} {...ruled} fill="none" />
      </g>
    ))}
  </>
);

/** lemlist: one lead through a sequence, each step on another channel: an
 *  email, a message on a social network, a call and a text. */
const channels: ((look: object) => ReactNode)[] = [
  (look) => <rect x={9.8} y={7.5} width={1.4} height={1} {...look} />,
  (look) => <rect x={12.9} y={7.4} width={1.2} height={1.2} {...look} />,
  (look) => (
    <rect x={16.1} y={7.25} width={0.8} height={1.5} rx={0.15} {...look} />
  ),
  (look) => <path d="M18.8 7.4H20.2V8.4H19.5L19.05 8.8V8.4H18.8Z" {...look} />,
];

const Channels: StripArt = ({ progress }) => {
  const x = useTransform(
    progress,
    [0.04, 0.16, 0.22, 0.34, 0.4, 0.52, 0.58, 0.7, 0.76, 0.88],
    [8, 10.5, 10.5, 13.5, 13.5, 16.5, 16.5, 19.5, 19.5, 22],
  );
  const moving = useTransform(progress, (p) => (p > 0.04 && p < 0.88 ? 1 : 0));
  return (
    <>
      <path d="M8 8H22" {...wire} />
      <rect x={5} y={7.45} width={3} height={1.1} {...sheet} />
      <rect x={5} y={7.45} width={3} height={1.1} {...tint} />
      <motion.circle cy={8} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      {channels.map((shape, i) => (
        <g key={i}>
          {shape(sheet)}
          <Seen progress={progress} from={0.16 + i * 0.18} to={0.2 + i * 0.18}>
            {shape(tint)}
          </Seen>
        </g>
      ))}
      <path d="M9.8 7.5L10.5 8.1L11.2 7.5" {...outline} fill="none" />
      <circle cx={13.5} cy={7.85} r={0.18} {...outline} fill="none" />
      <path d="M13.15 8.45a0.35 0.3 0 0 1 0.7 0" {...outline} fill="none" />
      <path d="M16.35 8.45H16.65" {...ruled} />
    </>
  );
};

/** Instantly: leads from one list go out through many mailboxes in turn. */
const mailboxes = [5.4, 6.7, 8, 9.3, 10.6];

const Mailboxes: StripArt = ({ progress }) => (
  <>
    <path
      d={`M9 8H11M11 ${mailboxes[0]}V${mailboxes[4]}${mailboxes
        .map((y) => `M11 ${y}H12.4M13.6 ${y}H20.5`)
        .join("")}`}
      {...wire}
    />
    <rect x={5.5} y={5} width={3.5} height={6} {...sheet} />
    <Rows x={6.1} width={2.3} />
    {mailboxes.map((y, i) => {
      const from = 0.04 + i * 0.16;
      const box = { x: 12.4, y: y - 0.42, width: 1.2, height: 0.84 };
      return (
        <g key={y}>
          <Dot
            progress={progress}
            from={from}
            to={from + 0.1}
            way={[
              [9, 8],
              [11, 8],
              [11, y],
              [12.4, y],
            ]}
          />
          <Dot
            progress={progress}
            from={from + 0.1}
            to={from + 0.2}
            way={[
              [13.6, y],
              [20.5, y],
            ]}
          />
          <rect {...box} {...sheet} />
          <Seen progress={progress} from={from + 0.08} to={from + 0.1} until={from + 0.14}>
            <rect {...box} {...tint} />
          </Seen>
          <path
            d={`M12.4 ${y - 0.42}L13 ${y}L13.6 ${y - 0.42}`}
            {...outline}
            fill="none"
          />
        </g>
      );
    })}
  </>
);

/* ---- Email verifiers ------------------------------------------------------- */

/* A line of dashes for an answer that does not commit, in pixels, since
   the lines keep their weight at every size. */
const dashes = { ...wire, fill: "none", strokeDasharray: "3 2.5" };

/** An address as a card. It fills at `firm`. With `open` its line is
 *  dashes from then on, until `until`: an answer that does not commit. */
function Letter({
  progress,
  x,
  y,
  width = 3,
  height = 1.1,
  firm,
  open,
  until,
  ours,
}: Drawn & {
  x: number;
  y: number;
  width?: number;
  height?: number;
  firm?: number;
  open?: number;
  until?: number;
  /** Settled by pipe0. */
  ours?: boolean;
}) {
  const card = { x, y: y - height / 2, width, height };
  const filled = useTransform(progress, (p) =>
    firm === undefined ? 0 : ease(span(p, firm, firm + 0.05)),
  );
  const dashed = useTransform(progress, (p) =>
    open === undefined
      ? 0
      : ease(span(p, open, open + 0.05)) *
        (until === undefined ? 1 : 1 - ease(span(p, until, until + 0.05))),
  );
  const solid = useTransform(dashed, (v) => 1 - v);
  return (
    <>
      <rect {...card} fill="#fff" />
      <motion.rect
        {...card}
        {...(ours ? { fill: INDIGO, fillOpacity: 0.12 } : tint)}
        style={{ opacity: filled }}
      />
      <motion.rect {...card} {...outline} fill="none" style={{ opacity: solid }} />
      <motion.rect {...card} {...dashes} style={{ opacity: dashed }} />
    </>
  );
}

/** A mail server: a rack of mailboxes. What lights up in it
 *  (`children`) lies under its lines. */
function MailRack({
  x,
  y,
  width = 4,
  slots = 4,
  slot = 1.5,
  children,
}: {
  x: number;
  y: number;
  width?: number;
  slots?: number;
  slot?: number;
  children?: ReactNode;
}) {
  let lines = "";
  for (let i = 0; i < slots; i++) {
    if (i > 0) lines += `M${x} ${y + i * slot}h${width}`;
    lines += `M${x + 1} ${y + (i + 0.5) * slot}h${width - 2}`;
  }
  const box = { x, y, width, height: slots * slot };
  return (
    <>
      <rect {...box} fill="#fff" />
      {children}
      <path d={lines} {...ruled} />
      <rect {...box} {...outline} fill="none" />
    </>
  );
}

const bulk = [4.6, 5.9, 7.2, 8.5, 9.8, 11.1];
const unsettled = [1, 3, 4];

/** MillionVerifier: a long list through one check, fast; the addresses on
 *  domains that take every name come back open. */
const Bulk: StripArt = ({ progress }) => (
  <>
    <path d={bulk.map((y) => `M9.5 ${y}H17`).join("")} {...wire} />
    {bulk.map((y) => (
      <rect key={y} x={6} y={y - 0.4} width={3.5} height={0.8} {...sheet} />
    ))}
    <rect x={12.95} y={3.9} width={0.6} height={7.9} {...sheet} />
    {bulk.map((y, i) => {
      const to = 0.22 + i * 0.09;
      const open = unsettled.includes(i);
      return (
        <g key={y}>
          <Dot progress={progress} from={to - 0.18} to={to} way={[[9.5, y], [17, y]]} />
          <Seen progress={progress} from={to - 0.01} to={to + 0.03}>
            <Letter
              progress={progress}
              x={17}
              y={y}
              width={3.5}
              height={0.8}
              firm={open ? undefined : to}
              open={open ? -1 : undefined}
            />
          </Seen>
        </g>
      );
    })}
  </>
);

/** Emailable: a check against a time limit. A server too slow for it
 *  is asked again. */
const Again: StripArt = ({ progress }) => {
  const swept = useTransform(progress, (p) =>
    p < 0.5 ? ease(span(p, 0.05, 0.4)) : 0.35 * ease(span(p, 0.55, 0.68)),
  );
  const wedge = useTransform(swept, (s) => {
    if (s <= 0.001) return "M13.5 5.4";
    const a = Math.min(s, 0.999) * 2 * Math.PI;
    const x = 13.5 + 0.9 * Math.sin(a);
    const y = 5.4 - 0.9 * Math.cos(a);
    return `M13.5 5.4V4.5A0.9 0.9 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}Z`;
  });
  return (
    <>
      <path d="M9.5 8H17.5M13.5 6.3V8" {...wire} />
      <MailRack x={17.5} y={5}>
        <Seen progress={progress} from={0.64} to={0.68}>
          <rect x={17.5} y={6.5} width={4} height={1.5} {...tint} />
        </Seen>
      </MailRack>
      <circle cx={13.5} cy={5.4} r={0.9} {...sheet} />
      <motion.path d={wedge} {...tint} />
      <Dot progress={progress} from={0.05} to={0.2} way={[[9.5, 8], [17.5, 8]]} />
      <Dot progress={progress} from={0.4} to={0.5} way={[[17.5, 8], [9.5, 8]]} />
      <Dot progress={progress} from={0.55} to={0.64} way={[[9.5, 8], [17.5, 8]]} />
      <Dot progress={progress} from={0.7} to={0.8} way={[[17.5, 8], [9.5, 8]]} />
      <Letter progress={progress} x={6.5} y={8} open={0.48} until={0.8} firm={0.8} />
    </>
  );
};

const vetted = [4.85, 6.15, 7.45, 8.75, 10.05];

/** ZeroBounce: an address on a catch-all domain, looked up in a list of
 *  domains it has vetted. */
const Vetted: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H15" {...wire} />
    <Letter progress={progress} x={5.5} y={8} width={5} open={-1} until={0.62} firm={0.62} />
    <path d="M8.5 7.45V8.55" {...ruled} />
    <Seen progress={progress} from={0.04} to={0.1} until={0.56}>
      <rect x={8.5} y={7.45} width={2} height={1.1} {...tint} />
    </Seen>
    <Table x={15} y={4.85} columns={1} rows={5} column={6.5} row={1.3}>
      {[0, 1].map((row) => (
        <Seen
          key={row}
          progress={progress}
          from={0.2 + row * 0.08}
          to={0.23 + row * 0.08}
          until={0.27 + row * 0.08}
        >
          <rect x={15} y={vetted[row]} width={6.5} height={1.3} {...tint} />
        </Seen>
      ))}
      <Seen progress={progress} from={0.36} to={0.42}>
        <rect x={15} y={vetted[2]} width={6.5} height={1.3} {...tint} />
      </Seen>
      {vetted.map((y) => (
        <path
          key={y}
          d={`M15.5 ${y + 0.7}l0.25 0.25l0.5 -0.5M16.8 ${y + 0.65}H20.8`}
          {...ruled}
          fill="none"
        />
      ))}
    </Table>
    <Dot progress={progress} from={0.06} to={0.2} way={[[10.5, 8], [15, 8]]} />
    <Dot progress={progress} from={0.46} to={0.6} way={[[15, 8], [10.5, 8]]} />
  </>
);

const accounts = [18.1, 19.25, 20.4];

/** Bouncer: a made-up address tests the domain first; then the real one
 *  is checked for whether it is registered. */
const Probe: StripArt = ({ progress }) => (
  <>
    <path d="M9 6H17M9 10H17" {...wire} />
    <Letter progress={progress} x={6} y={6} open={-1} />
    <Letter progress={progress} x={6} y={10} firm={0.74} />
    <MailRack x={17} y={4.5} width={4.5} slots={2}>
      <Seen progress={progress} from={0.18} to={0.24}>
        <rect x={17} y={4.5} width={4.5} height={3} {...tint} />
      </Seen>
    </MailRack>
    <rect x={17} y={8.75} width={4.5} height={2.5} {...sheet} />
    <Seen progress={progress} from={0.56} to={0.62}>
      <rect x={18.75} y={9.05} width={1} height={1.9} {...tint} />
    </Seen>
    {accounts.map((x) => (
      <path
        key={x}
        d={`M${x + 0.25} 9.6a0.25 0.25 0 1 0 -0.5 0a0.25 0.25 0 1 0 0.5 0M${x - 0.45} 10.75a0.45 0.4 0 0 1 0.9 0`}
        {...ruled}
        fill="none"
      />
    ))}
    <Dot progress={progress} from={0.04} to={0.18} way={[[9, 6], [17, 6]]} />
    <Dot progress={progress} from={0.24} to={0.36} way={[[17, 6], [9, 6]]} />
    <Dot progress={progress} from={0.42} to={0.56} way={[[9, 10], [17, 10]]} />
    <Dot progress={progress} from={0.62} to={0.74} way={[[17, 10], [9, 10]]} />
  </>
);

/** pipe0's email waterfalls: a catch-all answer is refused, and the next
 *  provider is asked. */
const Skip: StripArt = ({ progress }) => (
  <>
    <path
      d="M8 8H11M11.6 8H14.5M14.5 6V10M14.5 6H19M14.5 8H19M14.5 10H19"
      {...wire}
    />
    <Letter progress={progress} x={5} y={8} firm={0.82} ours />
    <rect x={11} y={4.9} width={0.6} height={6.2} fill="#fff" />
    <Seen progress={progress} from={0.36} to={0.4} until={0.46}>
      <rect x={11} y={4.9} width={0.6} height={6.2} fill={INDIGO} fillOpacity={0.18} />
    </Seen>
    <Seen progress={progress} from={0.76} to={0.8} until={0.86}>
      <rect x={11} y={4.9} width={0.6} height={6.2} fill={INDIGO} fillOpacity={0.18} />
    </Seen>
    <rect x={11} y={4.9} width={0.6} height={6.2} {...outline} stroke={INDIGO} fill="none" />
    {[6, 8, 10].map((y, i) => (
      <Provider
        key={y}
        progress={progress}
        shape={providers[i].d}
        y={y}
        from={i === 0 ? 0.2 : i === 1 ? 0.62 : 2}
      />
    ))}
    {/* The catch-all answer, refused at the gate. */}
    <Seen progress={progress} from={0.36} to={0.4} until={0.5}>
      <circle cx={12.7} cy={8} r={0.42} {...sheet} />
      <path d="M12.1 8.6L13.3 7.4" {...outline} />
    </Seen>
    <Dot
      progress={progress}
      from={0.04}
      to={0.2}
      way={[[8, 8], [14.5, 8], [14.5, 6], [19, 6]]}
    />
    <Dot
      progress={progress}
      from={0.26}
      to={0.36}
      way={[[19, 6], [14.5, 6], [14.5, 8], [11.6, 8]]}
    />
    <Dot progress={progress} from={0.48} to={0.62} way={[[11.6, 8], [19, 8]]} />
    <Dot progress={progress} from={0.68} to={0.82} way={[[19, 8], [8, 8]]} />
  </>
);

/** LeadMagic: one key for the finder and the check. A name is found and
 *  checked; a bare address goes straight to the check. */
const Both: StripArt = ({ progress }) => (
  <>
    <path d="M8 6H10M12 6H15M8 10H15M15.6 6H18M15.6 10H18" {...wire} />
    <rect x={5} y={5.45} width={3} height={1.1} {...sheet} />
    <circle cx={5.6} cy={6} r={0.28} {...ruled} fill="none" />
    <Letter progress={progress} x={5} y={10} />
    <path d="M10 5.4V6.6a1 0.35 0 0 0 2 0V5.4" {...sheet} />
    <Seen progress={progress} from={0.14} to={0.2} until={0.3}>
      <path d="M10 5.4V6.6a1 0.35 0 0 0 2 0V5.4Z" {...tint} />
    </Seen>
    <ellipse cx={11} cy={5.4} rx={1} ry={0.35} {...sheet} />
    <rect x={15} y={4.75} width={0.6} height={6.5} {...sheet} />
    <Seen progress={progress} from={0.36} to={0.4} until={0.46}>
      <rect x={15} y={4.75} width={0.6} height={6.5} {...tint} />
    </Seen>
    <Seen progress={progress} from={0.66} to={0.7} until={0.76}>
      <rect x={15} y={4.75} width={0.6} height={6.5} {...tint} />
    </Seen>
    <Letter progress={progress} x={18} y={6} firm={0.54} />
    <Letter progress={progress} x={18} y={10} firm={0.84} />
    <Dot progress={progress} from={0.04} to={0.14} way={[[8, 6], [10, 6]]} />
    <Dot progress={progress} from={0.24} to={0.36} way={[[12, 6], [15, 6]]} />
    <Dot progress={progress} from={0.42} to={0.54} way={[[15.6, 6], [18, 6]]} />
    <Dot progress={progress} from={0.5} to={0.66} way={[[8, 10], [15, 10]]} />
    <Dot progress={progress} from={0.72} to={0.84} way={[[15.6, 10], [18, 10]]} />
  </>
);

/** MixRank: an index of earlier checks answers first; an address it does
 *  not hold is checked at its server, and the answer is kept. */
const Recall: StripArt = ({ progress }) => (
  <>
    <path d="M8 6H11M8 10H11M15 10H18.5" {...wire} />
    <Letter progress={progress} x={5} y={6} firm={0.34} />
    <Letter progress={progress} x={5} y={10} firm={0.94} />
    <path d="M11 5.2V10.8a2 0.55 0 0 0 4 0V5.2" {...sheet} />
    <Seen progress={progress} from={0.15} to={0.2}>
      <rect x={11.6} y={5.95} width={2.8} height={0.7} {...tint} />
    </Seen>
    <Seen progress={progress} from={0.8} to={0.85}>
      <rect x={11.6} y={9.45} width={2.8} height={0.7} {...tint} />
    </Seen>
    <path d="M11 7.4a2 0.55 0 0 0 4 0M11 8.9a2 0.55 0 0 0 4 0" {...ruled} fill="none" />
    <ellipse cx={13} cy={5.2} rx={2} ry={0.55} {...sheet} />
    <MailRack x={18.5} y={8.75} width={3} slots={2} slot={1.25}>
      <Seen progress={progress} from={0.64} to={0.68} until={0.76}>
        <rect x={18.5} y={8.75} width={3} height={1.25} {...tint} />
      </Seen>
    </MailRack>
    <Dot progress={progress} from={0.04} to={0.15} way={[[8, 6], [11, 6]]} />
    <Dot progress={progress} from={0.22} to={0.34} way={[[11, 6], [8, 6]]} />
    <Dot progress={progress} from={0.4} to={0.5} way={[[8, 10], [11, 10]]} />
    <Dot progress={progress} from={0.54} to={0.64} way={[[15, 10], [18.5, 10]]} />
    <Dot progress={progress} from={0.7} to={0.78} way={[[18.5, 10], [15, 10]]} />
    <Dot progress={progress} from={0.84} to={0.94} way={[[11, 10], [8, 10]]} />
  </>
);

/** Surfe: a long list goes into the vendor's box in one request, and each
 *  row is posted to an address of yours as soon as it is done. */
const Stream: StripArt = ({ progress }) => {
  const busy = useTransform(
    progress,
    (p) => ease(span(p, 0.2, 0.28)) * (1 - ease(span(p, 0.84, 0.9))),
  );
  return (
    <>
      <path d="M9.5 8H12M16 8H18.5" {...wire} />
      <rect x={6.5} y={4.5} width={3} height={7} {...sheet} />
      {[5.5, 6.5, 7.5, 8.5, 9.5, 10.5].map((y) => (
        <path key={y} d={`M7.1 ${y}H8.9`} {...ruled} />
      ))}
      <rect x={12} y={5.5} width={4} height={5} {...sheet} />
      <motion.rect x={12} y={5.5} width={4} height={5} {...tint} style={{ opacity: busy }} />
      <Hidden x={12.8} y={8} />
      <rect x={18.5} y={5} width={3} height={6} {...sheet} />
      <Rows x={19.1} width={1.8} />
      {kept.map((y, i) => (
        <Seen key={y} progress={progress} from={0.44 + i * 0.16} to={0.5 + i * 0.16}>
          <rect x={19.1} y={y} width={1.8} height={1.1} {...tint} />
        </Seen>
      ))}
      <Dot progress={progress} from={0.04} to={0.2} way={[[9.5, 8], [12, 8]]} />
      {kept.map((y, i) => (
        <Dot
          key={y}
          progress={progress}
          from={0.32 + i * 0.16}
          to={0.44 + i * 0.16}
          way={[[16, 8], [18.5, 8]]}
        />
      ))}
    </>
  );
};

/** pipe0 over MCP: the agent makes one call. The chain runs behind it, and
 *  the answer comes back marked with the provider that found it. */
const Chain: StripArt = ({ progress }) => (
  <>
    <path d="M10.5 8H21" {...wire} />
    <rect {...agent} />
    <rect x={12.75} y={5.75} width={9.5} height={4.5} fill="#fff" />
    <path d="M12.75 8H21" {...wire} />
    <Looks progress={progress} shape={providers[0].d} x={15} from={0.3} />
    <Looks progress={progress} shape={providers[1].d} x={17.5} from={0.42} />
    <Looks progress={progress} shape={providers[2].d} x={20} from={0.54} answers />
    <rect
      x={12.75}
      y={5.75}
      width={9.5}
      height={4.5}
      {...outline}
      fill="none"
      stroke={INDIGO}
    />
    <Dot progress={progress} from={0.04} to={0.18} way={[[10.5, 8], [12.75, 8]]} />
    <Runner
      progress={progress}
      at={[0.18, 0.3, 0.36, 0.42, 0.48, 0.54]}
      xs={[12.75, 15, 15, 17.5, 17.5, 20]}
    />
    <Dot progress={progress} from={0.62} to={0.78} way={[[20, 8], [10.5, 8]]} />
    <Seen progress={progress} from={0.78}>
      <path
        d={providers[2].d}
        transform="translate(8.5 8) scale(0.7)"
        fill={INDIGO}
        fillOpacity={0.18}
        {...outline}
      />
    </Seen>
  </>
);

/** The drawing of each tool, and what it shows in words. */
export const toolArt = {
  chain: {
    Drawing: Chain,
    shows:
      "An agent makes one call. Behind it, three providers are asked in turn, and the third answers. The answer comes back to the agent marked with the provider that found it.",
  },
  stream: {
    Drawing: Stream,
    shows:
      "A long list goes into a closed box in one request. Each row is sent on to a second address as soon as it is done, one after another, while the box keeps working.",
  },
  bulk: {
    Drawing: Bulk,
    shows:
      "A long list runs through one check, an address at a time. Three come back open, because their domains accept every name.",
  },
  again: {
    Drawing: Again,
    shows:
      "An address asks a mail server against a time limit. The first answer doesn't come in time and stays open. Asked again, the server answers and the address is confirmed.",
  },
  vetted: {
    Drawing: Vetted,
    shows:
      "An address on a catch-all domain, open at first, is looked up in a list of vetted domains. Its domain is on the list, and the address comes back valid.",
  },
  probe: {
    Drawing: Probe,
    shows:
      "A made-up address tests the domain first, and the server accepts it. The real address is then checked for whether it is registered and comes back deliverable.",
  },
  skip: {
    Drawing: Skip,
    shows:
      "A record asks providers in turn. The first answers with a catch-all address, which the waterfall refuses. The second answers with a valid one, which lands.",
  },
  both: {
    Drawing: Both,
    shows:
      "Under one key, a name goes through the finder and a bare address goes straight to the check. Both come back confirmed.",
  },
  recall: {
    Drawing: Recall,
    shows:
      "One address is answered from an index of earlier checks. Another isn't in it yet: it is checked at its mail server, the answer is kept in the index, and the address is confirmed.",
  },
  web: {
    Drawing: Web,
    shows:
      "A query goes out over many pages of the open web. Three pages match, and each becomes a row of a list.",
  },
  approval: {
    Drawing: Approval,
    shows:
      "An agent writes to a record in a CRM. The write waits at a gate until it is approved, then lands, and a line is added to the log.",
  },
  selffill: {
    Drawing: SelfFill,
    shows:
      "A record in a CRM fills its own empty fields, one after another.",
  },
  channels: {
    Drawing: Channels,
    shows:
      "One lead runs through a sequence of four steps, each on another channel: an email, a message on a social network, a call and a text.",
  },
  mailboxes: {
    Drawing: Mailboxes,
    shows:
      "Leads from one list go out through five mailboxes in turn, one send from each.",
  },
  checks: {
    Drawing: Checks,
    shows:
      "An email comes out of a closed box and passes three checks in a row. Only then does it come out as the answer.",
  },
  host: {
    Drawing: Host,
    shows:
      "Inside another product's window, a closed box sits beside a table and fills one of its columns.",
  },
  column: {
    Drawing: Column,
    shows:
      "A table with a waterfall column. The providers set on the column look in order, and the column fills.",
  },
  pinned: {
    Drawing: Pinned,
    shows:
      "A record asks a locked database first and finds nothing. It passes one outside provider, and the second answers.",
  },
  parallel: {
    Drawing: Parallel,
    shows:
      "A record asks a database first and finds nothing. It then goes to five vendors at once, and one answer is kept.",
  },
  datasets: {
    Drawing: Datasets,
    shows:
      "An agent asks one company's own database twice. Each request writes a new dataset, and the first one stays as it was.",
  },
  workflows: {
    Drawing: Workflows,
    shows:
      "A command line reads a table and leaves it as it is. Then it builds a workflow of three steps on the server and runs a record through them.",
  },
  batch: {
    Drawing: Batch,
    shows:
      "An agent sends a batch of records to one database. The answers come back in batches and fill the agent.",
  },
  builds: {
    Drawing: Builds,
    shows:
      "An agent builds a table on a server from outside: it adds a column, the column fills, and it adds the next.",
  },
  sources: {
    Drawing: Sources,
    shows:
      "Three sources feed one database: web pages read by machine, contacts shared from users' email, and records a researcher checks by hand.",
  },
  sequence: {
    Drawing: Sequence,
    shows:
      "A contact comes out of a database and goes straight into a sequence of three emails.",
  },
  verified: {
    Drawing: Verified,
    shows:
      "Mobile numbers from a database, each checked by a call before it is handed over.",
  },
  sidebar: {
    Drawing: Sidebar,
    shows:
      "A profile open in the browser. A panel beside it fills with the person's work email and mobile number.",
  },
  list: {
    Drawing: List,
    shows:
      "A list goes through a closed box. The rows that come back filled are paid for; the empty one costs nothing.",
  },
  order: {
    Drawing: Order,
    shows:
      "Three providers in an order you set, and two of them change places. Each row of the result is marked with the provider that answered it.",
  },
  live: {
    Drawing: Live,
    shows:
      "A record comes from a dataset first. Then a web page is read, and the same record is filled again, fresh.",
  },
  webhook: {
    Drawing: Webhook,
    shows:
      "A batch of rows goes into a closed box. When the box is done, the filled rows arrive at a second address, not back at the caller.",
  },
  validated: {
    Drawing: Validated,
    shows:
      "A contact goes into a closed box. The answer passes a check before it is counted; a second slot stays empty.",
  },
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
