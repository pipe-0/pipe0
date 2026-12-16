import { breadcrumbJsonLd, techArticleJsonLd } from "@/components/seo/json-ld";
import {
  pipeCodeExamples,
  searchCodeExamples,
} from "@/lib/api-snippets.server";
import {
  type PipeEntryData,
  pipeEntryData,
  type SearchEntryData,
  searchEntryData,
} from "@/lib/catalog-entry.server";
import {
  resolveCurrentPipe,
  resolveCurrentSearch,
} from "@/lib/catalog-lifecycle";
import { billingRule } from "@/lib/billing";
import type { DocsPageData } from "@/lib/docs.server";
import { configOptionsMarkdown } from "@/lib/docs/config-options";
import { print } from "@/lib/sample-response";
import { formatCredits } from "@/lib/utils";
import {
  pipePlaygroundEntry,
  playgroundBody,
  type PlaygroundEntry,
  playgroundResponse,
  type PlaygroundStart,
  playgroundStart,
  searchPlaygroundEntry,
} from "@/lib/playground";
import {
  getPipeProvidersInWaterfallOrder,
  getWaterfallProviderOrder,
  sortByWaterfallOrder,
} from "@/lib/pipes/provider-order";
import { getPipeStartingPrice } from "@/lib/pipes/get-pipe-starting-price";
import {
  isUsageMeteredSearch,
  USAGE_METERED_LABEL,
} from "@/lib/pricing/usage-metered";
import { docsLinkPaths, type DocsLinkKey } from "@pipe0/doc-links";
import {
  getOperationPrice,
  getPipeEntry,
  getPipeOperationPrices,
  getSearchEntry,
  isTokenBilledOperations,
  type FormSection,
  pipeCatalog,
  providerCatalog,
  searchCatalog,
  type OperationPrice,
  type PipeId,
  type SearchId,
} from "@pipe0/base";

/**
 * One page per pipe and search. The catalog is data with its own routes, not
 * authored content, so it stays out of the Fumadocs source. Importing this
 * module loads @pipe0/base, which takes a Worker two seconds and costs the
 * isolate, so only prerendering and `import()` reach it.
 */
export type CatalogPage = {
  kind: "pipe" | "search";
  id: string;
  url: string;
  title: string;
  description: string;
  /** Search-result title and description, which differ from the on-page heading. */
  snippet: { title: string; description: string };
  /**
   * The page as text, served on its own: the copy an agent reads. It opens
   * with how to send the request, since the agent may read nothing else.
   */
  markdown: string;
  /**
   * The same text without the steps every page repeats, for a collection that
   * already holds the docs (the full export, the Ask AI index). There the
   * steps said 189 times bury the pages that explain them.
   */
  reference: string;
  /** The starting price in words, for the catalog index's markdown twin. */
  price: string;
  deprecation: Deprecation | null;
};

type Deprecation = ReturnType<typeof describeDeprecation>;

/**
 * The facts an agent must see before anything else. The HTML page renders an
 * alert from the same `lifecycle`. `replacedBy` names the final current
 * successor, not the next hop, which may itself be deprecated.
 */
function describeDeprecation(
  kind: CatalogPage["kind"],
  deprecatedOn: string,
  replacedBy: string | null,
  replacedByPath: string | null,
) {
  const successor = replacedBy
    ? `Use ${replacedBy} instead: https://pipe0.com${replacedByPath}`
    : "It has no current replacement";
  return {
    replacedBy,
    replacedByPath,
    summary: `Deprecated since ${deprecatedOn}. ${successor}.`,
    notice: `**Deprecated since ${deprecatedOn}. Do not use this ${kind} in new work.** ${successor}. It keeps running only for sheets and integrations that already use it and can be removed without notice.`,
  };
}

function getPipeDeprecation(entry: ReturnType<typeof getPipeEntry>) {
  const deprecatedOn = entry.lifecycle?.deprecatedOn;
  if (!deprecatedOn) return null;
  const replacedBy = resolveCurrentPipe(entry.pipeId);
  return describeDeprecation(
    "pipe",
    deprecatedOn,
    replacedBy,
    replacedBy && getPipeEntry(replacedBy).docPath,
  );
}

