import type { ReactNode } from "react";
import { Medal, OurPaint } from "@/components/features/review/art";
import { barSkin, Cell, Cells, radius, type } from "@/components/grid";
import { formatScore } from "@/components/reviews/review-utils";
import { cn } from "@/lib/utils";

export type Rating = {
  label: string;
  /** Out of five. `null` where the criterion does not apply. */
  score: number | null;
  /** Why, in one line. */
  why: string;
  /** The criterion's illustration, standing over its name. */
  art?: ReactNode;
};

/* An illustration is 48 pixels over a cell's first line; on a phone, where
   the name and the score share that line, it is smaller and leads it. */
const art = "shrink-0 [&>svg]:size-9 sm:[&>svg]:size-12";

const NUMBER: Record<number, string> = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
};

const figure = "font-medium leading-none tracking-[-0.04em] text-foreground";

/**
 * A review's scores as a row of cells: the overall score first, then one
 * cell for each criterion with its illustration, its score, a bar, and the
 * reason in a line.
 */
export function Ratings({
  tool,
  overall,
  criteria,
}: {
  tool: string;
  overall: number;
  criteria: Rating[];
}) {
  const scored = criteria.filter((c) => c.score !== null).length;
  return (
    <section aria-label={`Our rating of ${tool}`}>
      <OurPaint>
        <Cells className="sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))]">
          <Cell className="px-6 py-7 sm:col-span-2 sm:px-10 sm:py-9 lg:col-span-1 lg:px-12 lg:py-11">
            <div className="flex items-center gap-3 sm:block">
              <span className={art}>
                <Medal />
              </span>
              <p className={cn("sm:mt-5", type.small)}>Overall</p>
            </div>
            <p className="mt-4 flex items-baseline gap-2">
              <span className={cn(figure, "text-[56px]")}>
                {formatScore(overall)}
              </span>
              <span className="text-[18px] text-[var(--mark-text)]">/ 5</span>
            </p>
            <p className={cn("mt-4 max-w-[26ch] sm:mt-5", type.small)}>
              {scored === criteria.length
                ? `The average of the ${NUMBER[scored] ?? scored} scores beside it.`
                : `The average of the ${NUMBER[scored] ?? scored} scores that apply.`}
            </p>
          </Cell>
          {criteria.map((c) => (
            <Cell
              key={c.label}
              className="px-6 py-6 sm:px-8 sm:py-9 lg:px-7 lg:py-11"
            >
              {/* On a phone the label and the score share a line, so five
                cards do not take five screens. */}
              <div className="flex items-center gap-3 sm:block">
                {c.art && <span className={art}>{c.art}</span>}
                <p className={cn(c.art && "sm:mt-5", type.small)}>{c.label}</p>
                <p className="ml-auto flex items-baseline gap-1.5 sm:mt-4">
                  <span className={cn(figure, "text-[24px] sm:text-[32px]")}>
                    {formatScore(c.score)}
                  </span>
                  {c.score !== null && (
                    <span className="text-[14px] text-[var(--mark-text)]">
                      / 5
                    </span>
                  )}
                </p>
              </div>
              <div
                role="img"
                aria-label={
                  c.score === null
                    ? `${c.label}: not scored`
                    : `${c.label}: ${formatScore(c.score)} out of 5`
                }
                className={cn(
                  "mt-3 h-2 overflow-hidden border border-[var(--rule)] bg-[var(--well)] sm:mt-4",
                  radius.bar,
                )}
              >
                <div
                  className={cn("-m-px h-[calc(100%+2px)]", radius.bar)}
                  style={{
                    ...barSkin.win,
                    width: `calc(${((c.score ?? 0) / 5) * 100}% + 2px)`,
                  }}
                />
              </div>
              <p className={cn("mt-4 text-pretty sm:mt-5", type.small)}>
                {c.why}
              </p>
            </Cell>
          ))}
        </Cells>
      </OurPaint>
    </section>
  );
}
