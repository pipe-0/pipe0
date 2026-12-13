import type { ReactNode } from "react";
import { barSkin, radius, type } from "@/components/grid";
import { Mark, toolOf } from "@/components/tool-mark";
import { cn } from "@/lib/utils";

/**
 * Bars, one row per tool, drawn in HTML on a plain ground: the tool's mark
 * and name, a bar, the number at the bar's end. pipe0's bar is indigo and
 * its number is in ink; the others are hatched (or plain grey, with `flat`)
 * with their numbers in grey, as in the site's other charts. The blog's
 * `Chart` is built from the row and the bar; the Clay alternatives
 * calculator uses the label and the bar in a layout of its own.
 */

/** A tool's mark and name, as they stand in front of its bars. */
export function ToolLabel({ tool }: { tool: string }) {
  return (
    <span className="flex items-center gap-2">
      <Mark tool={tool} size={18} />
      <span
        className={cn(
          "min-w-0 leading-tight text-foreground",
          toolOf(tool) === "pipe0" && "font-medium",
        )}
      >
        {tool}
      </span>
    </span>
  );
}

/** A tool's row: its mark and name on the left, its bars on the right. */
export function ToolRow({
  tool,
  children,
}: {
  tool: string;
  /** The row's bars. */
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-6 text-[16px] sm:grid-cols-[10rem_minmax(0,1fr)]">
      <ToolLabel tool={tool} />
      <span className="flex min-w-0 flex-col gap-1">{children}</span>
    </div>
  );
}

/** A bar and the number at its end. */
export function ToolBar({
  share,
  said,
  ours,
  flat,
  slim,
  shade = 1,
}: {
  /** The bar's length as a share of the scale: 0 to 1. */
  share: number;
  /** What is written at the bar's end. */
  said: ReactNode;
  /** pipe0's bar. */
  ours?: boolean;
  /** Another tool's bar in plain grey, without the hatching. */
  flat?: boolean;
  /** A thinner bar with a smaller number, for a row that has several. */
  slim?: boolean;
  /** The bar's strength, for the later of several series. */
  shade?: number;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          slim ? "h-3.5" : "h-6",
          // A bar that changes (a calculator's) moves to its new length.
          "shrink-0 transition-[width] duration-300 ease-out motion-reduce:transition-none",
          radius.bar,
        )}
        style={{
          /* The longest bar leaves room for its number. */
          width: `max(calc((100% - 6rem) * ${share}), 3px)`,
          ...(ours ? barSkin.win : flat ? barSkin.flat : barSkin.lose),
          opacity: shade,
        }}
      />
      <span
        className={cn(
          "whitespace-nowrap tabular-nums",
          slim && type.small,
          ours ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {said}
      </span>
    </span>
  );
}
