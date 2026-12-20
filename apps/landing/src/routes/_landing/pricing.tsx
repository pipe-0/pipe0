import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { LandingEconomics } from "@/components/landing/landing-economics";
import type { Faq } from "@/components/landing/landing-faq";
import { Questions } from "@/components/features/compare/questions";
import CalButton from "@/components/cal-button";
import {
  Band,
  Cell,
  Cells,
  SectionHead,
  buttonSkin,
  type,
} from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { jsonLd, faqJsonLd } from "@/components/seo/json-ld";
import { appInfo } from "@/lib/const";
import {
  PAID_PLANS,
  PAY_AS_YOU_GO_CENTS_PER_CREDIT,
  PLAN_COLUMNS,
  PLAN_COMPARISON,
  PLAN_FEATURES,
  type PaidPlanSlug,
  type PlanSlug,
} from "@pipe0/base";
import { cn } from "@/lib/utils";

/* Plans: prices, credits and limits come from @pipe0/base (plans.ts), the
   source the app's billing page and its limits read too. The cards show pay
   as you go and the first three monthly plans; the comparison shows all. */
type Plan = {
  name: string;
  price: string;
  cadence: string;
  credits: string;
  perCredit?: string;
  points: string[];
  featured?: boolean;
};

/* What a card says beyond its credits, rows and slots. */
const extraPoints: Partial<Record<PaidPlanSlug, string[]>> = {
  business: ["Actions at $3 per 100k"],
};

const dollars = (amount: number) => "$" + amount.toFixed(3);
const rowsPerSheet = (slug: PlanSlug) =>
  PLAN_FEATURES[slug].maxSheetRows.toLocaleString("en-US") + " rows per sheet";

const plans: Plan[] = [
  {
    name: "Pay as you go",
    price: "$0",
    cadence: "to start",
    credits: "Buy credits when you need them",
    perCredit: dollars(PAY_AS_YOU_GO_CENTS_PER_CREDIT / 100) + " per credit",
    points: [
      "Credits never expire",
      "No subscription",
      rowsPerSheet("free"),
      "Sandbox runs are free",
    ],
    featured: true,
  },
  ...PAID_PLANS.slice(0, 3).map((plan) => {
    const slots = PLAN_FEATURES[plan.slug].highVolumeCapacity;
    return {
      name: plan.name,
      price: "$" + plan.priceUsd,
      cadence: "per month",
      credits: plan.credits.toLocaleString("en-US") + " credits, refilled monthly",
      perCredit: dollars(plan.priceUsd / plan.credits) + " per credit",
      points: [
        rowsPerSheet(plan.slug),
        slots + " high-volume billing " + (slots === 1 ? "slot" : "slots"),
        ...(extraPoints[plan.slug] ?? []),
      ],
    };
  }),
];

/* What every plan, including pay as you go, comes with. */
const included = [
  "Unlimited users",
  "Every data provider",
  "Sheets, API, and MCP",
  "Schedules and webhooks",
  "Full support",
];

const faqs: Faq[] = [
  {
    q: "What do I pay when nothing is found?",
    a: "Nothing. Every waterfall bills only the provider that returned data. Each pipe and search lists its credit price in the catalog before you run it.",
  },
  {
    q: "Do I need a subscription?",
    a: "No. Buy credits one-off from the billing page in the app; they never expire. A monthly plan refills your balance at a lower price per credit and raises your usage limits.",
  },
  {
    q: "What is included in the price?",
    a: "The platform, Sheets, API keys, the MCP server, and support. Credits are spent only when you run pipes and searches.",
  },
  {
    q: "Can I use my own provider keys?",
    a: "Yes. Store your key and pipe0 uses it instead of the managed connection, for a small platform fee per call: 0.05 credits, or 0.001 on plans above $300 a month.",
    link: { href: "/docs/connections", label: "Connections" },
  },
];

export const Route = createFileRoute("/_landing/pricing")({
  staticData: {
    close: {
      title: "Start with credits that never expire.",
      lede: "Run a few rows of a list you already know. Compare the hit rate and the cost per contact.",
    },
  },
  head: () => ({
    ...seo({
      title: "Pricing — Pay as you go, no subscription",
      description:
        "Premium enrichment data, pay as you go. Buy credits that never expire, or pick a monthly plan for a lower price per credit. Every waterfall bills only the provider that found the data.",
      path: "/pricing",
    }),
    scripts: [jsonLd(faqJsonLd(faqs.map(({ q, a }) => ({ q, a }))))],
  }),
  component: Pricing,
});

