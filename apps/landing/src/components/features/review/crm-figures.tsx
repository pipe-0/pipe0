import { motion, useTransform } from "motion/react";
import {
  ease,
  INK,
  LINE,
  Plate,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import { Word } from "./kit";
import type { Drawn } from "./passage";

/**
 * The figures of the posts on enriching a CRM (/blog/hubspot-data-enrichment,
 * /blog/salesforce-data-enrichment),
 * drawn on blueprint paper like the reviews' figures. They play once.
 */

const line = { stroke: INK, strokeWidth: LINE };

/* ---- A new contact, filled and passed on ------------------------------ */

/* A CRM table holds three filled contacts. A fourth arrives with only a
   name. A record leaves it for the providers and comes back, and the
   contact's email and mobile fill in. Then it goes on to a sequence, which
   takes it in. One place finds the data and moves it. */
const TABLE = { x: 2, y: 4.5, name: 5, cell: 2.6, row: 2.2 };
const ROWS = 4;
const RIGHT = TABLE.x + TABLE.name + 2 * TABLE.cell;
const PROVIDERS = { x: 19, y: 4.5, w: 6, h: 3 };
const SEQUENCE = { x: 19, y: 12.5, w: 6, h: 3 };
const NEW = TABLE.y + (ROWS - 1) * TABLE.row;

function Row({ index, progress }: Drawn & { index: number }) {
  const fresh = index === ROWS - 1;
  const arrived = useAppear(progress, fresh ? 0.06 : 0, fresh ? 0.14 : 0.01);
  const filled = useAppear(progress, fresh ? 0.52 : 0, fresh ? 0.58 : 0.01);
  const y = TABLE.y + index * TABLE.row;
  return (
    <motion.g style={{ opacity: arrived }}>
      <rect
        x={TABLE.x}
        y={y}
        width={TABLE.name + 2 * TABLE.cell}
        height={TABLE.row}
        fill="#fff"
        {...line}
      />
      <path
        d={`M${TABLE.x + TABLE.name} ${y}V${y + TABLE.row}M${TABLE.x + TABLE.name + TABLE.cell} ${y}V${y + TABLE.row}`}
        {...line}
      />
      {/* The name, always there. */}
      <rect
        x={TABLE.x + 0.6}
        y={y + 0.8}
        width={TABLE.name - 1.6}
        height={0.6}
        fill={INK}
        fillOpacity={0.5}
      />
      {/* Email and mobile: there for the old rows, filled for the new one. */}
      {[0, 1].map((c) => (
        <motion.rect
          key={c}
          x={TABLE.x + TABLE.name + c * TABLE.cell + 0.5}
          y={y + 0.8}
          width={TABLE.cell - 1}
          height={0.6}
          fill={INK}
          fillOpacity={0.3}
          style={{ opacity: filled }}
        />
      ))}
    </motion.g>
  );
}

/** A record travelling from the new row to a box and, if `back`, home. */
function Trip({
  progress,
  to,
  from,
  until,
  back,
}: Drawn & { to: { x: number; y: number; h: number }; from: number; until: number; back?: boolean }) {
  const ty = to.y + to.h / 2;
  const sy = NEW + TABLE.row / 2;
  const where = (p: number) => {
    const t = span(p, from, until);
    const k = back ? (t < 0.5 ? ease(t * 2) : ease((1 - t) * 2)) : ease(t);
    return k;
  };
  const cx = useTransform(progress, (p) => RIGHT + (to.x - RIGHT) * where(p));
  const cy = useTransform(progress, (p) => sy + (ty - sy) * where(p));
  const opacity = useTransform(progress, (p) =>
    p > from && p < until ? 1 : 0,
  );
  return <motion.circle cx={cx} cy={cy} r={0.42} fill={INK} style={{ opacity }} />;
}

export function Roundtrip({ progress }: Drawn) {
  const taken = useAppear(progress, 0.84, 0.9);
  const routes = useAppear(progress, 0.14, 0.2);
  const sy = NEW + TABLE.row / 2;
  return (
    <Plate
      over={
        <>
          <Word x={TABLE.x} y={TABLE.y - 1.9}>
            CRM
          </Word>
          <Word x={PROVIDERS.x} y={PROVIDERS.y - 1.9}>
            Providers
          </Word>
          <Word x={SEQUENCE.x} y={SEQUENCE.y - 1.9}>
            Sequence
          </Word>
        </>
      }
    >
      {Array.from({ length: ROWS }, (_, i) => (
        <Row key={i} index={i} progress={progress} />
      ))}
      <motion.path
        d={`M${RIGHT} ${sy}L${PROVIDERS.x} ${PROVIDERS.y + PROVIDERS.h / 2}M${RIGHT} ${sy}L${SEQUENCE.x} ${SEQUENCE.y + SEQUENCE.h / 2}`}
        stroke={INK}
        strokeOpacity={0.35}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={{ opacity: routes }}
      />
      {/* Three providers in one box. */}
      <rect
        x={PROVIDERS.x}
        y={PROVIDERS.y}
        width={PROVIDERS.w}
        height={PROVIDERS.h}
        fill="#fff"
        {...line}
      />
      <path
        d={`M${PROVIDERS.x + 2} ${PROVIDERS.y}V${PROVIDERS.y + PROVIDERS.h}M${PROVIDERS.x + 4} ${PROVIDERS.y}V${PROVIDERS.y + PROVIDERS.h}`}
        {...line}
      />
      <rect
        x={SEQUENCE.x}
        y={SEQUENCE.y}
        width={SEQUENCE.w}
        height={SEQUENCE.h}
        fill="#fff"
        {...line}
      />
      <motion.rect
        x={SEQUENCE.x + 0.6}
        y={SEQUENCE.y + 1.2}
        width={SEQUENCE.w - 1.2}
        height={0.6}
        fill={INK}
        fillOpacity={0.3}
        style={{ opacity: taken }}
      />
      <Trip progress={progress} to={PROVIDERS} from={0.2} until={0.54} back />
      <Trip progress={progress} to={SEQUENCE} from={0.62} until={0.86} />
    </Plate>
  );
}
