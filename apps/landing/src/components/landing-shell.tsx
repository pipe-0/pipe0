import { Band, GridCtas, type } from "@/components/grid";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * A centred page hero: an optional muted lead-in, the title, one sentence,
 * and actions. The homepage hero is the reference; this is its shape for
 * every other page. A page may stand an illustration on top of the title.
 */
export function PageHero({
  art,
  kicker,
  title,
  lede,
  wide,
  actions,
  plain,
  children,
}: {
  /** An illustration above the title. It brings its own white space, so
   *  the hero gives up half of its top padding to it. */
  art?: ReactNode;
  /** Muted first line, set at the title's scale. */
  kicker?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** For a lede that runs to a paragraph: a wider measure, so it sets in a
   *  few long lines, not a tall narrow column. */
  wide?: boolean;
  /** Actions under the lede. Defaults to the Start free / Book a demo
   *  pair; `false` for none. */
  actions?: ReactNode | false;
  /** No rails or rule, for a page outside the line grid (the free tools). */
  plain?: boolean;
  /** What stands under the hero's words in the same band: the few things
   *  the page is about, when its title already names them. */
  children?: ReactNode;
}) {
  return (
    <Band>
      <div
        className={cn(
          "flex flex-col items-center px-6 pb-12 text-center sm:px-10 sm:pb-14 lg:px-12",
          art ? "pt-8" : "pt-12 sm:pt-16",
        )}
      >
        {art && <div className="mb-8 flex w-full justify-center">{art}</div>}
        <h1 className="font-medium">
          {kicker && (
            <span className="block text-balance text-[clamp(24px,2.4vw,34px)] leading-[1.06] tracking-[-0.04em] text-[var(--mark-text-large)]">
              {kicker}
            </span>
          )}
          <span className="mt-1 block text-balance text-[clamp(26px,2.8vw,40px)] leading-[1.04] tracking-[-0.045em] text-foreground">
            {title}
          </span>
        </h1>
        {lede && (
          <p
            className={cn(
              "mx-auto mt-6 text-balance",
              wide ? "max-w-[880px]" : "max-w-[680px]",
              type.lede,
            )}
          >
            {lede}
          </p>
        )}
        {actions !== false && (
          <div className="mt-8 flex w-full min-w-0 justify-center">
            {actions ?? (
              <GridCtas className="justify-center" />
            )}
          </div>
        )}
      </div>
      {children}
    </Band>
  );
}
