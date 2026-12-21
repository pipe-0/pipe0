import { motion, useTransform } from "motion/react";
import {
  PlasticIcon,
  type PartIcon,
  type ProductIcon,
  type SignalIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { type } from "@/components/grid";
import {
  INDIGO,
  LINE,
  Stage,
  Tile,
  TOUCHED,
  type Drawn,
} from "@/components/landing/landing-kinds";
import type { FieldKind } from "@/lib/field-kind";
import { cn } from "@/lib/utils";
import { ease, span } from "@/components/features/compare/blueprint";

/**
 * The drawings and lists on /crm-enrichment.
 *
 * `Records` is the job a team brings: every record it already has, filled
 * once, and every new one, filled as it lands. Small tiles in a row are
 * records, oldest on the left; a faint line is today. In the homepage's
 * drawing language (landing-kinds.tsx), indigo is what pipe0 wrote.
 *
 * `Flow` is one CRM flow a team builds, as the three steps it takes, with
 * the step plain create and update tools do not have marked in indigo.
 *
 * `Quality` is every kind of field a CRM is enriched with, and how pipe0
 * gets each one right. It says how, and gives a number only where the
 * provider benchmark has one (brain/positioning/evidence.md).
 *
 * Florian, 2026-12-21: the page did not show the use case (records keep
 * being created; a team wants the old ones filled and the new ones kept
 * current), "pipe0 looks before it writes" was not true as a headline
 * (pipe0 looks when a flow says so), and the schedule section talked
 * about pipe0's parts instead of what the team gets. These replace
 * `Origins`, `Creates`, `Updates`, `Stops` and `Rhythm`.
 */

/* ---- Every record, old and new ------------------------------------------ */

type Span = { old: number; fresh: number; w: number };
const WIDE: Span = { old: 13, fresh: 6, w: 940 };
const NARROW: Span = { old: 4, fresh: 3, w: 420 };
/** One lane a CRM object, records oldest on the left. */
const LANES = ["Contacts", "Leads", "Accounts", "Deals", "Opportunities"];
const LANE_X = 118;
const REC = { w: 30, h: 38, gap: 9 };
const STEP = REC.w + REC.gap;
const LANE_H = 52;
const TOP = 36;
const laneY = (l: number) => TOP + l * LANE_H;
const H = TOP + LANES.length * LANE_H + 26;
/** The backfill runs over the old records, then the new ones arrive. */
const FILL = 0.06;
const FILLED = 0.46;
const ARRIVE = 0.54;

const todayX = (s: Span) => LANE_X + s.old * STEP + 10;
const freshX = (s: Span, j: number) => todayX(s) + 20 + j * STEP;

/** One record: a tile with two of its fields, empty until pipe0 fills
 *  them, then indigo. */
function Record({
  x,
  y: top,
  progress,
  at,
  arrives,
}: Drawn & { x: number; y: number; at: number; arrives?: number }) {
  const filled = useTransform(progress, (p) => ease(span(p, at, at + 0.05)));
  const here = useTransform(progress, (p) =>
    arrives === undefined ? 1 : ease(span(p, arrives, arrives + 0.05)),
  );
  const y = useTransform(here, (t) => (1 - t) * -10);
  const bars = [
    { dy: 12, w: 18 },
    { dy: 22, w: 12 },
  ];
  return (
    <motion.g style={{ opacity: here, y }}>
      <Tile x={x} y={top} w={REC.w} h={REC.h} r={7} />
      {bars.map((b) => (
        <rect
          key={b.dy}
          x={x + 6}
          y={top + b.dy}
          width={b.w}
          height={4}
          rx={2}
          fill={TOUCHED}
        />
      ))}
      <motion.g style={{ opacity: filled }}>
        {bars.map((b) => (
          <rect
            key={b.dy}
            x={x + 6}
            y={top + b.dy}
            width={b.w}
            height={4}
            rx={2}
            fill={INDIGO}
          />
        ))}
      </motion.g>
    </motion.g>
  );
}

function Filled({ progress, s }: Drawn & { s: Span }) {
  /* The backfill sweeps across all lanes at once, oldest first; new
     records then land in turn, in whichever lane they belong to. */
  const each = (FILLED - FILL) / s.old;
  const landings = s.fresh * LANES.length;
  const arriving = (1 - ARRIVE - 0.08) / landings;
  return (
    <>
      <line
        x1={todayX(s)}
        x2={todayX(s)}
        y1={TOP - 8}
        y2={laneY(LANES.length - 1) + REC.h + 8}
        stroke={LINE}
        strokeWidth={1.2}
        strokeDasharray="2 4"
        strokeLinecap="round"
      />
      {LANES.map((_, l) => (
        <g key={l}>
          {Array.from({ length: s.old }, (_, k) => (
            <Record
              key={k}
              x={LANE_X + k * STEP}
              y={laneY(l)}
              progress={progress}
              at={FILL + k * each + l * 0.012}
            />
          ))}
          {Array.from({ length: s.fresh }, (_, j) => {
            /* Lanes take turns, so records keep landing everywhere. */
            const arrives = ARRIVE + (j * LANES.length + ((l + j) % LANES.length)) * arriving;
            return (
              <Record
                key={`n${j}`}
                x={freshX(s, j)}
                y={laneY(l)}
                progress={progress}
                arrives={arrives}
                at={arrives + 0.03}
              />
            );
          })}
        </g>
      ))}
    </>
  );
}

function RecordsAt({ s, className }: { s: Span; className?: string }) {
  return (
    <Stage
      w={s.w}
      h={H}
      seconds={5}
      className={className}
      words={[
        ["Filled once", LANE_X, 0],
        ["Filled as they land", freshX(s, 0), 0],
        ...LANES.map(
          (name, l): [string, number, number] => [name, 0, laneY(l) + 9],
        ),
      ]}
      shows="Five rows of records, contacts, leads, accounts, deals and opportunities, oldest on the left, and a line for today. The fields of every record before today fill in, once. Then new records arrive after today in every row, and each is filled as it lands."
    >
      {(progress) => <Filled progress={progress} s={s} />}
    </Stage>
  );
}

export function Records({ className }: { className?: string }) {
  return (
    <div className={className}>
      <RecordsAt s={WIDE} className="max-sm:hidden" />
      <RecordsAt s={NARROW} className="sm:hidden" />
    </div>
  );
}

/* ---- The building blocks ------------------------------------------------- */

type Icon = FieldKind | PartIcon | ProductIcon | SignalIcon;
export type FlowStep = { icon: Icon; says: string; ours?: boolean };

/** A flow as its three steps, one under the other. The step plain create and
 *  update tools do not have is indigo. */
export function Flow({
  steps,
  className,
}: {
  steps: FlowStep[];
  className?: string;
}) {
  return (
    <ol className={cn("space-y-3", className)}>
      {steps.map((step) => (
        <li
          key={step.says}
          className={cn(
            "relative flex items-center gap-3 rounded-[12px] px-3 py-2.5",
            step.ours
              ? "bg-primary/5 ring-1 ring-primary/20 ring-inset"
              : "bg-[var(--paper)]",
          )}
        >
          <PlasticIcon name={step.icon} className="size-8" />
          <span
            className={cn(
              type.body,
              "font-medium",
              step.ours ? "text-primary" : "text-foreground",
            )}
          >
            {step.says}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---- Data quality -------------------------------------------------------- */

export type QualityRow = { icon: Icon; field: string; how: string };

/** Every kind of field, and how pipe0 gets it right: a short list straight
 *  on the paper, two columns wide. */
export function Quality({
  rows,
  className,
}: {
  rows: QualityRow[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {rows.map((row) => (
        <li key={row.field} className="flex gap-4">
          <PlasticIcon name={row.icon} className="size-9 shrink-0" />
          <span>
            <span className={cn(type.body, "block font-semibold text-foreground")}>
              {row.field}
            </span>
            <span className={cn(type.small, "mt-1 block text-pretty")}>
              {row.how}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
