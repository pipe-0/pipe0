import type { PaperBar } from "@/components/charts/columns";

/**
 * Proof: one benchmark. The numbers, kept in one place for every chart and
 * table that shows them.
 *
 * Mobile numbers found from 150 LinkedIn profiles (evidence.md, run
 * 20260804T202803Z-237d): pipe0 waterfall 94%, cheapest-first routing over
 * the four Treg phone providers we could benchmark 72%, the two cheap
 * providers alone 36%. Keep the method: it is what makes the number
 * believable.
 */

export const coverageBars: PaperBar[] = [
  { label: "pipe0 waterfall", value: "94%", size: 0.94, ours: true },
  { label: "Traditional waterfall", value: "72%", size: 0.72 },
  { label: "Two cheap providers", value: "36%", size: 0.36 },
];

/**
 * Work emails found for 120 LinkedIn profiles (evidence.md; runs 9ef2, d3c3
 * and 9379 give the same counts), compared with the same kinds of tool as the
 * mobile numbers: pipe0 waterfall 84% (101), a traditional waterfall 73%
 * (88: LeadMagic, Prospeo and Wiza), the two cheap providers, LeadMagic and
 * Prospeo, 53% (64).
 *
 * The mobile waterfall has Aviato as a fourth. It is left out here, as it is
 * from pipe0's own: with it the count is 100, but where its emails could be
 * checked against others, fewer than half agreed (47%).
 */
export const emailBars: PaperBar[] = [
  { label: "pipe0", value: "84%", size: 0.84, ours: true },
  { label: "Traditional waterfall", value: "73%", size: 0.73 },
  { label: "Two cheap providers", value: "53%", size: 0.53 },
];
export const emailCoverage =
  "Work emails found from 120 LinkedIn profiles: pipe0 waterfall 84%, traditional waterfall 73%, two cheap providers 53%.";

/**
 * How old the data is, on average, in weeks: 2 at pipe0, 2 to 4 at other
 * premium providers, 4 to 12 at cheap ones. Florian's figures, given as an
 * example (2026-12-27, "something like that"); there is no measurement in
 * evidence.md yet.
 */
export const ages = [
  { label: "pipe0", value: "2 weeks", from: 0, to: 2, ours: true },
  { label: "Premium providers", value: "2–4 weeks", from: 2, to: 4 },
  { label: "Cheap providers", value: "4–12 weeks", from: 4, to: 12 },
];
export const freshness =
  "Average age of the data: pipe0 2 weeks, other premium providers 2 to 4 weeks, cheap providers 4 to 12 weeks.";

/** What was found, in a sentence. */
export const coverage =
  "Mobile numbers found from 150 LinkedIn profiles: pipe0 waterfall 94%, traditional waterfall 72%, two cheap providers 36%.";
