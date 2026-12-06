import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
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
 * The figures of the post on reselling pipe0 data
 * (/blog/resell-enrichment-data), drawn in cells on a sheet of blueprint
 * paper like the reviews' figures. They play once. pipe0 and its data are
 * indigo; everything else is ink.
 */

/** A line drawn on between `from` and `to`, hidden before it starts so
 *  its cap leaves no dot. */
function Stroke({
  progress,
  d,
  from,
  to,
  colour = INK,
}: Drawn & { d: string; from: number; to: number; colour?: string }) {
  const drawn = useTransform(progress, (p) => ease(span(p, from, to)));
  const opacity = useTransform(progress, (p) => (p < from ? 0 : 1));
  return (
    <motion.path
      d={d}
      stroke={colour}
      strokeWidth={LINE}
      style={{ pathLength: drawn, opacity }}
    />
  );
}

/** A card of the drawing: a white box with a hairline. */
function Card({
  x,
  y,
  width,
  height = 2,
  colour = INK,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  height?: number;
  colour?: string;
  opacity?: MotionValue<number>;
}) {
  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="#fff"
      stroke={colour}
      strokeWidth={LINE}
      style={opacity ? { opacity } : undefined}
    />
  );
}

/** A box that fills with pipe0's indigo once a result lands in it. */
function Store({
  x,
  y,
  width,
  filled,
}: {
  x: number;
  y: number;
  width: number;
  filled: MotionValue<number>;
}) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={width}
        height={2}
        fill="#fff"
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
      />
      <motion.rect
        x={x}
        y={y}
        width={width}
        height={2}
        fill={INDIGO}
        fillOpacity={0.14}
        stroke={INDIGO}
        strokeWidth={LINE}
        style={{ opacity: filled }}
      />
    </>
  );
}

/* ---- Two users, two lookups -------------------------------------------- */

/* Two end users of a customer's product, on the left. The product, in the
   middle, keeps a copy of each user's results. pipe0 on the right. User A
   asks; the request goes out to pipe0 and the answer lands in A's copy.
   User B asks for the same person. A dashed line from A's copy to B's,
   the shortcut, is crossed out. B's request goes out to pipe0 instead, and
   its answer lands in B's own copy. */
const PRODUCT = { x: 10, y: 2.5, width: 8, height: 15 };
const USER = { x: 1, width: 6.5 };
const STORE = { x: 11, width: 6 };
const PIPE0 = { x: 21.5, y: 9, width: 5 };

export function SharedCache({ progress }: Drawn) {
  const shown = useAppear(progress, 0, 0.08);
  const storedA = useAppear(progress, 0.36, 0.42);
  const reuse = useAppear(progress, 0.5, 0.58);
  const crossed = useAppear(progress, 0.6, 0.66);
  const storedB = useAppear(progress, 0.9, 0.96);
  return (
    <Plate
      over={
        <>
          <Word x={PRODUCT.x} y={0.9} style={{ opacity: shown }}>
            Your product
          </Word>
          <Word x={USER.x + 0.6} y={3.65} style={{ opacity: shown }}>
            End user A
          </Word>
          <Word x={USER.x + 0.6} y={15.65} style={{ opacity: shown }}>
            End user B
          </Word>
          <Word x={STORE.x + 0.6} y={6.65} style={{ opacity: shown }}>
            A's copy
          </Word>
          <Word x={STORE.x + 0.6} y={12.65} style={{ opacity: shown }}>
            B's copy
          </Word>
          <Word x={PIPE0.x + 0.6} y={PIPE0.y + 0.65} style={{ opacity: shown }}>
            pipe0
          </Word>
          <Word x={12.7} y={9.5} style={{ opacity: crossed }}>
            No reuse
          </Word>
        </>
      }
    >
      <motion.g style={{ opacity: shown }}>
        <rect
          x={PRODUCT.x}
          y={PRODUCT.y}
          width={PRODUCT.width}
          height={PRODUCT.height}
          stroke={INK}
          strokeWidth={LINE}
        />
        <Card x={USER.x} y={3} width={USER.width} />
        <Card x={USER.x} y={15} width={USER.width} />
        <Card x={PIPE0.x} y={PIPE0.y} width={PIPE0.width} colour={INDIGO} />
      </motion.g>
      <motion.g style={{ opacity: shown }}>
        <Store x={STORE.x} y={6} width={STORE.width} filled={storedA} />
        <Store x={STORE.x} y={12} width={STORE.width} filled={storedB} />
      </motion.g>

      {/* A asks, pipe0 answers, the answer is kept for A. */}
      <Stroke progress={progress} d="M7.5 4H10" from={0.08} to={0.14} />
      <Stroke
        progress={progress}
        d="M18 4H19.5V9.6H21.5"
        from={0.14}
        to={0.24}
      />
      <Stroke
        progress={progress}
        d="M21.5 9.6H19.5V7H17"
        from={0.26}
        to={0.36}
        colour={INDIGO}
      />

      {/* B asks for the same person. Answering from A's copy is the
          shortcut that is ruled out. */}
      <Stroke progress={progress} d="M7.5 16H10" from={0.44} to={0.5} />
      <motion.path
        d="M12 8V12"
        stroke={GREY}
        strokeWidth={LINE}
        strokeDasharray="0.3 0.25"
        style={{ opacity: reuse }}
      />
      <motion.path
        d="M11.4 9.4L12.6 10.6M12.6 9.4L11.4 10.6"
        stroke={INK}
        strokeWidth={LINE * 1.6}
        strokeLinecap="round"
        style={{ opacity: crossed }}
      />

      {/* B's own lookup, kept for B. */}
      <Stroke
        progress={progress}
        d="M18 16H19.5V10.4H21.5"
        from={0.68}
        to={0.78}
      />
      <Stroke
        progress={progress}
        d="M21.5 10.4H19.5V13H17"
        from={0.8}
        to={0.9}
        colour={INDIGO}
      />
    </Plate>
  );
}