function getSearchDeprecation(entry: ReturnType<typeof getSearchEntry>) {
  const deprecatedOn = entry.lifecycle?.deprecatedOn;
  if (!deprecatedOn) return null;
  const replacedBy = resolveCurrentSearch(entry.searchId);
  return describeDeprecation(
    "search",
    deprecatedOn,
    replacedBy,
    replacedBy && getSearchEntry(replacedBy).docPath,
  );
}

const CONNECTION_FEE_URL =
  "https://pipe0.com/docs/connections#custom-connection-billing";

const BILLING_PREAMBLE = `The standard price is what every account pays. A high-volume price applies only after you enroll the operation under Billing > High volume pricing: https://pipe0.com/docs/billing#high-usage-billing. Run on your own connection, an operation costs the custom connection fee instead: ${CONNECTION_FEE_URL}`;

/**
 * A pipe operation that only runs on your own connection has no price of its
 * own, but every run still pays the flat custom connection fee (pipe runner).
 * Own-connection-only searches are the exception: they are free.
 */
const CONNECTION_FEE_ONLY = `runs on your own connection, custom connection fee only: ${CONNECTION_FEE_URL}`;

const credits = (amount: number) =>
  `${formatCredits(amount)} ${amount === 1 ? "credit" : "credits"}`;

/** One price as words, e.g. "standard 4 credits per operation, high volume from 3". */
function priceText(price: OperationPrice, unit: string): string {
  if (price.standard === null) return CONNECTION_FEE_ONLY;
  const standard = `standard ${credits(price.standard)} per ${unit}`;
  if (price.ownConnection) return `${standard}, billed on your own connection`;
  const highVolume = price.highVolume.at(-1)?.credits;
  return highVolume === undefined
    ? standard
    : `${standard}, high volume from ${highVolume}`;
}

/** How an input field's rule reads beside its type. */
const INPUT_RULES = {
  all: () => "required",
  atLeastOne: (names: string[]) =>
    `at least one of ${names.map((name) => `\`${name}\``).join(", ")}`,
  none: () => "optional",
};

const code = (value: string) => `\`${value}\``;

/** "a", "a and b", "a, b and c". */
const listed = (items: string[], last: "and" | "or") =>
  items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1)}`;

/** A docs page as text: an agent that follows the link gets Markdown. */
const docsText = (key: DocsLinkKey) =>
  `https://pipe0.com${docsLinkPaths[key].split("#")[0]}.mdx`;

/** A JSON example as a block, short values kept on one line. */
const jsonBlock = (value: unknown) => [
  "```json",
  // Through JSON first: a key without a value is not part of a request.
  print(JSON.parse(JSON.stringify(value))),
  "```",
  "",
];

/**
 * What an input record has to carry, in one sentence. An agent builds its
 * `input` from this before it reads the list.
 */
