import { motion, useTransform } from "motion/react";
import {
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
 * Drawn for the reviews of LinkedIn data APIs and the post on them: what a
 * scrape of a public profile gives you.
 *
 * A profile page stands on the left: a photo, a name, a headline, three
 * roles, each with its company's square. A line reads it from top to
 * bottom, and a record on the right fills a field at a time as the line
 * passes what the field is read from. The last field, the employer's
 * domain, is not on the page, so it stays open.
 *
 * With `data={{ joined: true }}` a second source, a stack of records, comes
 * in after the read and fills the domain: what a provider that joins the
 * page to company data of its own returns.
 */

const PAGE = { x: 3, y: 3, w: 9, h: 14 };
const RECORD = { x: 15.5, w: 9.5, h: 1.5, step: 2.3, y: 4 };
/** The record's fields, and where on the page each is read from. */
const FIELDS = [
  { label: "Name", from: 4.6 },
  { label: "Headline", from: 5.9 },
  { label: "Job title", from: 8.6 },
  { label: "Employer", from: 9.3 },
  { label: "Employer domain", from: null },
];
const ROLES = [8.4, 11.1, 13.8];
const READ = { from: 0.06, to: 0.62 };
/** When the read line passes a point on the page. */
const passes = (y: number) =>
  READ.from + ((y - PAGE.y) / PAGE.h) * (READ.to - READ.from);
const JOIN = 0.7;

function Field({
  progress,
  index,
  joined,
}: Drawn & { index: number; joined: boolean }) {
  const field = FIELDS[index];
  const y = RECORD.y + index * RECORD.step;
  const at = field.from === null ? (joined ? JOIN + 0.08 : 2) : passes(field.from);
  const filled = useAppear(progress, at, at + 0.06);
  const open = field.from === null;
  return (
    <>
      <rect
        x={RECORD.x}
        y={y}
        width={RECORD.w}
        height={RECORD.h}
        fill="#fff"
        stroke={open ? GREY : INK}
        strokeWidth={LINE}
        strokeDasharray={open ? "0.2 0.2" : undefined}
      />
      <motion.g style={{ opacity: filled }}>
        <rect
          x={RECORD.x}
          y={y}
          width={RECORD.w}
          height={RECORD.h}
          fill={INK}
          fillOpacity={0.1}
          stroke={INK}
          strokeWidth={LINE}
        />
        <path
          d={`M${RECORD.x + 5.4} ${y + RECORD.h / 2}h${[3, 2.4, 2.8, 2.2, 3.1][index]}`}
          stroke={INK}
          strokeWidth={LINE * 1.6}
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
}

/* The second source: a short stack of records, under the record. It comes
   in after the read, and a line runs from it into the domain's field. */
function Source({ progress }: Drawn) {
  const here = useAppear(progress, JOIN - 0.06, JOIN);
  const drawn = useTransform(progress, (p) => span(p, JOIN, JOIN + 0.08));
  const x = RECORD.x + RECORD.w - 2.4;
  const top = RECORD.y + 4 * RECORD.step + RECORD.h;
  return (
    <motion.g style={{ opacity: here }}>
      {[0, 0.55, 1.1].map((dy) => (
        <rect
          key={dy}
          x={x}
          y={top + 1.4 + dy}
          width={2.4}
          height={0.45}
          rx={0.08}
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
      ))}
      <motion.path
        d={`M${x + 1.2} ${top + 1.4}V${top}`}
        stroke={INK}
        strokeWidth={LINE}
        style={{ pathLength: drawn }}
      />
    </motion.g>
  );
}

export function Scrape({
  progress,
  data,
}: Drawn & { data?: unknown }) {
  const joined = Boolean((data as { joined?: boolean } | undefined)?.joined);
  const line = useTransform(
    progress,
    (p) => PAGE.h * span(p, READ.from, READ.to),
  );
  const reading = useTransform(
    progress,
    (p) => span(p, READ.from - 0.02, READ.from) * (1 - span(p, READ.to, READ.to + 0.05)),
  );
  return (
    <Plate
      over={FIELDS.map((field, index) => (
        <Word
          key={field.label}
          x={RECORD.x + 0.5}
          y={RECORD.y + index * RECORD.step + 0.42}
        >
          {field.label}
        </Word>
      ))}
    >
      {/* The public profile page. */}
      <rect
        x={PAGE.x}
        y={PAGE.y}
        width={PAGE.w}
        height={PAGE.h}
        fill="#fff"
        stroke={INK}
        strokeWidth={LINE}
      />
      <circle
        cx={PAGE.x + 1.6}
        cy={PAGE.y + 1.9}
        r={0.9}
        stroke={INK}
        strokeWidth={LINE}
      />
      <path
        d={`M${PAGE.x + 3} ${PAGE.y + 1.6}h4.6M${PAGE.x + 3} ${PAGE.y + 2.9}h3.4`}
        stroke={INK}
        strokeWidth={LINE * 1.4}
        strokeLinecap="round"
      />
      <path
        d={`M${PAGE.x + 0.7} ${PAGE.y + 4.2}h${PAGE.w - 1.4}`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {ROLES.map((y) => (
        <g key={y}>
          <rect
            x={PAGE.x + 0.8}
            y={y}
            width={1.2}
            height={1.2}
            rx={0.15}
            stroke={INK}
            strokeWidth={LINE}
          />
          <path
            d={`M${PAGE.x + 2.6} ${y + 0.25}h4.4M${PAGE.x + 2.6} ${y + 0.95}h3`}
            stroke={GREY}
            strokeWidth={LINE * 1.2}
            strokeLinecap="round"
          />
        </g>
      ))}
      <motion.path
        d={`M${PAGE.x} ${PAGE.y}h${PAGE.w}`}
        stroke={INK}
        strokeWidth={LINE * 1.6}
        style={{ y: line, opacity: reading }}
      />
      {/* What is read goes across to the record. */}
      <path
        d={`M${PAGE.x + PAGE.w + 0.6} ${PAGE.y + PAGE.h / 2}h2.2`}
        stroke={GREY}
        strokeWidth={LINE}
        markerEnd="none"
      />
      <path
        d={`M${PAGE.x + PAGE.w + 2.3} ${PAGE.y + PAGE.h / 2 - 0.4}l0.5 0.4l-0.5 0.4`}
        stroke={GREY}
        strokeWidth={LINE}
      />
      {FIELDS.map((field, index) => (
        <Field
          key={field.label}
          progress={progress}
          index={index}
          joined={joined}
        />
      ))}
      {joined && <Source progress={progress} />}
    </Plate>
  );
}
