import type { PaperBar } from "@/components/charts/paper-bars";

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

/** The same in a sentence. */
export const coverage =
  "Mobile numbers found from 150 LinkedIn profiles: pipe0 waterfall 94%, traditional waterfall 72%, two cheap providers 36%.";