function inputRequirement(groups: NonNullable<PipeEntryData["inputs"]>["groups"]) {
  const names = (group: (typeof groups)[number]) =>
    group.fields.map((field) => code(field.name));
  const needs = [
    ...groups.filter((group) => group.condition === "all").flatMap(names),
    ...groups
      .filter((group) => group.condition === "atLeastOne")
      .map((group) => `at least one of ${listed(names(group), "or")}`),
  ];
  const optional = groups
    .filter((group) => group.condition === "none")
    .flatMap(names);
  return [
    needs.length > 0
      ? `Every input record needs ${listed(["`id`", ...needs], "and")}.`
      : "Every input record needs `id`. No other field is required.",
    optional.length > 0 ? `Optional: ${listed(optional, "and")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The connection id an example carries where the entry runs on your own. */
function placeholderConnection(body: object | null | undefined) {
  const { pipes, search } = (body ?? {}) as {
    pipes?: { connector?: Connector | null }[];
    search?: { connector?: Connector | null };
  };
  const connector = pipes?.[0]?.connector ?? search?.connector;
  return connector?.connections?.[0]?.connection;
}

type Connector = { connections?: { connection?: string }[] };

/** How to send a request and read what comes back, for a reader who starts here. */
const RUN_GUIDE = {
  pipe: [
    "Send this body to `POST https://api.pipe0.com/v1/pipes/run` with the header `Authorization: Bearer <TOKEN>`, where `<TOKEN>` is your API key. The response carries the run's `id`. Poll `GET https://api.pipe0.com/v1/pipes/check/{id}` with the same header until `status` is `completed` or `failed`.",
    "`POST https://api.pipe0.com/v1/pipes/run/sync` takes the same body and waits for the result. Use it for fewer than 10 records. After 3 minutes it answers `408` with the run's id in the error message. The run keeps going, so poll for it.",
    'A request takes at most 100 input records, and every record needs an `id`. To test at no cost, add `"config": { "environment": "sandbox" }` at the top level of the body, beside `pipes` and `input`. Sandbox returns mock data.',
    `\`pipes\` is a list, so one request can chain several pipes. They run in order, and each pipe reads the output fields of the pipes before it. An example, under "Stack pipes": ${docsText("stackPipes")}`,
    `More: request payload ${docsText("pipelineRequest")}, response object ${docsText("pipelineResponse")}, API keys https://pipe0.com/docs/authentication.mdx`,
  ],
  search: [
    "Send this body to `POST https://api.pipe0.com/v1/search/run` with the header `Authorization: Bearer <TOKEN>`, where `<TOKEN>` is your API key. The response carries the run's `id`. Poll `GET https://api.pipe0.com/v1/search/check/{id}` with the same header until `status` is `completed` or `failed`.",
    "`POST https://api.pipe0.com/v1/search/run/sync` takes the same body and waits for the result. After 3 minutes it answers `408` with the run's id in the error message. The search keeps going, so poll for it.",
    "For the next page, send the response's `next_page` object as `search`. It carries the whole search, filters included. The top-level `config` is not part of it, so send that again. When `next_page` is `null`, there are no more results.",
    'To test at no cost, add `"config": { "environment": "sandbox" }` at the top level of the body, beside `search`. Sandbox returns mock data.',
    `More: request payload https://pipe0.com/docs/search/request-payload.mdx, response object https://pipe0.com/docs/search/response-object.mdx, pagination ${docsText("pagination")}, API keys https://pipe0.com/docs/authentication.mdx`,
  ],
};

/**
 * The request and the response the HTML page opens with, and how to send the
 * one and read the other. The page lets a reader switch providers, fields and
 * widgets. This is the same pair, unswitched: the sections after it say how to
 * make each of those changes in the body.
 */
function exampleSections(
  kind: CatalogPage["kind"],
  alone: boolean,
  codeExamples: { language: string; code: string }[],
  body: object | null | undefined,
  response: string | null,
  responseLead: string,
): string[] {
  const curl = codeExamples.find(({ language }) => language === "shell");
  if (!curl) return [];
  const connection = placeholderConnection(body);
  return [
    "## Code Example",
    "",
    ...(alone ? RUN_GUIDE[kind].flatMap((line) => [line, ""]) : []),
    ...(connection
      ? [
          `This ${kind} runs on your own connection. Replace ${code(connection)} with the id of a connection in your vault: ${docsText("connections")}`,
          "",
        ]
      : []),
    "```bash",
    curl.code,
    "```",
    "",
    ...(response
      ? [
          "## Example Response",
          "",
          responseLead,
          "",
          "```jsonc",
          response,
          "```",
          "",
        ]
      : []),
  ];
}

/** Stands in for the example where the entry is deprecated. */
function deprecatedExample(
  kind: CatalogPage["kind"],
  deprecation: NonNullable<Deprecation>,
) {
  // No runnable example: an agent that skims to the code block would copy
  // the very id the notice tells it not to use.
  return [
    "## Code Example",
    "",
    deprecation.replacedBy
      ? `Not provided for a deprecated ${kind}. See the ${deprecation.replacedBy} page for a current example.`
      : `Not provided for a deprecated ${kind}.`,
    "",
  ];
}

/**
 * Options that read the same on every entry that has them, so they are named
 * here and explained on their own page.
 */
