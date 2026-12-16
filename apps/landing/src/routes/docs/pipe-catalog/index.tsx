import { PipeCatalogIndexPage } from "@/components/features/docs/pipe-catalog-index-page";
import { validateCatalogSearch } from "@/lib/catalog-filters";
import { getDocsPage } from "@/lib/docs.functions";
import { docsHead } from "@/lib/docs-head";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/docs/pipe-catalog/")({
  validateSearch: validateCatalogSearch,
  loader: () => getDocsPage(["pipe-catalog"]),
  head: ({ loaderData }) => docsHead(loaderData),
  component: Page,
});

function Page() {
  return <PipeCatalogIndexPage />;
}
