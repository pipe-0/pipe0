import {
  PIPES_RUN,
  pipeRequestBody,
  SEARCH_RUN,
  searchRequestBody,
  withExampleConnection,
} from "@/lib/api-snippets.server";
import type { Billing } from "@/lib/billing";
import type { FieldKind } from "@/lib/field-kind";
import {
  resolveCurrentPipe,
  resolveCurrentSearch,
} from "@/lib/catalog-lifecycle";
import {
  getPipeProvidersInWaterfallOrder,
  getWaterfallProviderOrder,
  sortByWaterfallOrder,
} from "@/lib/pipes/provider-order";
import { relatedPipes, relatedSearches } from "@/lib/catalog-related.server";
import { fieldExample } from "@/lib/field-examples.server";
import { validateSnippet } from "@/lib/pipes/validate-snippet";
import { videoCatalog as pipeVideos } from "@/lib/pipes/video-catalog";
import {
  isUsageMeteredSearch,
  USAGE_METERED_LABEL,
} from "@/lib/pricing/usage-metered";
import { providerTileColor } from "@/lib/provider-tile";
import { videoCatalog as searchVideos } from "@/lib/search/video-catalog";
import {
  type BillableOperations,
  collectRequirementFields,
  type FieldName,
  getDefaultOutputFields,
  getDefaultSearchOutputFields,
  getField,
  getFieldWidgets,
  getSearchFieldWidgets,
  isTokenBilledOperations,
  type FieldValue,
  type RecordField,
  getPipeDefaultPayload,
  getOperationPrice,
  getPipeEntry,
  getPipeOperationPrices,
  getPipePayloadFormConfig,
  getSearchDefaultPayload,
  getSearchEntry,
  getSearchPayloadFormConfig,
  getSearchVersion,
  type OperationPrice,
  type PipeCategory,
  type PipeId,
  type PipeInputField,
  type PipeOperationPrice,
  pipesSnippetCatalog,
  providerCatalog,
  type ProviderName,
  RECORD_FIELD_FORMATS,
  RECORD_FIELD_TYPES,
  type Requirement,
  RUN_IF_OPERATOR_LABELS,
  RUN_IF_VALUE_OPERATORS,
  searchCatalog,
  type SearchId,
  searchSnippetCatalog,
  sortPipeCatalogByBasePipe,
} from "@pipe0/base";

/*
 * What a catalog entry page renders. @pipe0/base runs here, at prerender, and
 * the page gets plain values: everything on these pages is static except the
 * Form UI preview, which loads the catalog itself when it is opened.
 */

function providerView(name: ProviderName | undefined) {
  const provider = name && providerCatalog[name];
  if (!provider) return undefined;
  return {
    label: provider.label,
    description: provider.description,
    logoUrl: provider.logoUrl,
    tileColor: providerTileColor(provider),
  };
}

/** Null when pipe0 bills nothing (free on your own connection). */
function priceView(price: OperationPrice) {
  if (price.standard === null) return null;
  return {
    standard: price.standard,
    /** The lowest price on any level, which is the one a row shows. */
    lowest: Math.min(
      price.standard,
      ...price.highVolume.map((tier) => tier.credits),
    ),
    tiers: price.highVolume,
  };
}

export type PriceView = ReturnType<typeof priceView>;

/** One line of a provider table: who is called, how it bills, what it costs. */
export type OperationRow = {
  /** The billable operation's id. A search's own flat price has none. */
  operation?: string;
  /** The provider's name as `config.providers` takes it. */
  id: string;
  provider: NonNullable<ReturnType<typeof providerView>>;
  /** When it bills, and what one charge is for. */
  billing: Billing;
  connections: string[];
  /** The unit a rate is charged in, where the number alone does not say. */
  note?: string;
  price: PriceView;
  /** Stands in for a price that is no number ("Usage-based"). */
  priceLabel?: string;
  /** Every rate the provider bills, where it bills by usage. */
  rates?: { operation: string; credits: number }[];
  /**
   * Place in the pipe's default provider order, from 1. Null where there is
   * no order, and for a provider the pipe offers without running it by
   * default.
   */
  position: number | null;
};