function sharedOptions(
  kind: CatalogPage["kind"],
  formConfig: FormSection[] | null | undefined,
) {
  const has = (type: string) =>
    formConfig?.some((section) =>
      section.groups.some((group) =>
        group.fields.some((field) => field.type === type),
      ),
    );
  const options = [
    has("pipes_run_if_input") &&
      `- \`run_if\`: run the ${kind} only for records that match a condition. ${docsText("pipeline")}`,
    has("connector_input") &&
      `- \`connector\`: the connection the ${kind} runs on, where you bring your own provider account. \`{ "strategy": "first", "connections": [{ "type": "vault", "connection": "<connection id>" }] }\`. ${docsText("connections")}`,
  ].filter((line): line is string => !!line);
  return options.length > 0
    ? ["### Conditions and connections", "", ...options, ""]
    : [];
}

/** Settings of the request as a whole. The page has a switch for each. */
const requestSettings = (kind: CatalogPage["kind"]) => [
  `### Request settings`,
  "",
  `These sit in \`config\` at the top level of the body, beside ${kind === "pipe" ? "`pipes` and `input`" : "`search`"}, not inside the ${kind}.`,
  "",
  "- `config.environment` (default `\"production\"`): `production` or `sandbox`. Sandbox returns mock data and costs nothing.",
  `- \`config.widgets.enabled\` (default \`false\`): set \`true\` to get display data with every field of the response, such as a logo or the provider that found the value. https://pipe0.com/docs/${kind === "pipe" ? "pipes" : "search"}/request-payload.mdx`,
  "",
];

/**
 * The request with every option written out at its default: the page's "Full
 * config" switch. It is a request to send, not a schema, so the example input
 * stays in it.
 */
function fullConfigSection(
  kind: CatalogPage["kind"],
  start: PlaygroundStart | null,
  entry: PlaygroundEntry,
) {
  if (!start) return [];
  const body = playgroundBody(
    start,
    { ...playgroundStart(start, entry), full: true },
    entry,
  );
  return [
    "## Full Config",
    "",
    `The same request with every option of the ${kind} written out at its default. Leave an option out to keep the default.`,
    "",
    ...jsonBlock(body),
  ];
}

const outputLine = (field: { name: string; type: string; description: string }, off = false) =>
  `- **${field.name}** (${field.type}${off ? ", off by default" : ""}): ${field.description}`;

function pipeExampleResponse(data: PipeEntryData) {
  return data.playground && data.outputs
    ? playgroundResponse(
        data.playground,
        playgroundStart(data.playground, pipePlaygroundEntry(data)),
        pipePlaygroundEntry(data),
      )
    : null;
}

function searchExampleResponse(data: SearchEntryData) {
  const listsOutputs =
    data.outputs.enabled.length + data.outputs.optional.length > 0;
  return data.playground && listsOutputs
    ? playgroundResponse(
        data.playground,
        playgroundStart(data.playground, searchPlaygroundEntry(data)),
        searchPlaygroundEntry(data),
      )
    : null;
}

