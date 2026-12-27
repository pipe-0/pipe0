import { useEffect, useRef, useState } from "react";
import { caption, takeTurns } from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * Columns: the chart of a page on paper (grid.tsx, "Paper").
 *
 * Nothing in it that is not a measurement. There is no paper, no grid and
 * no hatching: a few columns stand on one hairline, each with its number
 * above it and its name under it. They are cast in the plastic of the
 * homepage's pictures: pipe0's lavender, the others grey, so the better one
 * is found without reading. A column that is a range is solid up to where
 * the range starts and pale from there to where it ends.
 *
 * Where the numbers are shares of one whole (`whole`), every column stands
 * in a hollow as high as that whole, so what is missing is seen as well as
 * what is there.
 *
 * Every column's left edge is the left edge of its number and of its name,
 * and the first column's is the left edge of the card's title. A column is
 * never wider than 128px, so charts side by side have columns of one width
 * however many each has; `slots` is the room to divide, by default one for
 * each column, so no chart ends in an empty place.
 *
 * The columns rise once, when the chart comes into the middle of the
 * screen, one after the other. Of two charts side by side the second
 * starts a beat after the first (Florian, 2026-12-27: "Not all at once,
 * but sort of with a slight delay"). The numbers do not count up, and with
 * reduced motion, or no script, everything is simply there.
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
const HEAD = "h-[calc(var(--plot)+3.75rem)]";

/** Charts in one row, a beat apart. Stacked, each goes when it is reached. */
const turn = takeTurns<object>({ media: "(min-width: 64rem)", hold: 0.5 });

/** Whether the columns stand. They do from the start in what the server
 *  prints; the script lays them down while the chart is still off the
 *  screen, and they rise when it is reached. */
function useRise(ref: React.RefObject<HTMLElement | null>, own: boolean) {
  const [stands, setStands] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!own || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    if (el.clientWidth && el.getBoundingClientRect().top < window.innerHeight) return;
    setStands(false);
    let wait = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(wait);
        if (!entry.isIntersecting) return turn.leave(el);
        // Both charts of a row are reached in one moment: the left one asks
        // first.
        wait = window.setTimeout(
          () =>
            turn.ask(el, () => {
              setStands(true);
              io.disconnect();
            }),
          el.getBoundingClientRect().left > window.innerWidth / 2 ? 60 : 0,
        );
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    io.observe(el);
    return () => {
      window.clearTimeout(wait);
      io.disconnect();
      turn.leave(el);
    };
  }, [ref, own]);
  return stands;
}

/** Up, a little too far, and settled. */
const SPRING =
  "linear(0,0.03 4%,0.14 10%,0.44 22%,0.73 34%,0.93 46%,1.018 57%,1.03 65%,1.012 78%,1)";

