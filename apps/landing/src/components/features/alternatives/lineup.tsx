import type { ReactNode } from "react";
import { Mark, type Tool } from "@/components/features/compare/blueprint";
import { Cell, Cells, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * The alternatives themselves, once each, before the page compares them:
 * its mark and name, what the tool is in two or three plain sentences, and
 * one link to where we say more about it. In the order the rows of
 * differences keep: the closest substitute first, pipe0 last.
 */
export function Lineup({ children }: { children: ReactNode }) {
  return (
    <Cells className="border-t border-[var(--rule)] sm:grid-cols-3">
      {children}
    </Cells>
  );
}

export function Alternative({
  tool,
  site,
  more,
  children,
}: {
  tool: Tool;
  /** The tool's own site. Its name links there. */
  site?: string;
  /** A `RowLink` to our page on the tool: a review, a comparison. */
  more: ReactNode;
  /** What the tool is, and what sets it apart. */
  children: ReactNode;
}) {
  return (
    <Cell className="flex flex-col">
      <div className="flex-1 px-6 pb-9 pt-10 sm:px-10 lg:px-12 lg:pb-11 lg:pt-12">
        <div className="flex items-center gap-3">
          <Mark tool={tool} className="size-7 shrink-0" />
          <h3 className={type.heading}>
            {site ? (
              <a
                href={site}
                target="_blank"
                rel="noopener"
                className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
              >
                {tool}
              </a>
            ) : (
              tool
            )}
          </h3>
        </div>
        <p className={cn("mt-4 max-w-[38ch] text-pretty", type.body)}>
          {children}
        </p>
      </div>
      {more}
    </Cell>
  );
}
