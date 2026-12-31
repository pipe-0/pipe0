import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ease,
  GREY,
  H,
  INDIGO,
  INK,
  LINE,
  Plate,
  span,
  useAppear,
  W,
  word,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";
import { Linkedin } from "lucide-react";
import { Block, Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures any review can use, named in its MDX (`figure="OneSource"`).
 * Each teaches one principle, or draws a measurement from the numbers its
 * passage hands it (`data={{ ... }}`). Like the comparison pages' figures
 * they are drawn in cells on a sheet of blueprint paper and play once.
 *
 * None of them carries a tool's mark: a review is about one tool, and the
 * passage beside the figure names it. What each one expects is written in
 * README.md beside this file.
 */

/** What a figure that draws numbers is handed. It comes from MDX, so it is
 *  read with care. */
type Fed = Drawn & { data?: unknown };

/** The value at `p` on a line through `frames` of [when, value]. */
function keyed(p: number, frames: [number, number][]) {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [t1, v1] = frames[i];
    const [t0, v0] = frames[i - 1];
    if (p <= t1) return v0 + (v1 - v0) * ((p - t0) / (t1 - t0 || 1));
  }
  return frames[frames.length - 1][1];
}

/* ---- One source ------------------------------------------------------ */

/* A square stands for everyone you are looking for, a dot for each person.
   One provider's dataset is one circle. Who is inside it is found; who is
   outside stays missing, however often you ask. */
const FIELD = { x: 9, y: 5, size: 10 };
const SOURCE = { cx: 13.8, cy: 9.8, r: 4.4 };
const crowd: [number, number][] = [0, 1, 2, 3, 4].flatMap((row) =>
  [0, 1, 2, 3, 4].map((col): [number, number] => [10 + col * 2, 6 + row * 2]),
);
const known = ([x, y]: [number, number]) =>
  Math.hypot(x - SOURCE.cx, y - SOURCE.cy) < SOURCE.r - 0.15;

function Sought({
  progress,
  at,
  order,
}: Drawn & { at: [number, number]; order: number }) {
  const found = useAppear(progress, 0.5 + order * 0.012, 0.56 + order * 0.012);
  return (
    <>
      <circle
        cx={at[0]}
        cy={at[1]}
        r={0.34}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
      />
      {known(at) && (
        <motion.circle
          cx={at[0]}
          cy={at[1]}
          r={0.34}
          fill={INK}
          style={{ opacity: found }}
        />
      )}
    </>
  );
}

export function OneSource({ progress }: Drawn) {
  const r = useTransform(progress, (p) => SOURCE.r * ease(span(p, 0.08, 0.5)));
  return (
    <Plate>
      <rect
        x={FIELD.x}
        y={FIELD.y}
        width={FIELD.size}
        height={FIELD.size}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.circle
        cx={SOURCE.cx}
        cy={SOURCE.cy}
        r={r}
        fill={INK}
        fillOpacity={0.1}
        stroke={INK}
        strokeWidth={LINE}
      />
      {crowd.map((at, i) => (
        <Sought key={i} progress={progress} at={at} order={i} />
      ))}
    </Plate>
  );
}

/* ---- The trade-off --------------------------------------------------- */

/* Two ways to ask. Above, one provider: the call is back at once, and six
   of ten people are found. Below, a waterfall of three: the call goes on
   to the next provider when one has nothing, takes longer, and nine of
   ten are found. */
const ASK = { from: 3, single: 6, chain: 14 };
const TALLY = { x: 18, step: 0.9, of: 10 };
const stops = [7, 10, 13];

function Tally({
  progress,
  y,
  found,
  from,
}: Drawn & { y: number; found: number; from: number }) {
  const count = useTransform(progress, (p) =>
    Math.round(found * span(p, from, from + 0.14)),
  );
  return (
    <>
      {Array.from({ length: TALLY.of }, (_, i) => (
        <Counted key={i} count={count} index={i} y={y} />
      ))}
    </>
  );
}

function Counted({
  count,
  index,
  y,
}: {
  count: MotionValue<number>;
  index: number;
  y: number;
}) {
  const opacity = useTransform(count, (n) => (index < n ? 1 : 0));
  const x = TALLY.x + index * TALLY.step;
  return (
    <>
      <circle
        cx={x}
        cy={y}
        r={0.3}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.circle cx={x} cy={y} r={0.3} fill={INK} style={{ opacity }} />
    </>
  );
}

function Stop({
  progress,
  x,
  y,
  answers,
}: Drawn & { x: number; y: number; answers?: number }) {
  const still = useMotionValue(0);
  const lit = useAppear(progress, answers ?? 2, (answers ?? 2) + 0.05);
  return (
    <>
      <rect
        x={x}
        y={y - 1}
        width={2}
        height={2}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <motion.rect
        x={x}
        y={y - 1}
        width={2}
        height={2}
        fill={INK}
        fillOpacity={0.16}
        style={{ opacity: answers === undefined ? still : lit }}
      />
    </>
  );
}

