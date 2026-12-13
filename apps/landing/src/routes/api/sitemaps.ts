import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/sitemaps")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        (await import("@/lib/sitemap/sitemaps.server")).handleSitemaps(request),
    },
  },
});
