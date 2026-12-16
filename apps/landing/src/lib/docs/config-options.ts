import {
  autocompleteExampleQuery,
  autocompleteSourceFor,
  type ExamplePayload,
  generateFieldExampleSnippet,
  optionsDefSummary,
} from "@/lib/docs/build-populated-example";
import type { FormSection, GeneratedInputMeta } from "@pipe0/base";

/*
 * A catalog entry's config options as text. The page draws them as the config
 * reference, one row to open per option. An agent reads this: one line per
 * option with what it is for, its bounds, the values it takes and an example
 * of its shape.
 */

/** Bounds and sizes of an option, in a few words each. */
export function constraintInfo(field: GeneratedInputMeta): string[] {
  const constraints: string[] = [];

  if (
    field.type === "range_input" ||
    field.type === "int_input" ||
    field.type === "number_input"
  ) {
    const unit = field.type === "range_input" ? field.unit || "" : "";

    if (field.min !== undefined && field.max !== undefined) {
      constraints.push(`${field.min}-${field.max}${unit ? ` ${unit}` : ""}`);
    } else if (field.min !== undefined) {
      constraints.push(`min: ${field.min}${unit ? ` ${unit}` : ""}`);
    } else if (field.max !== undefined) {
      constraints.push(`max: ${field.max}${unit ? ` ${unit}` : ""}`);
    }
  }

  if (field.type === "min_max_int_input") {
    if (field.min !== undefined && field.max !== undefined) {
      constraints.push(`${field.min}-${field.max}`);
    }
  }

  if (
    field.type === "include_exclude_input" ||
    field.type === "include_exclude_select_input"
  ) {
    if (field.maxItems) {
      constraints.push(`max: ${field.maxItems} items`);
    }
  }

  if (
    field.type === "multi_create_input" ||
    field.type === "ordered_multi_create_input" ||
    field.type === "tagged_ordered_multi_create_input"
  ) {
    if ("minItems" in field && field.minItems) {
      constraints.push(`min: ${field.minItems} items`);
    }
    if ("maxItems" in field && field.maxItems) {
      constraints.push(`max: ${field.maxItems} items`);
    }
  }

  if (field.type === "fields_select_input") {
    if ("minItems" in field && field.minItems) {
      constraints.push(`min: ${field.minItems} fields`);
    }
  }

  if (field.type === "loose_object_input") {
    if ("maxKeys" in field && field.maxKeys) {
      constraints.push(`max: ${field.maxKeys} keys`);
    }
  }

  if (field.type === "multi_select_input") {
    constraints.push("multiple");
  }

  return constraints;
}

/** The autocomplete endpoint, which answers what values an option takes. */
export const AUTOCOMPLETE_URL = "https://autocomplete.pipe0.com/v1/complete";

/** The request that lists an autocomplete source's values. */
export const autocompleteRequest = (source: string, query: string) =>
  [
    `curl ${AUTOCOMPLETE_URL} \\`,
    '  -H "Authorization: Bearer $PIPE0_PUBLIC_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  -d '${JSON.stringify({ source, query, limit: 20 })}'`,
  ].join("\n");

/**
 * Options whose shape is the same on every entry. The twin explains them
 * once, in their own sections, and does not list them per entry.
 */
const isShared = (field: GeneratedInputMeta) =>
  field.type === "providers_input" ||
  field.type === "output_field_input" ||
  field.type === "pipes_run_if_input" ||
  field.type === "connector_input" ||
  field.path.startsWith("config.input_fields.") ||
  field.path.startsWith("config.output_fields.");

const code = (value: unknown) => `\`${String(value)}\``;

const text = (value: unknown) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";

const sentence = (value: string) =>
  value && !/[.!?:]$/.test(value) ? `${value}.` : value;

/** How many values a line names before it points at the source instead. */
const NAMED_VALUES = 40;

type Option = { value: unknown; label?: unknown };

/** The fixed values an option takes, where it has a short closed list. */
function allowedValues(field: GeneratedInputMeta): Option[] | undefined {
  if ("options" in field && Array.isArray(field.options)) {
    return field.options as Option[];
  }
  const summary = optionsDefSummary(field);
  return summary?.kind === "static" ? summary.options : undefined;
}

const sameWords = (a: string, b: string) =>
  a.toLowerCase().replace(/[^a-z0-9]/g, "") ===
  b.toLowerCase().replace(/[^a-z0-9]/g, "");

function valuesText(options: Option[], source: string | undefined) {
  const named = options.slice(0, NAMED_VALUES).map(({ value, label }) => {
    const says = text(label);
    return says && !sameWords(says, String(value))
      ? `${code(value)} (${says})`
      : code(value);
  });
  const rest = options.length - named.length;
  const more =
    rest > 0
      ? `, and ${rest} more${source ? ` from the ${code(source)} source` : ""}`
      : "";
  return `Values: ${named.join(", ")}${more}.`;
}