export function Tradeoff({ progress }: Drawn) {
  const single = useTransform(progress, (p) =>
    keyed(p, [
      [0.05, ASK.from],
      [0.14, 8],
      [0.18, 8],
      [0.27, ASK.from],
    ]),
  );
  const chain = useTransform(progress, (p) =>
    keyed(p, [
      [0.05, ASK.from],
      [0.14, 8],
      [0.22, 8],
      [0.3, 11],
      [0.38, 11],
      [0.46, 14],
      [0.52, 14],
      [0.74, ASK.from],
    ]),
  );
  return (
    <Plate>
      <path
        d={`M${ASK.from} ${ASK.single}H7M${ASK.from} ${ASK.chain}H13`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.circle
        cy={ASK.single}
        r={0.34}
        fill={INK}
        style={{ x: single }}
      />
      <motion.circle cy={ASK.chain} r={0.34} fill={INK} style={{ x: chain }} />
      <Stop progress={progress} x={7} y={ASK.single} answers={0.14} />
      {stops.map((x, i) => (
        <Stop
          key={x}
          progress={progress}
          x={x}
          y={ASK.chain}
          answers={i === 2 ? 0.46 : undefined}
        />
      ))}
      <Tally progress={progress} y={ASK.single} found={6} from={0.27} />
      <Tally progress={progress} y={ASK.chain} found={9} from={0.74} />
    </Plate>
  );
}

/* ---- An embedded waterfall ------------------------------------------- */

/* A waterfall that comes inside a product, as a closed box. A person goes
   in. The box works out where they are, picks one of its chains of
   providers for them and runs it. An answer comes out. Which chains there
   are and which one ran is not yours to see or change, so they are drawn
   in dashes. */
const CASE = { x: 9, y: 4, w: 10, h: 12 };
const chains = [7, 10, 13];
const links = [11, 13.25, 15.5];
const CHOSEN = 2;

function Link({
  progress,
  x,
  y,
  at,
}: Drawn & { x: number; y: number; at?: number }) {
  const still = useMotionValue(0);
  const run = useAppear(progress, at ?? 2, (at ?? 2) + 0.06);
  return (
    <>
      <rect
        x={x}
        y={y - 0.75}
        width={1.5}
        height={1.5}
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.18 0.18"
      />
      <motion.rect
        x={x}
        y={y - 0.75}
        width={1.5}
        height={1.5}
        fill={INK}
        fillOpacity={0.16}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: at === undefined ? still : run }}
      />
    </>
  );
}

export function Embedded({ progress }: Drawn) {
  const enters = useTransform(
    progress,
    (p) => 3 + 6 * ease(span(p, 0.05, 0.2)),
  );
  const entering = useTransform(progress, (p) => 1 - span(p, 0.2, 0.23));
  const located = useAppear(progress, 0.26, 0.34);
  const leaves = useTransform(
    progress,
    (p) => 19 + 6 * ease(span(p, 0.74, 0.9)),
  );
  const leaving = useTransform(progress, (p) => span(p, 0.72, 0.75));
  return (
    <Plate>
      <path d="M3 10H9M19 10H25" stroke={GREY} strokeWidth={LINE} />
      <motion.circle
        cy={10}
        r={0.34}
        fill={INK}
        style={{ x: enters, opacity: entering }}
      />
      <motion.circle
        cy={10}
        r={0.34}
        fill={INK}
        style={{ x: leaves, opacity: leaving }}
      />
      <rect
        x={CASE.x}
        y={CASE.y}
        width={CASE.w}
        height={CASE.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE * 1.8}
      />
      {/* Where the person is: found first, and it decides the chain. */}
      <motion.g style={{ opacity: located }}>
        <circle cx={10.4} cy={5.4} r={0.55} stroke={INK} strokeWidth={LINE} />
        <circle cx={10.4} cy={5.4} r={0.2} fill={INK} />
      </motion.g>
      {chains.map((y, row) =>
        links.map((x, i) => (
          <Link
            key={`${x} ${y}`}
            progress={progress}
            x={x}
            y={y}
            at={row === CHOSEN ? 0.4 + i * 0.1 : undefined}
          />
        )),
      )}
    </Plate>
  );
}

/* ---- A search index -------------------------------------------------- */

/* On the left the open web: pages lying where they lie. A search index
   visits them and files each one where it can be found again. A question
   then picks out the few that match, in an instant, because the filing was
   done beforehand. */
const SHELF = { x: 15.4, y: 5.6, cols: 6, rows: 4, step: 1.6 };
const pages: [number, number][] = Array.from({ length: 24 }, (_, i) => {
  // Scattered, but the same on every visit.
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12741.713;
  return [2.4 + (a - Math.floor(a)) * 8.6, 4.4 + (b - Math.floor(b)) * 11.4];
});
const matches = [3, 8, 13, 22];

