/**
 * What Clay costs, from its published tier list (clay.com/pricing, plans
 * introduced 2026-03-11): the price of each Actions tier and each Data
 * Credits tier, per plan, on monthly and annual billing (annual prices are
 * the monthly equivalent). Top-ups are Clay's documented rule: Data Credits
 * only, a 30% premium on the plan's rate, 250 credits minimum, at most 4x
 * the monthly allocation. Actions can't be topped up.
 *
 * The calculator in /blog/clay-pricing, the figures of that post and the
 * Clay alternatives calculator under /tools all read this file. When Clay
 * changes its tiers, change them here and in the post.
 */

export const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const usd = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);

type Tier = { qty: number; monthly: number; annual: number };

const PLANS = {
  launch: {
    name: "Launch",
    actions: [
      { qty: 15_000, monthly: 60, annual: 54 },
      { qty: 40_000, monthly: 150, annual: 135 },
      { qty: 60_000, monthly: 200, annual: 180 },
      { qty: 100_000, monthly: 290, annual: 261 },
      { qty: 200_000, monthly: 540, annual: 486 },
    ],
    credits: [
      { qty: 2_500, monthly: 125, annual: 113 },
      { qty: 6_000, monthly: 290, annual: 261 },
      { qty: 10_000, monthly: 460, annual: 414 },
      { qty: 20_000, monthly: 880, annual: 792 },
      { qty: 50_000, monthly: 2_125, annual: 1_913 },
    ],
  },
  growth: {
    name: "Growth",
    actions: [
      { qty: 40_000, monthly: 205, annual: 185 },
      { qty: 60_000, monthly: 290, annual: 261 },
      { qty: 100_000, monthly: 450, annual: 405 },
      { qty: 200_000, monthly: 850, annual: 765 },
    ],
    credits: [
      { qty: 6_000, monthly: 290, annual: 261 },
      { qty: 10_000, monthly: 460, annual: 413 },
      { qty: 20_000, monthly: 880, annual: 792 },
      { qty: 50_000, monthly: 2_125, annual: 1_913 },
    ],
  },
} satisfies Record<string, { name: string; actions: Tier[]; credits: Tier[] }>;

const FREE = { actions: 500, credits: 100 };
const TOP_UP_PREMIUM = 1.3;
const TOP_UP_MIN = 250;
const TOP_UP_MAX_MULTIPLE = 4;
export const TABLE_ROW_LIMIT = 50_000;

export const RECORD_STEPS = [
  100, 250, 500, 1_000, 2_000, 3_000, 5_000, 7_500, 10_000, 15_000, 20_000,
  30_000, 50_000, 75_000, 100_000,
];

export type Billing = "monthly" | "annual";

export type Estimate =
  | { kind: "free" }
  | { kind: "enterprise"; reason: string }
  | {
      kind: "plan";
      plan: string;
      actionsTier: number;
      creditsTier: number;
      topUp: number;
      actionsCost: number;
      creditsCost: number;
      topUpCost: number;
      total: number;
    };

export function estimate(input: {
  records: number;
  creditsPerRecord: number;
  actionsPerRecord: number;
  needsCrm: boolean;
  billing: Billing;
  /** The records get a phone number, which the Free plan does not have. */
  needsPhones?: boolean;
}): Estimate {
  const actionsNeeded = input.records * input.actionsPerRecord;
  const creditsNeeded = input.records * input.creditsPerRecord;

  if (
    !input.needsCrm &&
    !input.needsPhones &&
    actionsNeeded <= FREE.actions &&
    creditsNeeded <= FREE.credits
  ) {
    return { kind: "free" };
  }

  const plan = input.needsCrm ? PLANS.growth : PLANS.launch;
  const price = (t: Tier) => t[input.billing];

  const actionsTier = plan.actions.find((t) => t.qty >= actionsNeeded);
  if (!actionsTier) {
    return {
      kind: "enterprise",
      reason: `That is ${fmt(actionsNeeded)} Actions a month, more than the largest self-serve tier (200,000).`,
    };
  }

  // The cheapest way to cover the Data Credits: a tier that fits, or a
  // smaller tier plus top-ups at the premium rate.
  let best: { tier: Tier; topUp: number; topUpCost: number } | undefined;
  for (const tier of plan.credits) {
    const short = Math.max(0, creditsNeeded - tier.qty);
    const topUp = short === 0 ? 0 : Math.max(TOP_UP_MIN, Math.ceil(short));
    if (topUp > tier.qty * TOP_UP_MAX_MULTIPLE) continue;
    const rate = price(tier) / tier.qty;
    const topUpCost = topUp * rate * TOP_UP_PREMIUM;
    if (!best || price(tier) + topUpCost < price(best.tier) + best.topUpCost) {
      best = { tier, topUp, topUpCost };
    }
  }
  if (!best) {
    return {
      kind: "enterprise",
      reason: `That is ${fmt(creditsNeeded)} Data Credits a month, beyond the largest self-serve tier and its top-up limit.`,
    };
  }

  const actionsCost = price(actionsTier);
  const creditsCost = price(best.tier);
  return {
    kind: "plan",
    plan: plan.name,
    actionsTier: actionsTier.qty,
    creditsTier: best.tier.qty,
    topUp: best.topUp,
    actionsCost,
    creditsCost,
    topUpCost: best.topUpCost,
    total: actionsCost + creditsCost + best.topUpCost,
  };
}
