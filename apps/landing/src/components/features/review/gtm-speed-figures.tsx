import { motion, useTransform } from "motion/react";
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
 * The figures of the post on what makes GTM teams faster
 * (/blog/tools-to-make-gtm-teams-faster), drawn on blueprint paper like the
 * reviews' figures. They play once.
 */

const line = { stroke: INK, strokeWidth: LINE };
type Point = [number, number];
type Box = { x: number; y: number; w: number; h: number };

/** Where a dot is at `t` (0 to 1) along a path through `points`. */
function along(points: Point[], t: number): Point {
  const legs = points.slice(1).map((p, i) => {
    const q = points[i];
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  });
  const total = legs.reduce((a, b) => a + b, 0);
  let left = t * total;
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i] || i === legs.length - 1) {
      const k = legs[i] ? Math.min(1, left / legs[i]) : 1;
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    }
    left -= legs[i];
  }
  return points[points.length - 1];
}

/** A record travelling along `points` between `from` and `until`, seen
 *  only while it travels. */
function Courier({
  progress,
  points,
  from,
  until,
}: Drawn & { points: Point[]; from: number; until: number }) {
  const t = (p: number) => ease(span(p, from, until));
  const cx = useTransform(progress, (p) => along(points, t(p))[0]);
  const cy = useTransform(progress, (p) => along(points, t(p))[1]);
  const opacity = useTransform(progress, (p) =>
    p > from && p < until ? 1 : 0,
  );
  return (
    <motion.circle cx={cx} cy={cy} r={0.38} fill={INK} style={{ opacity }} />
  );
}

/** A box of paper with a few ruled lines in it, as a tool holding data. */
function Panel({ box, lines = 2 }: { box: Box; lines?: number }) {
  return (
    <>
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        fill="#fff"
        {...line}
      />
      {Array.from({ length: lines }, (_, i) => (
        <rect
          key={i}
          x={box.x + 0.6}
          y={box.y + 0.7 + i * 0.9}
          width={(box.w - 1.2) * (i % 2 ? 0.6 : 0.85)}
          height={0.34}
          fill={GREY}
          fillOpacity={0.45}
        />
      ))}
    </>
  );
}

/** A bar that appears in a box, as a new line of data. */
function Arrives({
  progress,
  x,
  y,
  width,
  at,
}: Drawn & { x: number; y: number; width: number; at: number }) {
  const shown = useAppear(progress, at, at + 0.05);
  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={0.34}
      fill={INK}
      fillOpacity={0.85}
      style={{ opacity: shown }}
    />
  );
}

/** A tick, drawn in at `at`. */
function Tick({ progress, x, y, at }: Drawn & { x: number; y: number; at: number }) {
  const shown = useAppear(progress, at, at + 0.04);
  return (
    <motion.path
      d={`M${x - 0.32} ${y}l0.22 0.24l0.42 -0.5`}
      stroke={INK}
      strokeWidth={LINE * 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity: shown }}
    />
  );
}

/* ---- An orchestrator ---------------------------------------------------- */

/* Four tools stand apart: a CRM, a warehouse, data providers and a
   sequencer. An orchestrator appears between them and is wired to each.
   Then data moves through it: a provider's record goes to the CRM, the
   warehouse's goes to the CRM, and the CRM's goes on to the sequencer. */
const HUB: Box = { x: 10.5, y: 7.5, w: 7, h: 4 };
const CORNER = { w: 6, h: 3 };
const crm: Box = { x: 2, y: 3, ...CORNER };
const data: Box = { x: 20, y: 3, ...CORNER };
const warehouse: Box = { x: 2, y: 14, ...CORNER };
const sequencer: Box = { x: 20, y: 14, ...CORNER };
const hubMid: Point = [HUB.x + HUB.w / 2, HUB.y + HUB.h / 2];
/* Where each tool's spoke meets it, and where it meets the hub. */
const spokes: [Point, Point][] = [
  [
    [crm.x + crm.w, crm.y + crm.h],
    [HUB.x, HUB.y],
  ],
  [
    [data.x, data.y + data.h],
    [HUB.x + HUB.w, HUB.y],
  ],
  [
    [warehouse.x + warehouse.w, warehouse.y],
    [HUB.x, HUB.y + HUB.h],
  ],
  [
    [sequencer.x, sequencer.y],
    [HUB.x + HUB.w, HUB.y + HUB.h],
  ],
];
const [toCrm, toData, toWarehouse, toSequencer] = spokes;
const via = (from: [Point, Point], to: [Point, Point]): Point[] => [
  from[0],
  from[1],
  hubMid,
  to[1],
  to[0],
];

