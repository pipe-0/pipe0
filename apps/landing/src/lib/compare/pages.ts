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
export const comparePages = [
  {
    slug: "pipe0-vs-clay",
    logo: "/media/website/logos/replaced-clay.png",
    competitor: "Clay",
    llmsLine: "Factual comparison for data enrichment and sales automation",
  },
  {
    slug: "pipe0-vs-apollo",
    logo: "/media/reviews/logos/apollo.png",
    competitor: "Apollo",
    llmsLine:
      "A contact database with a built-in sequencer vs many benchmarked providers behind one sheet, API and MCP server",
  },
  {
    slug: "pipe0-vs-zoominfo",
    logo: "/media/reviews/logos/zoominfo.png",
    competitor: "ZoomInfo",
    llmsLine:
      "One enterprise database on annual licenses vs many providers paid as you go",
  },
  {
    slug: "pipe0-vs-fullenrich",
    logo: "/media/reviews/logos/fullenrich.png",
    competitor: "FullEnrich",
    llmsLine:
      "A fixed waterfall for emails and phones vs waterfalls you can reorder inside a full enrichment engine",
  },
  {
    slug: "pipe0-vs-treg",
    logo: "/media/reviews/logos/treg.png",
    competitor: "Treg",
    llmsLine:
      "An open gateway that routes cheapest first vs benchmark-ordered waterfalls on a unified data model",
  },
  {
    slug: "pipe0-vs-monid",
    logo: "/media/reviews/logos/monid.png",
    competitor: "Monid",
    llmsLine:
      "One key for 4,400+ tools, one provider per call, vs benchmark-ordered waterfalls on a unified data model",
  },
  {
    slug: "pipe0-vs-deepline",
    logo: "/media/website/logos/replaced-deepline.png",
    competitor: "Deepline",
    llmsLine:
      "Plays stored on Deepline's side vs blocks composed per request, with a 20-record test",
  },
  {
    slug: "pipe0-vs-landbase",
    logo: "/media/website/logos/replaced-landbase.png",
    competitor: "Landbase",
    llmsLine:
      "Datasets built on Landbase's own database vs an answer per call from the provider you choose",
  },
] as const satisfies readonly {
  slug: string;
  /** A small square logo, for the footer and for wherever the tool's mark
   *  stands in for its name. */
  logo: string;
  competitor: string;
  /** The page's line in llms.txt. */
  llmsLine: string;
}[];

/** A tool pipe0 has a comparison page for. */
export type Competitor = (typeof comparePages)[number]["competitor"];
