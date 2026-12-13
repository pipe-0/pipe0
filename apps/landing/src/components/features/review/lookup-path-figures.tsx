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
import { Block, Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the posts on contact data you look up from one thing you
 * already have: a name and a company (/blog/email-finder-by-name), a work
 * email (/blog/phone-number-from-email) and a LinkedIn profile
 * (/blog/personal-email-finder). Drawn in cells on a sheet of blueprint
 * paper like the reviews' figures. They play once.
 *
 * Maya Lopez, her addresses and Northwind are an invented example, not
 * data.
 */

const line = { stroke: INK, strokeWidth: LINE };
const dashed = {
  stroke: GREY,
  strokeWidth: LINE,
  strokeDasharray: "0.3 0.25",
};

/** A word that appears between `from` and `to`. */
function Shown({
  progress,
  from,
  to,
  x,
  y,
  centred,
  children,
}: Drawn & {
  from: number;
  to: number;
  x: number;
  y: number;
  centred?: boolean;
  children: string;
}) {
  const opacity = useAppear(progress, from, to);
  return (
    <Word x={x} y={y} centred={centred} style={{ opacity }}>
      {children}
    </Word>
  );
}

/** A word that is there from `from` and gone by `gone`. */
function Passing({
  progress,
  from,
  gone,
  x,
  y,
  centred,
  children,
}: Drawn & {
  from: number;
  gone: number;
  x: number;
  y: number;
  centred?: boolean;
  children: string;
}) {
  const opacity = useTransform(
    progress,
    (p) => ease(span(p, from, from + 0.08)) * (1 - ease(span(p, gone, gone + 0.08))),
  );
  return (
    <Word x={x} y={y} centred={centred} style={{ opacity }}>
      {children}
    </Word>
  );
}

/** A card of the sheet, white with an ink hairline, appearing at `at`. */
function Card({
  progress,
  at,
  x,
  y,
  width,
  height,
}: Drawn & { at: number; x: number; y: number; width: number; height: number }) {
  const opacity = useAppear(progress, at, at + 0.08);
  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="#fff"
      {...line}
      style={{ opacity }}
    />
  );
}

/** A tick, its foot at (x, y). */
const tick = (x: number, y: number) => `M${x} ${y - 0.35}l0.3 0.35l0.6 -0.8`;
/** A cross, its top left corner at (x, y). */
const cross = (x: number, y: number) =>
  `M${x} ${y}l0.6 0.6M${x + 0.6} ${y}l-0.6 0.6`;