/** `alone`: the page is read by itself, so it also says how to send a request. */
function generatePipeMarkdown(pipeId: PipeId, alone: boolean): string {
  const entry = getPipeEntry(pipeId);
  const lines: string[] = [];

  lines.push(`# ${entry.label} (${pipeId})`);
  lines.push("");
  const deprecation = getPipeDeprecation(entry);
  if (deprecation) {
    lines.push(`> ${deprecation.notice}`);
    lines.push("");
  }
  lines.push(entry.description);
  lines.push("");
  if (entry.notice) {
    lines.push(`> ${entry.notice.text}`);
    lines.push("");
  }

  const data = pipeEntryData(pipeId);

  // The request first, as on the page: it is what a reader came for.
  lines.push(
    ...(deprecation
      ? deprecatedExample("pipe", deprecation)
      : exampleSections(
          "pipe",
          alone,
          pipeCodeExamples(pipeId),
          data.playground?.body,
          pipeExampleResponse(data),
          `What the run returns once it completes. The values are examples, and \`credits.spent\` is at the lowest high-volume price. A field nothing was found for has the status \`no_result\` and costs nothing. Each field carries more than \`value\` and \`status\`: ${docsText("pipelineResponse")}`,
        )),
  );

  // Input Fields, each with the rule the page draws beside it.
  lines.push("## Input Fields");
  lines.push("");
  if (!data.inputs) {
    lines.push(
      `This pipe has no fixed input fields. Its config names the fields it reads from each record: ${docsText("fieldModeConfig")}`,
    );
  } else if (data.inputs.groups.length === 0) {
    lines.push("This pipe takes no input fields.");
  } else {
    lines.push(inputRequirement(data.inputs.groups));
    lines.push("");
    for (const group of data.inputs.groups) {
      const rule = INPUT_RULES[group.condition](
        group.fields.map((field) => field.name),
      );
      for (const field of group.fields) {
        lines.push(
          `- **${field.name}** (${field.type}, ${rule}): ${field.description}`,
        );
      }
    }
    lines.push("");
    lines.push(
      `If your records name a field differently, point the pipe at it with \`config.input_fields.<field>.alias\`, for example \`{ "config": { "input_fields": { "${data.inputs.groups[0]!.fields[0]!.name}": { "alias": "my_field" } } } }\`.`,
    );
  }
  lines.push("");

  // Output Fields. The page shows a switch that is off. Here it is a word.
  lines.push("## Output Fields");
  lines.push("");
  if (!data.outputs) {
    lines.push(
      `This pipe has no fixed output fields. Its config names the fields it writes: ${docsText("fieldModeConfig")}`,
    );
    lines.push("");
  } else if (data.outputs.count > 0) {
    for (const field of data.outputs.enabled) lines.push(outputLine(field));
    for (const field of data.outputs.optional) {
      lines.push(outputLine(field, true));
    }
    lines.push("");
    const example = data.outputs.optional[0] ?? data.outputs.enabled[0];
    if (example) {
      lines.push(
        "Switch a field on or off in the pipe's `config.output_fields`, or write it under another name with `alias`. One output field has to stay on.",
      );
      lines.push("");
      lines.push(
        ...jsonBlock({
          pipes: [
            {
              pipe_id: pipeId,
              config: {
                output_fields: {
                  [example.name]: {
                    enabled: true,
                  },
                },
              },
            },
          ],
        }),
      );
    }
  }

  // Providers, in the order a waterfall tries them.
  const providers = getPipeProvidersInWaterfallOrder(pipeId);
  const defaultOrder = getWaterfallProviderOrder(pipeId);
  const isWaterfall = providers.length > 1 && defaultOrder.length > 0;
  if (providers.length > 0) {
    lines.push("## Providers");
    lines.push("");
    if (isWaterfall) {
      lines.push(
        "Tried in this order until one returns a result. Only the provider that returns it is billed, so a record costs one provider's price, and nothing when none returns a result.",
      );
      lines.push("");
    }
    for (const providerName of providers) {
      const provider = providerCatalog[providerName];
      if (provider) {
        const off = isWaterfall && !defaultOrder.includes(providerName);
        lines.push(
          `- **${provider.label}** (\`${providerName}\`${off ? ", off by default" : ""}): ${provider.description}`,
        );
      }
    }
    lines.push("");
    if (isWaterfall) {
      lines.push(
        "To change the order, leave a provider out or add one that is off by default, list the providers to try in the pipe's `config.providers`, in order. The list needs at least one. This is the default:",
      );
      lines.push("");
      lines.push(
        ...jsonBlock({
          pipes: [
            {
              pipe_id: pipeId,
              config: {
                providers: defaultOrder.map((provider) => ({ provider })),
              },
            },
          ],
        }),
      );
    }
  }

  // Billing: the same per-provider prices as the HTML table and the agent's
  // get_pipe_schema, both prices named so neither can be mistaken for the other.
  const billableOps = sortByWaterfallOrder(
    pipeId,
    getPipeOperationPrices(entry),
    (op) => op.provider,
  );
  if (billableOps.length > 0) {
    // An AI pipe bills by usage: many small rates, not one price a result.
    const byUsage = isTokenBilledOperations(entry.billableOperations);
    lines.push("## Billing");
    lines.push("");
    lines.push(
      byUsage
        ? "Billed by usage, whatever the result. Model token rates are charged per 100-token block. The rest are charged per call."
        : BILLING_PREAMBLE,
    );
    lines.push("");
    for (const op of billableOps) {
      const provider = providerCatalog[op.provider];
      const billed = op.mode === "onSuccess" ? "billed on success" : op.mode === "always" ? "billed always" : null;
      lines.push(
        `- **${provider?.label ?? op.provider}** (\`${op.billableOperation}\`): ${
          byUsage && op.standard !== null
            ? credits(op.standard)
            : [priceText(op, "operation"), billed].filter(Boolean).join(", ")
        }`,
      );
    }
    lines.push("");
  }

  if (deprecation) return lines.join("\n").trimEnd();

  // Config Options: what the page keeps in its config reference.
  lines.push("## Config Options");
  lines.push("");
  lines.push(
    "Paths are relative to the pipe object in `pipes`. Leave an option out to keep its default.",
  );
  lines.push("");
  lines.push(...configOptionsMarkdown(data.formConfig, data.examplePayload));
  lines.push(...sharedOptions("pipe", data.formConfig));
  if (alone) lines.push(...requestSettings("pipe"));

  lines.push(
    ...fullConfigSection("pipe", data.playground, pipePlaygroundEntry(data)),
  );

  return lines.join("\n").trimEnd();
}

