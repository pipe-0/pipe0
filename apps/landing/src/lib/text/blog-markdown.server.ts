import { formatDate, lastRevised } from "@/components/blog/blog-utils";
import { authorDisplayName, authorUrl, getAuthor } from "@/lib/authors";
import { blog } from "@/lib/collections.server";
import { getBaseUrl } from "@/lib/utils";
import { waysAsMarkdown } from "@/components/blog/ways-request";
import { attribute, passagesAsMarkdown } from "./review-markdown.server";

/* What stands inside a component comes back indented, and markdown reads an
   indented paragraph as code. */
const flush = (text: string) => text.replace(/^[ \t]+/gm, "").trim();

/* The same, for code: only the indent every line shares goes, so the code
   keeps its own. */
const dedent = (text: string) => {
  const lines = text.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(
    ...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)),
  );
  return lines.map((line) => line.slice(indent)).join("\n");
};

/** The strings an attribute's list or objects hold under one key:
 *  `people={[{ name: "A" }]}` comes back as text with its quotes as codes. */
const strings = (value = "", key?: string) =>
  [
    ...value
      .replace(/&#x22;/g, '"')
      .matchAll(new RegExp(`${key ? `\\b${key}: ` : ""}"([^"]*)"`, "g")),
  ].map((match) => match[1]);

/**
 * A post's explainer elements (components/blog/explainers.tsx) as markdown,
 * so the plain version says what the page shows. The parts written around a
 * markdown table keep the table; a card is a line of a list; a figure is the
 * sentence that describes it.
 */
export function explainersAsMarkdown(text: string) {
  return (
    text
      // "## A heading [#its-id]"
      .replace(/^(#{2,4} .*?) \[#[\w-]+\]$/gm, "$1")
      .replace(
        /<(Matrix|ToolTable|Chart|Where)\b([^>]*)>([\s\S]*?)<\/\1>/g,
        (_, __, attributes: string, table: string) => {
          // A chart's title says what its numbers count.
          const title = attribute(attributes, "title");
          return `${title ? `**${title}**\n\n` : ""}${flush(table)}`;
        },
      )
      .replace(
        /[ \t]*<Side\b([^>]*)>([\s\S]*?)<\/Side>\n*/g,
        (_, attributes: string, inner: string) => {
          const tools = strings(attribute(attributes, "tools"));
          return `- **${attribute(attributes, "title")}.** ${flush(inner).replace(/\s+/g, " ")}${tools.length ? ` Tools: ${tools.join(", ")}.` : ""}\n`;
        },
      )
      .replace(/<\/?Contrast>\n?/g, "")
      .replace(/<Chapter number="(\d+)" \/>/g, "Chapter $1")
      .replace(
        /<Figure\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Figure>)/g,
        (_, attributes: string, inner = "") => {
          // A kind's drawing has no words. A point with its figure beside
          // it: the title leads its text, then whom it is about and what
          // the figure shows.
          const title = attribute(attributes, "title");
          const about = strings(attribute(attributes, "tools"));
          const shows = attribute(attributes, "shows");
          return [
            title ? `**${title}.** ${flush(inner)}` : flush(inner),
            about.length && `Agents: ${about.join(", ")}.`,
            shows && `Figure: ${shows}`,
          ]
            .filter(Boolean)
            .join("\n\n");
        },
      )
      .replace(
        /<Tool\b([^>]*)>([\s\S]*?)<\/Tool>/g,
        (_, attributes: string, inner: string) => {
          const name = attribute(attributes, "name");
          const href = attribute(attributes, "href");
          const people = attribute(attributes, "founders");
          const roles = strings(people, "role");
          const names = strings(people, "name").map((person, i) =>
            roles[i] ? `${person} (${roles[i]})` : person,
          );
          return [
            `### ${href ? `[${name}](${href})` : name}`,
            flush(inner),
            names.length &&
              `${names.length > 1 ? "Founders" : "Founder"}: ${names.join(", ")}.`,
          ]
            .filter(Boolean)
            .join("\n\n");
        },
      )
      // A free tool's card is its link.
      .replace(
        /[ \t]*<FreeTool\b([^>]*)\/>/g,
        (_, attributes: string) =>
          `[${attribute(attributes, "action")}](${attribute(attributes, "href")})`,
      )
      // One lookup in a sheet, from an agent and as a request.
      .replace(
        /[ \t]*<Ways\b([^>]*)>([\s\S]*?)<\/Ways>/g,
        (_, attributes: string, table: string) =>
          waysAsMarkdown({
            pipe: attribute(attributes, "pipe") ?? "",
            search: attribute(attributes, "search"),
            config: attribute(attributes, "config")?.replace(/&#x22;/g, '"'),
            environment: attribute(attributes, "environment"),
            ask: attribute(attributes, "ask") ?? "",
            table,
          }),
      )
      // Code in tabs, one language each: the language names its block.
      .replace(
        /[ \t]*<Tab\b([^>]*)>([\s\S]*?)<\/Tab>/g,
        (_, attributes: string, inner: string) =>
          `**${attribute(attributes, "value")}**\n\n${dedent(inner)}`,
      )
      .replace(/[ \t]*<\/?Tabs\b[^>]*>\n?/g, "")
      // A widget with no text of its own (a calculator) says nothing in
      // markdown.
      .replace(/^[ \t]*<[A-Z]\w*\b[^>]*\/>[ \t]*\n?/gm, "")
  );
}

/**
 * A post as plain markdown — /blog/<slug>.md and `Accept: text/markdown`
 * both land here. The header carries what the HTML page shows around the
 * body (author, dates, canonical URL) so a quote keeps its attribution.
 */
export async function blogMarkdown(slug: string) {
  const page = blog.getPage([slug]);
  if (!page || page.data.draft === true) return new Response(null, { status: 404 });

  const url = `${getBaseUrl()}${page.url}`;
  const byline = (page.data.authors ?? [])
    .map((a) => {
      const managed = getAuthor(a.name);
      const name = authorDisplayName(a.name);
      return managed ? `[${name}](${getBaseUrl()}${authorUrl(managed)})` : name;
    })
    .join(", ");
  const published = formatDate(page.data.date);
  const revised = page.data.updated ? formatDate(lastRevised(page)) : null;

  const lines = [
    `# ${page.data.title}`,
    "",
    [
      byline && `By ${byline}`,
      `Published ${published}`,
      revised && `Updated ${revised}`,
    ]
      .filter(Boolean)
      .join(" · "),
    "",
    `Source: ${url}`,
  ];
  const lede = page.data.description ?? page.data.excerpt;
  if (lede) lines.push("", `> ${lede}`);
  if (page.data.tldr) lines.push("", `**TL;DR:** ${page.data.tldr}`);
  // A post set like an article writes its body as sections and passages;
  // as markdown they are headings again. Editorial notes in MDX comments
  // stay in the repo.
  lines.push(
    "",
    explainersAsMarkdown(
      passagesAsMarkdown(
        (await page.data.getText("processed"))
          .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
          .replace(/&#x2A;/g, "*"),
      ),
    ).trim(),
  );
  if (page.data.faq?.length) {
    lines.push("", "## FAQ");
    for (const { q, a } of page.data.faq) lines.push("", `### ${q}`, "", a);
  }
  if (page.data.sources?.length) {
    lines.push(
      "",
      "## Sources",
      "",
      ...page.data.sources.map((s) => `- [${s.title}](${s.url})`),
    );
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
