import { DEFAULT_TITLE, SITE_CARD, SITE_DESCRIPTION } from "@/lib/seo";
import type { PageTags } from "./types";

/**
 * The page the tool opens on: pipe0's own home page, with the tags the site
 * gives it (lib/seo.ts), so the example never drifts from what the site
 * says about itself.
 */
export const example: PageTags = {
  url: "https://pipe0.com/",
  og: {
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    image: SITE_CARD,
    imageWidth: 1200,
    imageHeight: 630,
    siteName: "pipe0",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    image: SITE_CARD,
  },
  html: {
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    icon: "/apple-touch-icon.png",
  },
};
