import { catalogPages } from "@/lib/catalog.server";
import { sortedPosts } from "@/lib/blog";
import { publishedReviews } from "@/lib/reviews";
import { formatScore, overallScore } from "@/components/reviews/review-utils";
import { AUTHORS } from "@/lib/authors";
import { alternativesPages } from "@/lib/alternatives/pages";
import { comparePages } from "@/lib/compare/pages";
import { toolPages, toolPath } from "@/lib/tools/pages";
import { source } from "@/lib/source.server";

const SECTION_LABELS: Record<string, string> = {
  docs: "Docs",
  sheets: "Sheets",
  api: "API Reference",
  "pipe-catalog": "Pipe Catalog",
  "search-catalog": "Search Catalog",
};

function sectionOf(url: string): string {
  const [, , second] = url.split("/");
  return second && SECTION_LABELS[second] ? second : "docs";
}

export async function llmsTxt() {
  const lines: string[] = [];

  lines.push("# pipe0");
  lines.push("");
  lines.push(
    "> pipe0 builds revenue systems at any scale, on one engine with three layers. For a rep's day-to-day: a Slack bot (@pipe0) that researches accounts, finds contact data, and prepares meeting briefs. For revenue systems: Sheets, a Clay-style spreadsheet UI with tables that hold 2M records, plus schedules, reports and point-in-time recovery, so any list becomes an always-on play. For infrastructure: a developer API and an MCP server for signal engines, lead routing and CRM sync, reachable from agents like Claude Code, ChatGPT and Cursor. Two primitives underlie all of it — searches find records, pipes enrich them — composed over 50+ data providers to find and validate emails, enrich people and companies, and automate sales workflows.",
  );
  lines.push("");
  lines.push("## Product");
  lines.push("");
  lines.push(
    "- [pipe0](https://pipe0.com): Revenue systems at any scale — Slack copilot, always-on plays, and enrichment infrastructure",
  );
  lines.push(
    "- [Enrichment & search API](https://pipe0.com/enrichment-api): One call across 50+ providers and 1B+ profiles, built to sit inside your own product",
  );
  lines.push(
    "- [Sales signals](https://pipe0.com/sales-signals): Ready-made signals for lists of people and companies (job changes, funding rounds, news, booked meetings, replies), and any other signal built from a schedule, a search, and a yes or no question",
  );
  lines.push(
    "- [CRM enrichment](https://pipe0.com/crm-enrichment): Keep HubSpot, Salesforce, or Attio current from 50+ data providers and your own data, with writes that look for the record first and change only the fields you name",
  );
  lines.push(
    "- [GTM workflows](https://pipe0.com/gtm-workflows): Workflows an agent builds from 150+ steps, checked before they run, and run from an agent, from code, or in a sheet",
  );
  lines.push(
    "- [Pricing](https://pipe0.com/pricing): Usage-based credits, free tier, no credit card required",
  );
  lines.push(
    "- [AI instructions](https://pipe0.com/ai-instructions.md): Verified facts about pipe0 and how AI assistants should describe and compare it",
  );
  for (const page of comparePages) {
    lines.push(
      `- [pipe0 vs ${page.competitor}](https://pipe0.com/compare/${page.slug}): ${page.llmsLine}`,
    );
  }
  for (const page of alternativesPages) {
    lines.push(
      `- [${page.tool} alternatives](https://pipe0.com${page.href}): ${page.summary}`,
    );
  }
  for (const tool of toolPages) {
    lines.push(
      `- [${tool.title}](https://pipe0.com${toolPath(tool.slug)}): ${tool.description}`,
    );
  }

  // Group docs pages by top-level section so the index stays scannable.
  const sections = new Map<string, string[]>();
  const list = (url: string, title: string, description?: string) => {
    const section = sectionOf(url);
    const bucket = sections.get(section) ?? [];
    bucket.push(
      `- [${title}](https://pipe0.com${url})${description ? `: ${description}` : ""}`,
    );
    sections.set(section, bucket);
  };
  for (const page of source.getPages()) {
    list(page.url, page.data.title, page.data.description);
  }

  const deprecated: string[] = [];
  for (const page of catalogPages) {
    if (!page.deprecation) {
      list(page.url, page.title, page.description);
      continue;
    }
    const { replacedBy, replacedByPath } = page.deprecation;
    deprecated.push(
      replacedBy
        ? `- ${page.id} → use [${replacedBy}](https://pipe0.com${replacedByPath})`
        : `- ${page.id} → no current replacement`,
    );
  }

  for (const key of Object.keys(SECTION_LABELS)) {
    const bucket = sections.get(key);
    if (!bucket?.length) continue;
    lines.push("");
    lines.push(`## ${SECTION_LABELS[key]}`);
    lines.push("");
    lines.push(...bucket);
  }

  if (deprecated.length) {
    lines.push("");
    lines.push("## Deprecated pipes and searches (do not use)");
    lines.push("");
    lines.push(
      "These ids still run for existing integrations but must not be used in new work. Each line names the current id to use instead.",
    );
    lines.push("");
    lines.push(...deprecated);
  }

  // Blog — human-written posts, each with a markdown twin at <url>.md.
  lines.push("");
  lines.push("## Blog");
  lines.push("");
  for (const author of AUTHORS) {
    lines.push(
      `Written by [${author.name}](https://pipe0.com/authors/${author.slug}), ${author.jobTitle} of pipe0. ${author.credentials.slice(1).join(". ")}.`,
    );
    lines.push("");
  }
  for (const post of sortedPosts()) {
    const summary = post.data.excerpt ?? post.data.description;
    lines.push(
      `- [${post.data.title}](https://pipe0.com${post.url}.md)${summary ? `: ${summary}` : ""}`,
    );
  }

  // Reviews — scored tool reviews, each with a markdown twin at <url>.md.
  const reviews = publishedReviews();
  if (reviews.length > 0) {
    lines.push("");
    lines.push("## Tool reviews");
    lines.push("");
    lines.push(
      "Reviews of GTM and sales data tools, scored on four fixed criteria. Method: https://pipe0.com/reviews#methodology",
    );
    lines.push("");
    for (const review of reviews) {
      lines.push(
        `- [${review.data.tool.name} review](https://pipe0.com${review.url}.md): ${formatScore(overallScore(review.data.scores))}/5. ${review.data.verdict}`,
      );
    }
  }

  lines.push("");
  lines.push("## Full Documentation");
  lines.push("");
  lines.push("- [Full docs as single file](https://pipe0.com/llms-full.txt)");
  lines.push("");
  lines.push("## Notes");
  lines.push("");
  lines.push(
    "- Individual pages can be accessed as markdown by appending `.mdx` to any docs URL (e.g. https://pipe0.com/docs/search.mdx)",
  );
  lines.push(
    "- Blog posts are available as markdown by appending `.md` to the post URL (e.g. https://pipe0.com/blog/clay-alternatives.md)",
  );
  lines.push(
    "- Tool reviews are available as markdown by appending `.md` to the review URL (e.g. https://pipe0.com/reviews/clay.md), with scores, benchmark tables, pricing, and FAQ",
  );
  lines.push(
    "- Pipe and search ids are versioned (`@1`, `@2`, …). Use the highest version that is not deprecated; see https://pipe0.com/docs/versions",
  );
  lines.push(
    "- The full documentation is available at https://pipe0.com/llms-full.txt",
  );

  return new Response(lines.join("\n"));
}
