import { SearchCatalogIndexPage } from "@/components/features/docs/search-catalog-index-page";
import { validateCatalogSearch } from "@/lib/catalog-filters";
import { getDocsPage } from "@/lib/docs.functions";
import { docsHead } from "@/lib/docs-head";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/docs/search-catalog/")({
  validateSearch: validateCatalogSearch,
  loader: () => getDocsPage(["search-catalog"]),
  head: ({ loaderData }) => docsHead(loaderData),
  component: Page,
});

function Page() {
  return <SearchCatalogIndexPage />;
}
