/**
 * The request behind a post's `<Ways>` (blog/explainers.tsx), and the same
 * request written out for the SDK, for Python and for cURL. No React here:
 * the page and the post's markdown version (lib/text/blog-markdown.server.ts)
 * both build their code from it, so the two cannot differ.
 */

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type WaysRequest = {
  /** The pipes to run: one id, or several separated by commas. */
  pipe?: string;
  /** A search to run in place of pipes: its id. The rows are then what the
   *  search finds, and none of them is sent. */
  search?: string;
  /** Settings of the pipe or the search, as JSON. Only with one pipe. */
  config?: string;
  environment?: string;
  /** The names of the input fields, as the API takes them. */
  fields: string[];
  /** The input rows: one value per field. */
  rows: string[][];
};

/** A request's body, as the API takes it. */
function body({
  pipe = "",
  search,
  config,
  environment = "production",
  fields,
  rows,
}: WaysRequest): { [key: string]: Json } {
  if (search)
    return {
      search: {
        search_id: search,
        ...(config ? { config: JSON.parse(config) as Json } : {}),
      },
    };
  const ids = pipe.split(",").map((id) => id.trim());
  const pipes = ids.map((pipe_id): Json =>
    config && ids.length === 1
      ? { pipe_id, config: JSON.parse(config) as Json }
      : { pipe_id },
  );
  const input: Json[] = rows.map((row, i) => ({
    id: `${i + 1}`,
    ...Object.fromEntries(fields.map((field, f) => [field, row[f] ?? ""])),
  }));
  return { config: { environment }, pipes, input };
}

/* How each language writes a value: whether a key needs its quotes, room
   inside the braces, a comma after the last entry, and its own words for
   true, false and nothing. */
type Dialect = {
  key: (name: string) => string;
  spaced: boolean;
  trailing: boolean;
  words: { true: string; false: string; null: string };
  step: number;
};

const plainWords = { true: "true", false: "false", null: "null" };
const quoted = (name: string) => JSON.stringify(name);

const dialects = {
  json: { key: quoted, spaced: true, trailing: false, words: plainWords, step: 2 },
  typescript: {
    key: (name) => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : quoted(name)),
    spaced: true,
    trailing: true,
    words: plainWords,
    step: 2,
  },
  python: {
    key: quoted,
    spaced: false,
    trailing: true,
    words: { true: "True", false: "False", null: "None" },
    step: 4,
  },
} satisfies Record<string, Dialect>;

/* The widest a line of code gets before a list or an object is written
   over several lines. */
const WIDTH = 80;

/** The parts of a list or an object: what stands around its entries, and
 *  each entry's name, if it has one. */
function parts(value: Json[] | { [key: string]: Json }, dialect: Dialect) {
  const list = Array.isArray(value);
  return {
    open: list ? "[" : "{",
    close: list ? "]" : "}",
    air: !list && dialect.spaced ? " " : "",
    entries: list
      ? value.map((item) => ["", item] as const)
      : Object.entries(value).map(
          ([name, item]) => [`${dialect.key(name)}: `, item] as const,
        ),
  };
}

/** A value as code, on one line. */
function flat(value: Json, dialect: Dialect): string {
  if (value === null || typeof value === "boolean")
    return dialect.words[`${value}`];
  if (typeof value !== "object") return JSON.stringify(value);
  const { open, close, air, entries } = parts(value, dialect);
  if (entries.length === 0) return open + close;
  return `${open}${air}${entries
    .map(([name, item]) => name + flat(item, dialect))
    .join(", ")}${air}${close}`;
}

/** A value as code: on one line while it fits after the `lead` characters
 *  before it, one entry a line after that. */
function write(value: Json, dialect: Dialect, indent: number, lead = 0): string {
  const line = flat(value, dialect);
  // Two characters are kept for what follows a value: a comma, a bracket.
  if (value === null || typeof value !== "object") return line;
  if (indent + lead + line.length <= WIDTH - 2) return line;
  const { open, close, entries } = parts(value, dialect);
  const inner = indent + dialect.step;
  const lines = entries.map(
    ([name, item]) =>
      " ".repeat(inner) + name + write(item, dialect, inner, name.length),
  );
  return `${open}\n${lines.join(",\n")}${dialect.trailing ? "," : ""}\n${" ".repeat(indent)}${close}`;
}

