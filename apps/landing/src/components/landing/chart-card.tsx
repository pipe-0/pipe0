import type { ReactNode } from "react";
import { Cell, radius, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * A chart in a white card: a title, the chart, and one line under it. The
 * homepage's proof and /pricing's costs are both made of these, so two
 * charts that stand side by side have their titles and feet on one line.
 */
export function ChartCard({
  title,
  aside,
  children,
  foot,
  className,
}: {
  title: ReactNode;
  /** What stands beside the title: a switch. */
  aside?: ReactNode;
  /** The chart. Give it `chartRoom`. */
  children: ReactNode;
  foot?: ReactNode;
  className?: string;
}) {
  return (
    <Cell className={className}>
      {/* As tall as a switch in it, in every card, so the titles of two
          cards stand on one line. */}
      <div className="flex min-h-[100px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 pt-8 sm:min-h-[116px] sm:px-10 sm:pt-10">
        <h3 className={type.heading}>{title}</h3>
        {aside}
      </div>
      {children}
      {foot ? (
        <p className={cn("px-6 pb-8 pt-7 sm:px-10 sm:pb-10", type.small)}>
          {foot}
        </p>
      ) : (
        <div aria-hidden className="h-8 sm:h-10" />
      )}
    </Cell>
  );
}

/** A chart's room at the sides: the card's own. */
export const chartRoom = "px-6 sm:px-10";

/**
 * A switch between a few views of the same thing. The chosen one is the
 * glossy button; the track lies in a dip: of the page's paper on a white
 * card, and white on the paper itself.
 *
 * It is a tab list: `panel(key)` is the id of the panel a choice shows, and
 * `tab(key)` the id that panel is labelled by.
 */
export function Switch<Key extends string>({
  label,
  options,
  value,
  onChange,
  name,
  on = "card",
  className,
}: {
  /** What is being chosen, for screen readers. */
  label: string;
  options: readonly { key: Key; label: ReactNode }[];
  value: Key;
  onChange: (key: Key) => void;
  /** The prefix of the ids (see `switchIds`). */
  name: string;
  /** What it lies on. */
  on?: "card" | "paper";
  className?: string;
}) {
  const ids = switchIds(name);
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 gap-0.5 p-0.5",
        on === "card" ? "bg-[var(--paper)]" : "bg-white",
        radius.control,
        className,
      )}
    >
      {options.map((option) => {
        const chosen = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            id={ids.tab(option.key)}
            aria-selected={chosen}
            aria-controls={ids.panel(option.key)}
            onClick={() => onChange(option.key)}
            className={cn(
              "h-7 rounded-[6px] border px-3 text-[14px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
              chosen
                ? "btn-glossy text-white"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** The ids a switch and its panels share. */
export const switchIds = (name: string) => ({
  tab: (key: string) => `${name}-tab-${key}`,
  panel: (key: string) => `${name}-panel-${key}`,
});
