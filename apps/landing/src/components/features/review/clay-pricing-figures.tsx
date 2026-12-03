import { motion, useTransform, type MotionValue } from "motion/react";
import { providers } from "@/components/blog/kind-art";
import { estimate } from "@/components/blog/clay-cost-calculator";
import {
  ease,
  GREY,
  INK,
  LINE,
  Plate,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import { Block, Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the Clay pricing post (/blog/clay-pricing): how Clay's
 * bill is built, from one column to a month. Drawn in cells on a sheet of
 * blueprint paper like the reviews' figures, in ink and grey only: none of
 * them is about pipe0. They play once.
 *
 * The numbers are Clay's own: the per-column credits of its pricing
 * calculator, the 6 to 20 credits of its docs, and for the bill the same
 * tiers and top-up rule as the post's calculator (blog/clay-cost-calculator),
 * which this file asks for the bill instead of copying it.
 */

/** The value at `p` on a line through `frames` of [when, value]. */
function keyed(p: number, frames: [number, number][]) {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [t1, v1] = frames[i];
    const [t0, v0] = frames[i - 1];
    if (p <= t1) return v0 + (v1 - v0) * ease((p - t0) / (t1 - t0 || 1));
  }
  return frames[frames.length - 1][1];
}

const line = { stroke: INK, strokeWidth: LINE };
const thin = { stroke: GREY, strokeWidth: LINE };

/* ---- Two meters ------------------------------------------------------ */

/* A record passes three columns: an email, a phone number, and an email
   on your own provider key. Under it Clay's two meters, a cell a unit.
   The data meter takes what each provider charges: one, then five, then
   nothing, since your own key is paid outside Clay. The work meter takes
   one for every column, whoever pays the provider. */
const COLUMNS = [
  { label: "Email", credits: 1 },
  { label: "Phone", credits: 5 },
  { label: "Own key", credits: 0 },
];
const ROW = { x: 4, y: 4.6, width: 20 / 3, height: 2 };
/* Twelve units a meter, each a cell and two thirds, as wide as the row. */
const METER = { x: 4, cols: 12, size: 20 / 12, credits: 10.2, actions: 14.8 };
const ran = (i: number) => 0.08 + i * 0.28;

function Column({ progress, index }: Drawn & { index: number }) {
  const lit = useAppear(progress, ran(index), ran(index) + 0.06);
  return (
    <motion.rect
      x={ROW.x + index * ROW.width}
      y={ROW.y}
      width={ROW.width}
      height={ROW.height}
      fill={INK}
      fillOpacity={0.12}
      style={{ opacity: lit }}
    />
  );
}

export function Meters({ progress }: Drawn) {
  let total = 0;
  const creditFrames: [number, number][] = [[0, 0]];
  const actionFrames: [number, number][] = [[0, 0]];
  COLUMNS.forEach((column, i) => {
    const from = ran(i) + 0.06;
    creditFrames.push([from, total], [from + 0.12, total + column.credits]);
    total += column.credits;
    actionFrames.push([from, i], [from + 0.08, i + 1]);
  });
  const credits = useTransform(progress, (p) => keyed(p, creditFrames));
  const actions = useTransform(progress, (p) => keyed(p, actionFrames));
  return (
    <Plate
      over={
        <>
          {COLUMNS.map((column, i) => (
            <Word
              key={column.label}
              x={ROW.x + i * ROW.width + ROW.width / 2}
              y={3.15}
              centred
            >
              {column.label}
            </Word>
          ))}
          <Word x={METER.x} y={8.8}>
            Data Credits, 4 to 5¢ each
          </Word>
          <Word x={METER.x} y={13.4}>
            Actions, under half a cent each
          </Word>
        </>
      }
    >
      <rect
        x={ROW.x}
        y={ROW.y}
        width={ROW.width * 3}
        height={ROW.height}
        fill="#fff"
      />
      {COLUMNS.map((column, i) => (
        <Column key={column.label} progress={progress} index={i} />
      ))}
      <path
        d={`M${ROW.x + ROW.width} ${ROW.y}v${ROW.height}M${ROW.x + ROW.width * 2} ${ROW.y}v${ROW.height}`}
        {...thin}
      />
      <rect
        x={ROW.x}
        y={ROW.y}
        width={ROW.width * 3}
        height={ROW.height}
        {...line}
      />
      <Block
        x={METER.x}
        y={METER.credits}
        cols={METER.cols}
        total={METER.cols}
        size={METER.size}
        filled={credits}
      />
      <Block
        x={METER.x}
        y={METER.actions}
        cols={METER.cols}
        total={METER.cols}
        size={METER.size}
        filled={actions}
      />
    </Plate>
  );
}

/* ---- Where a record lands -------------------------------------------- */

/* Data Credits a record, a cell a credit, against the 6 to 20 Clay's docs
   give for a fully enriched record. Above, a profile and a work email:
   one and a half. Below, all six columns of Clay's calculator, added one
   after another; the phone number is the long piece. */
const SCALE = { x: 4, y: 15.2, to: 24 };
const SIX = [
  { label: "", credits: 0.5 },
  { label: "", credits: 1 },
  { label: "Phone", credits: 5, strong: true },
  { label: "", credits: 0.5 },
  { label: "Tech stack", credits: 4 },
  { label: "AI", credits: 3 },
];
const BARS = { short: 4.6, long: 8.6, height: 1.6 };

function Piece({
  progress,
  x,
  width,
  y,
  from,
  strong,
}: Drawn & {
  x: number;
  width: number;
  y: number;
  from: number;
  strong?: boolean;
}) {
  const grown = useTransform(
    progress,
    (p) => width * ease(span(p, from, from + 0.08)),
  );
  return (
    <motion.rect
      x={x}
      y={y}
      height={BARS.height}
      fill={INK}
      fillOpacity={strong ? 0.32 : 0.14}
      stroke={INK}
      strokeWidth={LINE}
      style={{ width: grown }}
    />
  );
}

export function RecordRange({ progress }: Drawn) {
  let at = SCALE.x;
  const pieces = SIX.map((piece, i) => {
    const placed = { ...piece, x: at, from: 0.28 + i * 0.09 };
    at += piece.credits;
    return placed;
  });
  const range = useAppear(progress, 0.84, 0.94);
  return (
    <Plate
      over={
        <>
          <Word x={SCALE.x} y={BARS.short - 1.35}>
            Profile and email
          </Word>
          <Word x={SCALE.x} y={BARS.long - 1.35}>
            All six columns
          </Word>
          {pieces
            .filter((piece) => piece.label)
            .map((piece) => (
              <Word
                key={piece.label}
                x={piece.x + piece.credits / 2}
                y={BARS.long + BARS.height + 0.45}
                centred
              >
                {piece.label}
              </Word>
            ))}
          <Word x={17} y={12.3} centred style={{ opacity: range }}>
            A full record, by Clay's docs
          </Word>
          {[0, 6, 20].map((credits) => (
            <Word
              key={credits}
              x={SCALE.x + credits}
              y={SCALE.y + 0.5}
              centred
            >
              {credits}
            </Word>
          ))}
          <Word x={SCALE.x} y={SCALE.y + 1.7}>
            Data Credits a record
          </Word>
        </>
      }
    >
      <Piece
        progress={progress}
        x={SCALE.x}
        width={1.5}
        y={BARS.short}
        from={0.06}
      />
      {pieces.map((piece, i) => (
        <Piece
          key={i}
          progress={progress}
          x={piece.x}
          width={piece.credits}
          y={BARS.long}
          from={piece.from}
          strong={piece.strong}
        />
      ))}
      <motion.path
        d={`M${SCALE.x + 6} 14.4V13.7H${SCALE.to}V14.4`}
        {...line}
        style={{ opacity: range }}
      />
      <path d={`M${SCALE.x} ${SCALE.y}H${SCALE.to}`} {...line} />
      <path
        d={[0, 6, 20]
          .map((credits) => `M${SCALE.x + credits} ${SCALE.y}v-0.4`)
          .join("")}
        {...line}
      />
    </Plate>
  );
}

/* ---- Who answers sets the price -------------------------------------- */

/* An email waterfall of three providers, each with its price in cells.
   Three records run it. The first is answered by the first provider and
   pays its one cell. The second passes two that have nothing and pays
   the third's three. The third is answered by nobody and pays nothing:
   an empty email finder is refunded. */
const PRICES = [1, 2, 3];
const STOPS = [11, 15, 19];
const LANES = [
  { y: 8, answeredBy: 0 },
  { y: 11.5, answeredBy: 2 },
  { y: 15, answeredBy: -1 },
];
const START = 7;
const END = 20.6;
const BILL = { x: 22, cell: 0.8 };
const lane = (i: number) => 0.05 + i * 0.3;

/** When the record on a lane reaches each stop, and when it is done. */
function timing(i: number) {
  const from = lane(i);
  const last = LANES[i].answeredBy < 0 ? STOPS.length : LANES[i].answeredBy;
  const frames: [number, number][] = [[from, START]];
  let t = from;
  for (let s = 0; s <= Math.min(last, STOPS.length - 1); s++) {
    t += s === 0 ? 0.05 : 0.04;
    frames.push([t, STOPS[s]]);
    t += 0.025;
    frames.push([t, STOPS[s]]);
  }
  if (LANES[i].answeredBy < 0) {
    t += 0.03;
    frames.push([t, END]);
  }
  return { frames, done: t };
}

function Cells({
  x,
  y,
  count,
  filled,
  style,
}: {
  x: number;
  y: number;
  count: number;
  filled?: boolean;
  style?: { opacity: MotionValue<number> };
}) {
  return (
    <motion.g style={style}>
      {Array.from({ length: count }, (_, k) => (
        <rect
          key={k}
          x={x + k * BILL.cell}
          y={y}
          width={BILL.cell}
          height={BILL.cell}
          fill={filled ? INK : "#fff"}
          fillOpacity={filled ? 0.18 : 1}
          {...(filled ? line : thin)}
        />
      ))}
    </motion.g>
  );
}

function Lane({ progress, index }: Drawn & { index: number }) {
  const { y, answeredBy } = LANES[index];
  const { frames, done } = timing(index);
  const x = useTransform(progress, (p) => keyed(p, frames));
  const moving = useTransform(progress, (p) =>
    p > frames[0][0] && p < done ? 1 : 0,
  );
  const paid = useAppear(progress, done, done + 0.05);
  return (
    <>
      <path d={`M${START} ${y}H${END}`} {...thin} />
      <rect x={4} y={y - 0.55} width={3} height={1.1} fill="#fff" {...line} />
      {STOPS.map((stop, s) => (
        <Stop
          key={stop}
          progress={progress}
          x={stop}
          y={y}
          shape={providers[s].d}
          at={frames.find(([, v]) => v === stop)?.[0]}
          answers={s === answeredBy}
        />
      ))}
      <motion.circle cy={y} r={0.36} fill={INK} style={{ x, opacity: moving }} />
      <Cells x={BILL.x} y={y - 0.4} count={3} />
      {answeredBy >= 0 ? (
        <Cells
          x={BILL.x}
          y={y - 0.4}
          count={PRICES[answeredBy]}
          filled
          style={{ opacity: paid }}
        />
      ) : (
        <motion.path
          d={`M${BILL.x + 0.6} ${y}H${BILL.x + 1.8}`}
          {...line}
          style={{ opacity: paid }}
        />
      )}
    </>
  );
}

/** A provider on a lane: it looks when the record comes, and keeps the
 *  shade only if it answers. */
function Stop({
  progress,
  x,
  y,
  shape,
  at,
  answers,
}: Drawn & {
  x: number;
  y: number;
  shape: string;
  at?: number;
  answers: boolean;
}) {
  const looked = useTransform(progress, (p) =>
    at === undefined
      ? 0
      : ease(span(p, at, at + 0.02)) *
        (answers ? 1 : 1 - ease(span(p, at + 0.03, at + 0.06))),
  );
  const place = `translate(${x} ${y}) scale(0.75)`;
  return (
    <>
      <path d={shape} transform={place} fill="#fff" stroke={INK} strokeWidth={LINE / 0.75} />
      <motion.path
        d={shape}
        transform={place}
        fill={INK}
        fillOpacity={answers ? 0.4 : 0.14}
        style={{ opacity: looked }}
      />
    </>
  );
}

export function WhoAnswers({ progress }: Drawn) {
  return (
    <Plate
      over={
        <Word x={BILL.x + 1.2} y={4.05} centred>
          Paid
        </Word>
      }
    >
      {STOPS.map((x, s) => (
        <g key={x}>
          <path
            d={providers[s].d}
            transform={`translate(${x} 3.6) scale(1.1)`}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE / 1.1}
          />
          <Cells
            x={x - (PRICES[s] * BILL.cell) / 2}
            y={5}
            count={PRICES[s]}
          />
        </g>
      ))}
      {LANES.map((_, i) => (
        <Lane key={i} progress={progress} index={i} />
      ))}
    </Plate>
  );
}

