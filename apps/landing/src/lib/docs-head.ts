import { jsonLd } from "@/components/seo/json-ld";
import type { DocsPageData } from "@/lib/docs.server";
import { seo } from "@/lib/seo";

/** Head for any docs page, from the data its loader returned. */
export function docsHead(page: DocsPageData | undefined) {
  if (!page) return {};
  return {
    ...seo({
      title: page.snippet.title,
      description: page.snippet.description,
      path: page.url,
      // Every docs page is also served as text, for agents.
      alternates: { "text/markdown": `${page.url}.mdx` },
    }),
    scripts: page.jsonLd.map(jsonLd),
  };
}

export const splatSlugs = (splat: string | undefined) =>
  (splat ?? "").split("/").filter(Boolean);
