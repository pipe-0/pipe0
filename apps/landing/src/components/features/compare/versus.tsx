import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import {
  ease,
  GREY,
  Grid,
  Hatch,
  INDIGO,
  INK,
  LINE,
  Mark,
  span,
  useAppear,
  usePlayOnce,
} from "@/components/features/compare/blueprint";
import { type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * A like-for-like comparison: the two tools side by side as columns, each
 * under a figure, and one row per thing compared.
 *
 * On top runs a strip of blueprint paper, the same paper and the same cell
 * size as the sheets beside the limitations, with one figure per column
 * drawn ten cells wide and four tall. Like those, the strip plays once
 * when the reader reaches it and then it is still.
 *
 * Under it the rows read like a typeset table: a line between rows, no
 * walls between columns, and one piece of text per side. The columns stand on the paper's grid (sixteen
 * cells for the topic, twenty for each tool), and a column's text starts
 * two cells in, on the same line as the left edge of its figure. Below
 * desktop width the topic moves above its row and the two tools share the
 * width.
 */

type Stand = {
  /** The answer, whole: a number, a few words, or a sentence or two.
   *  Nothing is set under it. */
  value: string;
  /** Set in grey: the answer is "not here". */
  quiet?: boolean;
};
export type VersusRow = { topic: string; pipe0: Stand; Clay: Stand };
type Art = (props: { progress: MotionValue<number> }) => ReactNode;

/* The strip, in cells. Desktop shows all of it; below that the same
   drawing is cropped to its left half, and the figures move into it. */
const STRIP = { width: 56, height: 12 };
/** Where each figure's top left corner stands: two cells into its column. */
const stands = {
  pipe0: "[translate:2px_4px] lg:[translate:18px_4px]",
  Clay: "[translate:16px_4px] lg:[translate:38px_4px]",
} as const;

const columns =
  "grid grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,5fr)]";
const first = "col-span-2 px-6 sm:px-10 lg:col-span-1 lg:px-12";
/* Ten percent of a tool's column is two cells of the paper. */
const side = "pl-6 pr-4 sm:pl-10 sm:pr-6 lg:pl-[10%] lg:pr-10";

