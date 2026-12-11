import { formatDate, lastRevised } from "@/components/blog/blog-utils";
import {
  listBenchmarkMarkdown,
  type ChartName,
} from "@/components/reviews/list-benchmark";
import {
  CRITERIA,
  disclosureFor,
  formatScore,
  formatStartingPrice,
  isVisible,
  overallScore,
} from "@/components/reviews/review-utils";
import { countryCoverageMarkdown } from "@/components/reviews/country-coverage";
import { techBenchmarkMarkdown } from "@/components/reviews/tech-benchmark";
import { authorDisplayName, authorUrl, getAuthor } from "@/lib/authors";
import { reviews } from "@/lib/collections.server";
import { withoutInline } from "@/lib/inline";
import { getBaseUrl } from "@/lib/utils";

/** Escapes a value for a markdown table cell. */
function cell(value: string) {
  return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

/** One attribute of a component tag, as written in the MDX. */
export const attribute = (attributes: string, name: string) =>
  attributes.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

/**
 * A review's body is written as `<Section>`, `<Passage>` and `<Note>`
 * components. As markdown they are headings again, and a passage's figure
 * is the sentence that describes it. The small pictures written into the
 * text (`:square-icon:`) are left out: the word next to each says the same.
 */
export function passagesAsMarkdown(text: string) {
  return withoutInline(text)
    .replace(
      /<Section\b[^>]*?\btitle="([^"]*)"[^>]*>([\s\S]*?)<\/Section>/g,
      (_, title: string, inner: string) =>
        // What stands inside a component comes back indented, and markdown
        // reads an indented paragraph as code.
        `## ${title.replace(/\.$/, "")}\n\n${inner.replace(/^[ \t]+/gm, "").trim()}`,
    )
    .replace(
      /<Note\b[^>]*?\btitle="([^"]*)"[^>]*>([\s\S]*?)<\/Note>/g,
      (_, title: string, inner: string) => `### ${title}\n\n${inner.trim()}`,
    )
    .replace(
      /<Passage\b([\s\S]*?)>\n([\s\S]*?)<\/Passage>/g,
      (_, attributes: string, inner: string) => {
        const shows = attribute(attributes, "shows");
        return [
          `### ${attribute(attributes, "title")}`,
          inner.trim(),
          attribute(attributes, "dated"),
          shows && `Figure: ${shows}`,
        ]
          .filter(Boolean)
          .join("\n\n");
      },
    );
}

/**
 * A review as plain markdown — /reviews/<slug>.md. The same file the page
 * is drawn from, in the same order: the record's summary, scores and fit
 * lists, then the body, the questions and the sources.
 */
export async function reviewMarkdown(slug: string) {
  const page = reviews.getPage([slug]);
  if (!page || !isVisible(page)) return new Response(null, { status: 404 });

  const d = page.data;
  const base = getBaseUrl();
  const byline = d.authors
    .map((a) => {
      const managed = getAuthor(a.name);
      const name = authorDisplayName(a.name);
      return managed ? `[${name}](${base}${authorUrl(managed)})` : name;
    })
    .join(", ");

  const lines: string[] = [
    `# ${d.title}`,
    "",
    [
      byline && `By ${byline}`,
      `Published ${formatDate(d.date)}`,
      d.updated && `Updated ${formatDate(lastRevised(page))}`,
    ]
      .filter(Boolean)
      .join(" · "),
    "",
    `Source: ${base}${page.url}`,
    `Scoring method: ${base}/reviews#methodology`,
    `Disclosure: ${disclosureFor(page)}`,
  ];
  if (d.description) lines.push("", `> ${d.description}`);

  lines.push(
    "",
    `**Verdict: ${formatScore(overallScore(d.scores))}/5.** ${d.verdict}`,
    "",
    "| Criterion | Score | Why |",
    "| --- | --- | --- |",
    ...CRITERIA.map(
      (c) =>
        `| ${c.label} | ${d.scores[c.key].score === null ? "N/A" : `${formatScore(d.scores[c.key].score)}/5`} | ${cell(d.scores[c.key].why)} |`,
    ),
    `| **Overall** (mean) | **${formatScore(overallScore(d.scores))}/5** | |`,
    "",
    "**A good fit if:**",
    "",
    ...d.bestFor.map((item) => `- ${item}`),
    "",
    "**Look elsewhere if:**",
    "",
    ...d.skipIf.map((item) => `- ${item}`),
    "",
    `**Price:** ${d.pricing.startingAt === 0 ? "free," : `from ${formatStartingPrice(page)}`} ${d.pricing.startingAtNote}. ${d.pricing.freePlan ? "Free plan available." : "No free plan."} Prices as of ${formatDate(d.pricing.asOf)}, from ${d.pricing.source}.`,
    "",
    passagesAsMarkdown(
      (await page.data.getText("processed"))
        // MDX comments hold the editorial fact base; they stay in the repo.
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
        // Bold that follows a full stop comes back with its first asterisk
        // written as a character code.
        .replace(/&#x2A;/g, "*"),
    )
      // Benchmark charts become the same numbers as tables.
      .replace(
        /<ListBenchmark\b[^>]*?chart="(\w+)"[^>]*?\/>/g,
        (_, chart: string) => listBenchmarkMarkdown(chart as ChartName),
      )
      .replace(/<TechBenchmark\b[^>]*?\/>/g, () => techBenchmarkMarkdown())
      .replace(/<CountryCoverage\b[^>]*?\/>/g, () => countryCoverageMarkdown())
      .trim(),
  );
  if (d.compare) {
    lines.push(
      "",
      `Full comparison: [pipe0 vs ${d.tool.name}](${base}${d.compare})`,
    );
  }
  if (d.faq.length) {
    lines.push("", "## FAQ");
    for (const { q, a } of d.faq) lines.push("", `### ${q}`, "", a);
  }
  if (d.sources.length) {
    lines.push(
      "",
      "## Sources",
      "",
      ...d.sources.map((source) => `- [${source.title}](${source.url})`),
    );
    if (d.sourcesChecked) {
      lines.push("", `Read on ${formatDate(d.sourcesChecked)}.`);
    }
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
