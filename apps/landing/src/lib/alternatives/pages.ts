/**
 * Every page we have on the alternatives to a tool, in the order the index
 * at /alternatives lists them. The footer, the sitemap and llms.txt read
 * the same list.
 *
 * A page under /alternatives is a route file of its own,
 * src/routes/_landing/alternatives/<tool>.tsx, holding its copy, its
 * sections and their order, like a comparison page (lib/compare/pages.ts).
 * The pages share one format and its building blocks
 * (components/features/alternatives): the hero with the three alternatives
 * in it, chapters with one drawing each, two sister sections, the other
 * notable tools, and the questions with a list of links. Older ones are
 * blog posts; they are listed here so the index has them all in one place.
 *
 * Writing rules, on top of the comparison pages' own:
 * - Every page tells its own story. None is another page with the tools
 *   swapped: a reader, and a search engine, can tell. The chapters start
 *   from what only the page's tool does, and the drawings that make its
 *   own points are drawn for it (<tool>-story.tsx).
 * - The page is organised by what differs, not by tool: one point at a
 *   time with one drawing, and tools that give the same answer share a
 *   side.
 * - A point's title is the point of view, said about the tool the page is
 *   named for. A side is one short piece of text.
 * - pipe0 comes first among the alternatives and gets no label.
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
      "Monid is a gateway to 4,400+ data tools for AI agents, not an orchestrator. Treg, Deepline and pipe0 compared on who runs the job, test results and price.",
    covers: ["Treg", "Deepline", "pipe0"],
  },
  {
    tool: "Deepline",
    href: "/alternatives/deepline",
    logo: "/media/website/logos/replaced-deepline.png",
    summary:
      "Deepline is agent first and saves every workflow as a Play. Landbase, Treg and pipe0 compared on orchestration, how long a lookup waits and what a result costs.",
    covers: ["Landbase", "Treg", "pipe0"],
  },
  {
    tool: "Bitscale",
    href: "/alternatives/bitscale",
    logo: "/media/reviews/logos/bitscale.png",
    summary:
      "Bitscale is a visual orchestrator, like Clay: a person builds a grid in the browser. Clay, Floqer, Deepline and pipe0 compared on agents, providers and price.",
    covers: ["Clay", "Floqer", "Deepline", "pipe0"],
  },
  {
    tool: "Floqer",
    href: "/alternatives/floqer",
    logo: "/media/reviews/logos/floqer.png",
    summary:
      "Floqer is workflow first: the steps live apart from the data, and every lookup runs through a workflow. Clay, Deepline and pipe0 compared on data model and price.",
    covers: ["Clay", "Deepline", "pipe0"],
  },
  {
    tool: "Freckle",
    href: "/alternatives/freckle",
    logo: "/media/reviews/logos/freckle.png",
    summary:
      "Freckle is a GTM orchestrator built for coding agents. Clay, Deepline and pipe0 compared on who builds the workflow, what a month costs and compliance.",
    covers: ["Clay", "Deepline", "pipe0"],
  },
  {
    tool: "RocketReach",
    href: "/alternatives/rocketreach",
    logo: "/media/reviews/logos/rocketreach.png",
    summary:
      "RocketReach answers every lookup from its own contact database. Surfe and pipe0 compared on what a waterfall finds, workflows and what a month costs.",
    covers: ["Surfe", "pipe0"],
  },
  {
    tool: "Cognism",
    href: "/alternatives/cognism",
    logo: "/media/reviews/logos/cognism.png",
    summary:
      "Cognism is one contact database on purpose, with strong compliance. Surfe, Crustdata and pipe0 compared on our mobile number test, workflows and price.",
    covers: ["Surfe", "Crustdata", "pipe0"],
  },
  {
    tool: "Lusha",
    href: "/alternatives/lusha",
    logo: "/media/website/logos/replaced-lusha.png",
    summary:
      "Lusha's waterfall fills in only the people it already has. Surfe, Crustdata and pipe0 compared on our mobile number test, workflows and price.",
    covers: ["Surfe", "Crustdata", "pipe0"],
  },
  {
    tool: "Instantly",
    href: "/alternatives/instantly",
    logo: "/media/reviews/logos/instantly.png",
    summary:
      "Instantly and lemlist are close to feature parity. lemlist, Amplemarket, Nooks and HeyReach compared on channels, fresh lists, price and compliance.",
    covers: ["lemlist", "Amplemarket", "Nooks", "HeyReach"],
  },
  {
    tool: "lemlist",
    href: "/alternatives/lemlist",
    logo: "/media/reviews/logos/lemlist.png",
    summary:
      "lemlist puts email, LinkedIn, WhatsApp and calls in one sequence. Instantly, Amplemarket, Nooks and HeyReach compared on channels, fresh lists and price.",
    covers: ["Instantly", "Amplemarket", "Nooks", "HeyReach"],
  },
  {
    tool: "Amplemarket",
    href: "/alternatives/amplemarket",
    logo: "/media/reviews/logos/amplemarket.png",
    summary:
      "Amplemarket is a sales platform built around a sequencer and a dialer. lemlist, Instantly, Nooks and pipe0 compared on data, fresh lists, CRM sync and price.",
    covers: ["lemlist", "Instantly", "Nooks", "pipe0"],
  },
  {
    tool: "AI Ark",
    href: "/alternatives/ai-ark",
    logo: "/media/reviews/logos/ai-ark.png",
    summary:
      "AI Ark answers every lookup from one database. Surfe, Blitz and pipe0 compared on the work emails each found for 120 people, and what a month costs.",
    covers: ["Surfe", "Blitz", "pipe0"],
  },
  {
    tool: "ZeroBounce",
    href: "/alternatives/zerobounce",
    logo: "/media/reviews/logos/zerobounce.png",
    summary:
      "ZeroBounce checks an address without sending to it. LeadMagic, Bouncer and pipe0 compared on catch-all work domains, our test of 100 addresses and price.",
    covers: ["LeadMagic", "Bouncer", "pipe0"],
  },
  {
    tool: "Bouncer",
    href: "/alternatives/bouncer",
    logo: "/media/reviews/logos/bouncer.png",
    summary:
      "Bouncer gives clear answers on catch-all domains for less. ZeroBounce, LeadMagic and pipe0 compared on what you would send, compliance and price.",
    covers: ["ZeroBounce", "LeadMagic", "pipe0"],
  },
  {
    tool: "BuiltWith",
    href: "/alternatives/builtwith",
    logo: "/media/reviews/logos/builtwith.png",
    summary:
      "BuiltWith sees only what a company's website shows. Wappalyzer, TheirStack and pipe0, which combines several sources, compared on coverage and price.",
    covers: ["Wappalyzer", "TheirStack", "pipe0"],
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
