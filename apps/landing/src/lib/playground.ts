/*
 * The request a catalog page shows once a reader has switched something on
 * it, and the sample response that goes with it. The page starts on the
 * entry's example request. Only what the reader changed is written into it,
 * so it stays the smallest request that does what the switches say.
 *
 * Plain functions, so the page's Markdown twin prints the same request and
 * response the page opens with.
 */

import { pipeResponse, searchResponse } from "./sample-response";

type Config = Record<string, unknown>;

export type RequestBody = {
  config?: Config;
  pipes?: { config?: Config }[];
  search?: { config?: Config };
  input?: Record<string, unknown>[];
};

/** Where a page starts: its example request, and what is on in it. */
export type PlaygroundStart = {
  body: object;
  providers: string[];
  /** The input fields the example sends. */
  inputs: string[];
  outputs: string[];
  /** The names output fields come back under, where the request renames them. */
  aliases: Record<string, string>;
  /** The display data a field comes back with, for the fields that have some. */
  widgets: Record<string, object>;
  /** The entry's pipe or search with every option at its default. */
  defaults: { config?: Config };
};

/** What is switched on. */
export type PlaygroundState = {
  /** The providers that can be switched, in the order they are tried. */
  order: string[];
  /** Providers in use. */
  providers: string[];
  /** Input fields sent. */
  inputs: string[];
  /** Output fields asked for. */
  outputs: string[];
  /** Whether the request asks for display data. */
  widgets: boolean;
  /** Whether the request spells out every option, defaults included. */
  full: boolean;
};

type Field = { name: string; example?: unknown };

/** What an entry lists, as far as the request and its response depend on it. */
export type PlaygroundEntry = {
  /** The providers that can be switched, in the order they are tried. */
  providers: { id: string; credits: number | null }[];
  /** The input fields a request may leave out, with one example value each. */
  inputs: Field[];
  /** Every output field, with one example value each. */
  outputs: Field[];
  /** What a run costs where the providers cannot be switched. */
  spent?: number | null;
};

/** Where a page starts, as the state its switches hold. */
export function playgroundStart(
  start: PlaygroundStart | null,
  entry: PlaygroundEntry,
): PlaygroundState {
  const providers = start?.providers ?? [];
  const switchable = entry.providers.map(({ id }) => id);
  return {
    // The providers in use lead, in the order the request names them.
    order: [
      ...providers.filter((id) => switchable.includes(id)),
      ...switchable.filter((id) => !providers.includes(id)),
    ],
    providers,
    inputs: start?.inputs ?? [],
    outputs: start?.outputs ?? [],
    widgets: false,
    full: false,
  };
}

/** The providers a request tries, first to last. */
const tried = (on: PlaygroundState) =>
  on.order.filter((id) => on.providers.includes(id));

/** What is switched differently from the start, on or off. */
const changes = (start: string[], on: string[]) =>
  [...start, ...on].filter((id) => start.includes(id) !== on.includes(id));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** `given` laid over `defaults`, key by key. A list is taken whole. */
function over<T>(defaults: T, given: unknown): T {
  if (given === undefined) return defaults;
  if (!isRecord(defaults) || !isRecord(given)) return given as T;
  const keys = [...Object.keys(defaults), ...Object.keys(given)];
  return Object.fromEntries(
    [...new Set(keys)].map((key) => [key, over(defaults[key], given[key])]),
  ) as T;
}

/** The body with `change` applied to its pipe or search. */
function withUnit(
  body: RequestBody,
  change: (unit: { config?: Config }) => { config?: Config },
): RequestBody {
  if (body.search) return { ...body, search: change(body.search) };
  const [pipe = {}, ...rest] = body.pipes ?? [];
  return { ...body, pipes: [change(pipe), ...rest] };
}

/**
 * The records the request sends: the example's own, without the fields
 * switched off, and with an example value for each field switched on.
 */
function records(
  start: PlaygroundStart,
  on: PlaygroundState,
  entry: PlaygroundEntry,
) {
  const sent = (name: string) => on.inputs.includes(name);
  const optional = (name: string) =>
    entry.inputs.some((field) => field.name === name);
  return ((start.body as RequestBody).input ?? []).map((record) => ({
    ...Object.fromEntries(
      Object.entries(record).filter(([name]) => !optional(name) || sent(name)),
    ),
    ...Object.fromEntries(
      entry.inputs
        .filter(({ name }) => sent(name) && !(name in record))
        .map(({ name, example }) => [name, example]),
    ),
  }));
}

/**
 * The request as the switches leave it. The start's own body, untouched,
 * while nothing differs from it. With `full` every option is spelled out, so
 * what is switched is written in full as well.
 */
