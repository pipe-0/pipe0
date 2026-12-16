/*
 * The words a catalog entry's prices are told in, for its page and for the
 * details behind a price.
 */

type Mode = {
  /** As a bill names it. */
  label: string;
  /** What one charge is for, read after a price: "0.07 credits per result". */
  unit?: string;
  /** When it charges, where the unit alone does not say. */
  rule?: string;
};

/** When an operation bills. */
export const BILLING = {
  onSuccess: {
    label: "On success",
    rule: "You pay only when it returns a result.",
  },
  always: {
    label: "Always",
    rule: "You pay for every run, with or without a result.",
  },
  perResult: { label: "Per result", unit: "per result" },
  perSearch: { label: "Per search", unit: "per search" },
  // "Per page" says nothing until the page has a size.
  perPage: {
    label: "Per page of 100 records",
    unit: "per page",
    rule: "You pay for every page of results. A page holds up to 100 records.",
  },
  usage: { label: "Usage" },
  none: { label: "n/a" },
} satisfies Record<string, Mode>;

export type Billing = keyof typeof BILLING;

/** A mode's words, each of which a mode may leave out. */
export const billingWords = (billing: Billing): Mode => BILLING[billing];

/** What `billingModes` reads of a line in a provider list. */
type Line = {
  billing: Billing;
  price: { standard: number } | null;
  /** Stands in for a price that is no number ("Usage-based"). */
  priceLabel?: string;
};

/** The ways a list's lines bill, leaving out the lines that cost nothing. */
export function billingModes(lines: readonly Line[]): Billing[] {
  const charged = lines.filter(
    ({ price, priceLabel }) => priceLabel || (price && price.standard > 0),
  );
  return [...new Set(charged.map((line) => line.billing))];
}

/**
 * When a list of providers charges, said once for the whole list. Nothing
 * where its lines bill in different ways: there each line says its own.
 */
export function billingRule(
  lines: readonly Line[],
  /** The list is a waterfall: its lines are tried in order. */
  ordered = false,
): string | undefined {
  const [mode, ...others] = billingModes(lines);
  if (!mode || others.length > 0) return undefined;
  // A waterfall stops at the first result, so one provider bills.
  if (ordered && mode === "onSuccess") {
    return "Tried in order until one returns a result. You pay only for the provider that does.";
  }
  return billingWords(mode).rule;
}

/** "credit" for exactly one, "credits" for any other amount. */
export const creditWord = (amount: number) =>
  amount === 1 ? "credit" : "credits";