function Spoke({
  progress,
  index,
}: Drawn & { index: number }) {
  const [a, b] = spokes[index];
  const drawn = useTransform(progress, (p) =>
    ease(span(p, 0.3 + index * 0.03, 0.4 + index * 0.03)),
  );
  return (
    <motion.path
      d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}
      stroke={INK}
      strokeOpacity={0.5}
      strokeWidth={LINE}
      strokeDasharray="0.3 0.25"
      style={{ pathLength: drawn }}
    />
  );
}

function Tool({ progress, box, index }: Drawn & { box: Box; index: number }) {
  const shown = useAppear(progress, 0.02 + index * 0.04, 0.08 + index * 0.04);
  return (
    <motion.g style={{ opacity: shown }}>
      <Panel box={box} />
    </motion.g>
  );
}

function ToolWord({
  progress,
  box,
  index,
  children,
}: Drawn & { box: Box; index: number; children: string }) {
  const shown = useAppear(progress, 0.02 + index * 0.04, 0.08 + index * 0.04);
  return (
    <Word x={box.x} y={box.y - 1.5} style={{ opacity: shown }}>
      {children}
    </Word>
  );
}

export function Hub({ progress }: Drawn) {
  const hub = useAppear(progress, 0.2, 0.3);
  const tools: [Box, string][] = [
    [crm, "CRM"],
    [data, "Data providers"],
    [warehouse, "Warehouse"],
    [sequencer, "Sequencer"],
  ];
  return (
    <Plate
      over={
        <>
          {tools.map(([box, name], index) => (
            <ToolWord key={name} progress={progress} box={box} index={index}>
              {name}
            </ToolWord>
          ))}
          <Word x={hubMid[0]} y={hubMid[1] - 0.3} centred style={{ opacity: hub }}>
            Orchestrator
          </Word>
        </>
      }
    >
      {spokes.map((_, index) => (
        <Spoke key={index} progress={progress} index={index} />
      ))}
      {tools.map(([box], index) => (
        <Tool key={index} progress={progress} box={box} index={index} />
      ))}
      <motion.rect
        x={HUB.x}
        y={HUB.y}
        width={HUB.w}
        height={HUB.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE * 1.6}
        style={{ opacity: hub }}
      />
      <Courier progress={progress} points={via(toData, toCrm)} from={0.46} until={0.62} />
      <Courier progress={progress} points={via(toWarehouse, toCrm)} from={0.58} until={0.74} />
      <Courier progress={progress} points={via(toCrm, toSequencer)} from={0.76} until={0.92} />
      <Arrives progress={progress} x={crm.x + 0.6} y={crm.y + 2.0} width={3.4} at={0.62} />
      <Arrives progress={progress} x={crm.x + 4.2} y={crm.y + 2.0} width={1.2} at={0.74} />
      <Arrives progress={progress} x={sequencer.x + 0.6} y={sequencer.y + 2.0} width={4.2} at={0.92} />
    </Plate>
  );
}

/* ---- A sync from the product ------------------------------------------ */

/* Four users in the product, and the same four in the CRM. A user's use of
   the product grows, and the change travels across: the CRM's row grows
   to match. The third change is a big one, and it also goes on to
   outreach, which takes the user in. */
const TABLE = { name: 3.4, cell: 4.4, row: 2.2, rows: 4, y: 4.5 };
const PRODUCT = { x: 2 };
const CRM_T = { x: 18.2 };
const TW = TABLE.name + TABLE.cell;
const OUT: Box = { x: 18.2, y: 15.4, w: TW, h: 2.6 };

/* Each user's use of the product, at rest and after its change, as a share
   of the cell; and when the change happens, if it does. */
