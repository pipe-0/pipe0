import { motion, useTransform } from "motion/react";
import { pinAt, Sheet, STEP, type Drawn } from "@/components/charts/drafting";
import {
  ease,
  GREY,
  INDIGO,
  INK,
  LINE,
  span,
  useAppear,
} from "@/components/features/compare/blueprint";
import { radius } from "@/components/grid";
import { Portrait } from "@/components/landing/portrait";
import { cn } from "@/lib/utils";

/**
 * The two figures on /enrichment-api. Quiet ones: small and pale, on paper
 * that fades out around them (`Sheet faded`, components/charts/drafting.tsx).
 */

/** Something laid over a sheet, centred on its place. */
const centred = "absolute -translate-x-1/2 -translate-y-1/2";

/* ---- Search finds records, pipes add properties ------------------------ */

/* One list. First the people, then what is known about them, a column at a
   time. A row is two cells high and a column eight wide, on the paper's
   stronger lines. */

const LIST = { w: 44, h: 22, x: 6, y: 6, col: 8, row: 2 };
const FACES = [0, 1, 2, 4, 6];
const COLUMNS = ["Email", "Mobile", "Company"];
/** How long the bar in a cell is: uneven, and the same every time. */
const uneven = (c: number, r: number) => {
  const v = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
  return 0.45 + 0.4 * (v - Math.floor(v));
};
const found = (r: number) => 0.06 + r * 0.05;
const added = (c: number) => 0.44 + (c - 1) * 0.17;

function Found({ progress, r }: Drawn & { r: number }) {
  const opacity = useAppear(progress, found(r), found(r) + 0.1);
  const y = LIST.y + r * LIST.row;
  return (
    <motion.g style={{ opacity }}>
      <rect x={LIST.x} y={y} width={LIST.col} height={LIST.row} fill="#fff" />
      <rect
        x={LIST.x + 2.4}
        y={y + 0.8}
        width={4.6 * uneven(0, r)}
        height={0.4}
        rx={0.2}
        fill={INK}
        fillOpacity={0.75}
      />
    </motion.g>
  );
}

function Seen({ progress, r }: Drawn & { r: number }) {
  const opacity = useAppear(progress, found(r), found(r) + 0.1);
  return (
    <motion.span
      className={centred}
      style={{
        ...pinAt(LIST.x + 1.3, LIST.y + r * LIST.row + 1, LIST.w, LIST.h),
        width: `${(1.3 / LIST.w) * 100}%`,
        opacity,
      }}
    >
      <Portrait face={FACES[r]} />
    </motion.span>
  );
}

function Property({ progress, c }: Drawn & { c: number }) {
  const opacity = useAppear(progress, added(c), added(c) + 0.14);
  const x = useTransform(
    progress,
    (p) => 1.5 * (1 - ease(span(p, added(c), added(c) + 0.16))),
  );
  return (
    <motion.g style={{ opacity, x }}>
      <rect
        x={LIST.x + c * LIST.col}
        y={LIST.y}
        width={LIST.col}
        height={FACES.length * LIST.row}
        fill={INDIGO}
        fillOpacity={0.07}
      />
      {FACES.map((_, r) => (
        <rect
          key={r}
          x={LIST.x + c * LIST.col + 1}
          y={LIST.y + r * LIST.row + 0.8}
          width={6 * uneven(c, r)}
          height={0.4}
          rx={0.2}
          fill={INDIGO}
          fillOpacity={0.8}
        />
      ))}
    </motion.g>
  );
}

