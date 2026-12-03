import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/posts/$platform/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        (await import("@/lib/social-post/posts.server")).handlePost(
          request,
          params.platform,
          params.id,
        ),
    },
  },
});