/* ---- The limits travel with the data ----------------------------------- */

/* pipe0 on the left, a customer's API next to it, two of that customer's
   own customers, and two users of each. pipe0's data flows from step to
   step in indigo. Each box it reaches gets a small sheet of terms at its
   corner, the limits that came with the data. pipe0 carries one from the
   start: the limits are its own. */
const SOURCE = { x: 1, y: 9, width: 4.5 };
const API = { x: 7.5, y: 9, width: 6 };
const CUSTOMERS = [
  { x: 15.5, y: 4, width: 5.5 },
  { x: 15.5, y: 14, width: 5.5 },
];
const USERS = [2, 6, 12, 16].map((y) => ({ x: 23, y, width: 4.5 }));

/** A small sheet of terms at a box's top right corner. */
function Terms({
  box,
  shown,
}: {
  box: { x: number; y: number; width: number };
  shown: MotionValue<number>;
}) {
  const x = box.x + box.width - 1.3;
  const y = box.y - 0.6;
  return (
    <motion.g style={{ opacity: shown }}>
      <rect
        x={x}
        y={y}
        width={0.9}
        height={1.15}
        fill="#fff"
        stroke={INDIGO}
        strokeWidth={LINE}
      />
      <path
        d={`M${x + 0.2} ${y + 0.35}H${x + 0.7}M${x + 0.2} ${y + 0.6}H${x + 0.7}M${x + 0.2} ${y + 0.85}H${x + 0.55}`}
        stroke={INDIGO}
        strokeWidth={LINE * 0.8}
      />
    </motion.g>
  );
}