function operationRow(
  op: PipeOperationPrice,
  operations: BillableOperations,
  order: readonly string[] = [],
): OperationRow {
  const provider = providerCatalog[op.provider];
  const position = order.indexOf(op.provider);
  return {
    operation: op.billableOperation,
    id: op.provider,
    provider: providerView(op.provider)!,
    billing:
      op.mode === "onSuccess"
        ? "onSuccess"
        : op.mode === "always"
          ? "always"
          : "none",
    connections: [
      ...(provider.hasManagedConnections ? ["Managed"] : []),
      ...(provider.allowsUserConnections ? ["User"] : []),
    ],
    note: operations[op.billableOperation]?.note,
    price: priceView(op),
    position: position === -1 ? null : position + 1,
  };
}

/**
 * An entry billed by usage bills many small rates, several a provider: a
 * model's input and output tokens, at each of its sizes. Its list names each
 * provider once and keeps the rates behind the price.
 */
function foldRates(rows: OperationRow[]): OperationRow[] {
  const providers = [...new Set(rows.map((row) => row.id))];
  return providers.map((id) => {
    const [first, ...rest] = rows.filter((row) => row.id === id);
    if (rest.length === 0) return first!;
    return {
      ...first!,
      operation: undefined,
      note: undefined,
      price: null,
      priceLabel: USAGE_METERED_LABEL,
      rates: [first!, ...rest].flatMap(({ operation, price }) =>
        operation && price ? [{ operation, credits: price.standard }] : [],
      ),
    };
  });
}

/** What a field holds, said by its format where it has one. */
const KIND_OF_FORMAT: Record<string, FieldKind> = {
  email: "email",
  phone: "phone",
  domain: "globe",
  url: "globe",
  website_url: "globe",
  profile_url: "person",
  currency: "currency",
  date: "date",
  datetime: "time",
  json_list: "list",
  json_list_string: "list",
};

const KIND_OF_TYPE: Record<string, FieldKind> = {
  number: "number",
  boolean: "boolean",
  json: "object",
  yield: "wait",
};

const fieldKind = (type: string, format?: string | null): FieldKind =>
  KIND_OF_FORMAT[format ?? ""] ?? KIND_OF_TYPE[type] ?? "text";

/** A catalog field as a row. Unknown names drop out. */
function fieldRow(name: string): FieldRowData[] {
  const field = getField(name as FieldName);
  if (!field) return [];
  return [
    {
      name: field.name,
      type: field.type,
      kind: fieldKind(field.type, field.format),
      description: field.description,
      example: fieldExample(field.name),
    },
  ];
}

export type FieldRowData = {
  name: string;
  type: string;
  /** What the field holds, as the picture beside its name. */
  kind: FieldKind;
  description: string;
  /** One value the field can hold, for the sample result. */
  example?: unknown;
};

/**
 * The entry's example request and what a reader can switch in it. The request
 * is where the page starts, so a provider or a field the example turns on is
 * on, whatever the entry's own default is.
 */
function playground({
  path,
  body,
  config,
  defaults,
  inputs = [],
  widgets,
  whole,
}: {
  path: string;
  body: object | null;
  config: PlaygroundConfig | null | undefined;
  defaults: PlaygroundConfig | null | undefined;
  /** The entry's input fields, where it lists them. */
  inputs?: FieldRowData[];
  /** The display data each field comes back with when a request asks for it. */
  widgets: Record<string, object>;
  /** The entry's pipe or search with every option at its default. */
  whole: object;
}) {
  if (!body) return null;
  const outputFields = { ...defaults?.output_fields, ...config?.output_fields };
  const sent = sentRecord(body);
  return {
    path,
    body,
    providers: (config?.providers ?? defaults?.providers ?? []).map(
      ({ provider }) => provider,
    ),
    // The input fields the example sends.
    inputs: inputs.map(({ name }) => name).filter((name) => name in sent),
    outputs: Object.entries(outputFields)
      .filter(([, field]) => field.enabled)
      .map(([name]) => name),
    // A field comes back under its alias when the request gives it one.
    aliases: Object.fromEntries(
      Object.entries(outputFields).flatMap(([name, field]) =>
        field.alias ? [[name, field.alias]] : [],
      ),
    ),
    widgets,
    defaults: whole as { config?: Record<string, unknown> },
  };
}