const SEARCH_UNITS = {
  per_result: "result",
  per_search: "search",
  per_page: "page",
} as const;

/** Stands in for a list of output fields where a search has none fixed. */
const SEARCH_OUTPUT_MODES: Record<string, string> = {
  config:
    'This search\'s columns come from its own config, not from the catalog: every `{% output name, type: "string" %}` tag you declare in the prompt becomes one column on every row returned.',
  dynamic:
    "This search's output columns are set at run time and depend on the data source. Set `config.field_definitions.enabled` to `true` at the top level of the body to get the columns with your results, under `field_definitions`.",
};

function generateSearchMarkdown(searchId: SearchId, alone: boolean): string {
  const entry = getSearchEntry(searchId);
  const lines: string[] = [];

  lines.push(`# ${entry.label} (${searchId})`);
  lines.push("");
  const deprecation = getSearchDeprecation(entry);
  if (deprecation) {
    lines.push(`> ${deprecation.notice}`);
    lines.push("");
  }
  lines.push(entry.description);
  lines.push("");
  if (entry.notice) {
    lines.push(`> ${entry.notice.text}`);
    lines.push("");
  }

  const data = searchEntryData(searchId);

  // The request first, as on the page.
  lines.push(
    ...(deprecation
      ? deprecatedExample("search", deprecation)
      : exampleSections(
          "search",
          alone,
          searchCodeExamples(searchId),
          data.playground?.body,
          searchExampleResponse(data),
          "One of the rows the search returns. The values are examples, and `credits.spent` is at the lowest high-volume price. Each field carries more than `value` and `status`: https://pipe0.com/docs/search/response-object.mdx",
        )),
  );

  // Output Fields
  const outputs = [...data.outputs.enabled, ...data.outputs.optional];
  const outputMode = SEARCH_OUTPUT_MODES[entry.outputFieldMode ?? ""];
  if (outputs.length > 0 || outputMode) {
    lines.push("## Output Fields");
    lines.push("");
    if (outputMode) {
      lines.push(outputMode);
      lines.push("");
    }
    for (const field of data.outputs.enabled) lines.push(outputLine(field));
    for (const field of data.outputs.optional) {
      lines.push(outputLine(field, true));
    }
    if (outputs.length > 0) {
      lines.push("");
      lines.push(
        `Switch a field on or off in the search's \`config.output_fields\`, for example \`{ "search": { "search_id": "${searchId}", "config": { "output_fields": { "${outputs.at(-1)!.name}": { "enabled": false } } } } }\`. One output field has to stay on.`,
      );
      lines.push("");
    }
  }

  // Provider
  const provider = providerCatalog[entry.provider];
  if (provider) {
    lines.push("## Provider");
    lines.push("");
    lines.push(`- **${provider.label}**: ${provider.description}`);
    lines.push("");
  }

  // Cost, read through getOperationPrice: platform-paid entries (e.g. X) have
  // `credits: null` but a real per-unit price in `userConnectionCredits`.
  lines.push("## Pricing");
  lines.push("");
  // Usage-metered: `cost.credits.default` is 0 display metadata, so the
  // per-unit branches below would publish "0 credits per search" for a search
  // that bills real credits. The operations ARE the price.
  if (isUsageMeteredSearch(entry)) {
    lines.push(`- Billing mode: Usage`);
    if (entry.cost.info) lines.push(`- Cost: ${entry.cost.info}`);
    for (const [operation, def] of Object.entries(
      entry.billableOperations ?? {},
    )) {
      const credits = def && getOperationPrice(def).standard;
      if (credits == null) continue;
      const note = (def as { note?: string }).note;
      lines.push(
        `  - \`${operation}\`: ${credits} credits${note ? ` (${note})` : ""}`,
      );
    }
  } else if (entry.cost.mode) {
    const unit = SEARCH_UNITS[entry.cost.mode];
    lines.push(`- Billing mode: Per ${unit}`);
    lines.push(`- Cost: ${priceText(getOperationPrice(entry.cost), unit)}`);
    // What the page says above the price: how large a page is.
    const rule = billingRule([data.providerRow]);
    if (rule) lines.push(`- ${rule}`);
    lines.push("");
    lines.push(BILLING_PREAMBLE);
  } else {
    lines.push("- Cost: free, runs on your own connection");
  }
  lines.push("");

  if (deprecation) return lines.join("\n").trimEnd();

  // Config Options: the filters and what else the search takes.
  lines.push("## Config Options");
  lines.push("");
  lines.push(
    "Paths are relative to the `search` object. Leave an option out to keep its default.",
  );
  lines.push("");
  lines.push(...configOptionsMarkdown(data.formConfig, data.examplePayload));
  lines.push(...sharedOptions("search", data.formConfig));
  if (alone) lines.push(...requestSettings("search"));

  lines.push(
    ...fullConfigSection(
      "search",
      data.playground,
      searchPlaygroundEntry(data),
    ),
  );

  return lines.join("\n").trimEnd();
}

