import { catalogPages } from "@/lib/catalog.server";
import { blog } from "@/lib/collections.server";
import { docsImage, source } from "@/lib/source.server";
import { toolImage, toolPages } from "@/lib/tools/pages";

/**
 * Every social card the build renders. The prerenderer writes text only, so
 * this list reaches scripts/generate-og.tsx, which writes the PNGs.
 */
export function ogManifest() {
  return Response.json([
    ...source.getPages().map((page) => ({
      path: docsImage(page.url),
      title: page.data.title,
      description: page.data.description,
    })),
    ...catalogPages.map((page) => ({
      path: docsImage(page.url),
      title: page.title,
      description: page.description,
    })),
    ...blog
      .getPages()
      .filter((page) => page.data.draft !== true)
      .map((page) => ({
        path: `/og/blog/${page.slugs[0]}`,
        title: page.data.title,
        description: page.data.excerpt ?? page.data.description,
      })),
    ...toolPages.map((tool) => ({
      path: toolImage(tool.slug),
      title: tool.title,
      description: tool.description,
      label: "Free tools",
    })),
  ]);
}
