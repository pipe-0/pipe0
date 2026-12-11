import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useId, type ReactNode } from "react";
import { Spark } from "@/components/features/compare/agent-stages";
import {
  ease,
  GREY,
  H,
  INK,
  LINE,
  Mark,
  Pin,
  pinned,
  Plate,
  span,
  type Tool,
  useAppear,
} from "@/components/features/compare/blueprint";
import { Block, cells, Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the Treg review, in the manner of the comparison pages'
 * (compare/agent-stages.tsx): one point each, drawn in cells on a full
 * sheet of blueprint paper, played once.
 *
 * The first three share a cast, so they read as one story: the agent on
 * the left, Treg as a thin gate in the middle, and providers on the right.
 * The three after that are counts from our test, a cell or a dot for every
 * lookup. The last ones are a map and two more counts.
 */

/* ---- The cast -------------------------------------------------------- */

const AGENT = { x: 4, y: 10, r: 1.15 };
/** Treg: a gate one cell thin. It is drawn over whatever passes, so a
 *  call goes in on one side and comes out on the other. */
const GATE = { x: 13, w: 1 };
/** A call, drawn as a dot. */
const BEAD = 0.34;

function Gate({ y, height }: { y: number; height: number }) {
  return (
    <rect
      x={GATE.x}
      y={y}
      width={GATE.w}
      height={height}
      fill="#fff"
      stroke={INK}
      strokeWidth={LINE}
    />
  );
}

/** The gateway's mark, over its gate: Treg's, unless a comparison page
 *  draws the same gate for another gateway (Monid). */
function Whose({ tool = "Treg" }: { tool?: Tool }) {
  return (
    <Pin x={GATE.x + GATE.w / 2} y={2.5}>
      <Mark tool={tool} className={pinned} />
    </Pin>
  );
}

function Agent({
  x = AGENT.x,
  y = AGENT.y,
  r = AGENT.r,
  dizzy,
}: {
  x?: number;
  y?: number;
  r?: number;
  dizzy?: MotionValue<number>;
}) {
  const still = useMotionValue(0);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Spark r={r} spin={still} dizzy={dizzy ?? still} />
    </g>
  );
}

/* ---- One token ------------------------------------------------------- */

/* One token goes to the gate, and every door behind it opens: thirty
   small boxes, standing for a few thousand. */
const DOORS = { xs: [17, 19, 21, 23, 25], ys: [4, 6, 8, 11, 13, 15] };
const wiring =
  `M${GATE.x + GATE.w} ${AGENT.y}H16M16 4.5V15.5` +
  DOORS.ys.map((y) => `M16 ${y + 0.5}H25`).join("");

function Door({
  progress,
  x,
  y,
  at,
}: Drawn & { x: number; y: number; at: number }) {
  const open = useAppear(progress, at, at + 0.06);
  return (
    <>
      <rect
        x={x}
        y={y}
        width={1}
        height={1}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.g style={{ opacity: open }}>
        <rect x={x} y={y} width={1} height={1} fill="#fff" />
        <rect
          x={x}
          y={y}
          width={1}
          height={1}
          fill={INK}
          fillOpacity={0.14}
          stroke={INK}
          strokeWidth={LINE}
        />
      </motion.g>
    </>
  );
}

export function OneToken({ progress }: Drawn) {
  const x = useTransform(
    progress,
    (p) => 5.6 + (GATE.x + GATE.w / 2 - 5.6) * ease(span(p, 0.06, 0.3)),
  );
  const wired = useAppear(progress, 0.3, 0.5);

  return (
    <Plate over={<Whose />}>
      <path d={`M5.4 ${AGENT.y}H${GATE.x}`} stroke={GREY} strokeWidth={LINE} />
      <motion.path
        d={wiring}
        stroke={GREY}
        strokeWidth={LINE}
        style={{ pathLength: wired }}
      />
      {DOORS.ys.flatMap((y, row) =>
        DOORS.xs.map((door, column) => (
          <Door
            key={`${door} ${y}`}
            progress={progress}
            x={door}
            y={y}
            at={0.46 + column * 0.07 + Math.abs(row - 2.5) * 0.02}
          />
        )),
      )}
      <Gate y={4} height={12} />
      {/* The token: it stops in the gate and stays there. */}
      <motion.g style={{ x }}>
        <circle
          cy={AGENT.y}
          r={0.68}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
        <circle cy={AGENT.y} r={BEAD} fill={INK} />
      </motion.g>
      <Agent />
    </Plate>
  );
}

