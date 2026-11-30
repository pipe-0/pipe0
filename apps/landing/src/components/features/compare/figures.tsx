import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, type ReactNode } from "react";
import { Spark, type Shown } from "@/components/features/compare/agent-stages";
import {
  ease,
  GREY,
  Hatch,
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

/**
 * More figures for the limitations of a comparison page, in the manner of
 * the first six (agent-stages.tsx): one principle each, drawn in cells on
 * a full sheet, the other tool in ink and pipe0 in indigo. Each plays once.
 */

/** The two marks, pinned where each side of a figure stands. */
function Sides({
  them,
  at,
}: {
  them: Tool;
  at: { them: [number, number]; pipe0: [number, number] };
}) {
  return (
    <>
      <Pin x={at.them[0]} y={at.them[1]}>
        <Mark tool={them} className={pinned} />
      </Pin>
      <Pin x={at.pipe0[0]} y={at.pipe0[1]}>
        <Mark tool="pipe0" className={pinned} />
      </Pin>
    </>
  );
}

/** Something let go above the sheet at `at`, falling `fall` cells into
 *  place. */
function Dropped({
  progress,
  at,
  fall = 11,
  children,
}: {
  progress: MotionValue<number>;
  at: number;
  fall?: number;
  children: ReactNode;
}) {
  const y = useTransform(
    progress,
    (p) => -fall * (1 - span(p, at, at + 0.14) ** 2),
  );
  const there = useTransform(progress, (p) => span(p, at - 0.02, at));
  return <motion.g style={{ y, opacity: there }}>{children}</motion.g>;
}

/* ---- Docked ---------------------------------------------------------- */

/* Above, a dataset and a sequencer that come as one piece: pick one and
   you have picked the other. Below, a dataset left open, and three
   sequencers plugged into it. A square with an arrowhead is a sequencer. */
const sender = (x: number, y: number, side: number) =>
  `M${x + side * 0.38} ${y + side * 0.28}L${x + side * 0.72} ${y + side * 0.5}L${x + side * 0.38} ${y + side * 0.72}Z`;

export function Docked({ progress, them }: Shown) {
  const id = useId();
  const apart = useTransform(
    progress,
    (p) => 5 * (1 - ease(span(p, 0.05, 0.28))),
  );
  const welded = useAppear(progress, 0.28, 0.38);
  const wired = useAppear(progress, 0.5, 0.82);
  const plugged = [
    useAppear(progress, 0.58, 0.66),
    useAppear(progress, 0.68, 0.76),
    useAppear(progress, 0.78, 0.86),
  ];

  return (
    <Plate
      over={<Sides them={them} at={{ them: [3.5, 6], pipe0: [3.5, 14] }} />}
    >
      <defs>
        <Hatch id={id} colour={GREY} />
      </defs>
      <rect x={6} y={4} width={4} height={4} fill="#fff" />
      <rect
        x={6}
        y={4}
        width={4}
        height={4}
        fill={`url(#${id})`}
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.g style={{ x: apart }}>
        <rect
          x={10}
          y={4}
          width={4}
          height={4}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
        <path d={sender(10, 4, 4)} fill={INK} />
      </motion.g>
      <motion.rect
        x={6}
        y={4}
        width={8}
        height={4}
        stroke={INK}
        strokeWidth={LINE * 2.4}
        style={{ opacity: welded }}
      />

      <motion.path
        d="M10 14H18M14 11V17M14 11H18M14 17H18"
        stroke={INDIGO}
        strokeWidth={LINE}
        style={{ pathLength: wired }}
      />
      <rect x={6} y={12} width={4} height={4} fill="#fff" />
      <rect
        x={6}
        y={12}
        width={4}
        height={4}
        fill={INDIGO}
        fillOpacity={0.13}
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      {[10, 13, 16].map((y, i) => (
        <motion.g key={y} style={{ opacity: plugged[i] }}>
          <rect
            x={18}
            y={y}
            width={2}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
          <path d={sender(18, y, 2)} fill={INK} />
        </motion.g>
      ))}
    </Plate>
  );
}

/** The radius of a request or an answer drawn as a dot, and the line the
 *  heavier figures stand on. */
const BEAD = 0.34;
const FLOOR = 13;

/* ---- The whole and the part ------------------------------------------ */

/* Ten cells get used on each side. On one, a block of sixty-four was
   bought first, and the hatched rest is paid for and unused. On the
   other, only the ten were bought. */
const LOT = { side: 8, used: 10 };

/** The outline of the first `n` cells of a block `cols` wide. */
const firstCells = (n: number, cols: number) => {
  const full = Math.floor(n / cols);
  const rest = n % cols;
  if (n <= 0) return "M0 0";
  if (!full) return `M0 0H${rest}V1H0Z`;
  if (!rest) return `M0 0H${cols}V${full}H0Z`;
  return `M0 0H${cols}V${full}H${rest}V${full + 1}H0Z`;
};
const cellWalls = (() => {
  let d = `M0 1H${LOT.side}`;
  for (let x = 1; x < LOT.side; x++) d += `M${x} 0V2`;
  return d;
})();

function Used({
  progress,
  colour,
}: {
  progress: MotionValue<number>;
  colour: string;
}) {
  const id = useId();
  const d = useTransform(progress, (p) =>
    firstCells(Math.round(LOT.used * span(p, 0.34, 0.62)), LOT.side),
  );
  return (
    <>
      <defs>
        <clipPath id={id}>
          <motion.path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={LOT.side} height={2} fill="#fff" />
        <rect width={LOT.side} height={2} fill={colour} fillOpacity={0.16} />
        <path
          d={cellWalls}
          stroke={colour}
          strokeOpacity={0.45}
          strokeWidth={LINE * 0.6}
        />
      </g>
      <motion.path
        d={d}
        stroke={colour}
        strokeWidth={LINE}
        strokeLinejoin="round"
      />
    </>
  );
}

export function Whole({ progress, them }: Shown) {
  const id = useId();
  const bought = useAppear(progress, 0.05, 0.3);
  const idle = useAppear(progress, 0.68, 0.88);

  return (
    <Plate
      over={<Sides them={them} at={{ them: [8, 14.6], pipe0: [20, 14.6] }} />}
    >
      <defs>
        <Hatch id={id} colour={GREY} />
      </defs>
      <g transform="translate(4 5)">
        <rect width={LOT.side} height={LOT.side} fill="#fff" />
        <motion.rect
          width={LOT.side}
          height={LOT.side}
          fill={`url(#${id})`}
          style={{ opacity: idle }}
        />
        <Used progress={progress} colour={INK} />
        <motion.rect
          width={LOT.side}
          height={LOT.side}
          stroke={INK}
          strokeWidth={LINE * 1.6}
          style={{ pathLength: bought }}
        />
      </g>
      <g transform="translate(16 5)">
        <Used progress={progress} colour={INDIGO} />
      </g>
    </Plate>
  );
}

/* ---- Sealed ---------------------------------------------------------- */

/* A waterfall in a closed box: something goes in, something comes out,
   and the order inside is not yours to see or change. Beside it, the same
   steps in the open, and one of them moved to the top. */
const STEPS = [
  { y: 5, dash: undefined },
  { y: 8, dash: "1.5 0.45" },
  { y: 11, dash: "0.5 0.4" },
  { y: 14, dash: "2.6 0.45" },
] as const;
/** Where each step ends up once the third is moved to the top. */
const MOVED = [3, 3, -6, 0];

function Step({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: number;
}) {
  const { y, dash } = STEPS[index];
  const moved = useTransform(
    progress,
    (p) => MOVED[index] * ease(span(p, 0.46, 0.7)),
  );
  return (
    <motion.g style={{ y: moved }}>
      <rect x={16} y={y - 0.3} width={0.6} height={0.6} fill={INDIGO} />
      <path
        d={`M17.2 ${y}H25`}
        stroke={INDIGO}
        strokeWidth={LINE * 2.2}
        strokeDasharray={dash}
      />
    </motion.g>
  );
}

export function Sealed({ progress, them }: Shown) {
  const through = useTransform(
    progress,
    (p) => 13.6 * ease(span(p, 0.06, 0.36)),
  );
  const placed = useTransform(
    progress,
    (p) => (STEPS[0].y - BEAD - LINE - 2.6) * span(p, 0.76, 0.9) ** 2,
  );
  const let_go = useTransform(progress, (p) => span(p, 0.74, 0.76));

  return (
    <Plate
      over={<Sides them={them} at={{ them: [8.5, 2], pipe0: [20.5, 2] }} />}
    >
      <motion.circle
        cx={8.5}
        cy={3}
        r={BEAD}
        fill={INK}
        style={{ y: through }}
      />
      <rect
        x={5}
        y={5}
        width={7}
        height={10}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <path
        d="M6 7H11M6 9.5H11M6 12H11"
        stroke={GREY}
        strokeOpacity={0.5}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.3"
      />
      {STEPS.map((_, i) => (
        <Step key={i} progress={progress} index={i} />
      ))}
      <motion.circle
        cx={21}
        cy={2.6}
        r={BEAD}
        fill={INK}
        style={{ y: placed, opacity: let_go }}
      />
    </Plate>
  );
}

/* ---- Stations -------------------------------------------------------- */

/* A record on a line. Above, it passes one station and has one thing
   more written on it. Below, it passes three stations of three kinds and
   comes out with all of it. */
const RUN = 16;
const fieldLine = (n: number) => `M0.45 ${0.5 + n * 0.4}H${n ? 1.55 : 1.25}`;

function Record({
  progress,
  y,
  stops,
  colour,
}: {
  progress: MotionValue<number>;
  y: number;
  /** How far along the line each station stands. */
  stops: number[];
  colour: string;
}) {
  const x = useTransform(progress, (p) => RUN * ease(span(p, 0.08, 0.9)));
  return (
    <motion.g style={{ x }}>
      <rect x={5} y={y - 1} width={2} height={2} fill="#fff" />
      <rect
        x={5}
        y={y - 1}
        width={2}
        height={2}
        fill={colour}
        fillOpacity={0.1}
        stroke={colour}
        strokeWidth={LINE}
      />
      <g transform={`translate(5 ${y - 1})`}>
        <path
          d={fieldLine(0)}
          stroke={colour}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
        {stops.map((stop, i) => (
          <Written key={stop} x={x} after={stop} line={i + 1} colour={colour} />
        ))}
      </g>
    </motion.g>
  );
}

/** A line that is on the record once it has passed a station. */
function Written({
  x,
  after,
  line,
  colour,
}: {
  x: MotionValue<number>;
  after: number;
  line: number;
  colour: string;
}) {
  const there = useTransform(x, (at) => (at > after ? 1 : 0));
  return (
    <motion.path
      d={fieldLine(line)}
      stroke={colour}
      strokeWidth={LINE}
      strokeLinecap="round"
      style={{ opacity: there }}
    />
  );
}

export function Stations({ progress, them }: Shown) {
  return (
    <Plate over={<Sides them={them} at={{ them: [3, 6], pipe0: [3, 14] }} />}>
      <path d="M5 6H23M5 14H23" stroke={GREY} strokeWidth={LINE} />
      <Record progress={progress} y={6} stops={[8]} colour={INK} />
      <Record progress={progress} y={14} stops={[4, 8, 12]} colour={INDIGO} />
      <circle
        cx={14}
        cy={6}
        r={1.7}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <circle
        cx={10}
        cy={14}
        r={1.7}
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      <rect
        x={12.5}
        y={12.5}
        width={3}
        height={3}
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      <path
        d="M18 11.8L20.2 14L18 16.2L15.8 14Z"
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
        strokeLinejoin="round"
      />
    </Plate>
  );
}

/* ---- Sifted ---------------------------------------------------------- */

/* A field of dots is a catalog. On one side all of it is on offer. On the
   other a line passes over it, and what is left behind it are the few
   that passed the test. */
const FIELD = { y: 5, width: 8, height: 10 };
const PASSED: [number, number][] = [
  [17.5, 6.5],
  [21, 6],
  [23, 7.5],
  [18.5, 9],
  [22, 10],
  [17, 11.5],
  [20, 12],
  [23, 13],
  [19, 14],
];

function Passed({
  bar,
  x,
  y,
}: {
  bar: MotionValue<number>;
  x: number;
  y: number;
}) {
  const there = useTransform(bar, (at) => (at > y ? 1 : 0));
  return (
    <motion.g style={{ opacity: there }}>
      <circle cx={x} cy={y} r={0.62} stroke={INDIGO} strokeWidth={LINE} />
      <circle cx={x} cy={y} r={0.3} fill={INDIGO} />
    </motion.g>
  );
}

export function Sifted({ progress, them }: Shown) {
  const id = useId();
  const shown = useTransform(
    progress,
    (p) => FIELD.height * ease(span(p, 0.05, 0.3)),
  );
  const bar = useTransform(
    progress,
    (p) => FIELD.y + FIELD.height * ease(span(p, 0.42, 0.88)),
  );
  const rest = useTransform(bar, (at) => FIELD.y + FIELD.height - at);
  const swept = useTransform(progress, (p) => (p > 0.4 && p < 0.9 ? 1 : 0));

  return (
    <Plate
      over={<Sides them={them} at={{ them: [8, 3.4], pipe0: [20, 3.4] }} />}
    >
      <defs>
        <pattern
          id={`${id}-dots`}
          width={0.5}
          height={0.5}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={0.25} cy={0.25} r={0.1} fill={GREY} />
        </pattern>
        <clipPath id={`${id}-shown`}>
          <motion.rect x={0} y={FIELD.y} width={28} height={shown} />
        </clipPath>
        <clipPath id={`${id}-rest`}>
          <motion.rect x={16} y={bar} width={FIELD.width} height={rest} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-shown)`}>
        <rect
          x={4}
          y={FIELD.y}
          width={FIELD.width}
          height={FIELD.height}
          fill={`url(#${id}-dots)`}
        />
        <g clipPath={`url(#${id}-rest)`}>
          <rect
            x={16}
            y={FIELD.y}
            width={FIELD.width}
            height={FIELD.height}
            fill={`url(#${id}-dots)`}
          />
        </g>
      </g>
      {PASSED.map(([x, y]) => (
        <Passed key={`${x} ${y}`} bar={bar} x={x} y={y} />
      ))}
      <motion.path
        d="M15.5 0H24.5"
        stroke={INDIGO}
        strokeWidth={LINE * 1.6}
        style={{ y: bar, opacity: swept }}
      />
    </Plate>
  );
}

/* ---- Shapes ---------------------------------------------------------- */

/* Four answers from four providers. Passed on as they come, each has its
   own shape, and they make a heap. Brought to one shape, they stack on
   the cells. */
export function Shapes({ progress, them }: Shown) {
  const drops = [0.06, 0.26, 0.46, 0.66];
  const stacked: [number, number][] = [
    [18, 11],
    [20, 11],
    [18, 9],
    [20, 9],
  ];

  return (
    <Plate
      over={<Sides them={them} at={{ them: [8, 14.6], pipe0: [20, 14.6] }} />}
    >
      <path d={`M3 ${FLOOR}H25`} stroke={INK} strokeWidth={LINE} />
      <g fill="#fff" stroke={INK} strokeWidth={LINE} strokeLinejoin="round">
        <Dropped progress={progress} at={drops[0]}>
          <path d="M6.2 10.5L7.7 13H4.7Z" />
        </Dropped>
        <Dropped progress={progress} at={drops[1]}>
          <circle cx={9.5} cy={11.85} r={1.15} />
        </Dropped>
        <Dropped progress={progress} at={drops[2]}>
          <rect
            x={6.3}
            y={9}
            width={3.2}
            height={1.3}
            transform="rotate(-17 7.9 9.65)"
          />
        </Dropped>
        <Dropped progress={progress} at={drops[3]}>
          <path d="M11.9 10.5L13.15 11.75L11.9 13L10.65 11.75Z" />
        </Dropped>
      </g>
      {stacked.map(([x, y], i) => (
        <Dropped key={i} progress={progress} at={drops[i]}>
          <rect x={x} y={y} width={2} height={2} fill="#fff" />
          <rect
            x={x}
            y={y}
            width={2}
            height={2}
            fill={INDIGO}
            fillOpacity={0.13}
            stroke={INDIGO}
            strokeWidth={LINE}
          />
          <path
            d={`M${x + 0.45} ${y + 0.7}H${x + 1.25}M${x + 0.45} ${y + 1.1}H${x + 1.55}`}
            stroke={INDIGO}
            strokeWidth={LINE}
            strokeLinecap="round"
          />
        </Dropped>
      ))}
    </Plate>
  );
}

/* ---- Stored ---------------------------------------------------------- */

/* The agent asks a provider for something. Above, the answer is put into
   a database on the way back, and the agent has to go and query it there.
   Below, the answer comes straight back to the agent. */
const ASK = { from: 7.7, to: 19.5 };

function Store({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#fff" stroke={INK} strokeWidth={LINE}>
      <path
        d={`M${x - 1.6} ${y}V${y + 2.2}A1.6 0.5 0 0 0 ${x + 1.6} ${y + 2.2}V${y}`}
      />
      <ellipse cx={x} cy={y} rx={1.6} ry={0.5} />
      <path d={`M${x - 1.6} ${y + 1.1}A1.6 0.5 0 0 0 ${x + 1.6} ${y + 1.1}`} />
    </g>
  );
}

export function Stored({ progress, them }: Shown) {
  const still = useTransform(progress, () => 0);
  // Out to the provider and back as far as the database, then down into it.
  const theirs = {
    x: useTransform(
      progress,
      (p) =>
        ASK.from +
        (ASK.to - ASK.from) * ease(span(p, 0.06, 0.28)) -
        (ASK.to - 13) * ease(span(p, 0.3, 0.46)),
    ),
    y: useTransform(progress, (p) => 3.2 * ease(span(p, 0.46, 0.56))),
  };
  const fetched = useAppear(progress, 0.62, 0.84);
  // Out and all the way back.
  const ours = useTransform(
    progress,
    (p) =>
      ASK.from +
      (ASK.to - ASK.from) *
        (ease(span(p, 0.06, 0.28)) - ease(span(p, 0.3, 0.56))),
  );

  return (
    <Plate
      over={<Sides them={them} at={{ them: [2.6, 6], pipe0: [2.6, 14] }} />}
    >
      <path d="M7.4 6H20M7.4 14H20" stroke={GREY} strokeWidth={LINE} />
      <motion.path
        d="M6 7.5V10.3H11.2"
        stroke={INK}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={{ opacity: fetched }}
      />
      <motion.circle
        cy={6}
        r={BEAD}
        fill={INK}
        style={{ cx: theirs.x, y: theirs.y }}
      />
      <Store x={13} y={9.2} />
      <motion.circle cy={14} r={BEAD} fill={INDIGO} style={{ cx: ours }} />
      {[6, 14].map((y) => (
        <g key={y}>
          <rect
            x={20}
            y={y - 1}
            width={2}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
          <g transform={`translate(6 ${y})`}>
            <Spark r={1.25} spin={still} dizzy={still} />
          </g>
        </g>
      ))}
    </Plate>
  );
}

/* ---- Step by step ---------------------------------------------------- */

/* On one side three features, each a closed box that a request runs
   through from start to finish. On the other one table, filled a column
   at a time: a step is added, looked at, and the next one follows. */
const FEATURES = [6, 9, 12];
const BUILT = { x: 16, y: 5, size: 8, column: 2 };
const builtLines = (() => {
  let d = "";
  for (let at = BUILT.column; at < BUILT.size; at += BUILT.column) {
    d += `M${BUILT.x + at} ${BUILT.y}v${BUILT.size}M${BUILT.x} ${BUILT.y + at}h${BUILT.size}`;
  }
  return d;
})();
/** When the nth run, and the nth column, starts. */
const turn = (n: number) => 0.06 + n * 0.22;

function Run({
  progress,
  y,
  at,
}: {
  progress: MotionValue<number>;
  y: number;
  at: number;
}) {
  const x = useTransform(progress, (p) => 7.3 * ease(span(p, at, at + 0.2)));
  return <motion.circle cx={4.35} cy={y} r={BEAD} fill={INK} style={{ x }} />;
}

function Column({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: number;
}) {
  const height = useTransform(
    progress,
    (p) => BUILT.size * ease(span(p, turn(index), turn(index) + 0.18)),
  );
  return (
    <motion.rect
      x={BUILT.x + index * BUILT.column}
      y={BUILT.y}
      width={BUILT.column}
      height={height}
      fill={INDIGO}
      fillOpacity={0.14}
    />
  );
}

export function StepByStep({ progress, them }: Shown) {
  return (
    <Plate
      over={<Sides them={them} at={{ them: [8, 3.4], pipe0: [20, 3.4] }} />}
    >
      {FEATURES.map((y, i) => (
        <g key={y}>
          <path d={`M4 ${y}H12`} stroke={GREY} strokeWidth={LINE} />
          <Run progress={progress} y={y} at={turn(i)} />
          <rect
            x={6.5}
            y={y - 1}
            width={3}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
        </g>
      ))}
      <rect
        x={BUILT.x}
        y={BUILT.y}
        width={BUILT.size}
        height={BUILT.size}
        fill="#fff"
      />
      {[0, 1, 2, 3].map((index) => (
        <Column key={index} progress={progress} index={index} />
      ))}
      <path
        d={builtLines}
        stroke={INDIGO}
        strokeOpacity={0.45}
        strokeWidth={LINE * 0.6}
      />
      <rect
        x={BUILT.x}
        y={BUILT.y}
        width={BUILT.size}
        height={BUILT.size}
        stroke={INDIGO}
        strokeWidth={LINE}
      />
    </Plate>
  );
}
