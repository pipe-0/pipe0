/**
 * What pipe0 costs: the plan ladder and the price of a credit bought
 * one-off. Keep in sync with the app's billing page and with
 * pipe0-server-ts/packages/common/src/stripe-product-catalog.ts (plan
 * prices, `PLAN_FEATURES.highVolumeCapacity`, `PAY_AS_YOU_GO.centsPerCredit`).
 * The pricing page and the Clay alternatives calculator read this file.
 */

/** Dollars for a credit bought one-off, with or without a plan. Such
 *  credits never expire. */
export const PAY_AS_YOU_GO = 0.035;

export type Plan = {
  /** Dollars a month. */
  price: number;
  /** Credits refilled every month. */
  credits: number;
  /** High-volume billing slots: an operation enrolled at its first
   *  high-volume price takes one. */
  slots: number;
};

export const plans = [
  { price: 49, credits: 1_600, slots: 1 },
  { price: 149, credits: 5_000, slots: 6 },
  { price: 349, credits: 12_000, slots: 12 },
  { price: 999, credits: 35_000, slots: 30 },
  { price: 1_999, credits: 72_000, slots: 30 },
] as const satisfies readonly Plan[];

/** A plan's price for one credit, in dollars. */
export const perCredit = (plan: Plan) => plan.price / plan.credits;