/* ---- The relay ------------------------------------------------------- */

/* A call crosses the gate without stopping and comes out with a key on
   it. The provider's answer comes back the way it was made: a triangle
   leaves the provider and a triangle arrives. */
const SHOPS = [5, 9, 13];
/** What each provider answers with, about a cell across, at the origin. */
const answers = [
  "M-0.5 0a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0",
  "M0 -0.56L0.6 0.46H-0.6Z",
  "M-0.46 -0.46H0.46V0.46H-0.46Z",
];
const branches = `M${GATE.x + GATE.w} 10H21M18 6V14M18 6H21M18 14H21`;

export function Relay({ progress }: Drawn) {
  // One speed from the agent to the provider: nothing holds it up.
  const out = useTransform(
    progress,
    (p) => 5.6 + (21 - 5.6) * span(p, 0.06, 0.46),
  );
  const keyed = useTransform(out, (x) => (x > GATE.x + GATE.w ? 1 : 0));
  const sent = useTransform(progress, (p) => 1 - span(p, 0.46, 0.5));
  const asked = useAppear(progress, 0.46, 0.54);
  const back = useTransform(
    progress,
    (p) => 20.3 - (20.3 - 6.9) * span(p, 0.56, 0.94),
  );
  const answered = useTransform(progress, (p) => span(p, 0.54, 0.57));

  return (
    <Plate over={<Whose />}>
      <path
        d={`M5.4 ${AGENT.y}H${GATE.x}${branches}`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {SHOPS.map((y, i) => (
        <g key={y}>
          <rect
            x={21}
            y={y}
            width={2}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
          <path
            d={answers[i]}
            transform={`translate(22 ${y + 1})`}
            stroke={GREY}
            strokeWidth={LINE}
          />
        </g>
      ))}
      <motion.path
        d={answers[1]}
        transform="translate(22 10)"
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: asked }}
      />
      <motion.g style={{ x: out, opacity: sent }}>
        <motion.circle
          cy={AGENT.y}
          r={0.68}
          stroke={INK}
          strokeWidth={LINE}
          style={{ opacity: keyed }}
        />
        <circle cy={AGENT.y} r={BEAD} fill={INK} />
      </motion.g>
      <motion.g style={{ x: back, opacity: answered }}>
        <path
          d={answers[1]}
          transform={`translate(0 ${AGENT.y})`}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
          strokeLinejoin="round"
        />
      </motion.g>
      <Gate y={4} height={12} />
      <Agent />
    </Plate>
  );
}

/* ---- Loose pieces ---------------------------------------------------- */

/* A job that needs three tools is three calls. Each answer comes back the
   way its provider made it, and the three end up as loose pieces beside
   the agent, which has to work out how they go together. Nothing between
   the agent and the providers does that for it. */
type Point = [number, number];
const START: Point = [5.6, AGENT.y];
const routes: Point[][] = [
  [START, [18, 10], [18, 6], [21, 6]],
  [START, [21, 10]],
  [START, [18, 10], [18, 14], [21, 14]],
];
/** Where each answer comes to rest, and how it lies there. */
const heap: { at: Point; turn: number }[] = [
  { at: [7, 9.1], turn: -14 },
  { at: [8.3, 10.2], turn: 9 },
  { at: [7.1, 11.1], turn: 24 },
];