function Page({
  progress,
  from,
  index,
}: Drawn & { from: [number, number]; index: number }) {
  const to: [number, number] = [
    SHELF.x + 0.8 + (index % SHELF.cols) * SHELF.step,
    SHELF.y + 0.8 + Math.floor(index / SHELF.cols) * SHELF.step,
  ];
  const start = 0.08 + index * 0.016;
  const moved = (p: number) => ease(span(p, start, start + 0.2));
  const x = useTransform(
    progress,
    (p) => from[0] + (to[0] - from[0]) * moved(p),
  );
  const y = useTransform(
    progress,
    (p) => from[1] + (to[1] - from[1]) * moved(p),
  );
  const hit = useAppear(progress, 0.76, 0.84);
  const matched = matches.includes(index);
  return (
    <>
      <circle
        cx={from[0]}
        cy={from[1]}
        r={0.26}
        stroke={GREY}
        strokeWidth={LINE * 0.8}
      />
      <motion.g style={{ x, y }}>
        <circle r={0.3} fill={GREY} />
        {matched && (
          <motion.g style={{ opacity: hit }}>
            <circle r={0.3} fill={INK} />
            <circle r={0.62} stroke={INK} strokeWidth={LINE} />
          </motion.g>
        )}
      </motion.g>
    </>
  );
}

export function Index({ progress }: Drawn) {
  return (
    <Plate>
      <rect
        x={SHELF.x}
        y={SHELF.y}
        width={SHELF.cols * SHELF.step}
        height={SHELF.rows * SHELF.step}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      {pages.map((from, index) => (
        <Page key={index} progress={progress} from={from} index={index} />
      ))}
    </Plate>
  );
}

/* ---- A query --------------------------------------------------------- */

/* A dataset as a block of records, and a question with two conditions.
   The first marks a band of rows, the second a band of columns. The
   records in both bands are the answer. */
const SET = { x: 7, y: 6, cols: 14, rows: 8 };
const BAND = { rows: [2, 3], cols: [5, 4] };

export function Query({ progress }: Drawn) {
  const none = useMotionValue(0);
  const across = useTransform(
    progress,
    (p) => SET.cols * ease(span(p, 0.1, 0.36)),
  );
  const down = useTransform(
    progress,
    (p) => SET.rows * ease(span(p, 0.42, 0.66)),
  );
  const both = useAppear(progress, 0.72, 0.86);
  return (
    <Plate>
      <Block
        x={SET.x}
        y={SET.y}
        cols={SET.cols}
        total={SET.cols * SET.rows}
        filled={none}
      />
      <motion.rect
        x={SET.x}
        y={SET.y + BAND.rows[0]}
        width={across}
        height={BAND.rows[1]}
        fill={INK}
        fillOpacity={0.1}
      />
      <motion.rect
        x={SET.x + BAND.cols[0]}
        y={SET.y}
        width={BAND.cols[1]}
        height={down}
        fill={INK}
        fillOpacity={0.1}
      />
      <motion.rect
        x={SET.x + BAND.cols[0]}
        y={SET.y + BAND.rows[0]}
        width={BAND.cols[1]}
        height={BAND.rows[1]}
        fill={INK}
        fillOpacity={0.55}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: both }}
      />
    </Plate>
  );
}

/* ---- A table, column by column --------------------------------------- */

/* A table that is filled a column at a time: a step is added, looked at,
   and the next one follows. */
const GRID = { x: 10, y: 6, size: 8, column: 2 };
const gridLines = (() => {
  let d = "";
  for (let at = GRID.column; at < GRID.size; at += GRID.column) {
    d += `M${GRID.x + at} ${GRID.y}v${GRID.size}M${GRID.x} ${GRID.y + at}h${GRID.size}`;
  }
  return d;
})();

function Column({ progress, index }: Drawn & { index: number }) {
  const height = useTransform(
    progress,
    (p) => GRID.size * ease(span(p, 0.08 + index * 0.22, 0.26 + index * 0.22)),
  );
  return (
    <motion.rect
      x={GRID.x + index * GRID.column}
      y={GRID.y}
      width={GRID.column}
      height={height}
      fill={INK}
      fillOpacity={0.14}
    />
  );
}

export function Columns({ progress }: Drawn) {
  return (
    <Plate>
      <rect
        x={GRID.x}
        y={GRID.y}
        width={GRID.size}
        height={GRID.size}
        fill="#fff"
      />
      {[0, 1, 2, 3].map((index) => (
        <Column key={index} progress={progress} index={index} />
      ))}
      <path
        d={gridLines}
        stroke={INK}
        strokeOpacity={0.45}
        strokeWidth={LINE * 0.6}
      />
      <rect
        x={GRID.x}
        y={GRID.y}
        width={GRID.size}
        height={GRID.size}
        stroke={INK}
        strokeWidth={LINE}
      />
    </Plate>
  );
}

/* ---- Reading a website ----------------------------------------------- */

/* A web page is read from top to bottom. The tools it was built with are
   in it, among the text; each one that is recognised is set down in a
   list beside the page. */
