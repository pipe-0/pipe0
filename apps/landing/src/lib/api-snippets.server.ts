import {
  getPipeEntry,
  getSearchEntry,
  pipesSnippetCatalog,
  searchSnippetCatalog,
  type PipeId,
  type SearchId,
} from "@pipe0/base";
import { castRecord } from "./field-examples.server";
import { prune, requestSnippets } from "./request-snippets";

export const PIPES_RUN = "/v1/pipes/run";
export const SEARCH_RUN = "/v1/search/run";

// Curated snippets pin config.environment, but production is already the
// API default; strip it so the rendered code examples stay minimal.
function toCodeExampleBody({
  config,
  ...rest
}: {
  config?: object;
  [key: string]: unknown;
}) {
  const cleanConfig: Record<string, unknown> = { ...config };
  delete cleanConfig.environment;
  return Object.keys(cleanConfig).length > 0
    ? { ...rest, config: cleanConfig }
    : rest;
}

// A deprecated entry gets no example: a copyable snippet is what agents and
// people reuse, and it would carry the deprecated id.

/** The catalog's example request for a pipe, as the body to send. */
export function pipeRequestBody(pipeId: PipeId) {
  const request = pipesSnippetCatalog[pipeId]?.[0];
  if (!request || getPipeEntry(pipeId).lifecycle?.deprecatedOn) return null;
  const body = prune(toCodeExampleBody(request)) as {
    pipes: { pipe_id: string; config?: Record<string, unknown> }[];
    input?: Record<string, unknown>[];
  };
  return { ...body, input: body.input?.map(castRecord) };
}

/**
 * Snippets ship without connections. Where an entry runs on your own
 * connection, the example names one: a provider-prefixed vault id that reads
 * as a placeholder. An empty connector is not a request the API accepts.
 */
export function withExampleConnection<T extends object>(
  payload: T,
  provider: string,
) {
  const { connector } = payload as {
    connector?: { connections?: unknown[] } | null;
  };
  if (connector?.connections?.length) return payload;
  return {
    ...payload,
    connector: {
      strategy: "first",
      connections: [{ type: "vault", connection: `${provider}_abcd123` }],
    },
  };
}

/** The catalog's example request for a search, as the body to send. */
export function searchRequestBody(searchId: SearchId) {
  const entry = getSearchEntry(searchId);
  const snippet = searchSnippetCatalog[searchId]?.[0];
  if (entry.lifecycle?.deprecatedOn) return null;
  // A snippet that carries a connector is a search that needs a connection.
  const search =
    snippet && "connector" in snippet && snippet.connector
      ? withExampleConnection(snippet, entry.provider)
      : snippet;
  return prune({ search });
}

/** Static per catalog entry, so they are generated once, at prerender. */
export function pipeCodeExamples(pipeId: PipeId) {
  const body = pipeRequestBody(pipeId);
  return body ? requestSnippets(PIPES_RUN, body) : [];
}

export function searchCodeExamples(searchId: SearchId) {
  const body = searchRequestBody(searchId);
  return body ? requestSnippets(SEARCH_RUN, body) : [];
}
