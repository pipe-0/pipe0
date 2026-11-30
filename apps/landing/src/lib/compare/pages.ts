/**
 * The comparison pages, flagship first. The sitemap and llms.txt list them
 * in this order.
 *
 * Each one is a route file of its own, src/routes/_landing/compare/<slug>.tsx,
 * holding its copy, its sections and their order. They share building blocks
 * (components/features/compare), not a template: a page is free to drop a
 * block, reorder the sections, or carry a design nothing else uses. To add a
 * page, write its route file, then list it here and in the footer.
 *
 * Writing rules for every one of them:
 * - Headings are plain strings in one typeface; no italic-serif highlight
 *   on comparison pages.
 * - The hero's sentence never ends in a formula ("Here is the factual
 *   comparison." is banned); end on the sharpest concrete claim, and vary
 *   the structure per competitor.
 * - FAQ questions are phrased like searches; yes/no questions get answers
 *   that start with Yes or No; vary answer lengths.
 * - No em dashes, no "seamless"/"supercharge"/"game-changer", no
 *   rule-of-three sentence rhythm.
 */
export const comparePages: {
  slug: string;
  competitor: string;
  /** The page's line in llms.txt. */
  llmsLine: string;
}[] = [
  {
    slug: "pipe0-vs-clay",
    competitor: "Clay",
    llmsLine: "Factual comparison for data enrichment and sales automation",
  },
  {
    slug: "pipe0-vs-apollo",
    competitor: "Apollo",
    llmsLine:
      "Outreach platform with one database vs agentic GTM workspace with 50+ providers",
  },
  {
    slug: "pipe0-vs-zoominfo",
    competitor: "ZoomInfo",
    llmsLine:
      "Enterprise B2B database vs usage-priced multi-provider enrichment",
  },
  {
    slug: "pipe0-vs-fullenrich",
    competitor: "FullEnrich",
    llmsLine:
      "Curated waterfalls in a full engine vs a focused email and phone waterfall",
  },
  {
    slug: "pipe0-vs-treg",
    competitor: "Treg",
    llmsLine:
      "Quality-ordered waterfalls and a typed data model vs a pay-per-call gateway that relays raw responses",
  },
  {
    slug: "pipe0-vs-deepline",
    competitor: "Deepline",
    llmsLine:
      "Composable building blocks and sheets vs plays, tested on speed, coverage, and cost",
  },
  {
    slug: "pipe0-vs-landbase",
    competitor: "Landbase",
    llmsLine:
      "Usage-based agent enrichment with sheets vs an upmarket CLI for GTM datasets",
  },
];
