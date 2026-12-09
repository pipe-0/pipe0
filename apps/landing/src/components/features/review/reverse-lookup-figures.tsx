import { motion, useTransform } from "motion/react";
import {
  ease,
  GREY,
  INDIGO,
  INK,
  LINE,
  Plate,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import { Block, Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the reverse email lookup post (/blog/email-to-linkedin),
 * drawn in cells on a sheet of blueprint paper like the reviews' figures.
 * They play once.
 *
 * The waterfall's numbers are the post's benchmark (run f2f9, 2026-12-04,
 * 100 real work addresses from a proprietary dataset, every call live). The David Kims are an invented example of
 * how fuzzy matching breaks a tie, not data.
 */

const line = { stroke: INK, strokeWidth: LINE };

/* ---- A waterfall fills a block of lookups ----------------------------- */

/* A hundred work addresses, a cell each. pipe0's waterfall asks MixRank,
   then Aviato for what MixRank missed, then Surfe: 23, then 5 more, then 4
   more, 32 in all. Beside the block, each provider's share as it lands.

   Another post hands its own waterfall in `data`: the lookups, the block's
   width, and each step as what it adds (the first step is what the first
   provider finds). Up to four steps fit beside the block. */
type Waterfall = {
  total: number;
  cols: number;
  steps: { label: string; adds: number }[];
  /** The last line, under the steps: "32 of 100 found". */
  found: string;
};
const REVERSE: Waterfall = {
  total: 100,
  cols: 10,
  steps: [
    { label: "MixRank finds 23", adds: 23 },
    { label: "Aviato adds 5", adds: 5 },
    { label: "Surfe adds 4", adds: 4 },
  ],
  found: "32 of 100 found",
};
/* Where each step lands on the run, by how many steps there are. */
const TIMES: Record<number, number[]> = {
  1: [0.1],
  2: [0.1, 0.42],
  3: [0.1, 0.38, 0.56],
  4: [0.1, 0.3, 0.46, 0.6],
};
/* The block fills a square of fourteen cells across, whatever its width. */
const BLOCK = { x: 3, y: 3, across: 14 };

/** A word that appears at `at`. */
function Said({
  progress,
  at,
  x,
  y,
  children,
}: Drawn & { at: number; x: number; y: number; children: string }) {
  const opacity = useAppear(progress, at, at + 0.08);
  return (
    <Word x={x} y={y} style={{ opacity }}>
      {children}
    </Word>
  );
}

export function Resolved({
  progress,
  data,
}: Drawn & { data?: unknown }) {
  const waterfall = (data as Waterfall | undefined) ?? REVERSE;
  const times = TIMES[waterfall.steps.length] ?? TIMES[4];
  let sum = 0;
  const steps = waterfall.steps.map((step, i) => {
    sum += step.adds;
    return { label: step.label, to: sum, at: times[i] };
  });
  const filled = useTransform(progress, (p) => {
    let n = 0;
    let from = 0;
    for (const step of steps) {
      n = from + (step.to - from) * ease(span(p, step.at, step.at + 0.16));
      if (p < step.at + 0.16) break;
      from = step.to;
    }
    return n;
  });
  const total = useAppear(progress, 0.78, 0.88);
  const rows = Math.ceil(waterfall.total / waterfall.cols);
  const size = BLOCK.across / Math.max(waterfall.cols, rows);
  // The rule under the steps, and the total a cell below it.
  const under = 5.4 + steps.length * 2.4;
  return (
    <Plate
      over={
        <>
          {steps.map((step, i) => (
            <Said
              key={step.label}
              progress={progress}
              at={step.at}
              x={19}
              y={4.6 + i * 2.4}
            >
              {step.label}
            </Said>
          ))}
          <Word x={19} y={under + 1} style={{ opacity: total }}>
            {waterfall.found}
          </Word>
        </>
      }
    >
      <Block
        x={BLOCK.x}
        y={BLOCK.y}
        cols={waterfall.cols}
        total={waterfall.total}
        size={size}
        filled={filled}
        colour={INDIGO}
      />
      <motion.path
        d={`M19 ${under}H25.5`}
        {...line}
        style={{ opacity: total }}
      />
    </Plate>
  );
}

/* ---- Two David Kims ---------------------------------------------------- */

/* Northwind builds its addresses as first.last@. Two people there are
   called David Kim, one since 2016 and one since 2023. On the right each
   one's tenure is a bar on a line of years. The plain address is read
   first: both David Kims fit, and tenure decides for the one who joined
   first. Then the longer address goes to the later hire, who got it
   because the plain one was taken. */
const YEARS = { from: 2014, to: 2027, x: 16, width: 10 };
const yearX = (year: number) =>
  YEARS.x + ((year - YEARS.from) / (YEARS.to - YEARS.from)) * YEARS.width;
const PEOPLE = [
  { joined: 2016, y: 5.6 },
  { joined: 2023, y: 12.6 },
];
const ADDRESSES = [
  { text: "david.kim@northwind.com", y: 5 },
  { text: "david.j.kim@northwind.com", y: 12 },
];
const CARD = { x: 1, width: 12.4, height: 2 };
const NOW = 2026.9;

/** A tenure bar, growing from the year someone joined to today. */
function Tenure({
  progress,
  joined,
  y,
}: Drawn & { joined: number; y: number }) {
  const width = useTransform(
    progress,
    (p) => (yearX(NOW) - yearX(joined)) * ease(span(p, 0.08, 0.3)),
  );
  return (
    <motion.rect
      x={yearX(joined)}
      y={y}
      width={width}
      height={0.8}
      fill={INK}
      fillOpacity={0.85}
    />
  );
}

/** A line from an address to a person, drawn on between `from` and `to`. */
function Link({
  progress,
  from,
  to,
  start,
  end,
  fade,
}: Drawn & {
  from: number;
  to: number;
  start: number;
  end: number;
  /** When a candidate line gives way to the match. */
  fade?: number;
}) {
  const drawn = useTransform(progress, (p) => ease(span(p, start, end)));
  const opacity = useTransform(progress, (p) =>
    fade === undefined ? 1 : 1 - ease(span(p, fade, fade + 0.08)),
  );
  const x1 = CARD.x + CARD.width;
  const x2 = yearX(YEARS.from) - 0.4;
  const y1 = from + CARD.height / 2;
  const y2 = to + 0.4;
  const mid = (x1 + x2) / 2;
  return (
    <motion.path
      d={`M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`}
      stroke={fade === undefined ? INK : GREY}
      strokeWidth={LINE}
      strokeDasharray={fade === undefined ? undefined : "0.3 0.25"}
      style={{ pathLength: drawn, opacity }}
    />
  );
}

export function FuzzyMatch({ progress }: Drawn) {
  const first = useAppear(progress, 0.02, 0.1);
  const people = useAppear(progress, 0.06, 0.16);
  const second = useAppear(progress, 0.62, 0.7);
  const opacities = [first, second];
  return (
    <Plate
      over={
        <>
          <Word x={CARD.x} y={1.6} style={{ opacity: first }}>
            Pattern: first.last@
          </Word>
          {ADDRESSES.map((address, i) => (
            <Word
              key={address.text}
              x={CARD.x + 0.6}
              y={address.y + 0.65}
              style={{ opacity: opacities[i] }}
            >
              {address.text}
            </Word>
          ))}
          {PEOPLE.map((person) => (
            <Word
              key={person.joined}
              x={YEARS.x}
              y={person.y - 1.6}
              style={{ opacity: people }}
            >
              David Kim, joined {person.joined}
            </Word>
          ))}
          <Word x={yearX(2016)} y={17.2} centred style={{ opacity: people }}>
            2016
          </Word>
          <Word x={yearX(2023)} y={17.2} centred style={{ opacity: people }}>
            2023
          </Word>
        </>
      }
    >
      {ADDRESSES.map((address, i) => (
        <motion.rect
          key={address.text}
          x={CARD.x}
          y={address.y}
          width={CARD.width}
          height={CARD.height}
          fill="#fff"
          {...line}
          style={{ opacity: opacities[i] }}
        />
      ))}
      {/* The line of years under both people, with ticks at the two years
          they joined. */}
      <motion.g style={{ opacity: people }}>
        <path d={`M${YEARS.x} 16.4H${YEARS.x + YEARS.width}`} {...line} />
        {[2016, 2023].map((year) => (
          <path
            key={year}
            d={`M${yearX(year)} 16V16.8`}
            {...line}
          />
        ))}
        {PEOPLE.map((person) => (
          <path
            key={person.joined}
            d={`M${YEARS.x} ${person.y + 0.4}H${YEARS.x + YEARS.width}`}
            stroke={GREY}
            strokeWidth={LINE}
            strokeOpacity={0.5}
          />
        ))}
      </motion.g>
      {PEOPLE.map((person) => (
        <Tenure
          key={person.joined}
          progress={progress}
          joined={person.joined}
          y={person.y}
        />
      ))}
      {/* The plain address fits both David Kims... */}
      <Link
        progress={progress}
        from={ADDRESSES[0].y}
        to={PEOPLE[0].y}
        start={0.2}
        end={0.34}
        fade={0.5}
      />
      <Link
        progress={progress}
        from={ADDRESSES[0].y}
        to={PEOPLE[1].y}
        start={0.2}
        end={0.34}
        fade={0.5}
      />
      {/* ...and goes to the longer tenure. */}
      <Link
        progress={progress}
        from={ADDRESSES[0].y}
        to={PEOPLE[0].y}
        start={0.46}
        end={0.58}
      />
      {/* The longer address belongs to the later hire. */}
      <Link
        progress={progress}
        from={ADDRESSES[1].y}
        to={PEOPLE[1].y}
        start={0.72}
        end={0.86}
      />
    </Plate>
  );
}