export function Versus({
  label,
  seconds,
  art,
  names,
  caption,
  rows,
}: {
  /** What is compared, for a screen reader. */
  label: string;
  /** How long the strip takes to play. */
  seconds: number;
  /** The figure over each column, drawn from its own top left corner. */
  art: { pipe0: Art; Clay: Art };
  /** What each tool calls the thing compared, set beside its mark. */
  names?: { pipe0: string; Clay: string };
  /** A line that the strip needs to be read, such as its scale. */
  caption?: string;
  rows: VersusRow[];
}) {
  const strip = useRef<HTMLElement>(null);
  const progress = usePlayOnce(strip, seconds);
  const Ours = art.pipe0;
  const Theirs = art.Clay;

  return (
    <div className="border-t border-[var(--rule)]">
      <figure
        ref={strip}
        aria-hidden
        className="relative aspect-[28/12] overflow-hidden border-b border-[var(--rule)] bg-[var(--well)] lg:aspect-[56/12]"
      >
        <svg
          viewBox={`0 0 ${STRIP.width} ${STRIP.height}`}
          preserveAspectRatio="xMinYMin slice"
          fill="none"
          className="absolute inset-0 size-full"
        >
          <Grid width={STRIP.width} height={STRIP.height} />
          <g className={stands.pipe0}>
            <Ours progress={progress} />
          </g>
          <g className={stands.Clay}>
            <Theirs progress={progress} />
          </g>
        </svg>
      </figure>

      <div role="table" aria-label={label}>
        <div role="row" className={cn(columns, "lg:items-center")}>
          <div
            role="columnheader"
            className={cn(first, caption && "pt-6 lg:py-7")}
          >
            <span className="sr-only">Compared</span>
            {caption && (
              <p aria-hidden className={cn("text-balance", type.small)}>
                {caption}
              </p>
            )}
          </div>
          {(["pipe0", "Clay"] as const).map((tool) => (
            <div
              key={tool}
              role="columnheader"
              className={cn(side, "flex items-center gap-3 py-6 lg:py-7")}
            >
              <Mark tool={tool} className="size-7 shrink-0" />
              {names && <span className={type.subheading}>{names[tool]}</span>}
            </div>
          ))}
        </div>

        {rows.map((row) => (
          <div
            key={row.topic}
            role="row"
            className={cn(
              columns,
              "border-t border-[var(--rule)] lg:items-baseline",
            )}
          >
            <div
              role="rowheader"
              className={cn(first, "pb-3 pt-7 lg:py-8", type.body)}
            >
              {row.topic}
            </div>
            {[row.pipe0, row.Clay].map((stand, i) => (
              <div key={i} role="cell" className={cn(side, "pb-7 lg:py-8")}>
                <p
                  className={cn(
                    "max-w-[34ch] text-pretty max-sm:text-[16px]",
                    type.subheading,
                    stand.quiet && "text-[var(--mark-text)]",
                  )}
                >
                  {stand.value}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Sheets and tables, to scale ------------------------------------- */

/* One cell of the paper is 50,000 rows. A Clay table is one cell. A pipe0
   sheet is forty, four rows of ten, counted out one at a time. */
const BLOCK = { cols: 10, rows: 4 };
const CELLS = BLOCK.cols * BLOCK.rows;

/** The outline of the first `n` cells, in reading order. */
const counted = (n: number) => {
  const full = Math.floor(n / BLOCK.cols);
  const rest = n % BLOCK.cols;
  if (n <= 0) return "M0 0";
  if (n >= CELLS) return `M0 0H${BLOCK.cols}V${BLOCK.rows}H0Z`;
  if (!full) return `M0 0H${rest}V1H0Z`;
  if (!rest) return `M0 0H${BLOCK.cols}V${full}H0Z`;
  return `M0 0H${BLOCK.cols}V${full}H${rest}V${full + 1}H0Z`;
};

const walls = (() => {
  let d = "";
  for (let x = 1; x < BLOCK.cols; x++) d += `M${x} 0V${BLOCK.rows}`;
  for (let y = 1; y < BLOCK.rows; y++) d += `M0 ${y}H${BLOCK.cols}`;
  return d;
})();

/** When the counting starts and ends, as points of the run. */
const COUNT = { from: 0.1, to: 0.82 };

export function SheetToScale({ progress }: { progress: MotionValue<number> }) {
  const id = useId();
  const d = useTransform(progress, (p) =>
    counted(Math.round(CELLS * span(p, COUNT.from, COUNT.to))),
  );

  return (
    <>
      <defs>
        <clipPath id={id}>
          <motion.path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={BLOCK.cols} height={BLOCK.rows} fill="#fff" />
        <rect
          width={BLOCK.cols}
          height={BLOCK.rows}
          fill={INDIGO}
          fillOpacity={0.13}
        />
        <path
          d={walls}
          stroke={INDIGO}
          strokeOpacity={0.45}
          strokeWidth={LINE * 0.6}
        />
      </g>
      <motion.path
        d={d}
        stroke={INDIGO}
        strokeWidth={LINE}
        strokeLinejoin="round"
      />
    </>
  );
}

export function TableToScale({ progress }: { progress: MotionValue<number> }) {
  // Counted at the same moment as the sheet's first cell.
  const there = useTransform(progress, (p) =>
    span(p, COUNT.from, COUNT.from + (COUNT.to - COUNT.from) / CELLS),
  );

  return (
    <motion.g style={{ opacity: there }}>
      <rect width={1} height={1} fill="#fff" />
      <rect
        width={1}
        height={1}
        fill={GREY}
        fillOpacity={0.28}
        stroke={INK}
        strokeWidth={LINE}
      />
    </motion.g>
  );
}

/* ---- The engine and the remote control ------------------------------- */

/* An engine: a record goes in on one side and comes out on the other with
   more written on it. Nothing stays behind. */
const fields = (rows: number[]) =>
  rows.map((y) => `M0.45 ${y}H${y === rows[0] ? 1.25 : 1.55}`).join("");
/** Eight short spokes inside the wheel's rim, so its turning shows. */
const spokes = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const at = (r: number) =>
    `${(5 + r * Math.cos(a)).toFixed(3)} ${(2 + r * Math.sin(a)).toFixed(3)}`;
  return `M${at(2)}L${at(1.45)}`;
}).join("");

export function Engine({ progress }: { progress: MotionValue<number> }) {
  const x = useTransform(progress, (p) => 8 * ease(span(p, 0.08, 0.86)));
  // It changes while it is out of sight, behind the wheel.
  const before = useTransform(x, (at) => (at < 4 ? 1 : 0));
  const after = useTransform(x, (at) => (at < 4 ? 0 : 1));
  const turn = useTransform(progress, (p) => 540 * ease(span(p, 0.2, 0.78)));

  return (
    <>
      <path d="M1 2H3M7 2H9" stroke={GREY} strokeWidth={LINE} />
      <motion.g style={{ x }}>
        <motion.g style={{ opacity: before }}>
          <rect
            y={1}
            width={2}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
          <path
            d={fields([1.6])}
            stroke={INK}
            strokeWidth={LINE}
            strokeLinecap="round"
          />
        </motion.g>
        <motion.g style={{ opacity: after }}>
          <rect y={1} width={2} height={2} fill="#fff" />
          <rect
            y={1}
            width={2}
            height={2}
            fill={INDIGO}
            fillOpacity={0.13}
            stroke={INDIGO}
            strokeWidth={LINE}
          />
          <path
            d={fields([1.6, 2, 2.4])}
            stroke={INDIGO}
            strokeWidth={LINE}
            strokeLinecap="round"
          />
        </motion.g>
      </motion.g>
      <circle
        cx={5}
        cy={2}
        r={2}
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      <motion.g style={{ rotate: turn }}>
        {/* Unseen: it gives the turning its centre. */}
        <circle cx={5} cy={2} r={2} />
        <path
          d={spokes}
          stroke={INDIGO}
          strokeWidth={LINE}
          strokeLinecap="round"
        />
      </motion.g>
      <circle cx={5} cy={2} r={0.3} fill={INDIGO} />
    </>
  );
}

/* A remote control: a button is pressed here, and something changes over
   there, in a table that stays where it is. */
const REMOTE = { x: 2.35, y: 2, reach: [0.9, 1.6, 2.3], angle: 35 };
const waves = REMOTE.reach.map((r) => {
  const a = (REMOTE.angle * Math.PI) / 180;
  const x = (REMOTE.x + r * Math.cos(a)).toFixed(3);
  const dy = r * Math.sin(a);
  return `M${x} ${(REMOTE.y - dy).toFixed(3)}A${r} ${r} 0 0 1 ${x} ${(REMOTE.y + dy).toFixed(3)}`;
});
const TABLE = { x: 6, size: 4 };
const ruledTable = (() => {
  let d = "";
  for (let i = 1; i < TABLE.size; i++) {
    d += `M${TABLE.x + i} 0V${TABLE.size}M${TABLE.x} ${i}H${TABLE.x + TABLE.size}`;
  }
  return d;
})();

export function Remote({ progress }: { progress: MotionValue<number> }) {
  const id = useId();
  const pressed = useTransform(progress, (p) =>
    Math.sin(Math.PI * span(p, 0.08, 0.3)),
  );
  const sent = [
    useAppear(progress, 0.16, 0.24),
    useAppear(progress, 0.24, 0.32),
    useAppear(progress, 0.32, 0.4),
  ];
  const written = useTransform(
    progress,
    (p) => TABLE.size * ease(span(p, 0.46, 0.82)),
  );

  return (
    <>
      <defs>
        <Hatch id={id} colour={GREY} />
      </defs>
      <rect
        width={2}
        height={4}
        rx={0.45}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.circle
        cx={1}
        cy={1}
        r={0.4}
        fill={INK}
        style={{ opacity: pressed }}
      />
      <circle cx={1} cy={1} r={0.4} stroke={INK} strokeWidth={LINE} />
      <path
        d="M0.6 2.2H1.4M0.6 2.9H1.4"
        stroke={GREY}
        strokeWidth={LINE}
        strokeLinecap="round"
      />
      {waves.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke={GREY}
          strokeWidth={LINE}
          strokeLinecap="round"
          style={{ opacity: sent[i] }}
        />
      ))}
      <rect x={TABLE.x} width={TABLE.size} height={TABLE.size} fill="#fff" />
      <motion.rect
        x={TABLE.x}
        y={1}
        width={written}
        height={1}
        fill={`url(#${id})`}
      />
      <path d={ruledTable} stroke={GREY} strokeWidth={LINE * 0.6} />
      <rect
        x={TABLE.x}
        width={TABLE.size}
        height={TABLE.size}
        stroke={INK}
        strokeWidth={LINE}
      />
    </>
  );
}
