import { useState } from "react";
import { Columns } from "@/components/charts/columns";
import { Cell, Cells, paperPad, type } from "@/components/grid";
import {
  ChartCard,
  chartRoom,
  Switch,
  switchIds,
} from "@/components/landing/chart-card";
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

const ids = switchIds("economics");

export function LandingEconomics() {
  const [active, setActive] = useState<Tier>("volume");

  return (
    <>
      {/* Which of pipe0's two prices the charts show. */}
      <div className="flex justify-center px-6 pb-6 sm:pb-8">
        <Switch
          on="paper"
          label="Pricing"
          name="economics"
          options={tabs.map((tab) => ({
            key: tab.key,
            label: (
              <>
                <span className="sm:hidden">{tab.short}</span>
                <span className="max-sm:hidden">{tab.label}</span>
              </>
            ),
          }))}
          value={active}
          onChange={setActive}
        />
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={ids.panel(tab.key)}
          aria-labelledby={ids.tab(tab.key)}
          hidden={tab.key !== active}
        >
          <Cells className="lg:grid-cols-2">
            {rows.map((row) => (
              <ChartCard
                key={row.label}
                title={row.label}
                foot="Average cost per result."
              >
                <Columns {...costBars(row, tab.key)} className={chartRoom} />
              </ChartCard>
            ))}
          </Cells>
        </div>
      ))}

      {/* Actions: what they are under the title, the price on the right;
          the plan condition as a footnote in the card's corner. */}
      <Cells className="mt-3">
        <Cell
          className={cn(
            paperPad,
            "grid gap-6 pb-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10",
          )}
        >
          <div>
            <p className={type.heading}>Actions</p>
            <p className={cn("mt-2 max-w-[56ch]", type.body)}>
              CRM writes, Slack messages, and sequence enrollments on your own
              connections. No second meter that grows with every step.
            </p>
          </div>
          <p className="lg:text-right">
            <span className="whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.04em] text-foreground">
              $3<span className="text-muted-foreground">*</span>
            </span>
            <span className={cn("mt-1 block", type.small)}>per 100k actions</span>
          </p>
          <p className={cn("absolute bottom-4 right-6 sm:right-10", type.small)}>
            * On plans above $300/mo
          </p>
        </Cell>
      </Cells>
    </>
  );
}