const RANGE_OPERATORS = "Operators: `gt`, `lt`, `gte`, `lte`.";

/** Options that hold a template, and what a template can do. */
const TEMPLATES = new Set(["prompt_input", "template_input"]);
const TEMPLATE_HINT =
  'A template: `{{ field }}` reads an input field of the record, and where the pipe allows it `{% output name, type: "string" %}` declares an output field. https://pipe0.com/docs/pipes/templates.mdx';

function optionLines(
  field: GeneratedInputMeta,
  payload: ExamplePayload | undefined,
): string[] {
  const meta = field as GeneratedInputMeta & {
    label?: unknown;
    description?: unknown;
    guide?: unknown;
    info?: unknown;
    required?: boolean;
    defaultValue?: unknown;
    minLength?: number;
    maxLength?: number;
    format?: string;
  };

  const preset = meta.defaultValue;
  const hasDefault =
    preset !== undefined &&
    preset !== null &&
    preset !== "" &&
    !(typeof preset === "object" && Object.keys(preset).length === 0);
  const facts = [
    meta.required ? "required" : undefined,
    hasDefault ? `default ${code(JSON.stringify(preset))}` : undefined,
    ...constraintInfo(field),
    meta.minLength ? `min length ${meta.minLength}` : undefined,
    meta.maxLength ? `max length ${meta.maxLength}` : undefined,
  ].filter(Boolean);

  const source = autocompleteSourceFor(field);
  const summary = optionsDefSummary(field);
  const options = allowedValues(field);
  // An option without a label is named by its key: `config.prompt`, "Prompt".
  const key = field.path.split(".").at(-1) ?? "";
  const named =
    text(meta.label) ||
    key.charAt(0).toUpperCase() + key.slice(1).replaceAll("_", " ");
  const says = [
    sentence(named),
    sentence(text(meta.description) || text(meta.guide) || text(meta.info)),
    TEMPLATES.has(field.type) ? TEMPLATE_HINT : undefined,
    options && options.length > 0
      ? valuesText(options, source?.key)
      : undefined,
    field.type === "exact_range_input" ? RANGE_OPERATORS : undefined,
    field.type === "date_range_input"
      ? `${RANGE_OPERATORS} Dates in ISO 8601: YYYY-MM-DDTHH:mm:ssZ.`
      : undefined,
    source && !(options && options.length <= NAMED_VALUES)
      ? source.constrained
        ? `Takes only values from the ${code(source.key)} autocomplete source.`
        : `Suggestions come from the ${code(source.key)} autocomplete source. Other values are accepted.`
      : undefined,
    summary?.kind === "csv" ? `The full list: ${summary.url}` : undefined,
  ].filter(Boolean);

  const snippet = generateFieldExampleSnippet(field, payload);
  const example = JSON.stringify(JSON.parse(snippet));
  const head = `- ${code(field.path)}${facts.length > 0 ? ` (${facts.join(", ")})` : ""}: ${says.join(" ")}`;
  // A long example gets its own block, so the line stays a line.
  return example.length <= 160
    ? [`${head} Example: ${code(example)}`]
    : [
        head,
        "",
        "  ```json",
        ...snippet.split("\n").map((line) => `  ${line}`),
        "  ```",
        "",
      ];
}

/**
 * The options an entry has of its own, section by section, and how to look up
 * the values some of them take. Empty where the entry has none.
 */
export function configOptionsMarkdown(
  formConfig: FormSection[] | null | undefined,
  payload: ExamplePayload | undefined,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  let lookup: { source: string; query: string } | undefined;

  for (const section of formConfig ?? []) {
    const fields = section.groups
      .flatMap((group) => group.fields)
      .filter((field) => !isShared(field) && !seen.has(field.path));
    if (fields.length === 0) continue;
    for (const field of fields) seen.add(field.path);

    lines.push(`### ${section.metadata.label}`, "");
    if (section.metadata.description) {
      lines.push(section.metadata.description, "");
    }
    for (const field of fields) {
      lines.push(...optionLines(field, payload));
      const source = autocompleteSourceFor(field);
      lookup ??= source && {
        source: source.key,
        query: autocompleteExampleQuery(field, payload),
      };
    }
    lines.push("");
  }

  if (lookup) {
    lines.push(
      "### Look up the values of an autocomplete source",
      "",
      "Send the source's name and a few letters. This endpoint takes your public key (`pk_...`), not your API key: https://pipe0.com/docs/autocomplete.mdx",
      "",
      "```bash",
      autocompleteRequest(lookup.source, lookup.query),
      "```",
      "",
      'It returns `{ "results": [{ "value", "label" }] }`. Send the `value` in your request.',
      "",
    );
  }
  return lines;
}
