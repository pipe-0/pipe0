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
 * The figures of the posts on finding contact data from a LinkedIn profile
 * (/blog/find-email-from-linkedin, /blog/linkedin-phone-number-finder),
 * drawn in cells on a sheet of blueprint paper like the reviews' figures.
 * They play once.
 *
 * The address in `Agreement` is an invented example of how agreement
 * between providers is read, not data.
 */

const line = { stroke: INK, strokeWidth: LINE };

/* ---- Five providers answer for one person ----------------------------- */

/* Five providers are asked for the same person's work email. The answers
   land one under the other. Four are the same address: a bracket gathers
   them. The fifth is a different address: it greys out on its own. */
const CARD = { x: 1.6, width: 14, height: 1.8 };
const ANSWERS = [
  { text: "maya.lopez@northwind.com", y: 3 },
  { text: "maya.lopez@northwind.com", y: 5.6 },
  { text: "maya.lopez@northwind.com", y: 8.2 },
  { text: "maya.lopez@northwind.com", y: 10.8 },
  { text: "mlopez@northwind.com", y: 14.4, odd: true },
];
const BRACKET = CARD.x + CARD.width + 1.2;

function Answer({
  progress,
  index,
  text,
  y,
  odd,
}: Drawn & { index: number; text: string; y: number; odd?: boolean }) {
  const shown = useAppear(progress, 0.04 + index * 0.07, 0.1 + index * 0.07);
  const doubted = useAppear(progress, 0.66, 0.78);
  return (
    <>
      <motion.rect
        x={CARD.x}
        y={y}
        width={CARD.width}
        height={CARD.height}
        fill="#fff"
        {...line}
        style={{ opacity: shown }}
      />
      {odd && (
        <motion.rect
          x={CARD.x}
          y={y}
          width={CARD.width}
          height={CARD.height}
          fill="#fff"
          stroke={GREY}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.25"
          style={{ opacity: doubted }}
        />
      )}
    </>
  );
}

function Address({
  progress,
  index,
  text,
  y,
  odd,
}: Drawn & { index: number; text: string; y: number; odd?: boolean }) {
  const shown = useAppear(progress, 0.04 + index * 0.07, 0.1 + index * 0.07);
  const doubted = useAppear(progress, 0.66, 0.78);
  return (
    <>
      <Word x={CARD.x + 0.6} y={y + 0.62} style={{ opacity: shown }}>
        {text}
      </Word>
      {odd && (
        <Word x={BRACKET + 0.2} y={y + 0.62} style={{ opacity: doubted }}>
          1 differs
        </Word>
      )}
    </>
  );
}

export function Agreement({ progress }: Drawn) {
  const gathered = useAppear(progress, 0.44, 0.58);
  const agreeing = ANSWERS.filter((answer) => !answer.odd);
  const top = agreeing[0].y + CARD.height / 2;
  const bottom = agreeing[agreeing.length - 1].y + CARD.height / 2;
  return (
    <Plate
      over={
        <>
          {ANSWERS.map((answer, i) => (
            <Address key={i} progress={progress} index={i} {...answer} />
          ))}
          <Word
            x={BRACKET + 1}
            y={(top + bottom) / 2 - 0.4}
            style={{ opacity: gathered }}
          >
            4 agree
          </Word>
        </>
      }
    >
      {ANSWERS.map((answer, i) => (
        <Answer key={i} progress={progress} index={i} {...answer} />
      ))}
      {/* The bracket: a short line from each agreeing answer to one
          upright. */}
      <motion.path
        d={
          agreeing
            .map(
              (answer) =>
                `M${CARD.x + CARD.width} ${answer.y + CARD.height / 2}H${BRACKET}`,
            )
            .join("") + `M${BRACKET} ${top}V${bottom}`
        }
        {...line}
        style={{ opacity: gathered }}
      />
    </Plate>
  );
}

/* ---- Who keeps the scraper running ------------------------------------ */

/* Two lanes carry LinkedIn records to you, left to right. On the top lane,
   a scraper: a third of the way in, LinkedIn changes its page, the lane
   cracks and nothing arrives until another scraper is found, which routes
   around the crack. On the bottom lane, a managed provider: the records
   keep coming the whole time. Used in /blog/linkedin-mcp. */