export function playgroundBody(
  start: PlaygroundStart,
  on: PlaygroundState,
  entry: PlaygroundEntry,
): RequestBody {
  const reordered =
    entry.providers.length > 0 &&
    tried(on).join("\n") !== start.providers.join("\n");
  const inputs = changes(start.inputs, on.inputs);
  const outputs = changes(start.outputs, on.outputs);
  if (
    !reordered &&
    inputs.length + outputs.length === 0 &&
    !on.widgets &&
    !on.full
  ) {
    return start.body;
  }

  const body: RequestBody =
    !reordered && outputs.length === 0 && !on.full
      ? start.body
      : withUnit(start.body, (given) => {
          const unit = on.full ? over(start.defaults, given) : given;
          const fields = unit.config?.output_fields as
            | Record<string, object>
            | undefined;
          // Every listed field where all is spelled out, else the changed.
          const written = on.full ? Object.keys(fields ?? {}) : outputs;
          return {
            ...unit,
            config: {
              ...unit.config,
              ...((reordered || (on.full && entry.providers.length > 0)) && {
                providers: tried(on).map((id) => ({ provider: id })),
              }),
              ...(written.length > 0 && {
                output_fields: {
                  ...fields,
                  ...Object.fromEntries(
                    written.map((name) => [
                      name,
                      { ...fields?.[name], enabled: on.outputs.includes(name) },
                    ]),
                  ),
                },
              }),
            },
          };
        });

  const { config, ...rest } = body;
  return {
    // Widgets are asked for once, for the whole request.
    ...(on.widgets && { config: { ...config, widgets: { enabled: true } } }),
    ...(!on.widgets && config && { config }),
    ...rest,
    ...(inputs.length > 0 && { input: records(start, on, entry) }),
  };
}

/**
 * What the request returns once it has run. A waterfall costs what the first
 * provider in use charges, as if that provider finds the result.
 */
export function playgroundResponse(
  start: PlaygroundStart,
  on: PlaygroundState,
  entry: PlaygroundEntry,
): string {
  const used = tried(on);
  const found = entry.providers.find(({ id }) => id === used[0]);
  // With widgets, a waterfall's field says which provider found it.
  const waterfall = found && {
    waterfall: {
      available_providers: used,
      attempted_providers: [{ provider: found.id }],
      successful_provider: found.id,
    },
  };
  const outputs = entry.outputs
    .filter(({ name }) => on.outputs.includes(name))
    .map(({ name, example }) => ({
      name: start.aliases[name] ?? name,
      example,
      widgets: on.widgets ? { ...waterfall, ...start.widgets[name] } : undefined,
    }));
  const spent = entry.providers.length > 0 ? found?.credits : entry.spent;

  return (start.body as RequestBody).search
    ? searchResponse({ outputs, spent })
    : pipeResponse({
        input: records(start, on, entry),
        outputs,
        spent,
        widgets: on.widgets ? start.widgets : undefined,
      });
}

type ProviderRow = {
  id: string;
  /** Place in the default order, null for a provider that is off. */
  position: number | null;
  price: { lowest: number } | null;
};

/** Rows that run one after the other, in the order they are listed. */
export const isOrdered = (rows: { position: number | null }[]) =>
  rows.length > 1 && rows.some((row) => row.position !== null);

/** A pipe's page, as its playground reads it. */
export function pipePlaygroundEntry({
  operations,
  inputs,
  outputs,
}: {
  operations: ProviderRow[];
  inputs: { groups: { condition: string; fields: Field[] }[] } | null;
  outputs: { enabled: Field[]; optional: Field[] } | null;
}): PlaygroundEntry {
  return {
    // Only a waterfall's providers can be switched.
    providers: isOrdered(operations)
      ? operations.map(({ id, price }) => ({
          id,
          credits: price?.lowest ?? null,
        }))
      : [],
    // A request cannot leave out a field the pipe requires.
    inputs: (inputs?.groups ?? [])
      .filter((group) => group.condition !== "all")
      .flatMap((group) => group.fields),
    outputs: outputs ? [...outputs.enabled, ...outputs.optional] : [],
    spent: operations.length === 1 ? operations[0]!.price?.lowest : null,
  };
}

/** A search's page, as its playground reads it. */
export function searchPlaygroundEntry({
  outputs,
  sampleCost,
}: {
  outputs: { enabled: Field[]; optional: Field[] };
  sampleCost: number | null;
}): PlaygroundEntry {
  return {
    providers: [],
    inputs: [],
    outputs: [...outputs.enabled, ...outputs.optional],
    spent: sampleCost,
  };
}
