import type { ContentPage, Frontmatter } from "@/lib/content";

export type Review = ContentPage<Frontmatter<"reviews">>;

export const REVIEWS_DESCRIPTION =
  "Hands-on reviews of sales data and GTM tools: what each one is good at, " +
  "what it costs, and who should skip it. Scored on four fixed criteria, " +
  "with every price and fact sourced and dated.";

/** Drafts render in `vite dev` (with a banner) and nowhere else. */
export const SHOW_DRAFTS = process.env.NODE_ENV === "development";

export type CriterionKey = keyof Review["data"]["scores"];

/**
 * The scoring rubric, in display order. The hub's methodology section
 * prints these verbatim, so a score always points back to its definition.
 */
export const CRITERIA: {
  key: CriterionKey;
  label: string;
  rubric: string;
}[] = [
  {
    key: "easeOfUse",
    label: "Ease of use",
    rubric:
      "How long it takes a sales or ops person to get a first useful " +
      "result without help, and how much of the product they can use " +
      "without a specialist.",
  },
  {
    key: "dataQuality",
    label: "Data quality",
    rubric:
      "Coverage and accuracy of the contact, company or business data it " +
      "returns, across regions, job titles and industries, not only US tech.",
  },
  {
    key: "pricingValue",
    label: "Pricing value",
    rubric:
      "What a found email, phone number or list row really costs once " +
      "credits, seats, top-ups and expiry are counted, and how predictable " +
      "the bill is.",
  },
  {
    key: "agentAccess",
    label: "API and agent access",
    rubric:
      "How much of the product an API, MCP server or AI agent can use " +
      "without a person clicking in the UI first, and on which plans.",
  },
];

/** Mean of the scored criteria, to one decimal. The only overall score. */
export function overallScore(scores: Review["data"]["scores"]): number {
  const values = CRITERIA.map((c) => scores[c.key].score).filter(
    (v): v is number => v !== null,
  );
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  return Math.round(mean * 10) / 10;
}

/** "3.4", always one decimal, so 4 reads as "4.0". A criterion that doesn't apply reads "N/A". */
export function formatScore(score: number | null): string {
  return score === null ? "N/A" : score.toFixed(1);
}

export function isVisible(review: Pick<Review, "data">): boolean {
  return SHOW_DRAFTS || review.data.draft !== true;
}

/** "$49/mo", "$39" for a one-time credit pack, "Free" when the cheapest paid plan is $0. */
export function formatStartingPrice(review: Pick<Review, "data">): string {
  const { startingAt, startingAtPeriod } = review.data.pricing;
  if (startingAt === 0) return "Free";
  return startingAtPeriod === "one-time" ? `$${startingAt}` : `$${startingAt}/mo`;
}

/** The disclosure line under the byline. */
export function disclosureFor(review: Pick<Review, "data">): string {
  const { disclosure, relationship, tool } = review.data;
  if (disclosure) return disclosure;
  switch (relationship) {
    case "supplier":
      return `pipe0 buys data from ${tool.name} and uses it in its waterfalls. The scores come from our own benchmark, not from that relationship.`;
    case "neutral":
      return `pipe0 neither competes with nor buys from ${tool.name}.`;
    default:
      return `pipe0 sells data enrichment and competes with ${tool.name} in parts of this review. We say where ${tool.name} is better.`;
  }
}
