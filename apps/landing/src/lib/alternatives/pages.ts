/**
 * Every page we have on the alternatives to a tool, in the order the index
 * at /alternatives lists them. The footer, the sitemap and llms.txt read
 * the same list.
 *
 * A page under /alternatives is a route file of its own,
 * src/routes/_landing/alternatives/<tool>.tsx, holding its copy, its
 * sections and their order, like a comparison page (lib/compare/pages.ts).
 * The pages share building blocks (components/features/alternatives), not a
 * template. Older ones are blog posts; they are listed here so the index
 * has them all in one place.
 *
 * Writing rules, on top of the comparison pages' own:
 * - The page is organised by what differs, not by tool: one passage per
 *   difference with one figure beside it, and tools that give the same
 *   answer share a side of the passage.
 * - A passage's title is the point of view. A side is one short piece of
 *   text.
 * - The other tools' facts come from their own pages, read on the day, and
 *   numbers come from our own tests. pipe0 is described the same way as
 *   the rest, including where it has nothing to show.
 */
export const alternatives = [
  {
    tool: "Treg",
    href: "/alternatives/treg",
    logo: "/media/reviews/logos/treg.png",
    summary:
      "Treg is a gateway to 4,300+ data tools for AI agents. Monid, Deepline and pipe0 compared on who builds the workflow, what a lookup costs and who handles your data.",
    covers: ["Monid", "Deepline", "pipe0"],
  },
  {
    tool: "Monid",
    href: "/alternatives/monid",
    logo: "/media/reviews/logos/monid.png",
    summary:
      "Monid puts 4,400+ tools behind one key, one provider per call. Treg, Deepline and pipe0 compared on the same five differences.",
    covers: ["Treg", "Deepline", "pipe0"],
  },
  {
    tool: "Clay",
    href: "/blog/clay-alternatives",
    logo: "/media/reviews/logos/clay.png",
    summary:
      "The four kinds of Clay alternative, how each one works, and where each gets slow with AI agents.",
    covers: [
      "pipe0",
      "Bitscale",
      "Loopster",
      "Freckle",
      "Treg",
      "Deepline",
      "Cargo",
      "Floqer",
    ],
  },
  {
    tool: "ZoomInfo",
    href: "/blog/zoominfo-alternatives",
    logo: "/media/reviews/logos/zoominfo.png",
    summary:
      "ZoomInfo is one database on a yearly package. Its alternatives compared by where their data comes from and how you pay.",
    covers: [
      "pipe0",
      "Apollo",
      "Cognism",
      "UpLead",
      "LeadIQ",
      "Surfe",
      "FullEnrich",
      "Clay",
    ],
  },
  {
    tool: "Deepline",
    href: "/blog/deepline-alternatives",
    logo: "/media/website/logos/replaced-deepline.png",
    summary:
      "Deepline tested against pipe0 and Landbase on the same 20 records: coverage, speed and cost per result.",
    covers: ["pipe0", "Landbase"],
  },
  {
    tool: "Apollo MCP",
    href: "/blog/apollo-mcp-alternatives",
    logo: "/media/reviews/logos/apollo.png",
    summary:
      "Where one database stops for an AI agent, and four MCP servers that get sales data in a different way.",
    covers: ["pipe0", "Amplemarket", "ZoomInfo", "Clay"],
  },
] as const satisfies readonly {
  /** The tool the alternatives are to. The page is "<tool> alternatives". */
  tool: string;
  href: string;
  /** A small square logo of that tool. */
  logo: string;
  /** One or two sentences for the index. */
  summary: string;
  /** The tools the page covers, by the names in components/tool-mark.tsx. */
  covers: readonly string[];
}[];

/** The pages under /alternatives, without the blog posts. */
export const alternativesPages = alternatives.filter((page) =>
  page.href.startsWith("/alternatives/"),
);

/** The page on the alternatives to a tool, if we have one. */
export const alternativesTo = (tool: string) =>
  alternatives.find((page) => page.tool === tool);