const usage: { from: number; to: number; at?: number; big?: boolean }[] = [
  { from: 0.3, to: 0.6, at: 0.14 },
  { from: 0.5, to: 1, at: 0.56, big: true },
  { from: 0.2, to: 0.45, at: 0.34 },
  { from: 0.4, to: 0.4 },
];
const TRAVEL = 0.14;

function UseBar({
  progress,
  x,
  y,
  index,
  delay,
}: Drawn & { x: number; y: number; index: number; delay: number }) {
  const u = usage[index];
  const width = useTransform(progress, (p) => {
    const share =
      u.at === undefined
        ? u.from
        : u.from + (u.to - u.from) * ease(span(p, u.at + delay, u.at + delay + 0.06));
    return (TABLE.cell - 1) * share;
  });
  return (
    <motion.rect
      x={x + TABLE.name + 0.5}
      y={y + 0.9}
      width={width}
      height={0.4}
      fill={INK}
      fillOpacity={0.75}
    />
  );
}

function UserRow({
  progress,
  x,
  index,
  delay,
}: Drawn & { x: number; index: number; delay: number }) {
  const y = TABLE.y + index * TABLE.row;
  return (
    <>
      <rect x={x} y={y} width={TW} height={TABLE.row} fill="#fff" {...line} />
      <path d={`M${x + TABLE.name} ${y}V${y + TABLE.row}`} {...line} />
      <rect
        x={x + 0.5}
        y={y + 0.9}
        width={TABLE.name - 1.1}
        height={0.4}
        fill={GREY}
        fillOpacity={0.5}
      />
      <UseBar progress={progress} x={x} y={y} index={index} delay={delay} />
    </>
  );
}

export function Sync({ progress }: Drawn) {
  const rowMid = (i: number) => TABLE.y + i * TABLE.row + TABLE.row / 2;
  const big = usage.findIndex((u) => u.big);
  const bigAt = usage[big].at! + 0.06 + TRAVEL;
  return (
    <Plate
      over={
        <>
          <Word x={PRODUCT.x} y={TABLE.y - 1.5}>
            Product
          </Word>
          <Word x={CRM_T.x} y={TABLE.y - 1.5}>
            CRM
          </Word>
          <Word x={OUT.x} y={OUT.y - 1.5}>
            Outreach
          </Word>
        </>
      }
    >
      {Array.from({ length: TABLE.rows }, (_, i) => (
        <path
          key={i}
          d={`M${PRODUCT.x + TW} ${rowMid(i)}H${CRM_T.x}`}
          stroke={INK}
          strokeOpacity={0.3}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.25"
        />
      ))}
      {Array.from({ length: TABLE.rows }, (_, i) => (
        <UserRow key={`p${i}`} progress={progress} x={PRODUCT.x} index={i} delay={0} />
      ))}
      {Array.from({ length: TABLE.rows }, (_, i) => (
        <UserRow
          key={`c${i}`}
          progress={progress}
          x={CRM_T.x}
          index={i}
          delay={0.06 + TRAVEL}
        />
      ))}
      {usage.map((u, i) =>
        u.at === undefined ? null : (
          <Courier
            key={i}
            progress={progress}
            points={[
              [PRODUCT.x + TW, rowMid(i)],
              [CRM_T.x, rowMid(i)],
            ]}
            from={u.at + 0.06}
            until={u.at + 0.06 + TRAVEL}
          />
        ),
      )}
      <path
        d={`M${CRM_T.x + TW / 2} ${TABLE.y + TABLE.rows * TABLE.row}V${OUT.y}`}
        stroke={INK}
        strokeOpacity={0.3}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
      />
      <Panel box={OUT} lines={1} />
      <Courier
        progress={progress}
        points={[
          [CRM_T.x + TW / 2, rowMid(big)],
          [CRM_T.x + TW / 2, OUT.y],
        ]}
        from={bigAt + 0.04}
        until={bigAt + 0.04 + 0.1}
      />
      <Arrives
        progress={progress}
        x={OUT.x + 0.6}
        y={OUT.y + 1.6}
        width={TW - 2.4}
        at={bigAt + 0.14}
      />
    </Plate>
  );
}

/* ---- The golden list ---------------------------------------------------- */

