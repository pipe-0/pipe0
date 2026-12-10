import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/link-preview")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        (await import("@/lib/link-preview/preview.server")).handleLinkPreview(
          request,
        ),
    },
  },
});