/* ---- The bill, month by month ----------------------------------------- */

/* The cheapest monthly bill for contacts that each get a work email and a
   phone number (six Data Credits and six Actions in Clay's calculator), on
   monthly billing, from Clay's published tiers and top-ups. Below, Launch;
   above, the same contacts synced to a CRM, which takes Growth. A floor,
   then a slope where top-ups fill in, then the next tier's flat stretch. */
const CHART = { x: 5, y: 16, width: 19, height: 12, contacts: 2_000, dollars: 800 };
const toX = (contacts: number) => CHART.x + (contacts / CHART.contacts) * CHART.width;
const toY = (dollars: number) => CHART.y - (dollars / CHART.dollars) * CHART.height;

function bill(contacts: number, needsCrm: boolean) {
  const result = estimate({
    // Twenty contacts already pass the Free plan's 100 Data Credits.
    records: Math.max(contacts, 20),
    creditsPerRecord: 6,
    actionsPerRecord: 6,
    needsCrm,
    billing: "monthly",
  });
  return result.kind === "plan" ? result.total : CHART.dollars;
}

function curve(needsCrm: boolean) {
  let d = "";
  for (let contacts = 0; contacts <= CHART.contacts; contacts += 10) {
    const x = toX(contacts).toFixed(3);
    const y = toY(bill(contacts, needsCrm)).toFixed(3);
    d += `${contacts ? "L" : "M"}${x} ${y}`;
  }
  return d;
}

