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
 * A website's technologies over the years, as a tech stack lookup with
 * detection dates sees them: each tool a bar from the date it was first
 * seen to the date it was last seen. Drawn for the BuiltWith API post
 * (/blog/builtwith-api). The store and its dates are an invented example,
 * shaped like what our BuiltWith test found (a store that moved from
 * Magento to Shopify), not data. Plays once.
 */

const YEARS = { from: 2014, to: 2027, x: 8, width: 18 };
const yearX = (year: number) =>
  YEARS.x + ((year - YEARS.from) / (YEARS.to - YEARS.from)) * YEARS.width;
const NOW = 2026.9;
const AXIS = 16.4;

/* Live tools are ink; tools the site dropped turn grey once the sweep
   passes their last sighting. */
const TOOLS = [
  { name: "Magento", first: 2015.3, last: 2020.4, y: 3.6 },
  { name: "Hotjar", first: 2016.8, last: 2023.5, y: 6.6 },
  { name: "Shopify", first: 2020.2, last: NOW, y: 9.6 },
  { name: "Klarna", first: 2022.6, last: NOW, y: 12.6 },
];

/* The sweep: a line that walks from the first year to today. */
const SWEEP = { start: 0.06, end: 0.7 };
const sweepYear = (p: number) =>
  YEARS.from + (NOW - YEARS.from) * ease(span(p, SWEEP.start, SWEEP.end));

function Tool({
  progress,
  first,
  last,
  y,
}: Drawn & { first: number; last: number; y: number }) {
  const width = useTransform(progress, (p) => {
    const at = Math.min(sweepYear(p), last);
    return Math.max(0, yearX(at) - yearX(first));
  });
  /* A dropped tool fades to grey a beat after the sweep leaves it. */
  const dropped = last < NOW;
  const fade = useTransform(progress, (p) =>
    dropped && sweepYear(p) > last + 0.6 ? 0.35 : 0.85,
  );
  return (
    <motion.rect
      x={yearX(first)}
      y={y}
      width={width}
      height={0.8}
      fill={INK}
      style={{ fillOpacity: fade }}
    />
  );
}

/** A word that appears at `at`. */
function Said({
  progress,
  at,
  x,
  y,
  centred,
  children,
}: Drawn & {
  at: number;
  x: number;
  y: number;
  centred?: boolean;
  children: string;
}) {
  const opacity = useAppear(progress, at, at + 0.08);
  return (
    <Word x={x} y={y} centred={centred} style={{ opacity }}>
      {children}
    </Word>
  );
}

export function History({ progress }: Drawn) {
  const shown = useAppear(progress, 0, 0.06);
  const sweepX = useTransform(progress, (p) => yearX(sweepYear(p)));
  const sweeping = useTransform(progress, (p) =>
    p > SWEEP.start && p < SWEEP.end + 0.04 ? 1 : 0,
  );
  const marks = useAppear(progress, 0.74, 0.82);
  const magento = TOOLS[0];
  return (
    <Plate
      over={
        <>
          {TOOLS.map((tool) => (
            <Word
              key={tool.name}
              x={1}
              y={tool.y - 0.15}
              style={{ opacity: shown }}
            >
              {tool.name}
            </Word>
          ))}
          {[2015, 2020, 2025].map((year) => (
            <Word
              key={year}
              x={yearX(year)}
              y={AXIS + 0.8}
              centred
              style={{ opacity: shown }}
            >
              {String(year)}
            </Word>
          ))}
          <Said
            progress={progress}
            at={0.74}
            x={yearX(magento.first)}
            y={magento.y - 1.5}
            centred
          >
            first seen
          </Said>
          <Said
            progress={progress}
            at={0.8}
            x={yearX(magento.last)}
            y={magento.y - 1.5}
            centred
          >
            last seen
          </Said>
          <Said
            progress={progress}
            at={0.86}
            x={yearX(NOW) - 0.2}
            y={1.4}
            centred
          >
            today
          </Said>
        </>
      }
    >
      <motion.g style={{ opacity: shown }}>
        <path
          d={`M${YEARS.x} ${AXIS}H${YEARS.x + YEARS.width}`}
          stroke={INK}
          strokeWidth={LINE}
        />
        {[2015, 2020, 2025].map((year) => (
          <path
            key={year}
            d={`M${yearX(year)} ${AXIS - 0.4}V${AXIS + 0.4}`}
            stroke={INK}
            strokeWidth={LINE}
          />
        ))}
        {TOOLS.map((tool) => (
          <path
            key={tool.name}
            d={`M${YEARS.x} ${tool.y + 0.4}H${YEARS.x + YEARS.width}`}
            stroke={GREY}
            strokeWidth={LINE}
            strokeOpacity={0.4}
          />
        ))}
      </motion.g>
      {TOOLS.map((tool) => (
        <Tool
          key={tool.name}
          progress={progress}
          first={tool.first}
          last={tool.last}
          y={tool.y}
        />
      ))}
      {/* The sweep, walking the years. */}
      <motion.line
        x1={sweepX}
        x2={sweepX}
        y1={2.4}
        y2={AXIS}
        stroke={INK}
        strokeWidth={LINE}
        style={{ opacity: sweeping }}
      />
      {/* Today, where the sweep stops. */}
      <motion.path
        d={`M${yearX(NOW)} 2.4V${AXIS}`}
        stroke={INK}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={{ opacity: marks }}
      />
      {/* Magento's two dates. */}
      <motion.g style={{ opacity: marks }}>
        {[magento.first, magento.last].map((year) => (
          <path
            key={year}
            d={`M${yearX(year)} ${magento.y - 0.4}V${magento.y + 1.2}`}
            stroke={INK}
            strokeWidth={LINE}
          />
        ))}
      </motion.g>
    </Plate>
  );
}