export function PassedOn({ progress }: Drawn) {
  const shown = useAppear(progress, 0, 0.08);
  const atApi = useAppear(progress, 0.2, 0.26);
  const atCustomers = useAppear(progress, 0.46, 0.52);
  const atUsers = useAppear(progress, 0.72, 0.78);
  return (
    <Plate
      over={
        <>
          <Word x={SOURCE.x + 0.6} y={SOURCE.y + 0.65} style={{ opacity: shown }}>
            pipe0
          </Word>
          <Word x={API.x + 0.6} y={API.y + 0.65} style={{ opacity: shown }}>
            Your API
          </Word>
          {CUSTOMERS.map((box) => (
            <Word
              key={box.y}
              x={box.x + 0.6}
              y={box.y + 0.65}
              style={{ opacity: shown }}
            >
              Customer
            </Word>
          ))}
          {USERS.map((box) => (
            <Word
              key={box.y}
              x={box.x + 0.6}
              y={box.y + 0.65}
              style={{ opacity: shown }}
            >
              User
            </Word>
          ))}
        </>
      }
    >
      <motion.g style={{ opacity: shown }}>
        <Card {...SOURCE} colour={INDIGO} />
        <Card {...API} />
        {CUSTOMERS.map((box) => (
          <Card key={box.y} {...box} />
        ))}
        {USERS.map((box) => (
          <Card key={box.y} {...box} />
        ))}
      </motion.g>
      <Terms box={SOURCE} shown={shown} />

      <Stroke
        progress={progress}
        d="M5.5 10H7.5"
        from={0.1}
        to={0.2}
        colour={INDIGO}
      />
      <Terms box={API} shown={atApi} />

      {CUSTOMERS.map((box) => (
        <Stroke
          key={box.y}
          progress={progress}
          d={`M13.5 10H14.5V${box.y + 1}H15.5`}
          from={0.32}
          to={0.46}
          colour={INDIGO}
        />
      ))}
      {CUSTOMERS.map((box) => (
        <Terms key={box.y} box={box} shown={atCustomers} />
      ))}

      {USERS.map((box, i) => {
        const from = CUSTOMERS[i < 2 ? 0 : 1];
        return (
          <Stroke
            key={box.y}
            progress={progress}
            d={`M21 ${from.y + 1}H22V${box.y + 1}H23`}
            from={0.58}
            to={0.72}
            colour={INDIGO}
          />
        );
      })}
      {USERS.map((box) => (
        <Terms key={box.y} box={box} shown={atUsers} />
      ))}
    </Plate>
  );
}

/* ---- Answering needs, not copying -------------------------------------- */

/* Two copies of a provider's database, a hundred cells each. On the left,
   single cells light up in indigo one at a time, scattered: lookups that
   each answer someone's request. On the right, the cells fill in order, row
   by row, as someone copies the whole database; when the copy is most of
   the way through, it is crossed out. */
const DATABASE = { y: 4.5, cols: 10, size: 1.1 };
const NEEDS = { x: 1.5 };
const COPY = { x: 15.5 };
const ASKED = [
  [2, 1],
  [7, 3],
  [4, 6],
  [8, 8],
  [1, 8],
  [5, 2],
  [9, 5],
];

/** One cell of the left database, lit when its lookup lands. */
function Asked({
  progress,
  col,
  row,
  at,
}: Drawn & { col: number; row: number; at: number }) {
  const opacity = useAppear(progress, at, at + 0.05);
  const { size } = DATABASE;
  return (
    <motion.rect
      x={NEEDS.x + col * size}
      y={DATABASE.y + row * size}
      width={size}
      height={size}
      fill={INDIGO}
      fillOpacity={0.35}
      stroke={INDIGO}
      strokeWidth={LINE}
      style={{ opacity }}
    />
  );
}

export function Extraction({ progress }: Drawn) {
  const shown = useAppear(progress, 0, 0.08);
  const none = useMotionValue(0);
  const copied = useTransform(
    progress,
    (p) => 100 * ease(span(p, 0.45, 0.85)),
  );
  const crossed = useAppear(progress, 0.86, 0.92);
  const centre = {
    x: COPY.x + (DATABASE.cols * DATABASE.size) / 2,
    y: DATABASE.y + (DATABASE.cols * DATABASE.size) / 2,
  };
  const arm = 2.4;
  return (
    <Plate
      over={
        <>
          <Word x={NEEDS.x} y={2.4} style={{ opacity: shown }}>
            Answering needs
          </Word>
          <Word x={COPY.x} y={2.4} style={{ opacity: shown }}>
            Copying the database
          </Word>
        </>
      }
    >
      <motion.g style={{ opacity: shown }}>
        <Block
          x={NEEDS.x}
          y={DATABASE.y}
          cols={DATABASE.cols}
          total={100}
          size={DATABASE.size}
          filled={none}
        />
        <Block
          x={COPY.x}
          y={DATABASE.y}
          cols={DATABASE.cols}
          total={100}
          size={DATABASE.size}
          filled={copied}
        />
      </motion.g>
      {ASKED.map(([col, row], i) => (
        <Asked
          key={`${col} ${row}`}
          progress={progress}
          col={col}
          row={row}
          at={0.1 + i * 0.045}
        />
      ))}
      <motion.path
        d={`M${centre.x - arm} ${centre.y - arm}L${centre.x + arm} ${centre.y + arm}M${centre.x + arm} ${centre.y - arm}L${centre.x - arm} ${centre.y + arm}`}
        stroke={INK}
        strokeWidth={LINE * 2}
        strokeLinecap="round"
        style={{ opacity: crossed }}
      />
    </Plate>
  );
}