/* Six signups. Four came with a work address, so their company is known at
   once. Two came with a personal address; a lookup finds their company
   too. Then the list is sorted by company, and three users turn out to
   work at the same one. Companies are shapes, so no name is invented. */
type Shape = "circle" | "square" | "triangle";
const LIST = { x: 3, y: 4.4, email: 9, company: 3.4, row: 1.9 };
const signups: { company: Shape; personal?: boolean }[] = [
  { company: "circle" },
  { company: "square", personal: true },
  { company: "circle", personal: true },
  { company: "triangle" },
  { company: "circle" },
  { company: "square" },
];
const order: Shape[] = ["circle", "square", "triangle"];
/* Each signup's place once the list is sorted by company. */
const sortedPlace = (() => {
  const ranked = signups
    .map((s, i) => ({ i, rank: order.indexOf(s.company) }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i);
  const place: number[] = [];
  ranked.forEach(({ i }, at) => (place[i] = at));
  return place;
})();
const SORT = { from: 0.62, to: 0.8 };
const LOOKUP = 0.4;

function Mark({ shape, x, y, size }: { shape: Shape; x: number; y: number; size: number }) {
  const r = size / 2;
  if (shape === "circle") return <circle cx={x} cy={y} r={r} fill={INK} />;
  if (shape === "square")
    return <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} fill={INK} />;
  return (
    <path
      d={`M${x} ${y - r}L${x + r * 1.05} ${y + r * 0.8}H${x - r * 1.05}Z`}
      fill={INK}
    />
  );
}

function Signup({ progress, index }: Drawn & { index: number }) {
  const s = signups[index];
  const arrived = useAppear(progress, 0.04 + index * 0.035, 0.1 + index * 0.035);
  const found = useAppear(
    progress,
    s.personal ? LOOKUP + index * 0.03 : 0.22,
    s.personal ? LOOKUP + 0.05 + index * 0.03 : 0.26,
  );
  const ring = useTransform(found, (f) => 1 - f);
  const y = useTransform(progress, (p) => {
    const at = index + (sortedPlace[index] - index) * ease(span(p, SORT.from, SORT.to));
    return at * LIST.row;
  });
  const top = LIST.y;
  const mid = top + LIST.row / 2;
  const cx = LIST.x + LIST.email + LIST.company / 2;
  return (
    <motion.g style={{ opacity: arrived, y }}>
      <rect
        x={LIST.x}
        y={top}
        width={LIST.email + LIST.company}
        height={LIST.row}
        fill="#fff"
        {...line}
      />
      <path d={`M${LIST.x + LIST.email} ${top}V${top + LIST.row}`} {...line} />
      {/* The address: a name, and the domain after it. */}
      <rect
        x={LIST.x + 0.5}
        y={mid - 0.2}
        width={4.2}
        height={0.4}
        fill={GREY}
        fillOpacity={0.5}
      />
      {s.personal ? (
        <circle cx={LIST.x + 6.2} cy={mid} r={0.33} stroke={GREY} strokeWidth={LINE * 1.3} />
      ) : (
        <Mark shape={s.company} x={LIST.x + 6.2} y={mid} size={0.62} />
      )}
      <rect
        x={LIST.x + 6.9}
        y={mid - 0.2}
        width={1.4}
        height={0.4}
        fill={GREY}
        fillOpacity={0.5}
      />
      {/* The company: open until it is known. */}
      <motion.circle
        cx={cx}
        cy={mid}
        r={0.33}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.15 0.12"
        style={{ opacity: ring }}
      />
      <motion.g style={{ opacity: found }}>
        <Mark shape={s.company} x={cx} y={mid} size={0.78} />
      </motion.g>
    </motion.g>
  );
}