/** The first record an example request sends. */
const sentRecord = (body: object | null): Record<string, unknown> =>
  (body as { input?: Record<string, unknown>[] } | null)?.input?.[0] ?? {};

/**
 * The display data of every field that has some, by field name. From the base
 * package's own generator, so a sample shows what a run returns.
 */
function widgetsOf(
  fields: FieldRowData[],
  generate: (field: FieldRowData) => object | null | undefined,
) {
  return Object.fromEntries(
    fields.flatMap((field) => {
      if (field.example === undefined) return [];
      const widgets = generate(field) ?? {};
      return Object.keys(widgets).length > 0 ? [[field.name, widgets]] : [];
    }),
  );
}

type PlaygroundConfig = {
  providers?: { provider: string }[];
  output_fields?: Record<string, { enabled?: boolean; alias?: string }>;
};

export type PlaygroundData = NonNullable<ReturnType<typeof playground>>;

function outputGroups(names: string[], payload: { config?: object | null }) {
  const outputFields = (payload.config as { output_fields?: object })
    ?.output_fields as Record<string, { enabled?: boolean }> | undefined;
  const [enabled, optional] = [true, false].map((wanted) =>
    names
      .filter((name) => !!outputFields?.[name]?.enabled === wanted)
      .flatMap(fieldRow),
  );
  return { enabled: enabled!, optional: optional! };
}

/** Versions of an entry for the header's links. */
function versionLink(
  id: string,
  entry: { docPath: string; lifecycle?: { deprecatedOn?: string | null } | null },
) {
  return {
    displayValue: `@${id.split("@")[1]}`,
    link: entry.docPath,
    isDeprecated: !!entry.lifecycle?.deprecatedOn,
  };
}

/** Fixed vocabularies the config reference prints for some field types. */
const configVocabulary = () => ({
  formats: [...RECORD_FIELD_FORMATS] as string[],
  types: [...RECORD_FIELD_TYPES] as string[],
  conditionOperators: RUN_IF_VALUE_OPERATORS.map((symbol) => ({
    symbol: symbol as string,
    description: (RUN_IF_OPERATOR_LABELS[symbol] ?? symbol) as string,
  })),
});

export type ConfigVocabulary = ReturnType<typeof configVocabulary>;

