import { motion, useTransform, type MotionValue } from "motion/react";
import {
  ease,
  GREY,
  INK,
  LINE,
  Plate,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import { Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the essay on Clay
 * (/blog/clay-wrong-tool-for-serious-work): one figure for each argument, on
 * blueprint paper like the reviews' figures. They play once.
 */

const line = { stroke: INK, strokeWidth: LINE };
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/* ---- One credit, two costs -------------------------------------------- */

/* What an email address and an AI prompt cost as volume grows: the email's
   price collapses, the prompt's stays. One credit pays for both, so there
   is one price line to move. Down at the email's price, AI is sold at a
   loss. Up at AI's price, the email is too expensive. It comes to rest in
   between, wrong for both. */
const AXES = { left: 3, right: 25, top: 2.6, bottom: 17 };
const AI = 5;
const EMAIL = 15.4;
const GAP = 22.4;
const REST = 10.2;

const emailPrice = Array.from({ length: 41 }, (_, i) => {
  const t = i / 40;
  const y = EMAIL - (EMAIL - AI) * Math.exp(-5 * t);
  return `${mix(AXES.left, AXES.right, t).toFixed(2)} ${y.toFixed(2)}`;
}).join("L");

/** Where the credit's price stands. */
const credit = (p: number) => {
  if (p < 0.6) return mix(AI, EMAIL, ease(span(p, 0.32, 0.5)));
  if (p < 0.82) return mix(EMAIL, AI, ease(span(p, 0.6, 0.76)));
  return mix(AI, REST, ease(span(p, 0.84, 0.96)));
};
const measure = (from: number, to: number) =>
  to - from < 0.8
    ? "M0 0"
    : `M${GAP} ${from + 0.2}V${to - 0.2}M${GAP - 0.35} ${from + 0.2}h0.7M${GAP - 0.35} ${to - 0.2}h0.7`;

export function OneLever({ progress }: Drawn) {
  const drawn = useTransform(progress, (p) => ease(span(p, 0.02, 0.26)));
  const costs = useAppear(progress, 0.16, 0.26);
  const paid = useAppear(progress, 0.26, 0.31);
  const y = useTransform(progress, credit);
  const label = useTransform(y, (at) => `${((at - 1.15) / 20) * 100}%`);
  const loss = useTransform(y, (at) => measure(AI, at));
  const dear = useTransform(y, (at) => measure(at, EMAIL));
  const lossSaid = useTransform(y, (at) => ease(span(at - AI, 3, 4.6)));
  const dearSaid = useTransform(y, (at) => ease(span(EMAIL - at, 3, 4.6)));
  return (
    <Plate
      over={
        <>
          <Word x={AXES.left} y={1.2}>
            price
          </Word>
          <Word x={21.6} y={17.6}>
            volume
          </Word>
          <Word x={9} y={AI - 1.3} style={{ opacity: costs }}>
            AI prompt
          </Word>
          <Word x={9} y={EMAIL + 0.5} style={{ opacity: costs }}>
            email address
          </Word>
          <motion.span
            className="absolute whitespace-nowrap text-[12px] font-medium leading-none text-foreground sm:text-[13px]"
            style={{
              left: `${(9 / 28) * 100}%`,
              top: label,
              opacity: paid,
            }}
          >
            one credit
          </motion.span>
          <Word x={15.6} y={7} style={{ opacity: lossSaid }}>
            sold at a loss
          </Word>
          <Word x={15.6} y={12.4} style={{ opacity: dearSaid }}>
            too expensive
          </Word>
        </>
      }
    >
      <path
        d={`M${AXES.left} ${AXES.top}V${AXES.bottom}H${AXES.right}`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.path
        d={`M${AXES.left} ${AI}H${AXES.right}`}
        {...line}
        style={{ pathLength: drawn }}
      />
      <motion.path
        d={`M${emailPrice}`}
        {...line}
        style={{ pathLength: drawn }}
      />
      <motion.path d={loss} stroke={GREY} strokeWidth={LINE} />
      <motion.path d={dear} stroke={GREY} strokeWidth={LINE} />
      <motion.line
        x1={AXES.left}
        x2={AXES.right}
        y1={y}
        y2={y}
        stroke={INK}
        strokeWidth={LINE * 3.4}
        style={{ opacity: paid }}
      />
    </Plate>
  );
}

/* ---- A change without versions, and with them ------------------------- */

/* Three tables use one enrichment. Above, the enrichment changes shape and
   all three go blank. Below, the new shape arrives as version two beside
   version one: two tables stay on the first, and one moves when it is
   ready. */
const USER = { x: 18, w: 7, h: 1.8 };
const users = [2.2, 5, 7.8];
const SOURCE = { x: 3, size: 2.6 };
const BUS = 12;

function Table({ y, opacity }: { y: number; opacity?: MotionValue<number> }) {
  const { x, w, h } = USER;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill="#fff" {...line} />
      <path
        d={`M${x} ${y + h / 2}h${w}M${x + w / 3} ${y}v${h}M${x + (2 * w) / 3} ${y}v${h}`}
        stroke={GREY}
        strokeWidth={LINE * 0.7}
      />
      <motion.path
        d={`M${x + (2 * w) / 3} ${y}h${w / 3}v${h}h${-w / 3}z`}
        fill={INK}
        fillOpacity={0.8}
        style={{ opacity }}
      />
    </>
  );
}

const wire = (from: number, to: number) =>
  `M${SOURCE.x + SOURCE.size} ${from}H${BUS}V${to}H${USER.x}`;

export function Unversioned({ progress }: Drawn) {
  const whole = useTransform(progress, (p) => 1 - ease(span(p, 0.26, 0.36)));
  const broken = useAppear(progress, 0.26, 0.36);
  const round = useTransform(
    progress,
    (p) => (SOURCE.size / 2) * ease(span(p, 0.16, 0.28)),
  );
  const second = useAppear(progress, 0.54, 0.64);
  const moved = useAppear(progress, 0.76, 0.86);
  const stays = useTransform(moved, (t) => 1 - t);
  const top = 10;
  const hub = users[1] + USER.h / 2;
  const one = top + 3.6;
  const two = top + users[2] + USER.h / 2;
  return (
    <Plate
      over={
        <>
          <Word x={SOURCE.x} y={1}>
            Without versions
          </Word>
          <Word x={SOURCE.x} y={top + 0.9}>
            With versions
          </Word>
          <Word x={SOURCE.x + SOURCE.size / 2} y={one - 0.35} centred>
            v1
          </Word>
          <Word
            x={SOURCE.x + SOURCE.size / 2}
            y={two - 0.35}
            centred
            style={{ opacity: second }}
          >
            v2
          </Word>
        </>
      }
    >
      {users.map((y) => (
        <g key={y}>
          <motion.path
            d={wire(hub, y + USER.h / 2)}
            {...line}
            style={{ opacity: whole }}
          />
          <motion.path
            d={wire(hub, y + USER.h / 2)}
            stroke={GREY}
            strokeWidth={LINE}
            strokeDasharray="0.3 0.3"
            style={{ opacity: broken }}
          />
          <Table y={y} opacity={whole} />
        </g>
      ))}
      <motion.rect
        x={SOURCE.x}
        y={hub - SOURCE.size / 2}
        width={SOURCE.size}
        height={SOURCE.size}
        rx={round}
        fill="#fff"
        {...line}
      />

      {users.map((y, i) => (
        <g key={y}>
          <motion.path
            d={wire(one, top + y + USER.h / 2)}
            {...line}
            style={i === 2 ? { opacity: stays } : undefined}
          />
          <Table y={top + y} />
        </g>
      ))}
      <motion.path d={wire(two, two)} {...line} style={{ opacity: moved }} />
      <rect
        x={SOURCE.x}
        y={one - SOURCE.size / 2}
        width={SOURCE.size}
        height={SOURCE.size}
        fill="#fff"
        {...line}
      />
      <motion.circle
        cx={SOURCE.x + SOURCE.size / 2}
        cy={two}
        r={SOURCE.size / 2}
        fill="#fff"
        {...line}
        style={{ opacity: second }}
      />
    </Plate>
  );
}

/* ---- What 15,000 requests cost ---------------------------------------- */

/* Two squares whose areas are two prices, true to scale: $185 for 15,000
   Actions on Clay, and 0.45 cents for as many requests on Cloudflare. */
const BILL = { x: 2, y: 2, size: 14 };
const CENT = BILL.size * Math.sqrt(0.0045 / 185);
const SPOT = { x: 22, y: 9 };

export function Toll({ progress }: Drawn) {
  const found = useAppear(progress, 0.04, 0.16);
  const size = useTransform(progress, (p) =>
    mix(CENT, BILL.size, ease(span(p, 0.32, 0.86))),
  );
  const y = useTransform(size, (now) => BILL.y + BILL.size - now);
  const said = useAppear(progress, 0.82, 0.92);
  return (
    <Plate
      over={
        <>
          <Word x={SPOT.x} y={SPOT.y + 1.7} centred style={{ opacity: found }}>
            half a cent
          </Word>
          <Word x={SPOT.x} y={SPOT.y + 2.8} centred style={{ opacity: found }}>
            on Cloudflare
          </Word>
          <Word x={BILL.x} y={BILL.y + BILL.size + 0.7} style={{ opacity: said }}>
            $185 on Clay
          </Word>
        </>
      }
    >
      <motion.rect
        x={BILL.x}
        y={y}
        width={size}
        height={size}
        fill={INK}
        fillOpacity={0.88}
      />
      <motion.g style={{ opacity: found }}>
        <circle
          cx={SPOT.x}
          cy={SPOT.y}
          r={1}
          fill="#fff"
          stroke={GREY}
          strokeWidth={LINE}
        />
        <rect
          x={SPOT.x - CENT / 2}
          y={SPOT.y - CENT / 2}
          width={CENT}
          height={CENT}
          fill={INK}
        />
      </motion.g>
    </Plate>
  );
}

/* ---- The table comes apart -------------------------------------------- */

/* A table holds data and logic side by side. The columns with logic slide
   out of it and become the steps of a flow. What is left is a flat list,
   and its records go through the flow one at a time. */
const SHEET = { x: 2, y: 3, col: 2.4, row: 2, rows: 7 };
const sheetEnd = SHEET.y + SHEET.row * SHEET.rows;
const LANE = 10;
const steps = [10.4, 16, 21.6];
const STEP = 3;
const RECORDS = 5;

const rulesOf = (x: number, cols: number) => {
  let d = "";
  for (let i = 1; i < SHEET.rows; i++)
    d += `M${x} ${SHEET.y + i * SHEET.row}h${cols * SHEET.col}`;
  for (let i = 1; i < cols; i++)
    d += `M${x + i * SHEET.col} ${SHEET.y}V${sheetEnd}`;
  return d;
};

function Logic({ progress, index }: Drawn & { index: number }) {
  const t = useTransform(progress, (p) =>
    ease(span(p, 0.2 + (2 - index) * 0.07, 0.4 + (2 - index) * 0.07)),
  );
  const x = useTransform(t, (n) =>
    mix(SHEET.x + (2 + index) * SHEET.col, steps[index], n),
  );
  const y = useTransform(t, (n) => mix(SHEET.y, LANE - STEP / 2, n));
  const width = useTransform(t, (n) => mix(SHEET.col, STEP, n));
  const height = useTransform(t, (n) => mix(sheetEnd - SHEET.y, STEP, n));
  const cx = useTransform([x, width], ([a, b]: number[]) => a + b / 2);
  return (
    <>
      <motion.rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="#fff"
        {...line}
      />
      <motion.circle cx={cx} cy={LANE} r={0.6} fill={INK} />
    </>
  );
}

function Passing({ progress, index }: Drawn & { index: number }) {
  const from = 0.58 + index * 0.06;
  const cx = useTransform(progress, (p) =>
    mix(SHEET.x + 2 * SHEET.col, 27, span(p, from, from + 0.17)),
  );
  const opacity = useTransform(progress, (p) =>
    p > from && p < from + 0.17 ? 1 : 0,
  );
  return (
    <motion.circle cx={cx} cy={LANE} r={0.32} fill={INK} style={{ opacity }} />
  );
}

export function Apart({ progress }: Drawn) {
  const joined = useAppear(progress, 0.5, 0.58);
  const together = useTransform(
    progress,
    (p) => 1 - ease(span(p, 0.18, 0.24)),
  );
  return (
    <Plate
      over={
        <>
          <Word x={SHEET.x} y={1.5} style={{ opacity: together }}>
            data and logic in one table
          </Word>
          <Word x={SHEET.x} y={1.5} style={{ opacity: joined }}>
            a flat list
          </Word>
          <Word x={steps[0]} y={LANE + 2.4} style={{ opacity: joined }}>
            a flow, one record at a time
          </Word>
        </>
      }
    >
      <rect
        x={SHEET.x}
        y={SHEET.y}
        width={2 * SHEET.col}
        height={sheetEnd - SHEET.y}
        fill="#fff"
        {...line}
      />
      <path
        d={rulesOf(SHEET.x, 2)}
        stroke={GREY}
        strokeWidth={LINE * 0.7}
      />
      <motion.path
        d={`M${SHEET.x + 2 * SHEET.col} ${LANE}H27`}
        {...line}
        style={{ opacity: joined }}
      />
      {Array.from({ length: RECORDS }, (_, i) => (
        <Passing key={i} progress={progress} index={i} />
      ))}
      {steps.map((x, i) => (
        <Logic key={x} progress={progress} index={i} />
      ))}
    </Plate>
  );
}