export function GoldenList({ progress }: Drawn) {
  const sweep = useTransform(progress, (p) => {
    const t = span(p, LOOKUP - 0.04, LOOKUP + 0.2);
    return LIST.y + t * signups.length * LIST.row;
  });
  const sweeping = useTransform(progress, (p) =>
    p > LOOKUP - 0.04 && p < LOOKUP + 0.2 ? 0.7 : 0,
  );
  const grouped = useAppear(progress, SORT.to + 0.04, SORT.to + 0.1);
  const bx = LIST.x + LIST.email + LIST.company + 0.8;
  const by = LIST.y + 0.25;
  const bh = 3 * LIST.row - 0.5;
  return (
    <Plate
      over={
        <>
          <Word x={LIST.x} y={LIST.y - 1.5}>
            Signups
          </Word>
          <Word x={LIST.x + LIST.email + 0.4} y={LIST.y - 1.5}>
            Company
          </Word>
          <Word x={bx + 0.9} y={by + bh / 2 - 0.35} style={{ opacity: grouped }}>
            3 users, one company
          </Word>
        </>
      }
    >
      {signups.map((_, index) => (
        <Signup key={index} progress={progress} index={index} />
      ))}
      <motion.line
        x1={LIST.x + LIST.email}
        x2={LIST.x + LIST.email + LIST.company}
        y1={sweep}
        y2={sweep}
        stroke={INK}
        strokeWidth={LINE * 1.4}
        style={{ opacity: sweeping }}
      />
      <motion.path
        d={`M${bx} ${by}h0.4v${bh}h-0.4`}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: grouped }}
      />
    </Plate>
  );
}

/* ---- Pull and push ------------------------------------------------------ */

/* A rep fills a day of outreach. Twice the rep walks to the research and
   comes back with someone to contact. Then two signals arrive from a feed
   by themselves, and the rep doesn't move. */
const RESEARCH: Box = { x: 2, y: 3, w: 6, h: 5 };
const FEED: Box = { x: 20, y: 3, w: 6, h: 5 };
const REP: Point = [14, 9.6];
const DAY = { x: 9, y: 14.6, slot: 2.5, slots: 4, h: 1.6 };
const trips = [
  { from: 0.06, until: 0.3 },
  { from: 0.32, until: 0.56 },
];
const pushes = [
  { from: 0.62, until: 0.74 },
  { from: 0.76, until: 0.88 },
];

function Rep({ progress }: Drawn) {
  /* Out to the research and back, once per trip. */
  const offset = (p: number) => {
    for (const trip of trips) {
      if (p > trip.from && p < trip.until) {
        const t = span(p, trip.from, trip.until);
        return t < 0.5 ? ease(t * 2) : ease((1 - t) * 2);
      }
    }
    return 0;
  };
  const target: Point = [RESEARCH.x + RESEARCH.w + 1.2, RESEARCH.y + RESEARCH.h / 2 + 0.6];
  const x = useTransform(progress, (p) => (target[0] - REP[0]) * offset(p));
  const y = useTransform(progress, (p) => (target[1] - REP[1]) * offset(p));
  return (
    <motion.g style={{ x, y }}>
      <circle cx={REP[0]} cy={REP[1] - 1.1} r={0.7} fill="#fff" {...line} />
      <path
        d={`M${REP[0] - 1.2} ${REP[1] + 1}a1.2 1.2 0 0 1 2.4 0`}
        fill="#fff"
        {...line}
      />
    </motion.g>
  );
}

function Slot({ progress, index, at }: Drawn & { index: number; at: number }) {
  const filled = useAppear(progress, at, at + 0.04);
  const x = DAY.x + index * DAY.slot;
  return (
    <>
      <rect
        x={x}
        y={DAY.y}
        width={DAY.slot}
        height={DAY.h}
        fill="#fff"
        {...line}
      />
      <motion.rect
        x={x + 0.5}
        y={DAY.y + DAY.h / 2 - 0.2}
        width={DAY.slot - 1}
        height={0.4}
        fill={INK}
        fillOpacity={0.8}
        style={{ opacity: filled }}
      />
    </>
  );
}

