import { motion, useTransform } from "motion/react";
import {
  BANDS,
  BESIDE,
  Dial,
  homes,
  inkOf,
  kinds,
  reports,
  returned,
  WHOSE,
  type Drawn,
} from "@/components/features/alternatives/story";
import { Spark } from "@/components/features/compare/agent-stages";
import {
  ease,
  GREY,
  INK,
  LINE,
  span,
  Stamp,
  useAppear,
  type Tool,
} from "@/components/features/compare/blueprint";

/**
 * The drawings of the Monid alternatives page, one for each chapter of its
 * story (story.tsx): what Monid is, what starts a run on it, what we know
 * about its data, what its "0 Markup" label leaves out, where its team
 * works and what it has been audited for.
 */

/* ---- 1. A gateway ---------------------------------------------------- */

/* The steps of a job, as they come back from each kind of tool. Monid and
   Treg share the first row: both are gateways. */
export const Kinds = kinds(["Monid", "Treg"]);

/* ---- 2. What starts a run -------------------------------------------- */

/* What an orchestrator does that a gateway does not, in one case: four
   mornings on a line. On a gateway a run happens when the agent is there
   to start it: once. Where a schedule starts it, a clock stands in
   the agent's place and every morning has its run. */
const MORNINGS = [12.5, 16.5, 20.5, 24.5];
const STARTER = 8.6;
const LINE_FROM = 9.9;
const RUN = 0.52;

function Morning({
  progress,
  x,
  y,
  ran,
  colour,
  at,
}: Drawn & {
  x: number;
  y: number;
  /** Whether anything ran that morning. */
  ran: boolean;
  colour: string;
  at: number;
}) {
  const shown = useAppear(progress, at, at + 0.05);
  const lit = useTransform(shown, (s) => s * 0.2);
  return ran ? (
    <motion.g style={{ opacity: shown }}>
      <circle cx={x} cy={y} r={RUN} fill="#fff" stroke={colour} strokeWidth={LINE} />
      <motion.circle cx={x} cy={y} r={RUN} fill={colour} style={{ fillOpacity: lit }} />
    </motion.g>
  ) : (
    <motion.circle
      cx={x}
      cy={y}
      r={RUN}
      fill="var(--well)"
      stroke={GREY}
      strokeWidth={LINE}
      strokeDasharray="0.24 0.2"
      style={{ opacity: shown }}
    />
  );
}

/** The agent starts a run and is gone: the other mornings stay empty. */
function ByHand({ progress }: Drawn) {
  const y = BANDS[0];
  const here = useAppear(progress, 0.03, 0.08);
  const spin = useTransform(progress, (p) => 120 * ease(span(p, 0.03, 0.24)));
  const still = useTransform(progress, () => 0);
  const first = MORNINGS[0] - RUN;
  const x2 = useTransform(
    progress,
    (p) => LINE_FROM + (first - LINE_FROM) * ease(span(p, 0.08, 0.16)),
  );
  const rest = useAppear(progress, 0.22, 0.3);
  return (
    <>
      <motion.path
        d={`M${MORNINGS[0] + RUN} ${y}H${MORNINGS[3] + RUN}`}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.24"
        style={{ opacity: rest }}
      />
      <motion.line
        x1={LINE_FROM}
        y1={y}
        x2={x2}
        y2={y}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: here }}
      />
      {MORNINGS.map((x, index) => (
        <Morning
          key={x}
          progress={progress}
          x={x}
          y={y}
          ran={index === 0}
          colour={INK}
          at={index === 0 ? 0.16 : 0.24 + index * 0.04}
        />
      ))}
      <motion.g style={{ x: STARTER, y, opacity: here }}>
        <Spark r={1} spin={spin} dizzy={still} />
      </motion.g>
    </>
  );
}

/** A clock starts the run, every morning. */
function ByClock({
  progress,
  tool,
  y,
  from,
}: Drawn & { tool: Tool; y: number; from: number }) {
  const colour = inkOf(tool);
  const here = useAppear(progress, from, from + 0.04);
  const last = MORNINGS[3] - RUN;
  const running = (p: number) => span(p, from + 0.03, from + 0.25);
  const x2 = useTransform(
    progress,
    (p) => LINE_FROM + (last - LINE_FROM) * running(p),
  );
  // The long hand goes round once for every morning.
  const hand = useTransform(progress, (p) => 360 * MORNINGS.length * running(p));
  const reach = (x: number) =>
    from + 0.03 + (0.22 * (x - RUN - LINE_FROM)) / (last - LINE_FROM);
  return (
    <>
      <motion.line
        x1={LINE_FROM}
        y1={y}
        x2={x2}
        y2={y}
        stroke={colour}
        strokeWidth={LINE}
        style={{ opacity: here }}
      />
      {MORNINGS.map((x) => (
        <Morning
          key={x}
          progress={progress}
          x={x}
          y={y}
          ran
          colour={colour}
          at={reach(x)}
        />
      ))}
      <motion.g style={{ x: STARTER, y, opacity: here }}>
        <Dial colour={colour} hand={hand} />
      </motion.g>
    </>
  );
}

export function Started({ progress }: Drawn) {
  return (
    <>
      <Stamp tool="Monid" x={WHOSE} y={BANDS[0]} />
      <Stamp tool="Treg" x={WHOSE + BESIDE} y={BANDS[0]} />
      <ByHand progress={progress} />
      <Stamp tool="Deepline" x={WHOSE} y={BANDS[1]} />
      <ByClock progress={progress} tool="Deepline" y={BANDS[1]} from={0.4} />
      <Stamp tool="pipe0" x={WHOSE} y={BANDS[2]} />
      <ByClock progress={progress} tool="pipe0" y={BANDS[2]} from={0.68} />
    </>
  );
}

/* ---- 3. What a test returned ----------------------------------------- */

/* The same 120 people, asked for a work email. Monid has a row and no bar:
   we have not tested it. */
export const Untested = returned([
  { tool: "Monid", found: null },
  { tool: "Treg", found: 103, unusable: 8 },
  { tool: "Deepline", found: 74 },
  { tool: "pipe0", found: 101, unusable: 1 },
]);

/* ---- 4. What "0 Markup" leaves out ----------------------------------- */

/* The price you pay a gateway, as a bar: the provider's list price. A part
   of it stays with the gateway. How large that part is, is not public: the
   line that cuts it off is dashed, and it wanders before it rests. */
const PRICE = { x: 8, y: 4, width: 16, height: 4, rest: 19 };

export function ListPrice({ progress }: Drawn) {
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
  const middle = PRICE.y + PRICE.height / 2;
  return (
    <>
      <Stamp tool="Monid" x={WHOSE} y={middle} />
      <Stamp tool="Treg" x={WHOSE + BESIDE} y={middle} />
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
    </>
  );
}

/* ---- 5. Where the teams work ----------------------------------------- */

export const Homes = homes([
  { tool: "Monid", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "Treg", lat: 32.06, lon: 118.8 }, // Nanjing
  { tool: "Treg", lat: 23.81, lon: 90.41 }, // Dhaka
  { tool: "Treg", lat: -33.87, lon: 151.21 }, // New South Wales
  { tool: "Deepline", lat: 40.71, lon: -74.01 }, // New York
  { tool: "pipe0", lat: 52.52, lon: 13.4 }, // Berlin
]);

/* ---- 6. The audit ---------------------------------------------------- */

/* Only Deepline's report carries an auditor's seal. */
export const Reports = reports(
  ["Monid", "Treg", "Deepline", "pipe0"],
  ["Deepline"],
);
