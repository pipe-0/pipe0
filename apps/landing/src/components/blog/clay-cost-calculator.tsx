import { useId, useMemo, useState } from "react";
import {
  RECORD_STEPS,
  TABLE_ROW_LIMIT,
  estimate,
  fmt,
  usd,
  type Billing,
  type Estimate,
} from "@/lib/pricing/clay";
import { cn } from "@/lib/utils";

/**
 * Clay cost calculator for /blog/clay-pricing. Clay's tiers and the
 * estimate are in lib/pricing/clay.ts.
 */
const CREDIT_OPTIONS = [
  { value: 1, label: "1", hint: "Profile and email" },
  { value: 6, label: "6", hint: "Full record, low end" },
  { value: 12, label: "12", hint: "Full record, middle" },
  { value: 20, label: "20", hint: "Full record, high end" },
];

const ACTION_OPTIONS = [
  { value: 3, label: "3", hint: "A short table" },
  { value: 5, label: "5", hint: "A typical table" },
  { value: 8, label: "8", hint: "A long table" },
];

export function ClayCostCalculator() {
  const [step, setStep] = useState(RECORD_STEPS.indexOf(2_000));
  const [creditsPerRecord, setCreditsPerRecord] = useState(6);
  const [actionsPerRecord, setActionsPerRecord] = useState(5);
  const [needsCrm, setNeedsCrm] = useState(false);
  const [billing, setBilling] = useState<Billing>("monthly");
  const sliderId = useId();

  const records = RECORD_STEPS[step];
  const result = useMemo(
    () =>
      estimate({
        records,
        creditsPerRecord,
        actionsPerRecord,
        needsCrm,
        billing,
      }),
    [records, creditsPerRecord, actionsPerRecord, needsCrm, billing],
  );

  return (
    <figure className="not-prose my-12 overflow-hidden rounded-[14px] border border-[var(--rule)] bg-white">
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-7 p-6 sm:p-8">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor={sliderId}
                className="text-[15px] font-medium text-foreground"
              >
                Records enriched a month
              </label>
              <span className="text-[22px] font-medium tabular-nums tracking-[-0.02em] text-foreground">
                {fmt(records)}
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={RECORD_STEPS.length - 1}
              step={1}
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--primary)]"
            />
          </div>

          <Segmented
            label="Data Credits per record"
            options={CREDIT_OPTIONS}
            value={creditsPerRecord}
            onChange={setCreditsPerRecord}
          />

          <Segmented
            label="Actions per record"
            options={ACTION_OPTIONS}
            value={actionsPerRecord}
            onChange={setActionsPerRecord}
          />

          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-foreground">
              <input
                type="checkbox"
                checked={needsCrm}
                onChange={(e) => setNeedsCrm(e.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Syncs to a CRM or calls an HTTP API
            </label>
            <div className="flex items-center gap-1 rounded-[8px] border border-[var(--rule)] p-0.5 text-[14px]">
              {(["monthly", "annual"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBilling(b)}
                  className={cn(
                    "rounded-[6px] px-3 py-1 transition-colors",
                    billing === b
                      ? "bg-[var(--well)] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--rule)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {b === "monthly" ? "Monthly" : "Annual"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 border-t border-[var(--rule)] bg-[var(--well)] p-6 sm:p-8 lg:border-l lg:border-t-0">
          <Result result={result} records={records} billing={billing} />
        </div>
      </div>
      <figcaption className="border-t border-[var(--rule)] px-6 py-3 text-[13px] leading-relaxed text-muted-foreground sm:px-8">
        Uses Clay's published tiers and picks the cheapest mix of tiers and
        top-ups. Clay shows the exact Data Credit price of each enrichment in
        the table before you run it.
      </figcaption>
    </figure>
  );
}

function Result({
  result,
  records,
  billing,
}: {
  result: Estimate;
  records: number;
  billing: Billing;
}) {
  if (result.kind === "free") {
    return (
      <div>
        <p className="text-[14px] text-muted-foreground">Estimated bill</p>
        <p className="mt-1 text-[40px] font-medium leading-none tracking-[-0.035em] text-foreground">
          $0
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          The Free plan covers it: 100 Data Credits and 500 Actions a month,
          up to 200 rows per table.
        </p>
      </div>
    );
  }

  if (result.kind === "enterprise") {
    return (
      <div>
        <p className="text-[14px] text-muted-foreground">Estimated bill</p>
        <p className="mt-1 text-[32px] font-medium leading-tight tracking-[-0.03em] text-foreground">
          Enterprise
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          {result.reason} Clay prices Enterprise on request, on an annual
          contract.
        </p>
      </div>
    );
  }

  const rows = [
    { label: `${fmt(result.actionsTier)} Actions`, cost: result.actionsCost },
    {
      label: `${fmt(result.creditsTier)} Data Credits`,
      cost: result.creditsCost,
    },
    ...(result.topUp > 0
      ? [
          {
            label: `${fmt(result.topUp)} top-up credits`,
            cost: result.topUpCost,
          },
        ]
      : []),
  ];

  return (
    <>
      <div>
        <p className="text-[14px] text-muted-foreground">
          Estimated bill, {result.plan} plan
          {billing === "annual" ? ", billed annually" : ""}
        </p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-[40px] font-medium leading-none tracking-[-0.035em] text-foreground tabular-nums">
            {usd(result.total)}
          </span>
          <span className="text-[15px] text-muted-foreground">a month</span>
        </p>
        <p className="mt-2 text-[15px] text-muted-foreground tabular-nums">
          {usd(result.total / records, 2)} per record ·{" "}
          {usd(result.total * 12)} a year
        </p>
      </div>

      <div className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline justify-between text-[14px]">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="tabular-nums text-foreground">
                {usd(row.cost)}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-[4px] border border-[var(--rule)] bg-white">
              <div
                className="h-full rounded-[3px] bg-[var(--mark)]"
                style={{ width: `${(row.cost / result.total) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {records > TABLE_ROW_LIMIT && (
          <p className="pt-2 text-[13px] leading-relaxed text-muted-foreground">
            A Clay table holds 50,000 rows, so this volume means several
            tables a month or Enterprise bulk enrichment.
          </p>
        )}
      </div>
    </>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: number; label: string; hint: string }[];
  value: number;
  onChange: (value: number) => void;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[15px] font-medium text-foreground">{label}</span>
        <span className="text-[14px] text-muted-foreground">
          {current?.hint}
        </span>
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="mt-2.5 grid gap-1 rounded-[8px] border border-[var(--rule)] p-0.5"
        style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-[6px] py-1.5 text-[15px] tabular-nums transition-colors",
              o.value === value
                ? "bg-[var(--well)] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--rule)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