function Pricing() {
  return (
    <>
      <PageHero
        kicker="No subscription required."
        title="Premium enrichment data, pay as you go."
        lede="Start with credits that never expire, or pick a monthly plan for a lower price per credit. Every waterfall bills only the provider that found the data."
      />

      {/* ===== Plans — four cells on one row, the way in first ===== */}
      <Band>
        <Cells className="sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Cell key={plan.name} className="flex flex-col px-6 py-10 sm:px-8">
              <p className="text-[15px] font-medium text-foreground">
                {plan.name}
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="text-[clamp(30px,2.6vw,38px)] font-medium leading-none tracking-[-0.045em] text-foreground">
                  {plan.price}
                </span>
                <span className="text-[14px] text-muted-foreground">
                  {plan.cadence}
                </span>
              </p>
              <p className="mt-3 text-[15px] text-foreground">{plan.credits}</p>
              <p className="mt-0.5 h-5 text-[13.5px] text-muted-foreground">
                {plan.perCredit}
              </p>
              <ul className="mt-6 space-y-2 border-t border-[var(--rule)] pt-6 text-[14.5px] text-muted-foreground">
                {plan.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <a
                  href={appInfo.links.signupUrl}
                  rel="nofollow"
                  className={cn(
                    "inline-flex h-10 w-full items-center justify-center rounded-[8px] border text-[15px] font-medium",
                    plan.featured ? buttonSkin.primary : buttonSkin.secondary,
                  )}
                >
                  Start free
                </a>
              </div>
            </Cell>
          ))}
        </Cells>

        {/* Shared by every plan — said once instead of on every card. */}
        <div className="flex flex-col gap-3 px-6 py-6 text-[14.5px] sm:px-8 lg:flex-row lg:items-center lg:gap-8">
          <span className="font-medium text-foreground">
            Every plan includes
          </span>
          <span className="text-muted-foreground">{included.join(" · ")}</span>
        </div>

        <Cells>
          <Cell className="flex flex-col gap-5 px-6 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[17px] font-medium text-foreground">
                Larger volumes and enterprise
              </p>
              <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">
                Custom annual plans take sheets up to 2M rows. For custom terms
                and dedicated support, tell us what you run and we&apos;ll put a
                plan together.
              </p>
            </div>
            <CalButton
              variant="ghost"
              className={cn(
                "inline-flex h-11 shrink-0 items-center justify-center rounded-[8px] border px-5 text-[15px] font-medium",
                buttonSkin.secondary,
              )}
            >
              Book a call
            </CalButton>
          </Cell>
        </Cells>
      </Band>

      {/* ===== Every plan side by side, folded away by default ===== */}
      <Band className="mt-3">
        <PlanComparison />
      </Band>

      {/* ===== What a result costs ===== */}
      <Band>
        <SectionHead
          title="What a result costs."
          lede="Measured averages against the public list prices of waterfall providers. Misses cost nothing."
        />
        <LandingEconomics />
      </Band>

      <Band>
        <SectionHead title="Questions about pricing." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}

/* Every plan's price and limits, from the rows the app's Plans tab renders,
   in a white card like the plans above it. A <details> so the table is in
   the page without a script and folds away; the summary's control is a
   secondary button (the cards' "Start free" is the primary), and each plan
   ends in a button of its own, pay as you go's primary as on its card. */
function PlanComparison() {
  return (
    <Cells>
      <Cell>
        <details className="group">
          <summary className="flex cursor-pointer list-none flex-col gap-4 px-6 py-7 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:flex-row sm:items-center sm:justify-between sm:px-10 [&::-webkit-details-marker]:hidden">
            <div>
              <p className={type.subheading}>Compare all plans</p>
              <p className={cn("mt-1", type.small)}>
                Price, credits and limits of every plan, side by side.
              </p>
            </div>
            <span
              className={cn(
                "inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-[8px] border px-4 text-[14px] font-medium transition-[background,border-color] sm:self-auto",
                buttonSkin.secondary,
              )}
            >
              <span className="group-open:hidden">Show all plans</span>
              <span className="hidden group-open:inline">Hide</span>
              <ChevronDown
                aria-hidden
                strokeWidth={2}
                className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </span>
          </summary>
          <div className="overflow-x-auto border-t border-[var(--rule)]">
            <table className="w-full min-w-[860px] table-fixed border-collapse text-left text-[14px]">
              <thead>
                <tr>
                  <td className="w-[28%] px-6 py-5 sm:px-10" />
                  {PLAN_COLUMNS.map((column) => (
                    <th
                      key={column.slug}
                      scope="col"
                      className="px-3 py-5 align-bottom last:pr-6 sm:last:pr-10 text-[16px] font-medium tracking-[-0.015em] text-foreground"
                    >
                      {column.name}
                    </th>
                  ))}
                </tr>
              </thead>
              {PLAN_COMPARISON.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th
                      colSpan={PLAN_COLUMNS.length + 1}
                      scope="rowgroup"
                      className="border-t border-[var(--rule)] px-6 pb-2 pt-7 font-medium text-muted-foreground sm:px-10"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr
                      key={row.label}
                      className="border-t border-[var(--rule)]"
                    >
                      <th
                        scope="row"
                        className="px-6 py-3.5 align-top font-normal sm:px-10"
                      >
                        <span className="text-foreground">{row.label}</span>
                        <span className="mt-0.5 block max-w-[34ch] leading-snug text-muted-foreground">
                          {row.hint}
                        </span>
                      </th>
                      {PLAN_COLUMNS.map((column) => (
                        <td
                          key={column.slug}
                          className="px-3 py-3.5 align-top text-foreground last:pr-6 sm:last:pr-10"
                        >
                          {row.value(column)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
              <tfoot>
                <tr className="border-t border-[var(--rule)]">
                  <td className="px-6 py-6 sm:px-10" />
                  {PLAN_COLUMNS.map((column) => (
                    <td
                      key={column.slug}
                      className="px-3 py-6 last:pr-6 sm:last:pr-10"
                    >
                      <a
                        href={appInfo.links.signupUrl}
                        rel="nofollow"
                        className={cn(
                          "inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-[8px] border px-3 text-[14px] font-medium",
                          column.slug === "free"
                            ? buttonSkin.primary
                            : buttonSkin.secondary,
                        )}
                      >
                        {column.slug === "free" ? "Start free" : "Get started"}
                      </a>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </details>
      </Cell>
    </Cells>
  );
}