export function TwoIdeas({ className }: { className?: string }) {
  return (
    <Sheet
      faded
      w={LIST.w}
      h={LIST.h}
      seconds={4.5}
      className={className}
      words={["Person", ...COLUMNS].map((name, c): [string, number, number] => [
        name,
        LIST.x + c * LIST.col + (c ? 1 : 0.6),
        LIST.y - 1.5,
      ])}
      shows="A list builds up. First a search fills it with people, one per row. Then pipes add columns to every row: an email, a mobile number, a company."
      over={(progress) =>
        FACES.map((face, r) => <Seen key={face} progress={progress} r={r} />)
      }
    >
      {(progress) => (
        <>
          {FACES.map((face, r) => (
            <Found key={face} progress={progress} r={r} />
          ))}
          {COLUMNS.map((name, i) => (
            <Property key={name} progress={progress} c={i + 1} />
          ))}
          {/* The list's own lines, on the paper's. */}
          <path
            d={Array.from(
              { length: FACES.length + 1 },
              (_, r) => `M${LIST.x} ${LIST.y + r * LIST.row}h${LIST.col * 4}`,
            ).join("")}
            stroke={GREY}
            strokeOpacity={0.4}
            strokeWidth={LINE}
          />
        </>
      )}
    </Sheet>
  );
}

/* ---- Records in, records out ------------------------------------------- */

/* One record, on one line, through pipe0. It goes in with a person on it and
   comes out with everything that was asked for. Nothing else is there. */

const PASS = { w: 48, h: 12, y: 6 };
/** Where each thing starts, in cells: all of them on the stronger lines. */
const IN = 6;
const ENGINE = 22;
const OUT = 30;
const wide = (cells: number) => `${(cells / PASS.w) * 100}%`;
const tall = `${(STEP / PASS.h) * 100}%`;
/** A record: a card on the line, four cells high. */
const record = cn(
  "absolute flex -translate-y-1/2 items-center border border-[var(--rule-strong)] bg-background",
  radius.control,
);

function Through({ progress }: Drawn) {
  const { w, h, y } = PASS;
  // Into the engine, and gone; then out of it on the other side.
  const left = useTransform(progress, (p) =>
    wide(IN + (ENGINE - IN) * ease(span(p, 0.08, 0.5))),
  );
  const gone = useTransform(progress, (p) => 1 - span(p, 0.42, 0.48));
  const out = useTransform(progress, (p) =>
    wide(ENGINE + 2 + (OUT - ENGINE - 2) * ease(span(p, 0.52, 0.95))),
  );
  const there = useTransform(progress, (p) => span(p, 0.54, 0.62));
  const { top } = pinAt(0, y, w, h);
  return (
    <>
      {/* It stays where it came from; what goes in is a copy. */}
      <span
        className={cn(record, "justify-center")}
        style={{ left: wide(IN), top, width: wide(STEP), height: tall }}
      >
        <Portrait face={1} className="w-[46%]" />
      </span>
      <motion.span
        className={cn(record, "justify-center")}
        style={{ left, top, width: wide(STEP), height: tall, opacity: gone }}
      >
        <Portrait face={1} className="w-[46%]" />
      </motion.span>
      <motion.span
        className={cn(record, "gap-[6%] px-[2.6%]")}
        style={{ left: out, top, width: wide(12), height: tall, opacity: there }}
      >
        <Portrait face={1} className="w-[15.5%] shrink-0" />
        {[0.9, 0.7, 1].map((size, i) => (
          <span
            key={i}
            className="h-[10%] rounded-full bg-primary"
            style={{ width: `${size * 19}%`, opacity: 0.85 - i * 0.2 }}
          />
        ))}
      </motion.span>
    </>
  );
}

export function InAndOut({ className }: { className?: string }) {
  const { w, h, y } = PASS;
  return (
    <Sheet
      faded
      w={w}
      h={h}
      seconds={3}
      className={className}
      shows="A record with one property goes into pipe0 on the left and comes out on the right with four. Nothing stays inside."
      over={(progress) => (
        <>
          <Through progress={progress} />
          <span
            className={cn(
              record,
              radius.card,
              "aspect-square justify-center",
            )}
            style={{ ...pinAt(ENGINE, y, w, h), width: wide(STEP) }}
          >
            <img
              src="/logo-small-light.svg"
              alt=""
              width={50}
              height={50}
              className="w-[62%]"
            />
          </span>
        </>
      )}
    >
      {() => (
        <path
          d={`M2 ${y}H${w - 2}`}
          stroke={GREY}
          strokeOpacity={0.45}
          strokeWidth={LINE}
        />
      )}
    </Sheet>
  );
}