export function Columns({
  bars,
  shows,
  slots = bars.length,
  whole,
  on,
  className,
}: {
  bars: PaperBar[];
  /** The chart in a sentence, read in place of the drawing. */
  shows: string;
  /** Room for this many columns. */
  slots?: number;
  /** The numbers are shares of one whole, and 1 is all of it. */
  whole?: boolean;
  /** Whether the columns stand, where something else says when they rise
   *  (the homepage's cards, as they land). */
  on?: boolean;
  className?: string;
}) {
  const columns = {
    gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))`,
  };
  const grid = "grid gap-x-4 sm:gap-x-8";
  const figure = useRef<HTMLElement>(null);
  const risen = useRise(figure, on === undefined);
  const stands = on ?? risen;

  return (
    <figure ref={figure} className={className}>
      <figcaption className={caption}>{shows}</figcaption>
      <div
        aria-hidden
        className={cn(grid, PLOT, "border-b border-[var(--rule-strong)]")}
        style={columns}
      >
        {bars.map((bar, i) => {
          const delay = `${i * 130}ms`;
          const top = bar.upTo ?? bar.size;
          return (
            <div
              key={bar.label}
              className={cn("flex flex-col justify-end", HEAD)}
            >
              <span
                className={cn(
                  "mb-3 transition-opacity duration-500 whitespace-nowrap leading-none tracking-[-0.04em]",
                  // pipe0's number is the large one; the others are a
                  // step down, so the eye has one place to start.
                  bar.ours
                    ? "text-[24px] font-medium text-foreground sm:text-[30px]"
                    : "text-[19px] text-[var(--mark-text)] sm:text-[23px]",
                  !stands && "opacity-0",
                )}
                style={{ transitionDelay: stands ? `${i * 130 + 260}ms` : "0ms" }}
              >
                {bar.value}
              </span>
              <span
                className={cn(
                  "relative block w-full max-w-[96px] shrink-0 sm:max-w-[128px]",
                  whole && "rounded-t-[20px] rounded-b-[4px]",
                )}
                style={{
                  height: whole
                    ? "var(--plot)"
                    : `calc(var(--plot) * ${stands ? top : 0})`,
                  transition: `height 900ms ${SPRING} ${delay}`,
                  ...(whole ? hollow : {}),
                }}
              >
                <Piece
                  of={bar.ours ? "ours" : "theirs"}
                  height={whole ? `calc((100% - 5px) * ${stands ? top : 0})` : "100%"}
                  inset={whole ? 5 : 0}
                  from={bar.upTo ? bar.size / bar.upTo : 1}
                  transition={whole ? `height 900ms ${SPRING} ${delay}` : undefined}
                />
              </span>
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

/** The place of what is missing: a slot the piece stands in. */
const hollow = {
  background: "linear-gradient(to bottom, #e4e7f1, #eff1f7 40%, #f4f5fa)",
  boxShadow:
    "inset 0 5px 10px rgba(82,90,138,0.16), inset 4px 0 8px -3px rgba(82,90,138,0.12), inset 0 0 0 1px rgba(82,90,138,0.06), 0 1px 0 #fff",
} as const;

/** The two plastics: the face from its lit top to its foot, the shade on
 *  the side away from the light, and what falls on the ground. */
export const plastic = {
  ours: {
    face: "linear-gradient(to bottom, #d3cbff, #b0a2f8 38%, #8a78ee)",
    shade: "rgba(70,50,196,",
  },
  theirs: {
    face: "linear-gradient(to bottom, #e9ebf2, #d3d7e2 38%, #bcc1d1)",
    shade: "rgba(84,92,128,",
  },
};

/**
 * One column, as a glossy piece from the same mould as the homepage's
 * pictures: soft edges, light from the upper left, a sharp streak of it
 * along the top and down the side, and shade that gathers at the right and
 * the foot. A span of prices is solid up to `from`, the share of its height
 * where it starts, and frosted above that.
 */
function Piece({
  of,
  height,
  inset,
  from,
  transition,
}: {
  of: keyof typeof plastic;
  height: string;
  inset: number;
  from: number;
  transition?: string;
}) {
  const { face, shade } = plastic[of];
  return (
    <span
      className="absolute bottom-0 overflow-hidden rounded-t-[16px] rounded-b-[5px]"
      style={{
        left: inset,
        right: inset,
        height,
        transition,
        background: face,
        boxShadow: [
          "inset 0 1.5px 1px rgba(255,255,255,0.95)",
          "inset 9px 0 12px -7px rgba(255,255,255,0.85)",
          `inset -14px 0 20px -8px ${shade}0.5)`,
          `inset 0 -12px 16px -9px ${shade}0.45)`,
          `0 3px 7px -2px ${shade}0.28)`,
        ].join(", "),
      }}
    >
      {from < 1 && (
        <span
          className="absolute inset-x-0 top-0 bg-white/55"
          style={{ height: `${(1 - from) * 100}%` }}
        />
      )}
      {/* The streaks. A low piece shows only the one along its top. */}
      <span className="absolute left-[11%] top-[6px] h-[6px] w-[56%] rounded-full bg-gradient-to-r from-white via-white/80 to-white/0 blur-[0.9px]" />
      <span className="absolute left-[7px] top-[26px] h-[min(38%,84px)] w-[5px] rounded-full bg-gradient-to-b from-white/80 to-white/0 blur-[0.8px]" />
    </span>
  );
}