export function PushPull({ progress }: Drawn) {
  const slotMid = (i: number): Point => [DAY.x + i * DAY.slot + DAY.slot / 2, DAY.y];
  return (
    <Plate
      over={
        <>
          <Word x={RESEARCH.x} y={RESEARCH.y - 1.5}>
            Research
          </Word>
          <Word x={FEED.x} y={FEED.y - 1.5}>
            Signals
          </Word>
          <Word x={DAY.x} y={DAY.y + DAY.h + 0.6}>
            Outreach today
          </Word>
        </>
      }
    >
      <Panel box={RESEARCH} lines={4} />
      <Panel box={FEED} lines={4} />
      {Array.from({ length: DAY.slots }, (_, i) => (
        <Slot
          key={i}
          progress={progress}
          index={i}
          at={i < trips.length ? trips[i].until : pushes[i - trips.length].until}
        />
      ))}
      {/* The rep brings each pulled contact down to the day. */}
      {trips.map((trip, i) => (
        <Courier
          key={`t${i}`}
          progress={progress}
          points={[
            [REP[0], REP[1] + 1.2],
            slotMid(i),
          ]}
          from={trip.until - 0.06}
          until={trip.until}
        />
      ))}
      {pushes.map((push, i) => (
        <Courier
          key={`s${i}`}
          progress={progress}
          points={[
            [FEED.x, FEED.y + FEED.h],
            [FEED.x - 2, DAY.y - 2],
            slotMid(trips.length + i),
          ]}
          from={push.from}
          until={push.until}
        />
      ))}
      <Rep progress={progress} />
    </Plate>
  );
}

/* ---- Every lead answered ------------------------------------------------ */

/* Six leads arrive one after another, and each one's wait is a line that
   grows until a rep answers it. Four are answered inside the hour. Two
   are still waiting when they reach the hour: the tracker marks them, and
   they are answered right after. */
const LANE = { x: 3, y: 4.4, gap: 2.1, end: 25 };
const HOUR = 15;
const leads: { arrives: number; answered: number; late?: boolean }[] = [
  { arrives: 0.04, answered: 0.2 },
  { arrives: 0.1, answered: 0.34 },
  { arrives: 0.16, answered: 0.3 },
  { arrives: 0.22, answered: 0.7, late: true },
  { arrives: 0.28, answered: 0.46 },
  { arrives: 0.34, answered: 0.82, late: true },
];
/* How far right a wait reaches per unit of progress. */
const PACE = (HOUR - LANE.x) / 0.36;

function Lead({ progress, index }: Drawn & { index: number }) {
  const lead = leads[index];
  const y = LANE.y + index * LANE.gap;
  const reach = (p: number) =>
    LANE.x + PACE * Math.max(0, Math.min(p, lead.answered) - lead.arrives);
  const end = LANE.x + PACE * (lead.answered - lead.arrives);
  const shown = useAppear(progress, lead.arrives, lead.arrives + 0.02);
  const x2 = useTransform(progress, reach);
  /* A late lead is marked when its wait reaches the hour. */
  const marksAt = lead.arrives + (HOUR - LANE.x) / PACE;
  const marked = useAppear(progress, marksAt, marksAt + 0.03);
  const pill = useTransform(progress, (p) => reach(p) - LANE.x + 2.2);
  return (
    <motion.g style={{ opacity: shown }}>
      <circle cx={LANE.x} cy={y} r={0.36} fill={INK} />
      <motion.line
        x1={LANE.x}
        x2={x2}
        y1={y}
        y2={y}
        stroke={INK}
        strokeWidth={LINE * 1.6}
        strokeLinecap="round"
      />
      {lead.late && (
        <motion.rect
          x={LANE.x - 1}
          y={y - 0.85}
          width={pill}
          height={1.7}
          rx={0.85}
          stroke={INK}
          strokeWidth={LINE}
          fill={INK}
          fillOpacity={0.06}
          style={{ opacity: marked }}
        />
      )}
      <Tick progress={progress} x={end + 0.7} y={y} at={lead.answered} />
    </motion.g>
  );
}

export function Answered({ progress }: Drawn) {
  const hour = useAppear(progress, 0.02, 0.08);
  const bottom = LANE.y + (leads.length - 1) * LANE.gap + 1.2;
  return (
    <Plate
      over={
        <>
          <Word x={LANE.x - 0.4} y={LANE.y - 2.4}>
            Leads
          </Word>
          <Word x={HOUR} y={LANE.y - 2.4} centred style={{ opacity: hour }}>
            One hour
          </Word>
        </>
      }
    >
      <motion.path
        d={`M${HOUR} ${LANE.y - 1.2}V${bottom}`}
        stroke={INK}
        strokeOpacity={0.55}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={{ opacity: hour }}
      />
      {leads.map((_, index) => (
        <Lead key={index} progress={progress} index={index} />
      ))}
    </Plate>
  );
}

