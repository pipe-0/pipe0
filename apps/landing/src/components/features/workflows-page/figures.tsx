import { Link } from "@tanstack/react-router";
import { Image } from "@/components/image";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { ease, span } from "@/components/features/compare/blueprint";
import {
  PlasticIcon,
  type ProductIcon,
  type SignalIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { textLink, type } from "@/components/grid";
import { figureRoom } from "@/components/landing/figure-tile";
import {
  Drawing,
  INDIGO,
  Marble,
  Stage,
  sway,
  Tile,
  TOUCHED,
  type Drawn,
  type Pt,
} from "@/components/landing/landing-kinds";
import type { FieldKind } from "@/lib/field-kind";
import { cn } from "@/lib/utils";

/**
 * The drawings and lists on /gtm-workflows.
 *
 * They use the homepage's drawing of pipe0 (landing-kinds.tsx,
 * `ContractKind`) as their vocabulary, so a reader who has seen that one
 * can read these: a short strip of cells in indigo is the workflow, a cell
 * is an outline until it is settled and solid after, and the rows under a
 * strip fill by themselves, in grey.
 *
 * `Places` is the same strip of four three times: in an agent's speech
 * bubble, between two braces, over the rows of a sheet in the cloud.
 *
 * `Replaced` is a tool pipe0 replaces, as its mark and its name inside a
 * sentence, in the grey of the sentence.
 *
 * `CanvasKind` is the way workflows were built before agents: boxes wired
 * by hand. The page shows it pale, beside the homepage's `ContractKind`.
 *
 * `Playbooks` is the six workflows the catalog has ready-made, by name.
 */

/* ---- A cell of a workflow ---------------------------------------------- */

/** One step: an outline in indigo, solid once `set` is 1. */
function Step({
  x,
  y,
  size,
  set,
}: {
  x: number;
  y: number;
  size: number;
  set: MotionValue<number>;
}) {
  const box = { x, y, width: size, height: size, rx: size / 4 };
  return (
    <>
      <rect {...box} fill="#fff" />
      <motion.rect {...box} fill={INDIGO} style={{ opacity: set }} />
      <rect
        {...box}
        stroke={INDIGO}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

/** A row of the list, filling by itself from `from` on. */
function Fills({
  progress,
  x,
  y,
  w,
  from,
}: Drawn & { x: number; y: number; w: number; from: number }) {
  const width = useTransform(
    progress,
    (p) => w * ease(span(p, from, from + 0.1)),
  );
  return (
    <>
      <Tile x={x} y={y} w={w} h={16} r={6} />
      <motion.rect x={x} y={y} height={16} rx={6} fill={TOUCHED} width={width} />
    </>
  );
}

/* ---- The same steps in three places ------------------------------------ */

const PW = 290;
const PH = 142;
const P = { size: 34, x: 60, pitch: 45, y: 30 };
const px = (i: number) => P.x + i * P.pitch;
const pEnd = px(3) + P.size;

/** The four steps, set one after another. */
function Four({ progress }: Drawn) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <Fourth key={i} progress={progress} i={i} />
      ))}
    </>
  );
}

function Fourth({ progress, i }: Drawn & { i: number }) {
  const from = 0.1 + i * 0.14;
  const set = useTransform(progress, (p) => ease(span(p, from, from + 0.14)));
  return <Step x={px(i)} y={P.y} size={P.size} set={set} />;
}

