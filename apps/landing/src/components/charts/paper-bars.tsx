import { useId } from "react";
import {
  caption,
  GREY,
  Grid,
  Hatch,
  INDIGO,
  INK,
  LINE,
  W,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * Bars on blueprint paper: the site's chart.
 *
 * Drawn like the figures on the comparison pages. Bars start on one line and
 * are measured by the paper's own cells, so there is no track, no axis and
 * no scale to read. pipe0 is solid indigo under its mark, with its
 * number in bold; whatever it is compared with is hatched, like anything
 * else that is not ours. The part of a bar that is a range ends in a dashed outline.
 *
 * Unlike the figures, a chart does not play. A bar that grows into place is
 * a show; a bar that is simply there is a measurement.
 */

export type PaperBar = {
  /** pipe0's bar shows the mark in its place; the chart's sentence has the
   *  name. */
  label: string;
  /** What is written at the bar's end. */
  value: string;
  /** Its length, as a share of the scale: 0 to 1. */
  size: number;
  /** Where the range ends, for a bar that is one. */
  upTo?: number;
  ours?: boolean;
};

/* In cells. The paper's stronger lines are set two cells in, on the left
   edge of the page's text, and the chart is built on them: the line the bars
   start on is one, every bar stands on one, and the full scale ends on one.
   A bar is two cells high with its label in the two above it. Twenty cells
   are the full scale, so a cell is a twentieth of it. */
const PHASE = 2;
const LEFT = 2;
const FULL = 20;
const PITCH = 4;
const TALL = 2;

const barY = (i: number) => PHASE + i * PITCH + 2;

export function PaperBars({
  bars,
  shows,
  rows = bars.length,
  className,
}: {
  bars: PaperBar[];
  /** The chart in a sentence, read in place of the drawing. */
  shows: string;
  /** Room for this many bars, so charts beside each other are one height. */
  rows?: number;
  className?: string;
}) {
  const id = useId();
  const height = PHASE * 2 + rows * PITCH;

  return (
    <figure
      className={cn("relative overflow-hidden bg-[var(--well)]", className)}
    >
      <figcaption className={caption}>{shows}</figcaption>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        fill="none"
        aria-hidden
        className="block w-full"
      >
        <defs>
          <Hatch id={id} colour={GREY} />
        </defs>
        <Grid width={W} height={height} open phase={PHASE} />
        {bars.map((bar, i) => (
          <Bar key={bar.label} bar={bar} i={i} hatch={id} />
        ))}
        <path
          d={`M${LEFT} ${PHASE}V${PHASE + bars.length * PITCH}`}
          stroke={INK}
          strokeWidth={LINE}
        />
      </svg>
      <div aria-hidden className="absolute inset-0">
        {bars.map((bar, i) => {
          const end = LEFT + FULL * (bar.upTo ?? bar.size);
          return (
            <div key={bar.label}>
              <span
                className={cn(
                  "absolute -translate-y-1/2 whitespace-nowrap bg-[var(--well)] px-1 text-[14px] leading-none sm:text-[16px]",
                  bar.ours
                    ? "font-medium text-foreground"
                    : "text-muted-foreground",
                )}
                style={{
                  left: `${((LEFT + 0.35) / W) * 100}%`,
                  top: `${((barY(i) - 0.8) / height) * 100}%`,
                }}
              >
                {bar.ours ? (
                  <img
                    src="/logo-small-light.svg"
                    alt=""
                    width={50}
                    height={50}
                    className="size-5 sm:size-9"
                  />
                ) : (
                  bar.label
                )}
              </span>
              <span
                className={cn(
                  "absolute -translate-y-1/2 whitespace-nowrap bg-[var(--well)] px-1 text-[18px] leading-none tracking-[-0.03em] sm:text-[22px]",
                  bar.ours
                    ? "font-bold text-primary"
                    : "font-normal text-[var(--mark-text)]",
                )}
                style={{
                  left: `${((end + 0.4) / W) * 100}%`,
                  top: `${((barY(i) + TALL / 2) / height) * 100}%`,
                }}
              >
                {bar.value}
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

function Bar({ bar, i, hatch }: { bar: PaperBar; i: number; hatch: string }) {
  const width = FULL * bar.size;
  const y = barY(i);
  return (
    <>
      {bar.upTo && (
        <rect
          x={LEFT + width}
          y={y}
          width={FULL * bar.upTo - width}
          height={TALL}
          stroke={GREY}
          strokeWidth={LINE}
          strokeDasharray="0.3 0.25"
        />
      )}
      <rect x={LEFT} y={y} width={width} height={TALL} fill="#fff" fillOpacity={0.6} />
      <rect
        x={LEFT}
        y={y}
        width={width}
        height={TALL}
        fill={bar.ours ? INDIGO : `url(#${hatch})`}
        stroke={bar.ours ? INDIGO : GREY}
        strokeWidth={LINE}
      />
    </>
  );
}
