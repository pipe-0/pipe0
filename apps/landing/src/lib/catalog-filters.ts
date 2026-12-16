import { useHydrated } from "@tanstack/react-router";
import { useEffect, useState } from "react";

/*
 * A catalog's filters live in the address: /docs/pipe-catalog?provider=hunter.
 * Back from a pipe's page brings the catalog back as it was left, and a
 * filtered catalog can be linked. Both catalogs use this, so they keep the
 * same words in the address.
 *
 * The catalog pages are prerendered without filters, and the first render in
 * the browser has to match that. Coming from another page (Back included)
 * there is nothing to match, and the filters apply from the first render. A
 * page opened with filters in its address starts without them and starts
 * over once it has hydrated (`useCatalogAddress`).
 */

/** Address key to the catalog table's column. */
const COLUMNS = {
  provider: "providers",
  input: "inputFields",
  output: "outputFields",
  tag: "tags",
} as const;

const KEYS = ["q", "category", ...keysOf(COLUMNS)] as const;

export type CatalogSearch = Partial<Record<(typeof KEYS)[number], string>>;

function keysOf<T extends object>(value: T) {
  return Object.keys(value) as (keyof T)[];
}

/**
 * A catalog route's `validateSearch`. It knows nothing about the catalog
 * itself, because a route's definition loads with every page; whether a
 * category exists is checked where the catalog is (`catalogStart`).
 */
export function validateCatalogSearch(
  search: Record<string, unknown>,
): CatalogSearch {
  const filters: CatalogSearch = {};
  for (const key of KEYS) {
    const value = search[key];
    // The router reads ?q=2024 as a number.
    if (typeof value === "string" || typeof value === "number") {
      if (value !== "") filters[key] = String(value);
    }
  }
  return filters;
}

/**
 * Whether the address may be used yet (`live`), and the `key` to mount the
 * catalog under: it changes once, and only for a page that was opened with
 * filters and had to render without them first.
 */
export function useCatalogAddress(search: CatalogSearch) {
  const live = useHydrated();
  const [waited] = useState(() => !live && KEYS.some((key) => search[key]));
  return { live, key: waited && live ? "from-address" : "first" };
}

/** What a catalog hook takes to start the way the address says. */
export function catalogStart<Category extends string>(
  search: CatalogSearch,
  isCategory: (value: string) => boolean,
) {
  return {
    initialGlobalFilter: search.q ?? "",
    initialCategory:
      search.category && isCategory(search.category)
        ? (search.category as Category)
        : null,
    initialColumnFilters: keysOf(COLUMNS).flatMap((key) =>
      search[key] ? [{ id: COLUMNS[key], value: search[key] }] : [],
    ),
  };
}

/** The address for a catalog's filters as they are now. */
function catalogSearch({
  category,
  table,
}: {
  category: string | null;
  table: {
    state: {
      globalFilter?: unknown;
      columnFilters: { id: string; value: unknown }[];
    };
  };
}): CatalogSearch {
  const { globalFilter, columnFilters } = table.state;
  const filters: CatalogSearch = {};
  if (typeof globalFilter === "string" && globalFilter) filters.q = globalFilter;
  if (category) filters.category = category;
  for (const key of keysOf(COLUMNS)) {
    const value = columnFilters.find(({ id }) => id === COLUMNS[key])?.value;
    if (typeof value === "string" && value) filters[key] = value;
  }
  return filters;
}

const same = (a: CatalogSearch, b: CatalogSearch) =>
  KEYS.every((key) => a[key] === b[key]);

/** Keeps the address in step with the catalog's filters, without a new
 *  history entry for each change. */
export function useFiltersInAddress(
  live: boolean,
  catalog: Parameters<typeof catalogSearch>[0],
  search: CatalogSearch,
  go: (search: CatalogSearch) => void,
) {
  const now = catalogSearch(catalog);
  const changed = live && !same(now, search);
  useEffect(() => {
    if (changed) go(now);
  });
}