/** The point a share `t` of the way along a line of straight runs. */
function along(points: Point[], t: number): Point {
  const runs = points.slice(1).map((b, i) => {
    const a = points[i];
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  let left = Math.min(1, Math.max(0, t)) * runs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < runs.length; i++) {
    if (left <= runs[i] || i === runs.length - 1) {
      const f = runs[i] ? Math.min(1, left / runs[i]) : 0;
      const [a, b] = [points[i], points[i + 1]];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    left -= runs[i];
  }
  return points[0];
}

function Errand({ progress, index }: Drawn & { index: number }) {
  const at = 0.05 + index * 0.28;
  const out = routes[index];
  const home = [...out].reverse().slice(0, -1).concat([heap[index].at]);
  const going = (p: number) => along(out, span(p, at, at + 0.1));
  const coming = (p: number) =>
    along(home, ease(span(p, at + 0.12, at + 0.25)));
  const outX = useTransform(progress, (p) => going(p)[0]);
  const outY = useTransform(progress, (p) => going(p)[1]);
  const sent = useTransform(
    progress,
    (p) => span(p, at - 0.01, at) * (1 - span(p, at + 0.1, at + 0.12)),
  );
  const backX = useTransform(progress, (p) => coming(p)[0]);
  const backY = useTransform(progress, (p) => coming(p)[1]);
  const rotate = useTransform(
    progress,
    (p) => heap[index].turn * ease(span(p, at + 0.19, at + 0.25)),
  );
  const answered = useTransform(progress, (p) => span(p, at + 0.11, at + 0.13));

  return (
    <>
      <motion.circle
        r={BEAD}
        fill={INK}
        style={{ x: outX, y: outY, opacity: sent }}
      />
      <motion.g style={{ x: backX, y: backY, rotate, opacity: answered }}>
        <path
          d={answers[index]}
          transform="scale(1.3)"
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE / 1.3}
          strokeLinejoin="round"
        />
      </motion.g>
    </>
  );
}

export function Pieces({
  progress,
  data,
  them,
}: Drawn & { data?: unknown; them?: Tool }) {
  const dizzy = useAppear(progress, 0.88, 0.96);
  // Without a gate it is any agent calling providers directly, not Treg.
  const direct = (data as { direct?: boolean } | undefined)?.direct === true;
  return (
    <Plate over={direct ? undefined : <Whose tool={them} />}>
      <path
        d={`M5.4 ${AGENT.y}H${GATE.x}${branches}`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {SHOPS.map((y, i) => (
        <g key={y}>
          <rect
            x={21}
            y={y}
            width={2}
            height={2}
            fill="#fff"
            stroke={INK}
            strokeWidth={LINE}
          />
          <path
            d={answers[i]}
            transform={`translate(22 ${y + 1})`}
            stroke={GREY}
            strokeWidth={LINE}
          />
        </g>
      ))}
      {routes.map((_, index) => (
        <Errand key={index} progress={progress} index={index} />
      ))}
      {direct ? (
        // No gate to pass: the line runs straight on.
        <path
          d={`M${GATE.x} ${AGENT.y}h${GATE.w}`}
          stroke={GREY}
          strokeWidth={LINE}
        />
      ) : (
        <Gate y={4} height={12} />
      )}
      <Agent dizzy={dizzy} />
    </Plate>
  );
}

/* ---- What breaks ----------------------------------------------------- */

/* Two answers come through the gate as they are. The first is the square
   your code was written for, and it fits. Then the provider changes its
   answer; the gate passes that on too, and it no longer fits. */
const LANES = [7, 14];

export function Breaks({ progress }: Drawn) {
  const first = useTransform(
    progress,
    (p) => 22 - 18 * ease(span(p, 0.06, 0.4)),
  );
  const seated = useAppear(progress, 0.4, 0.46);
  const second = useTransform(progress, (p) => {
    const bump = span(p, 0.8, 0.92);
    return (
      23 -
      (23 - 7.6) * ease(span(p, 0.5, 0.8)) +
      0.7 * Math.sin(Math.PI * bump) * (1 - bump) +
      0.3 * bump
    );
  });
  const dizzy = useAppear(progress, 0.84, 0.94);

  return (
    <Plate over={<Whose />}>
      <path
        d={LANES.map((y) => `M6.4 ${y}H21`).join("")}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {LANES.map((y) => (
        <rect
          key={y}
          x={21}
          y={y - 2}
          width={4}
          height={4}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
      ))}
      {/* What each provider answers with, left behind as a trace. */}
      <rect
        x={22}
        y={6}
        width={2}
        height={2}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.16 0.16"
      />
      <circle
        cx={23}
        cy={14}
        r={1.5}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.16 0.16"
      />

      <motion.g style={{ x: first }}>
        <rect y={6} width={2} height={2} fill="#fff" />
        <motion.rect
          y={6}
          width={2}
          height={2}
          fill={INK}
          fillOpacity={0.14}
          style={{ opacity: seated }}
        />
        <rect y={6} width={2} height={2} stroke={INK} strokeWidth={LINE} />
      </motion.g>
      <motion.circle
        cy={14}
        r={1.5}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
        style={{ x: second }}
      />

      <Gate y={4} height={13} />
      {/* What your code expects: room for a square, on both lanes. */}
      <path
        d={LANES.map((y) => `M6.2 ${y - 1}H4V${y + 1}H6.2`).join("")}
        stroke={INK}
        strokeWidth={LINE * 1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Agent x={2.2} y={10.5} r={1} dizzy={dizzy} />
    </Plate>
  );
}

/* What Treg returned in our test (October 2026): a mobile number for 94
   of 97 people, a work email for 103 of 120, and how many of those were
   clearly wrong. */
const TEST = {
  mobile: { x: 2, cols: 10, asked: 97, found: 94, wrong: 12 },
  email: { x: 14, cols: 12, asked: 120, found: 103, wrong: 8 },
};

/* ---- Coverage -------------------------------------------------------- */

export function Found({ progress }: Drawn) {
  const mobile = useTransform(
    progress,
    (p) => TEST.mobile.found * ease(span(p, 0.08, 0.62)),
  );
  const email = useTransform(
    progress,
    (p) => TEST.email.found * ease(span(p, 0.3, 0.88)),
  );

  return (
    <Plate
      over={
        <>
          <Word x={TEST.mobile.x} y={14.7}>
            Mobile numbers
          </Word>
          <Word x={TEST.email.x} y={14.7}>
            Work emails
          </Word>
        </>
      }
    >
      <Block
        x={TEST.mobile.x}
        y={4}
        cols={TEST.mobile.cols}
        total={TEST.mobile.asked}
        filled={mobile}
      />
      <Block
        x={TEST.email.x}
        y={4}
        cols={TEST.email.cols}
        total={TEST.email.asked}
        filled={email}
      />
    </Plate>
  );
}

/* ---- Accuracy -------------------------------------------------------- */

/* The answers Treg found, and the clearly wrong ones taken out and laid
   in a row underneath. Where in a list the wrong ones sit is not known
   beforehand, so they are spread through the block. */
const spread = (found: number, wrong: number) =>
  Array.from({ length: wrong }, (_, i) =>
    Math.floor(((i + 0.5) * found) / wrong + ((i * 7) % 5) - 2),
  );
const SIFT = { y: 3, row: 14 };

function Culled({
  progress,
  from,
  to,
  at,
}: Drawn & { from: [number, number]; to: [number, number]; at: number }) {
  const marked = useAppear(progress, 0.06, 0.16);
  const moved = useTransform(progress, (p) => ease(span(p, at, at + 0.22)));
  const x = useTransform(moved, (t) => from[0] + (to[0] - from[0]) * t);
  const y = useTransform(moved, (t) => from[1] + (to[1] - from[1]) * t);
  const left = useTransform(moved, (t) => (t > 0 ? 1 : 0));
  return (
    <>
      <motion.rect
        x={from[0]}
        y={from[1]}
        width={1}
        height={1}
        fill="var(--well)"
        stroke={GREY}
        strokeWidth={LINE * 0.6}
        style={{ opacity: left }}
      />
      <motion.rect
        width={1}
        height={1}
        fill={INK}
        style={{ x, y, opacity: marked }}
      />
    </>
  );
}

function Sifted({
  progress,
  of,
  start,
}: Drawn & { of: (typeof TEST)[keyof typeof TEST]; start: number }) {
  const all = useMotionValue(of.found);
  return (
    <>
      <Block x={of.x} y={SIFT.y} cols={of.cols} total={of.found} filled={all} />
      {spread(of.found, of.wrong).map((cell, k) => (
        <Culled
          key={cell}
          progress={progress}
          from={[of.x + (cell % of.cols), SIFT.y + Math.floor(cell / of.cols)]}
          to={[of.x + (k % of.cols), SIFT.row + Math.floor(k / of.cols)]}
          at={start + k * 0.035}
        />
      ))}
    </>
  );
}

export function Wrong({ progress }: Drawn) {
  return (
    <Plate
      over={
        <>
          <Word x={TEST.mobile.x} y={16.7}>
            Mobile numbers
          </Word>
          <Word x={TEST.email.x} y={16.7}>
            Work emails
          </Word>
        </>
      }
    >
      <Sifted progress={progress} of={TEST.mobile} start={0.2} />
      <Sifted progress={progress} of={TEST.email} start={0.36} />
    </Plate>
  );
}

/* ---- Speed ----------------------------------------------------------- */

/* The 120 email lookups of our test in order of how long they took, one
   dot for every six: the time each twentieth of them needed, in seconds.
   A cell is five seconds, so the sheet's stronger lines are 20 seconds
   apart and its right edge is our two-minute limit. */
const LAPS = [
  0.7, 0.7, 0.8, 0.8, 0.9, 0.9, 0.9, 0.9, 1.0, 1.2, 3.4, 6.8, 12.7, 17.0, 23.6,
  38.0, 53.4, 67.1, 94.6, 120,
];
const TRACK = { x: 2, y: 4.2, step: 0.6, perCell: 5, limit: 120 };

function Lap({
  progress,
  seconds,
  row,
}: Drawn & { seconds: number; row: number }) {
  const y = TRACK.y + row * TRACK.step;
  const clock = (p: number) => TRACK.limit * span(p, 0.06, 0.9);
  const run = useTransform(
    progress,
    (p) => Math.min(seconds, clock(p)) / TRACK.perCell,
  );
  const trail = useTransform(run, (d) => `M${TRACK.x} ${y}h${d}`);
  // The last dot never answers: it is still open at the limit.
  const answered = useTransform(progress, (p) =>
    seconds < TRACK.limit && clock(p) >= seconds ? 1 : 0,
  );
  return (
    <>
      <motion.path d={trail} stroke={GREY} strokeWidth={LINE} />
      <motion.g style={{ x: run }}>
        <circle
          cx={TRACK.x}
          cy={y}
          r={0.2}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
        <motion.circle
          cx={TRACK.x}
          cy={y}
          r={0.2}
          fill={INK}
          style={{ opacity: answered }}
        />
      </motion.g>
    </>
  );
}

export function Finish({ progress }: Drawn) {
  const end = TRACK.x + TRACK.limit / TRACK.perCell;
  const foot = TRACK.y + LAPS.length * TRACK.step;
  return (
    <Plate
      over={
        <>
          <Word x={TRACK.x} y={foot + 0.5} centred>
            0
          </Word>
          <Word x={(TRACK.x + end) / 2} y={foot + 0.5} centred>
            1 min
          </Word>
          <Word x={end} y={foot + 0.5} centred>
            2 min
          </Word>
        </>
      }
    >
      <path
        d={`M${end} 3.5V${foot}`}
        stroke={INK}
        strokeWidth={LINE * 1.7}
        strokeLinecap="round"
      />
      {LAPS.map((seconds, row) => (
        <Lap key={row} progress={progress} seconds={seconds} row={row} />
      ))}
    </Plate>
  );
}

/* ---- The team's map -------------------------------------------------- */

/* The world as dots, four to a cell, with a cell for every 15 degrees:
   per row from 82.5° north downwards, the runs of land as [first dot,
   how many]. Made once from Natural Earth's 1:50m land. */
const LAND: [number, number][][] = [
  [
    [22, 2],
    [25, 1],
    [27, 17],
    [60, 2],
    [64, 1],
    [73, 1],
  ],
  [
    [16, 2],
    [22, 1],
    [24, 3],
    [29, 13],
    [52, 1],
    [75, 2],
  ],
  [
    [15, 3],
    [19, 1],
    [21, 1],
    [23, 5],
    [33, 9],
    [62, 1],
    [69, 11],
    [81, 1],
  ],
  [
    [4, 7],
    [12, 2],
    [15, 1],
    [17, 4],
    [22, 2],
    [25, 1],
    [27, 3],
    [34, 7],
    [53, 4],
    [64, 1],
    [66, 1],
    [68, 25],
    [94, 2],
  ],
  [
    [0, 2],
    [3, 22],
    [28, 2],
    [34, 4],
    [42, 2],
    [51, 3],
    [55, 2],
    [59, 37],
  ],
  [
    [4, 19],
    [27, 2],
    [35, 2],
    [50, 3],
    [54, 37],
    [92, 3],
  ],
  [
    [6, 1],
    [12, 11],
    [27, 4],
    [51, 1],
    [55, 31],
    [90, 1],
  ],
  [
    [13, 13],
    [27, 6],
    [47, 1],
    [50, 1],
    [52, 32],
    [90, 1],
  ],
  [
    [14, 18],
    [48, 37],
  ],
  [
    [15, 16],
    [47, 14],
    [62, 23],
    [88, 1],
  ],
  [
    [15, 14],
    [46, 3],
    [51, 4],
    [59, 2],
    [62, 22],
    [85, 2],
  ],
  [
    [15, 13],
    [46, 2],
    [50, 1],
    [52, 2],
    [55, 6],
    [62, 20],
    [85, 1],
  ],
  [
    [16, 12],
    [46, 1],
    [48, 3],
    [58, 22],
    [82, 1],
    [84, 1],
  ],
  [
    [17, 9],
    [45, 7],
    [53, 2],
    [57, 23],
  ],
  [
    [18, 4],
    [45, 16],
    [62, 18],
  ],
  [
    [19, 3],
    [44, 13],
    [58, 4],
    [66, 13],
  ],
  [
    [20, 2],
    [24, 1],
    [27, 1],
    [44, 14],
    [59, 5],
    [67, 4],
    [73, 3],
  ],
  [
    [21, 3],
    [44, 14],
    [59, 3],
    [68, 2],
    [73, 4],
    [80, 1],
  ],
  [
    [25, 1],
    [44, 15],
    [68, 1],
    [74, 3],
  ],
  [
    [28, 4],
    [44, 18],
    [68, 2],
    [81, 1],
  ],
  [
    [27, 7],
    [45, 3],
    [49, 12],
    [79, 1],
  ],
  [
    [27, 8],
    [51, 9],
    [74, 2],
    [78, 1],
  ],
  [
    [26, 10],
    [51, 8],
    [75, 1],
    [77, 2],
    [81, 1],
    [83, 1],
  ],
  [
    [26, 13],
    [51, 7],
    [85, 2],
  ],
  [
    [27, 12],
    [52, 7],
    [87, 1],
  ],
  [
    [28, 10],
    [51, 8],
    [83, 1],
  ],
  [
    [29, 9],
    [51, 7],
    [60, 1],
    [81, 4],
    [86, 1],
  ],
  [
    [29, 8],
    [52, 5],
    [60, 1],
    [79, 9],
  ],
  [
    [29, 6],
    [52, 5],
    [60, 1],
    [78, 11],
  ],
  [
    [29, 6],
    [52, 5],
    [78, 11],
  ],
  [
    [29, 5],
    [53, 3],
    [79, 3],
    [83, 6],
  ],
  [
    [29, 4],
    [85, 3],
    [94, 1],
  ],
  [
    [28, 3],
    [94, 1],
  ],
  [
    [29, 2],
    [93, 1],
  ],
  [[28, 2]],
  [[28, 2]],
];
/* The map is also drawn small, a place to a marker, on the alternatives
   pages (features/alternatives/figures.tsx). */
export const MAP = { x: 2, y: 3, dot: 0.25, north: 82.5 };
export const land = LAND.map((runs, row) =>
  runs
    .map(
      ([first, count]) =>
        `M${MAP.x + first * MAP.dot} ${MAP.y + row * MAP.dot}h${count * MAP.dot}v${MAP.dot}h${-count * MAP.dot}z`,
    )
    .join(""),
).join("");
/** Where a place is on the map, in cells. */
export const place = (lat: number, lon: number): [number, number] => [
  MAP.x + (lon + 180) / 15,
  MAP.y + (MAP.north - lat) / 15,
];

/** One city on the map and how many of the team live there. */
type Place = { where: string; lat: number; lon: number; people: number };
type Home = Place & { at: [number, number] };
const KEY = { x: 2, y: 14.4, step: 1.3 };

/** A row's start in the run: rows share 0.1 to 0.8, one after another. */
const rowAt = (row: number, rows: number) => 0.1 + row * Math.min(0.26, 0.7 / rows);
/** Between one person in a city and the next. */
const personStep = (people: number) => Math.min(0.1, 0.4 / people);

function Home({
  progress,
  home,
  row,
  rows,
}: Drawn & { home: Home; row: number; rows: number }) {
  const at = rowAt(row, rows);
  const [x, y] = home.at;
  const keyY = KEY.y + row * KEY.step;
  return (
    <>
      {Array.from({ length: home.people }, (_, i) => (
        <Person
          key={i}
          progress={progress}
          at={at + i * personStep(home.people)}
          // People in one city stand side by side.
          x={x + (i - (home.people - 1) / 2) * 0.86}
          y={y}
          keyX={KEY.x + 0.42 + i * 1}
          keyY={keyY}
        />
      ))}
    </>
  );
}

function Person({
  progress,
  at,
  x,
  y,
  keyX,
  keyY,
}: Drawn & { at: number; x: number; y: number; keyX: number; keyY: number }) {
  const here = useAppear(progress, at, at + 0.06);
  const ring = useTransform(progress, (p) => 0.4 + 1.5 * span(p, at, at + 0.2));
  const fading = useTransform(
    progress,
    (p) => span(p, at, at + 0.03) * (1 - span(p, at + 0.05, at + 0.2)),
  );
  return (
    <>
      <motion.circle
        cx={x}
        cy={y}
        r={ring}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: fading }}
      />
      <motion.g style={{ opacity: here }}>
        <circle
          cx={x}
          cy={y}
          r={0.4}
          fill={INK}
          stroke="#fff"
          strokeWidth={0.1}
        />
        <circle cx={keyX} cy={keyY} r={0.4} fill={INK} />
      </motion.g>
    </>
  );
}

function Named({
  progress,
  row,
  rows,
  x,
  children,
}: Drawn & { row: number; rows: number; x: number; children: ReactNode }) {
  const at = rowAt(row, rows);
  const opacity = useAppear(progress, at, at + 0.06);
  return (
    <Word x={x} y={KEY.y + row * KEY.step - 0.28} style={{ opacity }}>
      {children}
    </Word>
  );
}

/**
 * Where a team lives: a world map in dots with a marker for each person,
 * and a key underneath, a row per city. The places come from the passage's
 * `data`: `{{ places: [{ where: "New York, USA", lat: 40.71, lon: -74.01,
 * people: 5 }] }}`.
 */
export function TeamMap({ progress, data }: Drawn & { data?: unknown }) {
  const id = useId();
  const places = (data as { places?: Place[] } | undefined)?.places ?? [];
  const homes: Home[] = places.map((p) => ({ ...p, at: place(p.lat, p.lon) }));
  // The names line up after the widest row of dots.
  const most = Math.max(2, ...homes.map((h) => h.people));
  const nameX = KEY.x + 0.4 + most;
  return (
    <Plate
      over={homes.map((home, row) => (
        <Named
          key={home.where}
          progress={progress}
          row={row}
          rows={homes.length}
          x={nameX}
        >
          {home.where}
        </Named>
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
      <path d={land} fill={`url(#${id})`} />
      {homes.map((home, row) => (
        <Home
          key={home.where}
          progress={progress}
          home={home}
          row={row}
          rows={homes.length}
        />
      ))}
    </Plate>
  );
}

/* ---- A growing catalog ----------------------------------------------- */

/* Treg's providers, a cell each, as its homepage counted them on four
   dates in 2026 (the first three from archived copies). */
const GROWTH = [
  { when: "August", providers: 47 },
  { when: "September", providers: 91 },
  { when: "October", providers: 120 },
  { when: "December", providers: 142 },
];
const CATALOG = { x: 2, y: 4, cols: 12 };
/** The share of the run each date gets: the count climbs, then rests. */
const LEG = 0.88 / GROWTH.length;
const arrived = (i: number) => 0.06 + i * LEG + LEG * 0.7;

function Counted({
  progress,
  stage,
  index,
}: Drawn & { stage: (typeof GROWTH)[number]; index: number }) {
  const opacity = useAppear(
    progress,
    arrived(index) - 0.03,
    arrived(index) + 0.02,
  );
  return (
    <motion.path
      d={cells(stage.providers, CATALOG.cols)}
      transform={`translate(${CATALOG.x} ${CATALOG.y})`}
      stroke={INK}
      strokeWidth={LINE}
      strokeLinejoin="round"
      style={{ opacity }}
    />
  );
}

function Dated({
  progress,
  stage,
  index,
}: Drawn & { stage: (typeof GROWTH)[number]; index: number }) {
  const opacity = useAppear(
    progress,
    arrived(index) - 0.03,
    arrived(index) + 0.02,
  );
  const row = Math.floor((stage.providers - 1) / CATALOG.cols);
  return (
    <Word
      x={CATALOG.x + CATALOG.cols + 0.7}
      y={CATALOG.y + row + 0.24}
      style={{ opacity }}
    >
      {stage.when}
    </Word>
  );
}

export function Growing({ progress }: Drawn) {
  const count = useTransform(progress, (p) =>
    GROWTH.reduce(
      (sum, { providers }, i) =>
        sum +
        (providers - (GROWTH[i - 1]?.providers ?? 0)) *
          ease(span(p, 0.06 + i * LEG, arrived(i))),
      0,
    ),
  );

  return (
    <Plate
      over={GROWTH.map((stage, index) => (
        <Dated
          key={stage.when}
          progress={progress}
          stage={stage}
          index={index}
        />
      ))}
    >
      <Block
        x={CATALOG.x}
        y={CATALOG.y}
        cols={CATALOG.cols}
        total={GROWTH[GROWTH.length - 1].providers}
        filled={count}
      />
      {GROWTH.map((stage, index) => (
        <Counted
          key={stage.when}
          progress={progress}
          stage={stage}
          index={index}
        />
      ))}
    </Plate>
  );
}

/* ---- Paid ads -------------------------------------------------------- */

/* Treg's ads in Google's Ads Transparency Center from mid-October to the
   end of November 2026, a cell each, by format. Read through pipe0's
   Google ads lookup on 1 December 2026. */
const ADS = [
  { kind: "Video ads", count: 15, x: 2, y: 4, cols: 5 },
  { kind: "Text ads", count: 5, x: 14, y: 4, cols: 5 },
  { kind: "Image ads", count: 2, x: 14, y: 10, cols: 2 },
];
/** An ad is drawn two paper cells across. */
const AD = 2;

function Format({
  progress,
  format,
  index,
}: Drawn & { format: (typeof ADS)[number]; index: number }) {
  const shown = useTransform(
    progress,
    (p) =>
      format.count * ease(span(p, 0.08 + index * 0.26, 0.36 + index * 0.26)),
  );
  return (
    <Block
      x={format.x}
      y={format.y}
      cols={format.cols}
      total={format.count}
      filled={shown}
      size={AD}
    />
  );
}

export function Ads({ progress }: Drawn) {
  return (
    <Plate
      over={ADS.map((format) => (
        <Word
          key={format.kind}
          x={format.x}
          y={format.y + Math.ceil(format.count / format.cols) * AD + 0.7}
        >
          {format.kind}
        </Word>
      ))}
    >
      {ADS.map((format, index) => (
        <Format
          key={format.kind}
          progress={progress}
          format={format}
          index={index}
        />
      ))}
    </Plate>
  );
}