const SITE = { x: 5, y: 4, w: 10, h: 12 };
const signs = [
  { at: [7.5, 6.5], d: "M-0.6 -0.6H0.6V0.6H-0.6Z" },
  { at: [12.5, 9], d: "M-0.65 0a0.65 0.65 0 1 0 1.3 0a0.65 0.65 0 1 0 -1.3 0" },
  { at: [8, 11.5], d: "M0 -0.7L0.75 0.55H-0.75Z" },
  { at: [12, 14], d: "M0 -0.75L0.75 0L0 0.75L-0.75 0Z" },
];
const copy = [5.2, 7.8, 8.6, 10.2, 12.8, 13.2, 15].map(
  (y, i) => `M6 ${y}h${[7, 5, 4, 8, 6, 3, 7][i]}`,
);
const scanned = (y: number) => 0.08 + ((y - SITE.y) / SITE.h) * 0.7;

function Sign({
  progress,
  sign,
  row,
}: Drawn & { sign: (typeof signs)[number]; row: number }) {
  const seen = useAppear(
    progress,
    scanned(sign.at[1]),
    scanned(sign.at[1]) + 0.06,
  );
  return (
    <>
      <path
        d={sign.d}
        transform={`translate(${sign.at[0]} ${sign.at[1]})`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.g style={{ opacity: seen }}>
        <path
          d={sign.d}
          transform={`translate(${sign.at[0]} ${sign.at[1]})`}
          stroke={INK}
          strokeWidth={LINE}
        />
        <path
          d={sign.d}
          transform={`translate(21 ${6 + row * 2.7})`}
          fill={INK}
          fillOpacity={0.16}
          stroke={INK}
          strokeWidth={LINE}
        />
      </motion.g>
    </>
  );
}

export function Detect({ progress }: Drawn) {
  const y = useTransform(progress, (p) => SITE.h * span(p, 0.08, 0.78));
  const reading = useTransform(
    progress,
    (p) => span(p, 0.06, 0.08) * (1 - span(p, 0.78, 0.84)),
  );
  return (
    <Plate>
      <rect
        x={SITE.x}
        y={SITE.y}
        width={SITE.w}
        height={SITE.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <path
        d={copy.join("")}
        stroke={GREY}
        strokeOpacity={0.6}
        strokeWidth={LINE}
      />
      {signs.map((sign, row) => (
        <Sign key={row} progress={progress} sign={sign} row={row} />
      ))}
      <motion.path
        d={`M${SITE.x} ${SITE.y}h${SITE.w}`}
        stroke={INK}
        strokeWidth={LINE * 1.6}
        style={{ y, opacity: reading }}
      />
    </Plate>
  );
}

/* ---- Cleaning a list ------------------------------------------------- */

/* A list of ten addresses before a send. The verifier takes out the ones
   that will bounce and sets them aside. One it cannot confirm stays in the
   list, marked open. The rest are confirmed. */
const LIST = { x: 6, y: 4, step: 1.2, width: 7, height: 0.7 };
const REMOVED = [1, 4, 8];
const OPEN = 6;

function Address({ progress, row }: Drawn & { row: number }) {
  const out = REMOVED.indexOf(row);
  const at = 0.2 + out * 0.16;
  const still = useMotionValue(0);
  const moved = useTransform(progress, (p) =>
    out < 0 ? 0 : 11 * ease(span(p, at, at + 0.2)),
  );
  const struck = useAppear(
    progress,
    out < 0 ? 2 : at,
    (out < 0 ? 2 : at) + 0.08,
  );
  const confirmed = useAppear(progress, 0.72, 0.84);
  const y = LIST.y + row * LIST.step;
  return (
    <motion.g style={{ x: moved }}>
      <rect
        x={LIST.x}
        y={y}
        width={LIST.width}
        height={LIST.height}
        fill="#fff"
        stroke={row === OPEN ? GREY : INK}
        strokeWidth={LINE}
        strokeDasharray={row === OPEN ? "0.2 0.2" : undefined}
      />
      {out < 0 && row !== OPEN && (
        <motion.rect
          x={LIST.x}
          y={y}
          width={LIST.width}
          height={LIST.height}
          fill={INK}
          fillOpacity={0.16}
          style={{ opacity: confirmed }}
        />
      )}
      <motion.path
        d={`M${LIST.x - 0.4} ${y + LIST.height / 2}h${LIST.width + 0.8}`}
        stroke={INK}
        strokeWidth={LINE * 1.4}
        style={{ opacity: out < 0 ? still : struck }}
      />
    </motion.g>
  );
}

export function Clean({ progress }: Drawn) {
  return (
    <Plate>
      {Array.from({ length: 10 }, (_, row) => (
        <Address key={row} progress={progress} row={row} />
      ))}
    </Plate>
  );
}

/* ---- Checking an address --------------------------------------------- */

/* Three addresses and the three checks a verifier makes: is it written
   like an address, does its domain take mail, does the mailbox exist. The
   first passes all three. The second fails at the domain. The third is on
   a catch-all domain, one that accepts mail for any name: the last check
   says yes to everything, so nobody can tell whether the mailbox is real.
   It ends as an open ring. */
const GATES = [9, 14, 19];
const TRACK = [6.5, 10, 13.5];
const END = 24;

export function Checks({ progress }: Drawn) {
  const good = useTransform(
    progress,
    (p) => 3 + (END - 3) * span(p, 0.05, 0.36),
  );
  const bad = useTransform(
    progress,
    (p) => 3 + (13.2 - 3) * span(p, 0.32, 0.5),
  );
  const stopped = useAppear(progress, 0.5, 0.56);
  const moving = useTransform(stopped, (v) => 1 - v);
  const open = useTransform(
    progress,
    (p) => 3 + (END - 3) * span(p, 0.58, 0.9),
  );
  const unknown = useAppear(progress, 0.86, 0.92);
  const solid = useTransform(unknown, (v) => 1 - v);
  return (
    <Plate
      over={
        <>
          {["Syntax", "Domain", "Mailbox"].map((check, i) => (
            <Word key={check} x={GATES[i] + 0.5} y={16.6} centred>
              {check}
            </Word>
          ))}
          <Word x={END + 0.9} y={TRACK[0] - 0.3}>
            Valid
          </Word>
          <Word x={10.3} y={TRACK[1] + 0.7} style={{ opacity: stopped }}>
            Invalid
          </Word>
          <Word x={END + 0.9} y={TRACK[2] - 0.3} style={{ opacity: unknown }}>
            Catch-all
          </Word>
        </>
      }
    >
      <path
        d={TRACK.map((y) => `M3 ${y}H${END}`).join("")}
        stroke={GREY}
        strokeWidth={LINE}
      />
      <motion.circle cy={TRACK[0]} r={0.36} fill={INK} style={{ x: good }} />
      {/* The second address stops at the domain check and is crossed out. */}
      <motion.g style={{ x: bad }}>
        <motion.circle
          cy={TRACK[1]}
          r={0.36}
          fill={INK}
          style={{ opacity: moving }}
        />
        <motion.path
          d={`M-0.6 ${TRACK[1] - 0.6}l1.2 1.2m0 -1.2l-1.2 1.2`}
          stroke={INK}
          strokeWidth={LINE * 2}
          strokeLinecap="round"
          style={{ opacity: stopped }}
        />
      </motion.g>
      <motion.g style={{ x: open }}>
        <motion.circle
          cy={TRACK[2]}
          r={0.36}
          fill={INK}
          style={{ opacity: solid }}
        />
        <motion.circle
          cy={TRACK[2]}
          r={0.42}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE * 1.4}
          style={{ opacity: unknown }}
        />
      </motion.g>
      {GATES.map((x) => (
        <rect
          key={x}
          x={x}
          y={4}
          width={1}
          height={12}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
      ))}
    </Plate>
  );
}

/* ---- Who is asking ---------------------------------------------------- */

/* A mail server judges the sender's IP address before it answers. Each
   sender asks about two addresses, one real and one made up. The unknown
   sender is turned away twice and learns nothing. The trusted one is let
   through and gets both answers. */
const SERVER = { x: 16, y: 3.4, w: 1.2, h: 12.6 };
const ASKS = { from: 3, back: 10, end: 21 };
const UNKNOWN = [5.6, 7.4];
const TRUSTED = [12, 13.8];

function TurnedAway({
  progress,
  y,
  at,
}: Drawn & { y: number; at: number }) {
  const wall = SERVER.x - 0.6;
  const x = useTransform(
    progress,
    (p) =>
      ASKS.from +
      (wall - ASKS.from) * span(p, at, at + 0.2) -
      (wall - ASKS.back) * ease(span(p, at + 0.2, at + 0.34)),
  );
  const refused = useAppear(progress, at + 0.2, at + 0.26);
  const asking = useTransform(refused, (v) => 1 - v);
  return (
    <motion.g style={{ x }}>
      <motion.circle cy={y} r={0.36} fill={INK} style={{ opacity: asking }} />
      <motion.circle
        cy={y}
        r={0.42}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE * 1.4}
        style={{ opacity: refused }}
      />
    </motion.g>
  );
}

