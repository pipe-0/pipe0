import { Fragment, useId } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { Shown } from "@/components/features/compare/agent-stages";
import {
  ease,
  easeOut,
  GREY,
  INDIGO,
  INK,
  LINE,
  Mark,
  Pin,
  pinned,
  Plate,
  span,
  useAppear,
  type Tool,
} from "@/components/features/compare/blueprint";
import { Block } from "@/components/features/review/kit";
import {
  land,
  MAP,
  place,
} from "@/components/features/review/treg-figures";
import { type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * The figures of an alternatives page: one for each difference, on the
 * right half of its passage (compare/agent-stages.tsx, `Limitation`).
 *
 * A figure is one drawing on a full sheet, with room around it. It shows
 * the point of the passage's title and nothing else; the words beside it
 * say what each tool does. Where a part of the drawing belongs to a tool,
 * that tool's mark is pinned to it, and tools that stand together are the
 * same in this respect.
 */

type Drawn = { progress: MotionValue<number> };

/** The two gateways, the page's own tool first. */
const gateways = (them: Tool): Tool[] =>
  them === "Monid" ? ["Monid", "Treg"] : ["Treg", "Monid"];

/** Marks side by side, the first one centred on a cell position. */
function Whose({ tools, x, y }: { tools: Tool[]; x: number; y: number }) {
  return tools.map((tool, index) => (
    <Pin key={tool} x={x + index * 1.6} y={y}>
      <Mark tool={tool} className={pinned} />
    </Pin>
  ));
}

/* ---- 1. Who builds the workflow -------------------------------------- */

/* The three steps of a job, as pieces: a circle, a triangle and a square,
   each drawn around its own middle. */
type Kind = "circle" | "triangle" | "square";
const KINDS: Kind[] = ["circle", "triangle", "square"];
const PIECE = 1.5;

function Piece({ kind, lit }: { kind: Kind; lit?: MotionValue<number> }) {
  const shape = (fill: string, opacity?: MotionValue<number>) => {
    const drawn = {
      fill,
      stroke: INK,
      strokeWidth: LINE / PIECE,
      strokeLinejoin: "round" as const,
      style: opacity && { fillOpacity: opacity },
    };
    if (kind === "circle") return <motion.circle r={0.7} {...drawn} />;
    if (kind === "triangle")
      return <motion.path d="M0 -0.74L0.8 0.62H-0.8Z" {...drawn} />;
    return (
      <motion.rect x={-0.62} y={-0.62} width={1.24} height={1.24} {...drawn} />
    );
  };
  return (
    <g transform={`scale(${PIECE})`}>
      {shape("#fff")}
      {lit && shape(INK, lit)}
    </g>
  );
}

/* Where the pieces stand, and the two rows: fetched one at a time above,
   joined on one line below. */
const STEPS = [11, 16, 21];
const FETCHED = [
  { y: 5.3, turn: 0 },
  { y: 7.1, turn: -14 },
  { y: 5.6, turn: 17 },
];
const ROW = { fetched: 6, joined: 14 };
const LINE_FROM = 8;
const LINE_TO = 24;

function Fetched({ progress, index }: Drawn & { index: number }) {
  const at = FETCHED[index];
  const from = 0.05 + index * 0.13;
  const landed = (p: number) => easeOut(span(p, from, from + 0.14));
  const opacity = useAppear(progress, from, from + 0.05);
  const x = useTransform(progress, (p) => STEPS[index] + 3 * (1 - landed(p)));
  const rotate = useTransform(progress, (p) => at.turn * landed(p));
  return (
    <motion.g style={{ x, y: at.y, rotate, opacity }}>
      <Piece kind={KINDS[index]} />
    </motion.g>
  );
}

function Run({ progress, index }: Drawn & { index: number }) {
  // A piece fills in as the run passes its middle.
  const passed =
    0.56 + (0.36 * (STEPS[index] - LINE_FROM)) / (LINE_TO - LINE_FROM);
  const lit = useTransform(
    progress,
    (p) => 0.14 * ease(span(p, passed - 0.03, passed + 0.05)),
  );
  return (
    <g transform={`translate(${STEPS[index]} ${ROW.joined})`}>
      <Piece kind={KINDS[index]} lit={lit} />
    </g>
  );
}

/**
 * A gateway fetches; it does not join. Above, three pieces arrive one at a
 * time and lie where they land. Below, the same three stand on one line
 * and a run passes through them.
 */
export function Workflow({ progress, them }: Shown) {
  const pieces = useAppear(progress, 0.48, 0.56);
  const at = useTransform(
    progress,
    (p) => LINE_FROM + (LINE_TO - LINE_FROM) * ease(span(p, 0.56, 0.92)),
  );
  return (
    <Plate
      over={
        <>
          <Whose tools={gateways(them)} x={3} y={ROW.fetched} />
          <Whose tools={["Deepline", "pipe0"]} x={3} y={ROW.joined} />
        </>
      }
    >
      {KINDS.map((kind, index) => (
        <Fetched key={kind} progress={progress} index={index} />
      ))}
      <motion.g style={{ opacity: pieces }}>
        <motion.line
          x1={LINE_FROM}
          y1={ROW.joined}
          x2={at}
          y2={ROW.joined}
          stroke={INK}
          strokeWidth={LINE}
        />
        {KINDS.map((kind, index) => (
          <Run key={kind} progress={progress} index={index} />
        ))}
        <motion.circle cx={at} cy={ROW.joined} r={0.3} fill={INK} />
      </motion.g>
    </Plate>
  );
}

/* ---- 2. What a test returned ----------------------------------------- */

/* The people in our test, a cell each: 120 of them, thirty to a row. One
   block per tool we ran it on, with the usable work emails filled in. */
const TESTED: { tool: Tool; usable: number; top: number }[] = [
  { tool: "Treg", usable: 95, top: 4 },
  { tool: "Deepline", usable: 74, top: 9 },
  { tool: "pipe0", usable: 100, top: 14 },
];
const PEOPLE = { x: 7, cols: 30, total: 120, size: 0.5 };
const filling = (row: number) => 0.06 + row * 0.3;

function Counted({
  progress,
  row,
  children,
}: Drawn & { row: number; children: number }) {
  const opacity = useAppear(
    progress,
    filling(row) + 0.2,
    filling(row) + 0.26,
  );
  return (
    <Pin x={24} y={TESTED[row].top + 1} style={{ opacity }}>
      <span
        className={cn(type.small, "font-medium tabular-nums text-foreground")}
      >
        {children}
      </span>
    </Pin>
  );
}

function Usable({ progress, row }: Drawn & { row: number }) {
  const { tool, usable, top } = TESTED[row];
  const filled = useTransform(
    progress,
    (p) => usable * ease(span(p, filling(row), filling(row) + 0.24)),
  );
  return (
    <Block
      x={PEOPLE.x}
      y={top}
      cols={PEOPLE.cols}
      total={PEOPLE.total}
      filled={filled}
      size={PEOPLE.size}
      colour={tool === "pipe0" ? INDIGO : INK}
    />
  );
}

export function Tested({ progress }: Shown) {
  return (
    <Plate
      over={TESTED.map(({ tool, usable, top }, row) => (
        <Fragment key={tool}>
          <Whose tools={[tool]} x={3} y={top + 1} />
          <Counted progress={progress} row={row}>
            {usable}
          </Counted>
        </Fragment>
      ))}
    >
      {TESTED.map(({ tool }, row) => (
        <Usable key={tool} progress={progress} row={row} />
      ))}
    </Plate>
  );
}

/* ---- 3. What "no markup" leaves out ---------------------------------- */

/* The price you pay a gateway, as a bar: the provider's list price. A part
   of it stays with the gateway. How large that part is, is not public: the
   line that cuts it off is dashed, and it wanders before it rests. */
const PRICE = { x: 8, y: 8, width: 16, height: 4, rest: 19 };

export function ListPrice({ progress, them }: Shown) {
  const width = useTransform(
    progress,
    (p) => PRICE.width * ease(span(p, 0.06, 0.34)),
  );
  const cut = useTransform(progress, (p) => {
    const settling = span(p, 0.4, 0.94);
    return (
      PRICE.rest + 3 * Math.sin(settling * Math.PI * 5) * (1 - settling)
    );
  });
  const kept = useTransform(cut, (x) => PRICE.x + PRICE.width - x);
  const shown = useAppear(progress, 0.36, 0.44);
  return (
    <Plate over={<Whose tools={gateways(them)} x={3} y={10} />}>
      <motion.rect
        x={PRICE.x}
        y={PRICE.y}
        width={width}
        height={PRICE.height}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.g style={{ opacity: shown }}>
        <motion.rect
          x={cut}
          y={PRICE.y}
          width={kept}
          height={PRICE.height}
          fill={GREY}
          fillOpacity={0.3}
        />
        <motion.line
          x1={cut}
          x2={cut}
          y1={PRICE.y - 1}
          y2={PRICE.y + PRICE.height + 1}
          stroke={INK}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.24"
        />
      </motion.g>
    </Plate>
  );
}

/* ---- 4. Where the team works ----------------------------------------- */

/* The world of the Treg review's map (review/treg-figures.tsx), with each
   tool's mark on the places its team works from. */
const HOMES: { tool: Tool; lat: number; lon: number }[] = [
  { tool: "Treg", lat: 32.06, lon: 118.8 }, // Nanjing
  { tool: "Treg", lat: 23.81, lon: 90.41 }, // Dhaka
  { tool: "Treg", lat: -33.87, lon: 151.21 }, // New South Wales
  { tool: "Monid", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "Deepline", lat: 40.71, lon: -74.01 }, // New York
  { tool: "pipe0", lat: 52.52, lon: 13.4 }, // Berlin
];
/** How far down the sheet the map stands, in cells. */
const DOWN = 3;
const arriving = (index: number) => 0.08 + index * 0.13;

function Home({ progress, index }: Drawn & { index: number }) {
  const { tool, lat, lon } = HOMES[index];
  const [x, y] = place(lat, lon);
  const opacity = useAppear(
    progress,
    arriving(index),
    arriving(index) + 0.06,
  );
  return (
    <Pin x={x} y={y + DOWN} style={{ opacity }}>
      <Mark tool={tool} className={pinned} />
    </Pin>
  );
}

function Arrival({ progress, index }: Drawn & { index: number }) {
  const { tool, lat, lon } = HOMES[index];
  const [x, y] = place(lat, lon);
  const at = arriving(index);
  const r = useTransform(progress, (p) => 0.6 + 1.2 * span(p, at, at + 0.2));
  const opacity = useTransform(
    progress,
    (p) => span(p, at, at + 0.03) * (1 - span(p, at + 0.06, at + 0.2)),
  );
  return (
    <>
      {/* The land's dots are cleared under a mark, so it stands on plain
          paper. */}
      <circle cx={x} cy={y} r={0.85} fill="var(--well)" />
      <motion.circle
        cx={x}
        cy={y}
        r={r}
        stroke={tool === "pipe0" ? INDIGO : INK}
        strokeWidth={LINE}
        style={{ opacity }}
      />
    </>
  );
}

export function Teams({ progress }: Shown) {
  const id = useId();
  return (
    <Plate
      over={HOMES.map((home, index) => (
        <Home
          key={`${home.lat} ${home.lon}`}
          progress={progress}
          index={index}
        />
      ))}
    >
      <defs>
        <pattern
          id={id}
          x={MAP.x}
          y={MAP.y}
          width={MAP.dot}
          height={MAP.dot}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={MAP.dot / 2} cy={MAP.dot / 2} r={0.075} fill={GREY} />
        </pattern>
      </defs>
      <g transform={`translate(0 ${DOWN})`}>
        <path d={land} fill={`url(#${id})`} />
        {HOMES.map((home, index) => (
          <Arrival
            key={`${home.lat} ${home.lon}`}
            progress={progress}
            index={index}
          />
        ))}
      </g>
    </Plate>
  );
}

/* ---- 5. The audit ---------------------------------------------------- */

/* Four reports, one for each tool, and an auditor's seal on the one that
   has been reported on. */
const REPORT = { xs: [3, 9, 15, 21], y: 6, width: 4, height: 5 };
const SEAL = { r: 1.2 };
const AUDITED: Tool = "Deepline";

function Report({
  progress,
  tool,
  index,
}: Drawn & { tool: Tool; index: number }) {
  const x = REPORT.xs[index];
  const colour = tool === "pipe0" ? INDIGO : INK;
  const page = useAppear(progress, 0.06 + index * 0.08, 0.16 + index * 0.08);
  const stamped = useTransform(progress, (p) => {
    const t = span(p, 0.56, 0.72);
    // It comes down a little too large and settles.
    return t === 0 ? 0 : 1 + 0.5 * (1 - easeOut(t));
  });
  const seal = useAppear(progress, 0.56, 0.62);
  const at = { x: x + REPORT.width, y: REPORT.y + REPORT.height - 1 };
  return (
    <>
      <motion.g style={{ opacity: page }}>
        <rect
          x={x}
          y={REPORT.y}
          width={REPORT.width}
          height={REPORT.height}
          fill="#fff"
          stroke={colour}
          strokeWidth={LINE}
        />
        <path
          d={`M${x + 0.8} ${REPORT.y + 1.2}h2.4m-2.4 0.9h2.4m-2.4 0.9h1.3`}
          stroke={colour}
          strokeOpacity={0.5}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      </motion.g>
      {tool === AUDITED && (
        <motion.g style={{ x: at.x, y: at.y, scale: stamped, opacity: seal }}>
          <circle
            r={SEAL.r}
            fill="#fff"
            stroke={colour}
            strokeWidth={LINE * 1.6}
          />
          <path
            d="M-0.52 0.02l0.38 0.4l0.7 -0.78"
            stroke={colour}
            strokeWidth={LINE * 1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      )}
    </>
  );
}

export function Audited({ progress, them }: Shown) {
  const tools: Tool[] = [...gateways(them), "Deepline", "pipe0"];
  return (
    <Plate
      over={tools.map((tool, index) => (
        <Whose
          key={tool}
          tools={[tool]}
          x={REPORT.xs[index] + REPORT.width / 2}
          y={REPORT.y + REPORT.height + 2}
        />
      ))}
    >
      {tools.map((tool, index) => (
        <Report key={tool} progress={progress} tool={tool} index={index} />
      ))}
    </Plate>
  );
}
