import { motion, useTransform, type MotionValue } from "motion/react";
import { useId, type ReactNode } from "react";
import {
  GREY,
  H,
  INK,
  LINE,
  W,
  word,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * Parts the figures of a review share: a word laid on a sheet, and a block
 * of paper cells that fills as it counts.
 */

/** A word on a sheet, starting at a cell position (or centred on it). */
export function Word({
  x,
  y,
  centred,
  style,
  children,
}: {
  x: number;
  y: number;
  centred?: boolean;
  style?: { opacity: MotionValue<number> };
  children: ReactNode;
}) {
  return (
    <motion.span
      className={cn("absolute", word, centred && "-translate-x-1/2")}
      style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, ...style }}
    >
      {children}
    </motion.span>
  );
}

/** The outline of the first `n` cells of a block `cols` wide. */
export const cells = (n: number, cols: number) => {
  const full = Math.floor(n / cols);
  const rest = n % cols;
  if (n <= 0) return "M0 0";
  if (!full) return `M0 0H${rest}V1H0Z`;
  if (!rest) return `M0 0H${cols}V${full}H0Z`;
  return `M0 0H${cols}V${full}H${rest}V${full + 1}H0Z`;
};
const walls = (cols: number, rows: number) => {
  let d = "";
  for (let x = 1; x < cols; x++) d += `M${x} 0V${rows}`;
  for (let y = 1; y < rows; y++) d += `M0 ${y}H${cols}`;
  return d;
};

/**
 * A block of paper cells, one for each lookup: `total` of them outlined,
 * and the first `filled` shaded.
 */
export function Block({
  x,
  y,
  cols,
  total,
  filled,
  size = 1,
  colour = INK,
}: {
  x: number;
  y: number;
  cols: number;
  total: number;
  filled: MotionValue<number>;
  /** How many paper cells one of its cells is across. */
  size?: number;
  /** What the filled cells are drawn in. */
  colour?: string;
}) {
  const id = useId();
  const rows = Math.ceil(total / cols);
  const all = cells(total, cols);
  const lines = walls(cols, rows);
  const d = useTransform(filled, (n) => cells(Math.round(n), cols));
  const line = LINE / size;

  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <defs>
        <clipPath id={`${id}a`}>
          <path d={all} />
        </clipPath>
        <clipPath id={`${id}f`}>
          <motion.path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}a)`}>
        <rect width={cols} height={rows} fill="#fff" />
        <path
          d={lines}
          stroke={GREY}
          strokeOpacity={0.45}
          strokeWidth={line * 0.6}
        />
      </g>
      <path d={all} stroke={GREY} strokeWidth={line} />
      <g clipPath={`url(#${id}f)`}>
        <rect width={cols} height={rows} fill={colour} fillOpacity={0.14} />
        <path
          d={lines}
          stroke={colour}
          strokeOpacity={0.45}
          strokeWidth={line * 0.6}
        />
      </g>
      <motion.path
        d={d}
        stroke={colour}
        strokeWidth={line}
        strokeLinejoin="round"
      />
    </g>
  );
}