function pipeFormConfig(
  payload: Parameters<typeof validateSnippet>[0] | undefined,
) {
  if (!payload) return null;
  try {
    return getPipePayloadFormConfig({
      pipePayload: payload,
      validationContext: validateSnippet(payload),
      store: { field_options: {} },
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

/** Input fields as the page groups them: required, one-of, optional. */
function inputGroups(requirement: Requirement | null) {
  if (!requirement) return [];
  const required: PipeInputField[] = [];
  const optional: PipeInputField[] = [];
  const atLeastOne: PipeInputField[][] = [];

  function visit(node: Requirement) {
    switch (node.kind) {
      case "field":
        required.push(node.field);
        break;
      case "optional":
        optional.push(node.field);
        break;
      case "all":
        node.of.forEach(visit);
        break;
      case "any":
        atLeastOne.push(
          collectRequirementFields(node).map(({ field }) => field),
        );
        break;
    }
  }
  visit(requirement);

  const rows = (fields: PipeInputField[]) =>
    fields.flatMap((field) => fieldRow(field.resolvedName));
  return [
    ...(required.length > 0
      ? [{ condition: "all" as const, fields: rows(required) }]
      : []),
    ...atLeastOne.map((fields) => ({
      condition: "atLeastOne" as const,
      fields: rows(fields),
    })),
    ...(optional.length > 0
      ? [{ condition: "none" as const, fields: rows(optional) }]
      : []),
  ];
}

export function pipeEntryData(pipeId: PipeId) {
  const entry = getPipeEntry(pipeId);
  const deprecatedOn = entry.lifecycle?.deprecatedOn;
  const successor = deprecatedOn ? resolveCurrentPipe(pipeId) : null;
  const snippet = pipesSnippetCatalog[pipeId]?.[0]?.pipes?.[0];
  const providers = getPipeProvidersInWaterfallOrder(pipeId);
  const providerOrder = getWaterfallProviderOrder(pipeId);
  const exampleProvider = entry.allowedUserConnectionProviders?.[0];
  const formConfig = pipeFormConfig(snippet);
  const outputFields = getDefaultOutputFields(entry);
  const request = pipeRequestBody(pipeId);
  const inputs =
    entry.inputFieldMode === "static"
      ? {
          count: entry.defaultInputRequirement
            ? collectRequirementFields(entry.defaultInputRequirement).length
            : 0,
          groups: inputGroups(entry.defaultInputRequirement),
        }
      : null;
  const outputs =
    entry.outputFieldMode === "static"
      ? {
          count: outputFields.length,
          ...outputGroups(outputFields, entry.defaultPayload),
        }
      : null;
  const inputFields = inputs?.groups.flatMap((group) => group.fields) ?? [];
  const sent = sentRecord(request);
  const operations = sortByWaterfallOrder(
    pipeId,
    getPipeOperationPrices(entry),
    (op) => op.provider,
  ).map((op) => operationRow(op, entry.billableOperations, providerOrder));

  return {
    id: pipeId,
    label: entry.label,
    description: entry.description,
    provider: providerView(providers[0]),
    providerCount: providers.length,
    category: (entry.categories?.[0] ?? null) as PipeCategory | null,
    versions: (sortPipeCatalogByBasePipe()[entry.basePipe] ?? []).map((v) =>
      versionLink(v.pipeId, getPipeEntry(v.pipeId)),
    ),
    notice: entry.notice,
    deprecatedOn,
    successor: successor && {
      id: successor,
      docPath: getPipeEntry(successor).docPath,
    },
    operations: isTokenBilledOperations(entry.billableOperations)
      ? foldRates(operations)
      : operations,
    inputs,
    outputs,
    video: pipeVideos[pipeId as keyof typeof pipeVideos] as string | undefined,
    related: relatedPipes(pipeId),
    formConfig,
    configFieldCount: formConfig?.flatMap((section) =>
      section.groups.flatMap((group) => group.fields),
    ).length,
    // The curated snippet payload doubles as the source of example values in
    // the config reference.
    examplePayload:
      snippet && exampleProvider
        ? withExampleConnection(snippet, exampleProvider)
        : snippet,
    defaultPayload: getPipeDefaultPayload(pipeId),
    vocabulary: configVocabulary(),
    playground: playground({
      path: PIPES_RUN,
      body: request,
      config: request?.pipes[0]?.config,
      defaults: entry.defaultPayload.config as PlaygroundConfig | null,
      whole: getPipeDefaultPayload(pipeId),
      inputs: inputFields,
      widgets: widgetsOf(
        [
          // An input field comes back as it was sent.
          ...inputFields.map((field) => ({
            ...field,
            example: sent[field.name] ?? field.example,
          })),
          ...(outputs ? [...outputs.enabled, ...outputs.optional] : []),
        ],
        ({ name, type, example }) =>
          getFieldWidgets(name, example as FieldValue, {
            value: example,
            status: "completed",
            type,
            format: getField(name as FieldName)?.format ?? null,
          } as RecordField),
      ),
    }),
  };
}

export type PipeEntryData = ReturnType<typeof pipeEntryData>;

export function searchEntryData(searchId: SearchId) {
  const entry = getSearchEntry(searchId);
  const deprecatedOn = entry.lifecycle?.deprecatedOn;
  const successor = deprecatedOn ? resolveCurrentSearch(searchId) : null;
  const defaultPayload = getSearchDefaultPayload(searchId);
  const snippet = searchSnippetCatalog[searchId]?.[0];

  // Usage-metered searches bill their own operations as they run, so the flat
  // `cost.credits` is 0 and is display metadata only. Everything price-shaped
  // branches on this rather than printing that 0 as a real price.
  const usageMetered = isUsageMeteredSearch(entry);
  const price = getOperationPrice(entry.cost);
  const unit =
    entry.cost.mode === "per_result"
      ? "result"
      : entry.cost.mode === "per_search"
        ? "search"
        : "page";
  const billing = {
    result: "perResult",
    search: "perSearch",
    page: "perPage",
  } as const;

  const versions = Object.values(searchCatalog)
    .filter((other) => other.baseSearch === entry.baseSearch)
    .sort(
      (a, b) => getSearchVersion(b.searchId) - getSearchVersion(a.searchId),
    );

  const outputs =
    entry.outputFieldMode === "config" || entry.outputFieldMode === "dynamic"
      ? { enabled: [], optional: [] }
      : outputGroups(getDefaultSearchOutputFields(searchId), defaultPayload);

  let formConfig;
  try {
    formConfig = getSearchPayloadFormConfig({
      searchPayload: defaultPayload,
      formContext: { field_options: {} },
    });
  } catch {
    formConfig = undefined;
  }

  return {
    id: searchId,
    label: entry.label,
    description: entry.description,
    provider: providerView(entry.provider)!,
    versions: versions.map((v) =>
      versionLink(v.searchId, getSearchEntry(v.searchId)),
    ),
    notice: entry.notice,
    deprecatedOn,
    successor: successor && {
      id: successor,
      docPath: getSearchEntry(successor).docPath,
    },
    // What the sample result says a run cost. A search billed per result
    // costs what it finds, which a sample of one row cannot say.
    sampleCost:
      usageMetered || unit === "result"
        ? null
        : (priceView(price)?.lowest ?? null),
    // The search's own price, as the row a pipe's providers are listed in.
    providerRow: {
      id: entry.provider,
      provider: providerView(entry.provider)!,
      billing: usageMetered ? "usage" : billing[unit],
      connections: [
        ...(entry.hasManagedConnection ? ["Managed"] : []),
        ...(entry.allowsUserConnection ? ["User"] : []),
      ],
      note: usageMetered ? entry.cost.info : undefined,
      price: usageMetered ? null : priceView(price),
      priceLabel: usageMetered ? USAGE_METERED_LABEL : undefined,
      position: null,
    } satisfies OperationRow as OperationRow,
    operations: usageMetered
      ? foldRates(
          getPipeOperationPrices({
            billableOperations: entry.billableOperations ?? {},
            deprecatedProviders: [],
          }).map((op) => operationRow(op, entry.billableOperations ?? {})),
        )
      : [],
    outputFieldMode: entry.outputFieldMode,
    outputs,
    video: searchVideos[searchId as keyof typeof searchVideos] as
      | string
      | undefined,
    related: relatedSearches(searchId),
    formConfig,
    // The curated snippet payload is the code example body and the source of
    // example values in the config reference.
    examplePayload:
      snippet && entry.allowsUserConnection
        ? withExampleConnection(snippet, entry.provider)
        : snippet,
    defaultPayload,
    vocabulary: configVocabulary(),
    playground: playground({
      path: SEARCH_RUN,
      body: searchRequestBody(searchId),
      config: snippet?.config as PlaygroundConfig | undefined,
      defaults: defaultPayload.config as PlaygroundConfig | null,
      whole: defaultPayload,
      widgets: widgetsOf(
        [...outputs.enabled, ...outputs.optional],
        ({ name, example }) =>
          getSearchFieldWidgets(
            name,
            example as FieldValue,
            getField(name as FieldName)?.format ?? null,
          ),
      ),
    }),
  };
}

export type SearchEntryData = ReturnType<typeof searchEntryData>;