const LAUNCH = curve(false);
const GROWTH = curve(true);
const FLOORS = [185, 350, 495];

export function BillSteps({ progress }: Drawn) {
  const launch = useTransform(progress, (p) => ease(span(p, 0.06, 0.5)));
  const growth = useTransform(progress, (p) => ease(span(p, 0.52, 0.94)));
  const named = useAppear(progress, 0.1, 0.2);
  const crm = useAppear(progress, 0.56, 0.66);
  return (
    <Plate
      over={
        <>
          {FLOORS.map((dollars) => (
            <Word key={dollars} x={2.7} y={toY(dollars) - 0.45} centred>
              ${dollars}
            </Word>
          ))}
          <Word x={CHART.x + 0.6} y={toY(185) - 1.25} style={{ opacity: named }}>
            Launch
          </Word>
          <Word x={CHART.x + 0.6} y={toY(495) - 1.25} style={{ opacity: crm }}>
            Synced to a CRM, on Growth
          </Word>
          {[1_000, 2_000].map((contacts) => (
            <Word key={contacts} x={toX(contacts)} y={CHART.y + 0.45} centred>
              {contacts.toLocaleString("en-US")}
            </Word>
          ))}
          <Word x={CHART.x} y={CHART.y + 1.65}>
            Contacts a month, with email and phone
          </Word>
        </>
      }
    >
      <path
        d={FLOORS.map((dollars) => `M${CHART.x} ${toY(dollars)}H${CHART.x + CHART.width}`).join("")}
        {...thin}
        strokeDasharray="0.2 0.25"
      />
      <path
        d={`M${CHART.x} ${CHART.y - CHART.height}V${CHART.y}H${CHART.x + CHART.width}`}
        {...line}
      />
      <motion.path
        d={LAUNCH}
        stroke={INK}
        strokeWidth={LINE * 1.8}
        strokeLinejoin="round"
        style={{ pathLength: launch }}
      />
      <motion.path
        d={GROWTH}
        stroke={GREY}
        strokeWidth={LINE * 1.8}
        strokeLinejoin="round"
        style={{ pathLength: growth }}
      />
    </Plate>
  );
}