/** Keep the entry description, move the id (and the product keywords) into the snippet tail. */
function withCatalogSuffix(description: string, suffix: string) {
  if (!description) return suffix;
  const trimmed =
    description.length > 110
      ? `${description.slice(0, 110).trimEnd()}...`
      : description;
  const sep = /[.!?]$/.test(trimmed) || trimmed.endsWith("...") ? " " : ". ";
  return `${trimmed}${sep}${suffix}`;
}

function deprecatedDescription(id: string, successor: string | null) {
  return successor
    ? `${id} is deprecated. Do not use it in new work; use ${successor} instead.`
    : `${id} is deprecated and has no current replacement. Do not use it in new work.`;
}

/** "from 3 credits per operation, high volume from 2", the HTML header's figure in words. */
function pipePrice(pipeId: PipeId): string {
  const ops = getPipeOperationPrices(getPipeEntry(pipeId));
  const starting = getPipeStartingPrice(pipeId);
  if (!starting.credits) {
    return ops.length > 0 && ops.every((op) => op.standard === null)
      ? CONNECTION_FEE_ONLY
      : "free";
  }
  const tiers = ops.flatMap((op) => op.highVolume.map((tier) => tier.credits));
  const standard = `${starting.from ? "from " : ""}${credits(starting.credits)} per operation`;
  return tiers.length > 0
    ? `${standard}, high volume from ${Math.min(...tiers)}`
    : standard;
}

function searchPrice(searchId: SearchId): string {
  const entry = getSearchEntry(searchId);
  if (isUsageMeteredSearch(entry)) return USAGE_METERED_LABEL.toLowerCase();
  if (!entry.cost.mode) return "free, runs on your own connection";
  return priceText(getOperationPrice(entry.cost), SEARCH_UNITS[entry.cost.mode]);
}

function pipePage(pipeId: PipeId): CatalogPage {
  const entry = getPipeEntry(pipeId);
  const deprecation = getPipeDeprecation(entry);
  const title = `${entry.label} (${pipeId})`;
  return {
    kind: "pipe",
    id: pipeId,
    url: entry.docPath,
    title,
    description: deprecation
      ? `${deprecation.summary} ${entry.description}`
      : entry.description,
    // Every version shares a label, so a deprecated page needs its id and
    // status in the title, and a description that names the replacement.
    snippet: deprecation
      ? {
          title: `${title} (deprecated)`,
          description: deprecatedDescription(pipeId, deprecation.replacedBy),
        }
      : {
          title: `${entry.label} pipe`,
          description: withCatalogSuffix(
            entry.description,
            `Run ${pipeId} via the pipe0 data enrichment API or in Sheets.`,
          ),
        },
    markdown: generatePipeMarkdown(pipeId, true),
    reference: generatePipeMarkdown(pipeId, false),
    price: pipePrice(pipeId),
    deprecation,
  };
}

