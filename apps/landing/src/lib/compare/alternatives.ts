import type { ToolName } from "@/lib/pricing/alternatives";

/**
 * What Clay and five tools sold as alternatives to it are, apart from what
 * they cost: the facts the Clay alternatives calculator sets side by side.
 * The prices are in lib/pricing/alternatives.ts.
 *
 * Every value here follows /blog/clay-alternatives (its kinds of tool, its
 * comparison table and its chart of rows), and that post's fact base says
 * where each comes from. Change the two together.
 *
 * - Kinds. The post's kinds of tool, and what each means in a few words.
 *   pipe0 is table first and agent first at once. Freckle is filed under
 *   table first, as in the post; "partly" agent first is Florian's "now also
 *   has a bit of an agent interface" (2026-12-10) and its own terminal-first
 *   positioning since May 2026. A plain "no" there would contradict what
 *   Freckle says of itself.
 * - Rows per table, on self-serve plans, as each vendor publishes them and
 *   untested by us: Clay 50,000 on every plan; Bitscale 100,000 on Growth
 *   and Booster (50,000 on Free, unlimited on Enterprise); Floqer 500,000
 *   (5 million on Enterprise); Freckle "unlimited rows" from Build. Deepline
 *   keeps no table. Read again on 2026-12-10.
 * - API without a table (the post's "stateless enrichment API"): a call
 *   that returns an enriched record without a table being operated. Clay
 *   runs functions built in its app and is polled; Floqer's one synchronous
 *   call is a web research agent: "no". Bitscale's Tools API runs one
 *   enrichment on one record: "partly". Freckle sells an HTTP API and
 *   publishes no docs for it: "partly" is a guess. Never write that one of
 *   them has no API; they all have one.
 *
 * To compare the tools on something new, add it to `Facts`, give every tool
 * its value, and add a row to components/features/tools/clay-alternatives.
 */

export type Answer = "yes" | "partly" | "no";

/** The kinds of tool, and what each means, to follow the kind's name. */
export const kinds = {
  "Table first": "the list is a table, every enrichment a column",
  "Agent first": "an AI agent gets the data directly",
  "Workflow first": "every record runs through one workflow",
} as const;

export type Kind = keyof typeof kinds;

export type Facts = {
  /** The kinds a tool is; a kind left out is a "no". */
  kinds: Partial<Record<Kind, Answer>>;
  /** Rows a table holds; nothing for a tool without tables. */
  rows?: number | "unlimited";
  /** Whether it enriches a record in one call, without a table. */
  api: Answer;
};

export const facts: Record<ToolName, Facts> = {
  Clay: { kinds: { "Table first": "yes" }, rows: 50_000, api: "no" },
  pipe0: {
    kinds: { "Table first": "yes", "Agent first": "yes" },
    rows: 2_000_000,
    api: "yes",
  },
  Bitscale: { kinds: { "Table first": "yes" }, rows: 100_000, api: "partly" },
  Deepline: { kinds: { "Agent first": "yes" }, api: "yes" },
  Floqer: { kinds: { "Workflow first": "yes" }, rows: 500_000, api: "no" },
  Freckle: {
    kinds: { "Table first": "yes", "Agent first": "partly" },
    rows: "unlimited",
    api: "partly",
  },
};

/** Where the facts were read, besides the pricing pages. */
export const factSources = [
  {
    label: "Clay API and CLI",
    href: "https://university.clay.com/docs/clay-api-cli",
  },
  { label: "Floqer API", href: "https://www.floqer.com/docs/openapi.json" },
  {
    label: "Bitscale Tools API",
    href: "https://docs.bitscale.ai/api-reference/tools/overview",
  },
  {
    label: "Freckle CLI announcement",
    href: "https://freckle.io/blog/cli-announcment",
  },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview.md",
  },
];