/** An object's entries as code, each on the level given: `config: { … },`. */
function entries(value: { [key: string]: Json }, dialect: Dialect, indent: number) {
  const pad = " ".repeat(indent);
  return Object.entries(value)
    .map(([name, item]) => {
      const key = `${dialect.key(name)}: `;
      return `${pad}${key}${write(item, dialect, indent, key.length)},`;
    })
    .join("\n");
}

export type WaysCode = { name: string; lang: string; code: string };

/** The request in the three languages the posts show, the SDK first. */
export function waysCode(request: WaysRequest): WaysCode[] {
  const sent = body(request);
  const call = request.search ? "pipe0.searches.search" : "pipe0.pipes.pipe";
  const url = `https://api.pipe0.com/v1/${request.search ? "search" : "pipes"}/run/sync`;
  return [
    {
      name: "pipe0 SDK",
      lang: "typescript",
      code: `import { Pipe0 } from "@pipe0/client";

const pipe0 = new Pipe0({ apiKey: process.env.PIPE0_API_KEY });

const result = await ${call}({
${entries(sent, dialects.typescript, 2)}
});
console.log(result);`,
    },
    {
      name: "Python",
      lang: "python",
      code: `import requests

response = requests.post(
    "${url}",
    headers={"Authorization": f"Bearer {API_KEY}"},
    json={
${entries(sent, dialects.python, 8)}
    },
)
print(response.json())`,
    },
    {
      name: "cURL",
      lang: "bash",
      code: `curl -X POST "${url}" \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${write(sent, dialects.json, 0)}'`,
    },
  ];
}

/* ---- The same, as markdown ------------------------------------------------- */

/** A cell's words: a link or an address markdown has put in brackets is
 *  what it reads as. */
const words = (cell: string) =>
  cell
    .trim()
    .replace(/^<(?:mailto:)?([^>]+)>$/, "$1")
    .replace(/^\[([^\]]*)\]\([^)]*\)$/, "$1")
    .replace(/\\([_*])/g, "$1");

const cells = (line: string) => line.split("|").slice(1, -1).map(words);

/**
 * A post's `<Ways>` as markdown: the three places in words, the rows as
 * the table they are written as, and the request in each language. `table`
 * is the markdown table the element is written around. A column headed
 * with a field's name in backticks is sent with the request.
 */
export function waysAsMarkdown({
  table,
  ask,
  ...request
}: Pick<WaysRequest, "pipe" | "search" | "config" | "environment"> & {
  table: string;
  ask: string;
}) {
  const [head, , ...body] = table
    .split("\n")
    .filter((line) => line.trim().startsWith("|"));
  const columns = cells(head).map((heading) => {
    const [, label = heading, field] =
      heading.match(/^(.*?)\s*`([^`]+)`$/) ?? [];
    return { label, field };
  });
  const rows = body.map(cells);
  const sent = columns.flatMap((column, c) => (column.field ? [c] : []));
  const added = columns
    .filter((column) => !column.field)
    .map((column) => column.label)
    .join(" and ");
  const line = (values: string[]) => `| ${values.join(" | ")} |`;
  return [
    request.search
      ? "**In a sheet.** Run the search in a [pipe0 sheet](/docs/sheets). It adds a row for every result:"
      : `**In a sheet.** Bring the rows into a [pipe0 sheet](/docs/sheets) and add the column ${added}. pipe0 fills it in for every row:`,
    [
      line(columns.map(({ label, field }) => (field ? `${label} \`${field}\`` : label))),
      line(columns.map(() => "---")),
      ...rows.map(line),
    ].join("\n"),
    `**From an AI agent.** Connect pipe0's [MCP server](/mcp) to Claude, Codex, Grok or any other agent and ask: "${ask}"`,
    "**From code.** Send one request to the API:",
    ...waysCode({
      ...request,
      fields: sent.map((c) => columns[c].field!),
      rows: rows.map((row) => sent.map((c) => row[c])),
    }).map(({ name, lang, code }) => `**${name}**\n\n\`\`\`${lang}\n${code}\n\`\`\``),
  ].join("\n\n");
}
