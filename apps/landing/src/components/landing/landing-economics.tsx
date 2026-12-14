import { useState } from "react";
import { PaperBars } from "@/components/charts/paper-bars";
import { Cell, Cells, RowLink, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * The money section — what a result costs here against what it usually
 * costs, and what an action costs.
 *
 * Sources:
 * - pipe0 averages: evidence.md section C (~4.5¢ per work email, ~14¢ per
 *   mobile, 20-record test). With high-volume pricing enrolled: ~3¢ per
 *   work email, ~10¢ per mobile.
 * - Typical ranges: evidence.md section E, "embedded waterfalls: 25–100¢ per
 *   mobile, 8–30¢ per work email". Unnamed on purpose: it is the norm, not
 *   one vendor.
 * - The range's two ends, as two bars (Florian, 2026-12-14): a low-quality
 *   waterfall costs 25¢ per mobile and 8¢ per work email, a high-quality
 *   one 90 to 100¢ per mobile and 30¢ per work email.
 * - "Up to Nx" is the top of the typical range over pipe0's average,
 *   rounded down (100 / 14 = 7.1, 30 / 4.5 = 6.7).
 * - Actions: action pipes run on the customer's own connection, billed at
 *   the custom-connection fee (docs/connections.mdx): 0.001 credits on plans
 *   above $300/mo, so 100k actions = 100 credits ≈ $3. 0.05 below that.
 *
 * Each result is a chart (components/charts): pipe0's bar and the two
 * kinds of waterfall. The dearest price is the full scale. Where a price
 * is a span ("90–100¢"), the bar is whole to where the span starts and
 * marked as a span from there.
 *
 * Tabs switch pipe0's bar between high-volume and standard pricing. Both
 * panels stay in the DOM (the inactive one is `hidden`) so crawlers read
 * both sets of numbers.
 */

export const rows = [
  {
    label: "Mobile number",
    ours: { volume: 10, standard: 14 },
    low: 25,
    high: 100,
    range: "25–100¢",
    /* Where a high-quality waterfall's price starts; `high` is its top. */
    highFrom: 90,
  },
  {
    label: "Work email",
    ours: { volume: 3, standard: 4.5 },
    low: 8,
    high: 30,
    range: "8–30¢",
    highFrom: 30,
  },
];

export const tabs = [
  { key: "volume", label: "With high-volume pricing", short: "High-volume" },
  { key: "standard", label: "Without high-volume pricing", short: "Standard" },
] as const;

export type Tier = (typeof tabs)[number]["key"];

/** A result's chart: pipe0's price at a tier, a low-quality waterfall's
 *  and a high-quality one's. (The hyphens do not break: a label is two
 *  lines at most.) */
export function costBars(row: (typeof rows)[number], tier: Tier) {
  const ours = `${row.ours[tier]}¢`;
  const low = `${row.low}¢`;
  const span = row.highFrom < row.high;
  const high = span ? `${row.highFrom}–${row.high}¢` : `${row.high}¢`;
  return {
    bars: [
      {
        label: "pipe0 waterfall",
        value: ours,
        size: row.ours[tier] / row.high,
        ours: true,
      },
      {
        label: "Low\u2011quality waterfall",
        value: low,
        size: row.low / row.high,
      },
      {
        label: "High\u2011quality waterfall",
        value: high,
        size: row.highFrom / row.high,
        ...(span ? { upTo: 1 } : {}),
      },
    ],
    shows: `Average cost per ${row.label.toLowerCase()}: pipe0 ${ours}, a low-quality waterfall ${low}, a high-quality waterfall ${high}.`,
  };
}

export function LandingEconomics({
  pricingLink = true,
}: {
  /** Off on the pricing page itself. */
  pricingLink?: boolean;
}) {
  const [active, setActive] = useState<Tier>("volume");

  return (
    <>
      {/* The tabs are a row of cells sharing a 1px wall, like the rest of
          the grid: the chosen one sits on the page background, the other on
          the well. */}
      <div
        role="tablist"
        aria-label="Pricing"
        className="grid grid-cols-2 gap-px border-t border-[var(--rule)] bg-[var(--rule)]"
      >
        {tabs.map((tab) => {
          const on = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`economics-tab-${tab.key}`}
              aria-selected={on}
              aria-controls={`economics-panel-${tab.key}`}
              onClick={() => setActive(tab.key)}
              className={cn(
                "flex min-h-14 items-center gap-2.5 px-6 py-3 text-left text-[14px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:px-10 lg:px-12",
                on
                  ? "bg-background text-foreground"
                  : "bg-[var(--well)] text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-1.5 shrink-0 transition-colors",
                  on ? "bg-primary" : "bg-[var(--rule)]",
                )}
              />
              <span className="sm:hidden">{tab.short}</span>
              <span className="max-sm:hidden">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`economics-panel-${tab.key}`}
          aria-labelledby={`economics-tab-${tab.key}`}
          hidden={tab.key !== active}
        >
          <ResultRows tier={tab.key} />
        </div>
      ))}

      {/* Actions: what they are under the title, the price on the right;
          the plan condition as a footnote in the tile's corner. */}
      <div className="relative grid gap-6 border-t border-[var(--rule)] px-6 pb-12 pt-10 sm:px-10 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:px-12">
        <div>
          <p className="text-[18px] font-medium text-foreground">Actions</p>
          <p className="mt-1 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">
            CRM writes, Slack messages, and sequence enrollments on your own
            connections. No second meter that grows with every step.
          </p>
        </div>
        <p className="lg:text-right">
          <span className="whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.04em] text-foreground">
            $3<span className="text-muted-foreground">*</span>
          </span>
          <span className="mt-1 block text-[14px] text-muted-foreground">
            per 100k actions
          </span>
        </p>
        <p className="absolute bottom-3 right-6 text-[14px] text-muted-foreground sm:right-10 lg:right-12">
          * On plans above $300/mo
        </p>
      </div>

      {pricingLink && <RowLink to="/pricing">See pricing</RowLink>}
    </>
  );
}

/** The two results, with pipe0's bar at the given pricing tier. */
function ResultRows({ tier }: { tier: Tier }) {
  return (
    <Cells className="border-t border-[var(--rule)] lg:grid-cols-2">
      {rows.map((row) => (
        <Cell key={row.label}>
          <div className="px-6 py-8 sm:px-10 lg:px-12">
            <h3 className={type.heading}>{row.label}</h3>
            <p className={cn("mt-1", type.small)}>average cost per result</p>
          </div>
          <PaperBars
            {...costBars(row, tier)}
            className="border-t border-[var(--rule)]"
          />
        </Cell>
      ))}
    </Cells>
  );
}