const stroke = {
  stroke: TOUCHED,
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** In an agent: the steps are what it says. */
function Said({ className }: { className?: string }) {
  return (
    <Stage
      w={PW}
      h={PH}
      seconds={1.6}
      className={className}
      words={[]}
      shows="The four steps in a speech bubble. Under it, the ball: an agent says them."
    >
      {(progress) => <Speech progress={progress} />}
    </Stage>
  );
}

const SPEAKER: Pt = [38, 122];

function Speech({ progress }: Drawn) {
  /* The ball stays where it sits. */
  const still = useTransform(progress, () => 0);
  return (
    <>
      <path
        d={`M${P.x - 4} 12H${pEnd + 4}a18 18 0 0 1 18 18v34a18 18 0 0 1 -18 18H86L58 104L62 82H${P.x - 4}a18 18 0 0 1 -18 -18V30a18 18 0 0 1 18 -18z`}
        {...stroke}
      />
      <Four progress={progress} />
      <Marble seat={SPEAKER} x={still} />
    </>
  );
}

/** In code: the steps between two braces. */
function Written({ className }: { className?: string }) {
  const brace = (x: number, turn: 1 | -1) =>
    `M${x + 12 * turn} 10c${-8 * turn} 0 ${-10 * turn} 4 ${-10 * turn} 11v15c0 6 ${-3 * turn} 9 ${-8 * turn} 11c${5 * turn} 2 ${8 * turn} 5 ${8 * turn} 11v15c0 7 ${2 * turn} 11 ${10 * turn} 11`;
  return (
    <Stage
      w={PW}
      h={PH}
      seconds={1.6}
      className={className}
      words={[]}
      shows="The same four steps between two braces: written in code."
    >
      {(progress) => (
        <>
          <path d={brace(P.x - 36, 1)} {...stroke} />
          <path d={brace(pEnd + 36, -1)} {...stroke} />
          <Four progress={progress} />
        </>
      )}
    </Stage>
  );
}

/** In a sheet: the steps over its rows. */
function Tabled({ className }: { className?: string }) {
  return (
    <Stage
      w={PW}
      h={PH}
      seconds={2.4}
      className={className}
      words={[]}
      shows="The same four steps over three rows of a sheet, which fill."
    >
      {(progress) => (
        <>
          <Four progress={progress} />
          {[0, 1, 2].map((i) => (
            <Fills
              key={i}
              progress={progress}
              x={px(0)}
              y={P.y + P.size + 18 + i * 24}
              w={pEnd - px(0)}
              from={0.6 + i * 0.08}
            />
          ))}
        </>
      )}
    </Stage>
  );
}

const places: {
  Figure: (props: { className?: string }) => ReactNode;
  title: string;
  body: string;
  to: string;
  link: string;
}[] = [
  {
    Figure: Said,
    title: "In your agent",
    body: "Claude, ChatGPT, and any other agent that speaks MCP can build it and run it.",
    to: "/mcp",
    link: "MCP server",
  },
  {
    Figure: Written,
    title: "In your code",
    body: "One request runs the whole workflow and returns the result.",
    to: "/enrichment-api",
    link: "Enrichment API",
  },
  {
    Figure: Tabled,
    title: "In the cloud, at any scale",
    body: "When a job gets big, it runs in pipe0's cloud on a schedule, in a sheet your team can open and change.",
    to: "/docs/sheets",
    link: "Sheets",
  },
];

/** Three columns in one card: the same four steps in each, on one line. */
export function Places() {
  return (
    <ul className="grid lg:grid-cols-3">
      {places.map(({ Figure, title, body, to, link }) => (
        <li key={title}>
          <Figure className={cn(figureRoom, "max-w-[420px]")} />
          <div className="px-6 pb-10 pt-6 sm:px-10">
            <h3 className={type.heading}>{title}</h3>
            <p className={cn("mt-3 max-w-[34ch] text-pretty", type.body)}>
              {body}{" "}
              <Link to={to} className={textLink.primary}>
                {link}
              </Link>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---- Playbooks ----------------------------------------------------------- */

/* The six playbooks in the catalog (@pipe0/base 1.0.54, read 2026-12-21).
   The names are the catalog's labels, two of them shortened to plain
   words; an agent finds a playbook by any words of its goal. */
const playbooks: {
  icon: ProductIcon | SignalIcon | FieldKind;
  name: string;
  does: string;
}[] = [
  {
    icon: "workflow",
    name: "Round-robin lead routing",
    does: "Each new lead goes to the next seller in turn. Leads from one company stay with one seller.",
  },
  {
    icon: "person",
    name: "Signup enrichment",
    does: "Every signup becomes a full profile, and the profile stays current.",
  },
  {
    icon: "search",
    name: "Always-on prospecting",
    does: "One search, worked through page by page, adds new people on a schedule.",
  },
  {
    icon: "feed",
    name: "Competitor blog monitoring",
    does: "A record of what competitors publish, and a message only for the posts that matter.",
  },
  {
    icon: "records",
    name: "Accounts without duplicates",
    does: "Each new lead is matched to its account in your CRM, even when the domain differs.",
  },
  {
    icon: "acquisition",
    name: "Merge duplicate accounts",
    does: "Finds duplicate accounts in your CRM and merges each pair after a person approves.",
  },
];

/** A quiet index, as the homepage's kinds of data: a small object, a
 *  name and one line, three to a row. */
export function Playbooks({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        "grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {playbooks.map((playbook) => (
        <li key={playbook.name}>
          <PlasticIcon name={playbook.icon} className="size-9" />
          <p className={cn(type.heading, "mt-4")}>{playbook.name}</p>
          <p className={cn(type.body, "mt-1.5 text-pretty")}>{playbook.does}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---- Why other workflow tools feel slow and brittle --------------------- */

/* The way before agents, in the homepage's language. A step is a soft
   tile; where one step hands its result to the next there is a port, and
   a port's shape is what it carries. The ball is one run going through.

   The wires are drawn by hand, one after the other, which is the slow
   part. The second wire joins a square to a triangle, which nobody sees
   until the run gets there and stops: the brittle part. The page draws it
   pale, beside pipe0's answer (`ContractKind`). */

const CANVAS_W = 480;
const CANVAS_H = 240;
const BOX = { w: 104, h: 64 };
const boxes: Pt[] = [
  [0, 28],
  [188, 148],
  [376, 28],
];
type Port = "circle" | "square" | "triangle";

function PortMark({
  at,
  shape,
  fill,
  stroke = "var(--foreground)",
}: {
  at: Pt;
  shape: Port;
  fill?: string;
  stroke?: string;
}) {
  const [x, y] = at;
  const common = {
    fill: fill ?? "#fff",
    stroke,
    strokeWidth: 1.5,
    strokeLinejoin: "round" as const,
  };
  if (shape === "circle") return <circle cx={x} cy={y} r={6} {...common} />;
  if (shape === "square")
    return <rect x={x - 5.5} y={y - 5.5} width={11} height={11} rx={1.5} {...common} />;
  return <path d={`M${x} ${y - 7}L${x + 6.5} ${y + 5}H${x - 6.5}Z`} {...common} />;
}

const outOf = (b: Pt): Pt => [b[0] + BOX.w, b[1] + BOX.h / 2];
const into = (b: Pt): Pt => [b[0], b[1] + BOX.h / 2];
const wires = [sway(outOf(boxes[0]), into(boxes[1])), sway(outOf(boxes[1]), into(boxes[2]))];
/** The run starts on the first step's port. */
const CANVAS_SEAT: Pt = outOf(boxes[0]);

export function CanvasKind({ className }: { className?: string }) {
  return (
    <Stage
      w={CANVAS_W}
      h={CANVAS_H}
      seconds={6}
      className={className}
      words={[
        ["Sign-ups", boxes[0][0] + 16, boxes[0][1] + 26],
        ["Find email", boxes[1][0] + 16, boxes[1][1] + 26],
        ["Add to CRM", boxes[2][0] + 16, boxes[2][1] + 26],
        ["Wrong field", boxes[2][0] - 22, boxes[2][1] + BOX.h + 14, [0.9, 2]],
      ]}
      shows="Three steps on a canvas, wired by hand, one wire after the other. The first wire joins a circle to a circle. The second joins a square to a triangle. A run goes along the first wire, then the second, and stops at the triangle."
    >
      {(progress) => <Wired progress={progress} />}
    </Stage>
  );
}

function Wired({ progress }: Drawn) {
  const first = useTransform(progress, (p) => ease(span(p, 0.05, 0.3)));
  const second = useTransform(progress, (p) => ease(span(p, 0.32, 0.57)));
  /* The run: along the first wire, through the middle step, along the
     second, and it stops short of the triangle with a small knock back. */
  const where = (p: number): Pt => {
    if (p < 0.6) return CANVAS_SEAT;
    if (p < 0.72) return wires[0].at(ease(span(p, 0.6, 0.72)));
    if (p < 0.77) {
      const t = ease(span(p, 0.72, 0.77));
      const [a, b] = [into(boxes[1]), outOf(boxes[1])];
      return [a[0] + (b[0] - a[0]) * t, a[1]];
    }
    const knock = Math.sin(Math.PI * span(p, 0.9, 0.97)) * 0.08;
    return wires[1].at(Math.max(0, ease(span(p, 0.77, 0.9)) * 0.9 - knock));
  };
  const x = useTransform(progress, (p) => where(p)[0] - CANVAS_SEAT[0]);
  const y = useTransform(progress, (p) => where(p)[1] - CANVAS_SEAT[1]);
  /* The hand that draws the wires: a pointer at the end of the wire being
     drawn, which goes back for the second one. That is the slow part. */
  const hand = (p: number): Pt =>
    p < 0.32
      ? wires[0].at(ease(span(p, 0.05, 0.3)))
      : wires[1].at(ease(span(p, 0.32, 0.57)));
  const handX = useTransform(progress, (p) => hand(p)[0]);
  const handY = useTransform(progress, (p) => hand(p)[1]);
  const handSeen = useTransform(
    progress,
    (p) => ease(span(p, 0.02, 0.06)) * (1 - ease(span(p, 0.57, 0.62))),
  );
  return (
    <>
      <Drawing d={wires[0].d} drawn={first} stroke={TOUCHED} />
      <Drawing d={wires[1].d} drawn={second} stroke={TOUCHED} />
      {boxes.map(([bx0, by0], i) => (
        <Tile key={i} x={bx0} y={by0} w={BOX.w} h={BOX.h} r={14} />
      ))}
      <PortMark at={outOf(boxes[0])} shape="circle" />
      <PortMark at={into(boxes[1])} shape="circle" />
      <PortMark at={outOf(boxes[1])} shape="square" />
      <PortMark at={into(boxes[2])} shape="triangle" />
      <Marble seat={CANVAS_SEAT} x={x} y={y} />
      <motion.g style={{ opacity: handSeen, x: handX, y: handY }}>
        <path
          d="M0 0L0 15L4 11.4L6.8 17.6L9.4 16.4L6.7 10.4L11.5 10.2Z"
          fill="#fff"
          stroke="var(--foreground)"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      </motion.g>
    </>
  );
}

/* ---- The tools it replaces ---------------------------------------------- */

const replaced = {
  Clay: "/media/website/logos/replaced-clay.png",
  n8n: "/media/website/logos/replaced-n8n.png",
  Zapier: "/media/website/logos/replaced-zapier.png",
  Make: "/media/website/logos/replaced-make.png",
};

/** A tool's mark and name inside a sentence. The mark is the homepage's
 *  "replaced" file, in grey, so the sentence stays the thing that is read. */
export function Replaced({ name }: { name: keyof typeof replaced }) {
  return (
    <span className="whitespace-nowrap">
      <Image
        src={replaced[name]}
        alt=""
        width={32}
        height={32}
        className="mr-1.5 inline-block size-[1.05em] -translate-y-[0.1em] rounded-[4px] object-contain grayscale"
      />
      <span className="text-foreground">{name}</span>
    </span>
  );
}
