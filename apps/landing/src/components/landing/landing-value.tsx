import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Columns } from "@/components/charts/columns";
import { PaperBars, type PaperBar } from "@/components/charts/paper-bars";
import {
  Cell,
  Cells,
  frameBox,
  paperCard,
  radius,
  type,
} from "@/components/grid";
import type { ReactNode } from "react";
import { costBars, rows as products } from "@/components/landing/landing-economics";
import { coverage, coverageBars } from "@/components/landing/landing-proof";
import { cn } from "@/lib/utils";

/**
 * Proof: what comes back, and what it costs, side by side.
 *
 * Two cells that share a wall. One answers "how much of my list do you
 * find", the other "what does a result cost". They are one design used
 * twice: a title, a chart on blueprint paper (components/charts), one line
 * with a link. The cost card shows one result at a time, picked by the
 * switch in its head; its title names the result, so the chart needs no
 * label of its own.
 *
 * The numbers are not kept here. They come from the two components that
 * carry these charts on the other pages (landing-proof, landing-economics),
 * which also document their sources, so a figure can only be changed in one
 * place. Cost is pipe0's high-volume price, the one most teams end up on.
 * /pricing shows both.
 *
 * On a page without rails (`paper`, the homepage) the two are white cards
 * side by side, and the chart in each is the paper pages' own
 * (components/charts/columns.tsx): columns on a hairline, with no blueprint
 * paper under them. Its room is the cards' (grid.tsx `paperPad`).
 */

/** What the switch calls each result; the card's title has the full name. */
const SHORT: Record<string, string> = {
  "Mobile number": "Mobile",
  "Work email": "Email",
};

const link =
  "font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary";
/* A card's title row is as tall as the switch in the cost card, in both
   cards, so the two titles stand on one line. */
const titleRow =
  "flex min-h-[98px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-8 sm:px-10 lg:px-12";
const foot = cn("px-6 py-6 sm:px-10 lg:px-12", type.small);
const paper = "border-y border-[var(--rule)]";
/* The same three parts in a card on paper. */
const cardTitleRow =
  "flex min-h-[100px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 pt-8 sm:min-h-[116px] sm:px-10 sm:pt-10";
const cardFoot = cn("px-6 pb-8 pt-7 sm:px-10 sm:pb-10", type.small);

/** A card's chart: columns on paper, bars on blueprint paper elsewhere. */
function Chart({
  paper: onPaper,
  bars,
  shows,
}: {
  paper?: boolean;
  bars: PaperBar[];
  shows: string;
}) {
  return onPaper ? (
    <Columns bars={bars} shows={shows} className="px-6 sm:px-10" />
  ) : (
    <PaperBars bars={bars} shows={shows} rows={3} className={paper} />
  );
}

/* The pair, and one of the two: cells with a shared wall, or cards. */
function Pair({ paper: onPaper, children }: { paper?: boolean; children: ReactNode }) {
  return onPaper ? (
    <div className={cn(frameBox, "mt-10 grid gap-3 sm:mt-14 lg:grid-cols-2")}>
      {children}
    </div>
  ) : (
    <Cells className="border-t border-[var(--rule)] lg:grid-cols-2">
      {children}
    </Cells>
  );
}
function One({ paper: onPaper, children }: { paper?: boolean; children: ReactNode }) {
  return onPaper ? (
    <div className={cn(paperCard, "min-w-0 overflow-hidden")}>{children}</div>
  ) : (
    <Cell>{children}</Cell>
  );
}

export function LandingValue({ paper: onPaper }: { paper?: boolean }) {
  const [shown, setShown] = useState(0);

  return (
    <Pair paper={onPaper}>
      {/* ---- Coverage ---- */}
      <One paper={onPaper}>
        <div className={onPaper ? cardTitleRow : titleRow}>
          <h3 className={type.heading}>Mobile numbers found</h3>
        </div>
        <Chart paper={onPaper} bars={coverageBars} shows={coverage} />
        <p className={onPaper ? cardFoot : foot}>
          A traditional waterfall asks the cheapest provider first.{" "}
          <Link
            to="/blog/$slug"
            params={{ slug: "cheapest-first-waterfall" }}
            className={link}
          >
            Method and data
          </Link>
        </p>
      </One>

      {/* ---- Cost ---- */}
      <One paper={onPaper}>
        <div className={onPaper ? cardTitleRow : titleRow}>
          <h3 className={type.heading}>
            Cost per {products[shown].label.toLowerCase()}
          </h3>
          <div
            role="tablist"
            aria-label="Result"
            className={cn(
              "inline-flex shrink-0 gap-0.5 border p-0.5",
              // On a white card the switch lies in a dip of the page's
              // paper, with no line around it.
              onPaper
                ? "border-transparent bg-[var(--paper)]"
                : "border-[var(--rule)] bg-[var(--well)]",
              radius.control,
            )}
          >
            {products.map((product, i) => {
              const on = i === shown;
              return (
                <button
                  key={product.label}
                  type="button"
                  role="tab"
                  id={`cost-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`cost-panel-${i}`}
                  onClick={() => setShown(i)}
                  className={cn(
                    "h-7 rounded-[6px] border px-3 text-[14px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                    on
                      ? "btn-glossy text-white"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {SHORT[product.label] ?? product.label}
                </button>
              );
            })}
          </div>
        </div>
        {/* Both results stay in the page; the one not chosen is hidden. */}
        {products.map((product, i) => (
          <div
            key={product.label}
            role="tabpanel"
            id={`cost-panel-${i}`}
            aria-labelledby={`cost-tab-${i}`}
            hidden={i !== shown}
          >
            <Chart paper={onPaper} {...costBars(product, "volume")} />
          </div>
        ))}
        <p className={onPaper ? cardFoot : foot}>
          Misses cost nothing.{" "}
          <Link to="/pricing" className={link}>
            See pricing
          </Link>
        </p>
      </One>
    </Pair>
  );
}