/** An arrow from (x1, y1) to (x2, y2), drawn on between `start` and `end`. */
function Arrow({
  progress,
  start,
  end,
  x1,
  y1,
  x2,
  y2,
}: Drawn & {
  start: number;
  end: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const drawn = useTransform(progress, (p) => ease(span(p, start, end)));
  const head = useAppear(progress, end - 0.02, end + 0.04);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (a: number) =>
    `${x2 - 0.5 * Math.cos(angle + a)} ${y2 - 0.5 * Math.sin(angle + a)}`;
  return (
    <>
      <motion.path
        d={`M${x1} ${y1}L${x2} ${y2}`}
        {...line}
        style={{ pathLength: drawn }}
      />
      <motion.path
        d={`M${back(0.5)}L${x2} ${y2}L${back(-0.5)}`}
        {...line}
        style={{ opacity: head }}
      />
    </>
  );
}

/* ---- Guess, then check ------------------------------------------------- */

/* A name and a company's domain make a handful of candidate addresses. On
   the left, an ordinary domain: the mail server is asked about each one,
   and it accepts one and turns the other two away. On the right, a
   catch-all domain: the server accepts all three, so the check can't tell
   which one is real, and the guesses go grey. */
const GUESSES = ["maya.lopez@", "mlopez@", "maya@"];
const COLUMNS = [
  { x: 1.4, title: "Ordinary domain", catchAll: false },
  { x: 14.6, title: "Catch-all domain", catchAll: true },
];
const GUESS = { width: 8.6, height: 1.8, top: 5.6, gap: 2.8 };

function Guess({
  progress,
  index,
  x,
  catchAll,
}: Drawn & { index: number; x: number; catchAll: boolean }) {
  const y = GUESS.top + index * GUESS.gap;
  const shown = useAppear(progress, 0.08 + index * 0.06, 0.14 + index * 0.06);
  const checkedAt = (catchAll ? 0.56 : 0.3) + index * 0.05;
  const checked = useAppear(progress, checkedAt, checkedAt + 0.06);
  const accepted = catchAll || index === 0;
  // On the catch-all domain, the guesses go grey once all three are in.
  const doubted = useAppear(progress, 0.8, 0.9);
  // On the ordinary domain, the one that exists is drawn in ink, the two
  // that bounce go grey.
  const settled = useAppear(progress, 0.46, 0.54);
  const mark = GUESS.width + 0.7;
  return (
    <>
      <motion.rect
        x={x}
        y={y}
        width={GUESS.width}
        height={GUESS.height}
        fill="#fff"
        {...line}
        style={{ opacity: shown }}
      />
      {(catchAll || !accepted) && (
        <motion.rect
          x={x}
          y={y}
          width={GUESS.width}
          height={GUESS.height}
          fill="#fff"
          {...dashed}
          style={{ opacity: catchAll ? doubted : settled }}
        />
      )}
      <motion.path
        d={
          accepted
            ? tick(x + mark, y + GUESS.height / 2 + 0.35)
            : cross(x + mark, y + GUESS.height / 2 - 0.3)
        }
        {...line}
        style={{ opacity: checked }}
      />
    </>
  );
}

function GuessWord({
  progress,
  index,
  x,
}: Drawn & { index: number; x: number }) {
  const y = GUESS.top + index * GUESS.gap;
  const shown = useAppear(progress, 0.08 + index * 0.06, 0.14 + index * 0.06);
  return (
    <Word x={x + 0.6} y={y + 0.62} style={{ opacity: shown }}>
      {GUESSES[index]}
    </Word>
  );
}

export function Candidates({ progress }: Drawn) {
  const named = useAppear(progress, 0, 0.06);
  return (
    <Plate
      over={
        <>
          <Word x={1.4} y={1.4} style={{ opacity: named }}>
            Maya Lopez, northwind.com
          </Word>
          {COLUMNS.map((column) => (
            <Word key={column.title} x={column.x} y={3.8} style={{ opacity: named }}>
              {column.title}
            </Word>
          ))}
          {COLUMNS.map((column) =>
            GUESSES.map((_, i) => (
              <GuessWord
                key={`${column.title}${i}`}
                progress={progress}
                index={i}
                x={column.x}
              />
            )),
          )}
          <Shown progress={progress} from={0.5} to={0.58} x={1.4} y={15.2}>
            One address exists
          </Shown>
          <Shown progress={progress} from={0.82} to={0.9} x={14.6} y={15.2}>
            All accepted, none confirmed
          </Shown>
        </>
      }
    >
      {COLUMNS.map((column) =>
        GUESSES.map((_, i) => (
          <Guess
            key={`${column.title}${i}`}
            progress={progress}
            index={i}
            x={column.x}
            catchAll={column.catchAll}
          />
        )),
      )}
      <motion.path
        d="M13.8 3.4V16.6"
        stroke={GREY}
        strokeWidth={LINE}
        strokeOpacity={0.5}
        style={{ opacity: named }}
      />
    </Plate>
  );
}

/* ---- Two answers, one person ------------------------------------------- */

/* Five providers are asked for the same person's personal email. Three
   return one Gmail address, two return an older Yahoo address. A bracket
   gathers each group, and both groups lead to the same person: the
   answers disagree, and both are hers. */
const REPLIES = [
  { text: "maya.lopez@gmail.com", y: 2.6, group: 0 },
  { text: "maya.lopez@gmail.com", y: 5, group: 0 },
  { text: "maya.lopez@gmail.com", y: 7.4, group: 0 },
  { text: "mlopez88@yahoo.com", y: 11.4, group: 1 },
  { text: "mlopez88@yahoo.com", y: 13.8, group: 1 },
];
const REPLY = { x: 1.2, width: 12.4, height: 1.8 };
const GATHER = REPLY.x + REPLY.width + 1;
const HER = { x: 18.6, y: 7.8, width: 8, height: 3.4 };

export function TwoAddresses({ progress }: Drawn) {
  const gathered = useAppear(progress, 0.42, 0.52);
  const her = useAppear(progress, 0.56, 0.64);
  const both = useAppear(progress, 0.82, 0.9);
  const groups = [0, 1].map((group) => {
    const ys = REPLIES.filter((r) => r.group === group).map((r) => r.y + REPLY.height / 2);
    return { top: ys[0], bottom: ys[ys.length - 1], mid: (ys[0] + ys[ys.length - 1]) / 2, count: ys.length };
  });
  return (
    <Plate
      over={
        <>
          {REPLIES.map((reply, i) => (
            <Shown
              key={i}
              progress={progress}
              from={0.04 + i * 0.07}
              to={0.1 + i * 0.07}
              x={REPLY.x + 0.6}
              y={reply.y + 0.62}
            >
              {reply.text}
            </Shown>
          ))}
          <Shown progress={progress} from={0.56} to={0.64} x={HER.x + HER.width / 2} y={HER.y + 0.9} centred>
            Maya Lopez
          </Shown>
          <Shown progress={progress} from={0.6} to={0.68} x={HER.x + HER.width / 2} y={HER.y + 2.1} centred>
            one person
          </Shown>
          <Shown progress={progress} from={0.82} to={0.9} x={HER.x + HER.width / 2} y={HER.y + HER.height + 1.2} centred>
            both addresses are hers
          </Shown>
        </>
      }
    >
      {REPLIES.map((reply, i) => (
        <Card
          key={i}
          progress={progress}
          at={0.04 + i * 0.07}
          x={REPLY.x}
          y={reply.y}
          width={REPLY.width}
          height={REPLY.height}
        />
      ))}
      <motion.path
        d={
          REPLIES.map(
            (reply) => `M${REPLY.x + REPLY.width} ${reply.y + REPLY.height / 2}H${GATHER}`,
          ).join("") + groups.map((g) => `M${GATHER} ${g.top}V${g.bottom}`).join("")
        }
        {...line}
        style={{ opacity: gathered }}
      />
      <motion.rect
        x={HER.x}
        y={HER.y}
        width={HER.width}
        height={HER.height}
        fill="#fff"
        {...line}
        style={{ opacity: her }}
      />
      {groups.map((g, i) => (
        <Arrow
          key={i}
          progress={progress}
          start={0.66 + i * 0.06}
          end={0.76 + i * 0.06}
          x1={GATHER + 0.2}
          y1={g.mid}
          x2={HER.x - 0.2}
          y2={HER.y + HER.height / 2 + (i === 0 ? -0.6 : 0.6)}
        />
      ))}
    </Plate>
  );
}
