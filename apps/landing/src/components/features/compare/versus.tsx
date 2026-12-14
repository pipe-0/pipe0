import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import {
  ease,
  GREY,
  Hatch,
  INDIGO,
  INK,
  LINE,
  Mark,
  Named,
  span,
  Strip,
  useAppear,
  usePlayOnce,
  type Tool,
} from "@/components/features/compare/blueprint";
import { Cell, Cells, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * A like-for-like comparison: pipe0 and the other tool as columns, each
 * under a figure, and one row per thing compared.
 *
 * On top runs a strip of blueprint paper with one figure per tool. Like
 * the sheets beside the limitations, it plays once when the reader reaches
 * it and then it is still.
 *
 * Under it is a table, and it is marked up as one, so a screen reader or a
 * crawler gets rows, columns and headers. It is laid out as a grid: a line
 * between rows, no walls between columns, one piece of text per side. The
 * columns stand on the paper's cells, and a column's text starts on the
 * left edge of the figure over it. Below desktop width the topic moves
 * above its row and the two tools share the width.
 */

/** One side's answer, whole: a number, a few words, or a sentence or two.
 *  Nothing is set under it. `quiet` sets it in grey: the answer is "not
 *  here". */
type Stand = string | { value: string; quiet: true };
export type VersusRow = { topic: string; pipe0: Stand; them: Stand };
/** A strip figure: ten cells by four, drawn from its own top left corner. */
export type StripArt = (props: { progress: MotionValue<number> }) => ReactNode;

const sides = ["pipe0", "them"] as const;
type Side = (typeof sides)[number];

/* Where each figure's top left corner stands on the strip: two cells into
   its column from desktop up, two cells into its half below that. */
const stands: Record<Side, string> = {
  pipe0: "[translate:2px_4px] lg:[translate:18px_4px]",
  them: "[translate:16px_4px] lg:[translate:38px_4px]",
};

/* The columns, on the paper's grid: sixteen cells for the topic, twenty
   for each tool. A tool's text starts two cells into its column (a tenth
   of it), on the left edge of the figure over it.

   The table's elements are laid out as grids, which makes some browsers
   forget what they are; the roles in the markup say it again. */
const row =
  "grid grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,5fr)]";
const topic =
  "col-span-2 px-6 text-left font-normal sm:px-10 lg:col-span-1 lg:px-12";
const side = "pl-6 pr-4 text-left sm:pl-10 sm:pr-6 lg:pl-[10%] lg:pr-10";

export function Versus({
  them,
  label,
  shows,
  seconds,
  art,
  names,
  legend,
  rows,
}: {
  /** The tool pipe0 is compared with. Left out where the other column is a
   *  kind of tool and not a brand: it then has no mark, and `names.them`
   *  says what it is. */
  them?: Tool;
  /** What is compared: the table's caption, read but not shown. */
  label: string;
  /** What the strip shows and what it stands for, in a sentence or two,
   *  read in place of the drawing. */
  shows: string;
  /** How long the strip takes to play. */
  seconds: number;
  /** The figure over each column. */
  art: Record<Side, StripArt>;
  /** What each tool calls the thing compared, set beside its mark. */
  names?: Record<Side, string>;
  /** A line the strip needs to be read, such as its scale. */
  legend?: ReactNode;
  rows: VersusRow[];
}) {
  const strip = useRef<HTMLElement>(null);
  const progress = usePlayOnce(strip, seconds);
  const tool: Record<Side, Tool | undefined> = { pipe0: "pipe0", them };

  return (
    <Cells>
      <Cell>
      <Strip
        ref={strip}
        cells={56}
        caption={shows}
        className="border-b border-[var(--rule)]"
      >
        {sides.map((which) => {
          const Figure = art[which];
          return (
            <g key={which} className={stands[which]}>
              <Figure progress={progress} />
            </g>
          );
        })}
      </Strip>

      <table role="table" className="block w-full">
        <caption className="sr-only">{label}</caption>
        <thead role="rowgroup" className="block">
          <tr role="row" className={cn(row, "lg:items-center")}>
            <th
              role="columnheader"
              scope="col"
              className={cn(topic, legend && "pt-6 lg:py-7")}
            >
              <span className="sr-only">Compared</span>
              {legend && (
                <p className={cn("text-balance", type.small)}>{legend}</p>
              )}
            </th>
            {sides.map((which) => (
              <th
                key={which}
                role="columnheader"
                scope="col"
                className={cn(
                  side,
                  "flex items-center gap-3 py-6 lg:py-7",
                  type.subheading,
                )}
              >
                {tool[which] && (
                  <>
                    <Mark tool={tool[which]} className="size-7 shrink-0" />
                    <Named tool={tool[which]} />
                  </>
                )}
                {names?.[which]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block">
          {rows.map((line) => (
            <tr
              key={line.topic}
              role="row"
              className={cn(
                row,
                "border-t border-[var(--rule)] lg:items-baseline",
              )}
            >
              <th
                role="rowheader"
                scope="row"
                className={cn(topic, "pb-3 pt-7 lg:py-8", type.body)}
              >
                {line.topic}
              </th>
              {sides.map((which) => {
                const stand = line[which];
                const quiet = typeof stand !== "string";
                return (
                  <td
                    key={which}
                    role="cell"
                    className={cn(side, "pb-7 lg:py-8")}
                  >
                    {/* Below desktop width the column heads scroll out of
                        sight long before the last row, so each answer
                        carries its tool's mark. */}
                    {tool[which] ? (
                      <Mark
                        tool={tool[which]}
                        className="mb-2 size-4 lg:hidden"
                      />
                    ) : (
                      <p className={cn("mb-1 lg:hidden", type.small)}>
                        {names?.[which]}
                      </p>
                    )}
                    <p
                      className={cn(
                        "max-w-[34ch] text-pretty max-sm:text-[16px]",
                        type.subheading,
                        quiet && "text-[var(--mark-text)]",
                      )}
                    >
                      {quiet ? stand.value : stand}
                    </p>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </Cell>
    </Cells>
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

/* ---- One source, and several ----------------------------------------- */

/* A circle is a dataset. One side has one; the other has four, laid over
   each other the way their contents overlap. */
export function OneSource({ progress }: { progress: MotionValue<number> }) {
  const id = useId();
  const there = useAppear(progress, 0.1, 0.25);
  return (
    <motion.g style={{ opacity: there }}>
      <defs>
        <Hatch id={id} colour={GREY} />
      </defs>
      <circle cx={2} cy={2} r={2} fill="#fff" />
      <circle
        cx={2}
        cy={2}
        r={2}
        fill={`url(#${id})`}
        stroke={INK}
        strokeWidth={LINE}
      />
    </motion.g>
  );
}

export function ManySources({ progress }: { progress: MotionValue<number> }) {
  const there = [
    useAppear(progress, 0.1, 0.25),
    useAppear(progress, 0.3, 0.45),
    useAppear(progress, 0.5, 0.65),
    useAppear(progress, 0.7, 0.85),
  ];
  return (
    <>
      {[2, 4, 6, 8].map((cx, i) => (
        <motion.circle
          key={cx}
          cx={cx}
          cy={2}
          r={2}
          fill={INDIGO}
          fillOpacity={0.1}
          stroke={INDIGO}
          strokeWidth={LINE}
          style={{ opacity: there[i] }}
        />
      ))}
    </>
  );
}

/* ---- A closed box, and steps in the open ----------------------------- */

/* Something goes into a box and comes out of it: what happens inside is
   not shown. Beside it, three steps in the open, and the last of them
   moved to the top. */
export function ClosedBox({ progress }: { progress: MotionValue<number> }) {
  const x = useTransform(progress, (p) => 9.3 * ease(span(p, 0.1, 0.8)));
  return (
    <>
      <path d="M0 2H10" stroke={GREY} strokeWidth={LINE} />
      <motion.circle cx={0.35} cy={2} r={0.35} fill={INK} style={{ x }} />
      <rect
        x={3}
        width={4}
        height={4}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
    </>
  );
}

const OPEN = [
  { y: 0.5, dash: undefined, moves: 1.5 },
  { y: 2, dash: "1.5 0.45", moves: 1.5 },
  { y: 3.5, dash: "0.5 0.4", moves: -3 },
] as const;

function OpenStep({
  progress,
  step,
}: {
  progress: MotionValue<number>;
  step: (typeof OPEN)[number];
}) {
  const y = useTransform(
    progress,
    (p) => step.moves * ease(span(p, 0.3, 0.75)),
  );
  return (
    <motion.g style={{ y }}>
      <rect y={step.y - 0.3} width={0.6} height={0.6} fill={INDIGO} />
      <path
        d={`M1.2 ${step.y}H10`}
        stroke={INDIGO}
        strokeWidth={LINE * 2.2}
        strokeDasharray={step.dash}
      />
    </motion.g>
  );
}

export function OpenSteps({ progress }: { progress: MotionValue<number> }) {
  return (
    <>
      {OPEN.map((step) => (
        <OpenStep key={step.y} progress={progress} step={step} />
      ))}
    </>
  );
}

/* ---- A tally --------------------------------------------------------- */

/* Twenty dots in two rows of ten. The first `filled` of them are filled in,
   one after the other: a share of twenty, or a count out of twenty. */
const TALLY = { cols: 10, rows: 2, pitch: 2 };
const tallied = Array.from({ length: TALLY.cols * TALLY.rows }, (_, i) => ({
  cx: (i % TALLY.cols) + 0.5,
  cy: Math.floor(i / TALLY.cols) * TALLY.pitch + 1,
}));

/** The outline of the first `n` dots' cells, in reading order. */
const tallyClip = (n: number) => {
  const full = Math.floor(n / TALLY.cols) * TALLY.pitch;
  const rest = n % TALLY.cols;
  if (n <= 0) return "M0 0";
  if (!rest) return `M0 0H${TALLY.cols}V${full}H0Z`;
  if (!full) return `M0 0H${rest}V${TALLY.pitch}H0Z`;
  return `M0 0H${TALLY.cols}V${full}H${rest}V${full + TALLY.pitch}H0Z`;
};

/** A tally of `filled` out of twenty, in pipe0's colour or the other's. */
export const tally = (filled: number, side: Side): StripArt =>
  function Tally({ progress }) {
    const id = useId();
    const colour = side === "pipe0" ? INDIGO : INK;
    const d = useTransform(progress, (p) =>
      tallyClip(Math.round(filled * span(p, 0.1, 0.8))),
    );
    return (
      <>
        <defs>
          <clipPath id={id}>
            <motion.path d={d} />
          </clipPath>
        </defs>
        {tallied.map((dot) => (
          <circle
            key={`${dot.cx} ${dot.cy}`}
            {...dot}
            r={0.34}
            fill="#fff"
            stroke={GREY}
            strokeWidth={LINE}
          />
        ))}
        <g clipPath={`url(#${id})`}>
          {tallied.map((dot) => (
            <circle
              key={`${dot.cx} ${dot.cy}`}
              {...dot}
              r={0.34}
              fill={colour}
              stroke={colour}
              strokeWidth={LINE}
            />
          ))}
        </g>
      </>
    );
  };