function LetThrough({
  progress,
  y,
  at,
  real,
}: Drawn & { y: number; at: number; real: boolean }) {
  const x = useTransform(
    progress,
    (p) => ASKS.from + (ASKS.end - ASKS.from) * span(p, at, at + 0.3),
  );
  const settled = useAppear(progress, at + 0.28, at + 0.34);
  const asking = useTransform(settled, (v) => (real ? 1 : 1 - v));
  return (
    <motion.g style={{ x }}>
      <motion.circle cy={y} r={0.36} fill={INK} style={{ opacity: asking }} />
      {!real && (
        <motion.path
          d={`M-0.45 ${y - 0.45}l0.9 0.9m0 -0.9l-0.9 0.9`}
          stroke={INK}
          strokeWidth={LINE * 2}
          strokeLinecap="round"
          style={{ opacity: settled }}
        />
      )}
    </motion.g>
  );
}

export function Reputation({ progress }: Drawn) {
  const refused = useAppear(progress, 0.42, 0.5);
  const valid = useAppear(progress, 0.8, 0.86);
  const invalid = useAppear(progress, 0.9, 0.96);
  return (
    <Plate
      over={
        <>
          <Word x={2.5} y={3.6}>
            Unknown IP address
          </Word>
          <Word x={2.5} y={10}>
            Trusted IP address
          </Word>
          <Word x={SERVER.x + SERVER.w / 2} y={16.6} centred>
            Mail server
          </Word>
          <Word x={18.2} y={6.2} style={{ opacity: refused }}>
            No answer
          </Word>
          <Word x={ASKS.end + 0.9} y={TRUSTED[0] - 0.3} style={{ opacity: valid }}>
            Valid
          </Word>
          <Word x={ASKS.end + 0.9} y={TRUSTED[1] - 0.3} style={{ opacity: invalid }}>
            Invalid
          </Word>
        </>
      }
    >
      <path
        d={
          UNKNOWN.map((y) => `M${ASKS.from} ${y}H${SERVER.x}`).join("") +
          TRUSTED.map((y) => `M${ASKS.from} ${y}H${ASKS.end}`).join("")
        }
        stroke={GREY}
        strokeWidth={LINE}
      />
      <TurnedAway progress={progress} y={UNKNOWN[0]} at={0.05} />
      <TurnedAway progress={progress} y={UNKNOWN[1]} at={0.12} />
      <LetThrough progress={progress} y={TRUSTED[0]} at={0.5} real />
      <LetThrough progress={progress} y={TRUSTED[1]} at={0.6} real={false} />
      <rect
        x={SERVER.x}
        y={SERVER.y}
        width={SERVER.w}
        height={SERVER.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
    </Plate>
  );
}

/* ---- A measured share ------------------------------------------------ */

/* A result from a test, as cells out of a hundred: one cell is one
   percent of what we asked for. One or two results side by side, each
   with its name under it. */
type Part = { label: string; hit: number; of: number };

function Hundred({
  progress,
  part,
  x,
  order,
}: Drawn & { part: Part; x: number; order: number }) {
  const percent = part.of > 0 ? Math.round((part.hit / part.of) * 100) : 0;
  const filled = useTransform(
    progress,
    (p) => percent * ease(span(p, 0.08 + order * 0.24, 0.6 + order * 0.24)),
  );
  return <Block x={x} y={4} cols={10} total={100} filled={filled} />;
}

export function Share({ progress, data }: Fed) {
  const parts = ((data as { parts?: Part[] } | undefined)?.parts ?? []).slice(
    0,
    2,
  );
  const at = parts.length > 1 ? [3, 15] : [9];
  return (
    <Plate
      over={parts.map((part, i) => (
        <Word key={part.label} x={at[i]} y={14.7}>
          {part.label}
        </Word>
      ))}
    >
      {parts.map((part, i) => (
        <Hundred
          key={part.label}
          progress={progress}
          part={part}
          x={at[i]}
          order={i}
        />
      ))}
    </Plate>
  );
}

/* ---- Bars ------------------------------------------------------------ */

/* Up to four values on one scale, a bar each: the tool under review in
   ink, pipe0 in indigo, anything else in grey. For times, prices and
   rates a reader compares at a glance. */
type Row = { label: string; value: number; tone?: "tool" | "pipe0" | "other" };
const RULE = { x: 2, y: 3.2, step: 3.5, length: 21 };
const tones = { tool: INK, pipe0: INDIGO, other: GREY };

function Bar({
  progress,
  row,
  index,
  max,
}: Drawn & { row: Row; index: number; max: number }) {
  const width = useTransform(
    progress,
    (p) =>
      RULE.length *
      (row.value / max) *
      ease(span(p, 0.08 + index * 0.14, 0.4 + index * 0.14)),
  );
  return (
    <motion.rect
      x={RULE.x}
      y={RULE.y + index * RULE.step + 1.1}
      width={width}
      height={1.2}
      fill={tones[row.tone ?? "other"]}
      fillOpacity={row.tone === "other" || row.tone === undefined ? 0.7 : 0.9}
    />
  );
}

function Measured({
  progress,
  row,
  index,
  max,
  unit,
}: Drawn & { row: Row; index: number; max: number; unit: string }) {
  const opacity = useAppear(progress, 0.36 + index * 0.14, 0.44 + index * 0.14);
  const y = RULE.y + index * RULE.step;
  return (
    <>
      <Word x={RULE.x} y={y}>
        {row.label}
      </Word>
      <Word
        x={RULE.x + RULE.length * (row.value / max) + 0.5}
        y={y + 1.35}
        style={{ opacity }}
      >
        {row.value.toLocaleString("en-US")}
        {unit}
      </Word>
    </>
  );
}

export function Bars({ progress, data }: Fed) {
  const given = data as { unit?: string; rows?: Row[] } | undefined;
  const rows = (given?.rows ?? []).slice(0, 4);
  const max = Math.max(...rows.map((row) => row.value), 0.0001);
  return (
    <Plate
      over={rows.map((row, index) => (
        <Measured
          key={row.label}
          progress={progress}
          row={row}
          index={index}
          max={max}
          unit={given?.unit ?? ""}
        />
      ))}
    >
      {rows.map((row, index) => (
        <Bar
          key={row.label}
          progress={progress}
          row={row}
          index={index}
          max={max}
        />
      ))}
    </Plate>
  );
}

/* ---- The people behind it ------------------------------------------- */

/* The founders, beside the passage that tells the company's story: a round
   photograph of each on the sheet, with a name and what they do. The
   photographs are printed in grey, so pictures from different places sit
   together and on the paper. A person with a LinkedIn address gets a
   small link to it after the name. */
type Person = {
  name: string;
  role?: string;
  photo?: string;
  /** The full address of the person's LinkedIn profile. */
  linkedin?: string;
};

const FACES = { y: 8.2, mount: 0.28 };
/** Where the portraits stand and how big they are, by how many there are. */
const PLACES: Record<number, { r: number; xs: number[] }> = {
  1: { r: 3.6, xs: [14] },
  2: { r: 3.2, xs: [8.6, 19.4] },
  3: { r: 2.7, xs: [5.8, 14, 22.2] },
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

/** The ring a portrait is mounted in, drawn once round. */
function Ring({
  progress,
  x,
  r,
  from,
}: Drawn & { x: number; r: number; from: number }) {
  // A little more than once round, so the ring closes where it began.
  const drawn = useTransform(
    progress,
    (p) => 1.04 * ease(span(p, from, from + 0.26)),
  );
  return (
    <>
      <circle cx={x} cy={FACES.y} r={r} fill="#fff" />
      <motion.circle
        cx={x}
        cy={FACES.y}
        r={r}
        stroke={INK}
        strokeWidth={LINE}
        transform={`rotate(-90 ${x} ${FACES.y})`}
        style={{ pathLength: drawn }}
      />
    </>
  );
}

/** The photograph in its ring. */
function Portrait({
  progress,
  person,
  x,
  r,
  from,
}: Drawn & { person: Person; x: number; r: number; from: number }) {
  const shown = useAppear(progress, from + 0.14, from + 0.34);
  const inner = r - FACES.mount;
  return (
    <motion.div
      className="absolute flex items-center justify-center overflow-hidden rounded-full bg-[var(--well)] shadow-[0_22px_32px_-18px_rgba(28,35,80,0.45),0_3px_8px_-3px_rgba(28,35,80,0.2)]"
      style={{
        left: `${((x - inner) / W) * 100}%`,
        top: `${((FACES.y - inner) / H) * 100}%`,
        width: `${((inner * 2) / W) * 100}%`,
        aspectRatio: "1",
        opacity: shown,
      }}
    >
      {person.photo ? (
        <img
          src={person.photo}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover grayscale"
        />
      ) : (
        <span className="text-[15px] font-medium text-[var(--mark-text)]">
          {initials(person.name)}
        </span>
      )}
    </motion.div>
  );
}

/** The name under a portrait, what the person does, and the link to their
 *  LinkedIn profile. The link hangs off the end of the name, so the name
 *  stays centred under the photograph. */
function Nameplate({
  progress,
  person,
  x,
  r,
  from,
}: Drawn & { person: Person; x: number; r: number; from: number }) {
  const shown = useAppear(progress, from + 0.14, from + 0.34);
  return (
    <motion.div
      className="absolute flex -translate-x-1/2 flex-col items-center gap-1.5"
      style={{
        left: `${(x / W) * 100}%`,
        top: `${((FACES.y + r + 0.9) / H) * 100}%`,
        opacity: shown,
      }}
    >
      <span className="relative flex items-center">
        <span className={cn(word, "font-medium text-foreground")}>
          {person.name}
        </span>
        {person.linkedin && (
          <a
            href={person.linkedin}
            target="_blank"
            rel="noopener"
            aria-label={`${person.name} on LinkedIn`}
            // The ring of empty space around the mark makes it a target a
            // thumb can hit, without moving the name.
            className="pointer-events-auto absolute left-full ml-1 text-[var(--mark-text)] transition-colors before:absolute before:-inset-2 hover:text-[#0A66C2]"
          >
            <Linkedin className="size-3.5" aria-hidden />
          </a>
        )}
      </span>
      {person.role && <span className={word}>{person.role}</span>}
    </motion.div>
  );
}

export function People({ progress, data }: Fed) {
  const given = data as { people?: Person[]; credit?: string } | undefined;
  const people = (given?.people ?? []).slice(0, 3);
  const place = PLACES[people.length] ?? PLACES[1];
  const from = (index: number) => 0.06 + (index / people.length) * 0.5;
  return (
    <>
      <Plate
        over={
          <>
            {people.map((person, index) => (
              <Portrait
                key={person.name}
                progress={progress}
                person={person}
                x={place.xs[index]}
                r={place.r}
                from={from(index)}
              />
            ))}
            {given?.credit && (
              <span
                className={cn("absolute", word)}
                style={{
                  right: `${(1 / W) * 100}%`,
                  top: `${(18.2 / H) * 100}%`,
                }}
              >
                {given.credit}
              </span>
            )}
          </>
        }
      >
        {people.map((person, index) => (
          <Ring
            key={person.name}
            progress={progress}
            x={place.xs[index]}
            r={place.r}
            from={from(index)}
          />
        ))}
      </Plate>
      {/* The names stand on their own layer. The plate's layer is hidden
          from screen readers and takes no clicks, and a link has to be
          reachable. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        {people.map((person, index) => (
          <Nameplate
            key={person.name}
            progress={progress}
            person={person}
            x={place.xs[index]}
            r={place.r}
            from={from(index)}
          />
        ))}
      </div>
    </>
  );
}

/* ---- Workflow and data apart -------------------------------------------- */

/* A workflow of three steps on a line, and the data it writes to on the
   right. Three records run through every step, one after another, and land
   as rows. Then one row needs a single step again: it can't go back into
   the middle of the workflow, so it takes a detour, drawn in dashes,
   through a workflow of its own under the main one. */
const FLOW = { y: 7, from: 3, to: 19 };
const STEPS = [6.5, 10.5, 14.5];
const STORE = { x: 19, y: 4, w: 6, h: 6.5 };
const ROWS = [5, 6.75, 8.5];
const DETOUR: [number, number][] = [
  [22, STORE.y + STORE.h],
  [22, 14],
  [12.5, 14],
];
const DETOUR_PATH = `M${DETOUR.map((p) => p.join(" ")).join("L")}`;

function Record({ progress, index }: Drawn & { index: number }) {
  const from = 0.04 + index * 0.13;
  const x = useTransform(
    progress,
    (p) => FLOW.from + (FLOW.to - FLOW.from) * ease(span(p, from, from + 0.28)),
  );
  const opacity = useTransform(progress, (p) =>
    p < from ? 0 : p < from + 0.28 ? 1 : 0,
  );
  const landed = useAppear(progress, from + 0.27, from + 0.32);
  return (
    <>
      <motion.circle cy={FLOW.y} r={0.34} fill={INK} style={{ x, opacity }} />
      <motion.rect
        x={STORE.x + 0.6}
        y={ROWS[index]}
        width={STORE.w - 1.2}
        height={1.1}
        fill={INK}
        fillOpacity={0.16}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: landed }}
      />
    </>
  );
}

export function Pipeline({ progress }: Drawn) {
  const seen = useAppear(progress, 0.6, 0.66);
  // Along the detour and back, as a share of its length.
  const along = useTransform(progress, (p) =>
    p < 0.66 ? 0 : p < 0.82 ? span(p, 0.66, 0.82) : 1 - span(p, 0.86, 0.98),
  );
  const at = (f: number) => {
    // Down from the data, then along to the step.
    const a = 14 - (STORE.y + STORE.h);
    const b = 22 - 12.5;
    const d = f * (a + b);
    return d <= a
      ? { x: 22, y: STORE.y + STORE.h + d }
      : { x: 22 - (d - a), y: 14 };
  };
  const dx = useTransform(along, (f) => at(f).x);
  const dy = useTransform(along, (f) => at(f).y);
  const moving = useTransform(progress, (p) => (p > 0.66 && p < 0.98 ? 1 : 0));
  return (
    <Plate
      over={
        <>
          <Word x={STEPS[0] - 1} y={9.4}>
            workflow
          </Word>
          <Word x={STORE.x} y={STORE.y + STORE.h + 0.6}>
            data
          </Word>
        </>
      }
    >
      <path
        d={`M${FLOW.from} ${FLOW.y}H${FLOW.to}`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {STEPS.map((x) => (
        <rect
          key={x}
          x={x - 1}
          y={FLOW.y - 1}
          width={2}
          height={2}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
      ))}
      <rect
        x={STORE.x}
        y={STORE.y}
        width={STORE.w}
        height={STORE.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      {ROWS.map((_, index) => (
        <Record key={index} progress={progress} index={index} />
      ))}
      <motion.g style={{ opacity: seen }}>
        <path
          d={DETOUR_PATH}
          stroke={GREY}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.25"
        />
        <rect
          x={10.5}
          y={13}
          width={2}
          height={2}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.25"
        />
      </motion.g>
      <motion.circle
        r={0.34}
        fill={INK}
        cx={dx}
        cy={dy}
        style={{ opacity: moving }}
      />
    </Plate>
  );
}
