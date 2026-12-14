import { caption } from "@/components/features/compare/blueprint";
import { barSkin } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * Columns: the chart of a page on paper (grid.tsx, "Paper").
 *
 * Nothing in it that is not a measurement. There is no paper, no grid and
 * no hatching: a few columns stand on one hairline, each
 * with its number above it and its name under it. pipe0's is indigo, the
 * others one quiet grey (`barSkin`), so the better one is found without
 * reading. A column that is a range is solid up to where the range starts
 * and pale from there to where it ends.
 *
 * Every column's left edge is the left edge of its number and of its name,
 * and the first column's is the left edge of the card's title. A column is
 * never wider than 128px, so charts side by side have columns of one width
 * however many each has; `slots` is the room to divide, by default one for
 * each column, so no chart ends in an empty place.
 *
 * It does not play: a bar that is simply there is a measurement.
 */

/** One column. */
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

/** How high a full column is (--plot), and the room over it for its
 *  number. */
const PLOT = "[--plot:168px] sm:[--plot:232px]";
const HEAD = "h-[calc(var(--plot)+2.75rem)]";

export function Columns({
  bars,
  shows,
  slots = bars.length,
  className,
}: {
  bars: PaperBar[];
  /** The chart in a sentence, read in place of the drawing. */
  shows: string;
  /** Room for this many columns. */
  slots?: number;
  className?: string;
}) {
  const columns = {
    gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))`,
  };
  const grid = "grid gap-x-4 sm:gap-x-8";

  return (
    <figure className={className}>
      <figcaption className={caption}>{shows}</figcaption>
      <div
        aria-hidden
        className={cn(grid, PLOT, "border-b border-[var(--rule-strong)]")}
        style={columns}
      >
        {bars.map((bar) => {
          const top = bar.upTo ?? bar.size;
          return (
            <div
              key={bar.label}
              className={cn("flex flex-col justify-end", HEAD)}
            >
              <span
                className={cn(
                  "mb-3 whitespace-nowrap leading-none tracking-[-0.04em]",
                  // pipe0's number is the large one; the others are a
                  // step down, so the eye has one place to start.
                  bar.ours
                    ? "text-[24px] font-medium text-foreground sm:text-[30px]"
                    : "text-[19px] text-[var(--mark-text)] sm:text-[23px]",
                )}
              >
                {bar.value}
              </span>
              <span
                className="block w-full max-w-[96px] shrink-0 rounded-t-[8px] sm:max-w-[128px]"
                style={{
                  height: `calc(var(--plot) * ${top})`,
                  ...(bar.ours
                    ? barSkin.win
                    : bar.upTo
                      ? range(bar.size / bar.upTo)
                      : barSkin.lose),
                  borderBottom: 0,
                }}
              />
            </div>
          );
        })}
      </div>
      <div aria-hidden className={cn(grid, "pt-3.5")} style={columns}>
        {bars.map((bar) => (
          <span
            key={bar.label}
            className={cn(
              "text-pretty text-[14px] leading-snug",
              bar.ours
                ? "flex items-center gap-1.5 font-medium text-foreground"
                : "text-muted-foreground",
            )}
          >
            {bar.ours ? (
              <>
                <img
                  src="/logo-small-light.svg"
                  alt=""
                  width={50}
                  height={50}
                  className="-my-1 h-6 w-auto"
                />
                pipe0
              </>
            ) : (
              bar.label
            )}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** A span of prices: the grey of the others up to where it starts, and a
 *  lighter tint of it from there to its top. */
function range(from: number) {
  const at = `${(from * 100).toFixed(1)}%`;
  const pale = "color-mix(in srgb, var(--rule-strong) 45%, transparent)";
  return {
    background: `linear-gradient(to top, var(--rule-strong) ${at}, ${pale} ${at})`,
  };
}
