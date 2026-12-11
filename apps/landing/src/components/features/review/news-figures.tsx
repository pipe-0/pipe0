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
 * The figures of the post on company news APIs (/blog/company-news-api),
 * drawn on blueprint paper like the reviews' figures. They play once.
 */

/* ---- A keyword search, narrowed to the company's news ----------------- */

/* A news search for "Clay" returns eight articles, each with the word in
   it (the dark mark). Three steps narrow them. Looking up the company
   drops the articles about something else that is called clay. Keeping
   the articles about the company drops the ones that name it in passing.
   Merging copies stacks three copies of one story into one. Two articles
   are left. */
const BOX = { x: 1.5, y: 2.4, w: 11, h: 1.8 };
const ROW = { x: 1.5, y: 5.4, w: 11, h: 1.2, step: 1.65 };
const STEPS = { x: 14, y: 6.9, gap: 3.4 };

type Kind = "story" | "other" | "passing" | "own";

/* What each result is, top to bottom. The three copies of one story look
   alike on purpose. */
const results: Kind[] = [
  "story",
  "other",
  "passing",
  "story",
  "own",
  "other",
  "story",
  "passing",
];

/* Each kind's line of text, as [start, length] runs; the run marked true
   is the word that matched. */
const lines: Record<Kind, [number, number, boolean][]> = {
  story: [
    [0.6, 1.6, true],
    [2.5, 5.4, false],
  ],
  other: [
    [0.6, 2.6, false],
    [3.5, 1.6, true],
    [5.4, 3.6, false],
  ],
  passing: [
    [0.6, 5.8, false],
    [6.7, 1.6, true],
    [8.6, 1.8, false],
  ],
  own: [
    [0.6, 1.6, true],
    [2.5, 7.2, false],
  ],
};

/* When each step runs, and which kind it takes out. */
const steps: { from: number; drops?: Kind; label: string }[] = [
  { from: 0.38, drops: "other", label: "Look up the company" },
  { from: 0.54, drops: "passing", label: "Keep articles about it" },
  { from: 0.7, label: "Merge copies of a story" },
];
const LEN = 0.12;

function Result({ progress, index }: Drawn & { index: number }) {
  const kind = results[index];
  const y = ROW.y + index * ROW.step;
  const arrived = useAppear(progress, 0.1 + index * 0.03, 0.16 + index * 0.03);
  const step = steps.find((s) => s.drops === kind);
  const out = useAppear(
    progress,
    step ? step.from : 2,
    step ? step.from + LEN : 3,
  );
  const opacity = useTransform(
    [arrived, out],
    ([a, o]: number[]) => a * (1 - 0.7 * o),
  );
  /* A copy of the story moves up onto the first one, a little offset, so
     the three read as a stack. */
  const copy =
    kind === "story"
      ? results.slice(0, index).filter((k) => k === "story").length
      : 0;
  const merge = steps[2].from;
  const dy = useTransform(progress, (p) => {
    if (!copy) return 0;
    const target = ROW.y + copy * 0.28 - y;
    return target * ease(span(p, merge, merge + LEN));
  });
  const dx = useTransform(progress, (p) =>
    copy ? copy * 0.28 * ease(span(p, merge, merge + LEN)) : 0,
  );
  const kept = kind === "story" || kind === "own";
  const shade = useAppear(progress, 0.88, 0.96);
  const struck = useTransform(out, (o) => ROW.x + ROW.w * ease(o));
  return (
    <motion.g style={{ opacity, x: dx, y: dy }}>
      <rect
        x={ROW.x}
        y={y}
        width={ROW.w}
        height={ROW.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      {kept && !copy && (
        <motion.rect
          x={ROW.x}
          y={y}
          width={ROW.w}
          height={ROW.h}
          fill={INK}
          fillOpacity={0.1}
          style={{ opacity: shade }}
        />
      )}
      {lines[kind].map(([start, length, matched]) => (
        <rect
          key={start}
          x={ROW.x + start}
          y={y + 0.42}
          width={length}
          height={0.36}
          fill={matched ? INK : GREY}
          fillOpacity={matched ? 0.85 : 0.45}
        />
      ))}
      {step && (
        <motion.line
          x1={ROW.x}
          y1={y + ROW.h / 2}
          x2={struck}
          y2={y + ROW.h / 2}
          stroke={INK}
          strokeWidth={LINE}
        />
      )}
    </motion.g>
  );
}

function Step({ progress, index }: Drawn & { index: number }) {
  const { from } = steps[index];
  const shown = useAppear(progress, from - 0.04, from + 0.02);
  const done = useAppear(progress, from + LEN - 0.02, from + LEN + 0.02);
  const y = STEPS.y + index * STEPS.gap;
  return (
    <motion.g style={{ opacity: shown }}>
      <rect
        x={STEPS.x}
        y={y}
        width={0.9}
        height={0.9}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.path
        d={`M${STEPS.x + 0.2} ${y + 0.47}l0.2 0.22l0.32 -0.42`}
        stroke={INK}
        strokeWidth={LINE * 1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: done }}
      />
    </motion.g>
  );
}

function StepWord({ progress, index }: Drawn & { index: number }) {
  const { from, label } = steps[index];
  const shown = useAppear(progress, from - 0.04, from + 0.02);
  return (
    <Word
      x={STEPS.x + 1.5}
      y={STEPS.y + index * STEPS.gap + 0.12}
      style={{ opacity: shown }}
    >
      {label}
    </Word>
  );
}

export function Keyword({ progress }: Drawn) {
  const typed = useAppear(progress, 0.02, 0.08);
  return (
    <Plate
      over={
        <>
          <Word x={BOX.x + 0.7} y={BOX.y + 0.58} style={{ opacity: typed }}>
            Clay
          </Word>
          {steps.map((_, index) => (
            <StepWord key={index} progress={progress} index={index} />
          ))}
        </>
      }
    >
      {/* The search box, with a magnifying glass at its end. */}
      <rect
        x={BOX.x}
        y={BOX.y}
        width={BOX.w}
        height={BOX.h}
        rx={0.9}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <circle
        cx={BOX.x + BOX.w - 1.25}
        cy={BOX.y + 0.8}
        r={0.38}
        stroke={INK}
        strokeWidth={LINE}
      />
      <path
        d={`M${BOX.x + BOX.w - 0.98} ${BOX.y + 1.07}l0.4 0.4`}
        stroke={INK}
        strokeWidth={LINE}
        strokeLinecap="round"
      />
      {/* Later results first, so a copy moving up passes under the ones it
          lands on. */}
      {results
        .map((_, index) => index)
        .reverse()
        .map((index) => (
          <Result key={index} progress={progress} index={index} />
        ))}
      {steps.map((_, index) => (
        <Step key={index} progress={progress} index={index} />
      ))}
    </Plate>
  );
}