function searchPage(searchId: SearchId): CatalogPage {
  const entry = getSearchEntry(searchId);
  const deprecation = getSearchDeprecation(entry);
  const title = `${entry.label} (${searchId})`;
  return {
    kind: "search",
    id: searchId,
    url: entry.docPath,
    title,
    description: deprecation
      ? `${deprecation.summary} ${entry.description}`
      : entry.description,
    snippet: deprecation
      ? {
          title: `${title} (deprecated)`,
          description: deprecatedDescription(searchId, deprecation.replacedBy),
        }
      : {
          title: entry.label,
          description: withCatalogSuffix(
            entry.description,
            `Run ${searchId} via the pipe0 data enrichment API or in Sheets.`,
          ),
        },
    markdown: generateSearchMarkdown(searchId, true),
    reference: generateSearchMarkdown(searchId, false),
    price: searchPrice(searchId),
    deprecation,
  };
}

export const catalogPages: CatalogPage[] = [
  ...(Object.keys(pipeCatalog) as PipeId[]).map(pipePage),
  ...(Object.keys(searchCatalog) as SearchId[]).map(searchPage),
];

/**
 * The markdown twin of /docs/pipe-catalog and /docs/search-catalog. The HTML
 * index is an interactive table, so its authored MDX has no body; this lists
 * every current entry with its link and starting price, then the deprecated
 * ids and what replaced them.
 */
export function catalogIndexMarkdown(kind: CatalogPage["kind"]): string {
  const title = kind === "pipe" ? "Pipe Catalog" : "Search Catalog";
  const plural = kind === "pipe" ? "pipes" : "searches";
  const pages = catalogPages.filter((page) => page.kind === kind);
  const lines = [
    `# ${title} (/docs/${kind}-catalog)`,
    "",
    kind === "pipe"
      ? "Every pipe, with its starting price. A pipe runs one or more providers; its page lists each provider's price."
      : "Every search, with its price.",
    "",
    BILLING_PREAMBLE,
    "",
    "Each page is also served as markdown: append .mdx to its URL.",
    "",
    `## Current ${plural}`,
    "",
  ];
  for (const page of pages) {
    if (page.deprecation) continue;
    lines.push(
      `- [${page.title}](https://pipe0.com${page.url}): ${page.price}. ${page.description}`,
    );
  }
  const deprecated = pages.filter((page) => page.deprecation);
  if (deprecated.length > 0) {
    lines.push("", `## Deprecated ${plural} (do not use)`, "");
    for (const { id, deprecation } of deprecated) {
      lines.push(
        deprecation?.replacedBy
          ? `- ${id} → use [${deprecation.replacedBy}](https://pipe0.com${deprecation.replacedByPath})`
          : `- ${id} → no current replacement`,
      );
    }
  }
  return lines.join("\n");
}

export function catalogPage(slugs: string[]) {
  const url = `/docs/${slugs.join("/")}`;
  return catalogPages.find((page) => page.url === url);
}

/** A catalog entry's loader data. */
export function catalogDocsPage(slugs: string[]): DocsPageData | null {
  const page = catalogPage(slugs);
  if (!page) return null;
  return {
    url: page.url,
    path: page.url,
    title: page.title,
    snippet: page.snippet,
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Docs", url: "/docs" },
        { name: page.title, url: page.url },
      ]),
      techArticleJsonLd({
        title: page.title,
        description: page.description,
        url: page.url,
      }),
    ],
    ...(page.kind === "pipe"
      ? {
          pipe: pipeEntryData(page.id as PipeId),
          codeExamples: pipeCodeExamples(page.id as PipeId),
        }
      : {
          search: searchEntryData(page.id as SearchId),
          codeExamples: searchCodeExamples(page.id as SearchId),
        }),
  };
}