const LANE = { from: 2, to: 25, scraper: 6.5, managed: 14.5 };
const CRACK = { x: 12, up: 2.4, from: 0.34, fixed: 0.7 };
const DOTS = 5;
const LAPS = 3;

/** How far above the lane a record rides at `x` once the detour is in. */
const detour = (x: number) => {
  const climb = 0.6;
  const left = CRACK.x - 1.6;
  const right = CRACK.x + 1.6;
  if (x < left || x > right) return 0;
  if (x < left + climb) return (CRACK.up * (x - left)) / climb;
  if (x > right - climb) return (CRACK.up * (right - x)) / climb;
  return CRACK.up;
};

const along = (p: number, i: number) =>
  LANE.from + ((p * LAPS + i / DOTS) % 1) * (LANE.to - LANE.from);

function Record({
  progress,
  index,
  y,
  scraper,
}: Drawn & { index: number; y: number; scraper?: boolean }) {
  const x = useTransform(progress, (p) => along(p, index));
  const cy = useTransform(progress, (p) =>
    scraper && p >= CRACK.fixed ? y - detour(along(p, index)) : y,
  );
  const opacity = useTransform(progress, (p) => {
    const at = along(p, index);
    // Nothing gets past the crack while the scraper is broken.
    if (scraper && p >= CRACK.from && p < CRACK.fixed && at > CRACK.x - 0.6)
      return 0;
    return 1;
  });
  return <motion.circle cx={x} cy={cy} r={0.42} fill={INK} style={{ opacity }} />;
}

export function Upkeep({ progress }: Drawn) {
  const cracked = useTransform(progress, (p) =>
    p < CRACK.fixed ? ease(span(p, CRACK.from, CRACK.from + 0.06)) : 1,
  );
  const broken = useTransform(progress, (p) =>
    p < CRACK.fixed
      ? ease(span(p, CRACK.from, CRACK.from + 0.06))
      : 1 - ease(span(p, CRACK.fixed, CRACK.fixed + 0.06)),
  );
  const routed = useAppear(progress, CRACK.fixed, CRACK.fixed + 0.06);
  const y = LANE.scraper;
  const left = CRACK.x - 1.6;
  const right = CRACK.x + 1.6;
  return (
    <Plate
      over={
        <>
          <Word x={LANE.from} y={y - 2.4}>
            Scraper
          </Word>
          <Word x={LANE.from} y={LANE.managed - 2.4}>
            Managed provider
          </Word>
          <Word x={CRACK.x} y={y + 1} centred style={{ opacity: broken }}>
            page changed
          </Word>
          <Word
            x={CRACK.x}
            y={y - CRACK.up - 1.9}
            centred
            style={{ opacity: routed }}
          >
            another scraper
          </Word>
        </>
      }
    >
      {[LANE.scraper, LANE.managed].map((laneY) => (
        <g key={laneY}>
          <path d={`M${LANE.from} ${laneY}H${LANE.to}`} {...line} />
          <rect
            x={LANE.to}
            y={laneY - 1}
            width={2}
            height={2}
            fill="#fff"
            {...line}
          />
        </g>
      ))}
      {/* The crack: the lane is cut, and stays cut once routed around. */}
      <motion.rect
        x={CRACK.x - 0.6}
        y={y - 0.5}
        width={1.2}
        height={1}
        fill="var(--well)"
        style={{ opacity: cracked }}
      />
      <motion.path
        d={`M${CRACK.x - 0.6} ${y - 0.6}l0.3 0.6l-0.3 0.6M${CRACK.x + 0.6} ${y - 0.6}l-0.3 0.6l0.3 0.6`}
        stroke={GREY}
        strokeWidth={LINE}
        style={{ opacity: cracked }}
      />
      <motion.path
        d={`M${left} ${y}L${left + 0.6} ${y - CRACK.up}H${right - 0.6}L${right} ${y}`}
        {...line}
        style={{ opacity: routed }}
      />
      {Array.from({ length: DOTS }, (_, i) => (
        <Record key={`s${i}`} progress={progress} index={i} y={y} scraper />
      ))}
      {Array.from({ length: DOTS }, (_, i) => (
        <Record key={`m${i}`} progress={progress} index={i} y={LANE.managed} />
      ))}
    </Plate>
  );
}
