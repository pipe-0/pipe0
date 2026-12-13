/**
 * The free tools under /tools. The footer, the sitemap, llms.txt and the
 * social cards read this list. Each tool is a route file of its own,
 * src/routes/_landing/tools/<slug>.tsx, holding its copy and its FAQ; to add
 * one, write its route file and list it here.
 */
export const toolPages = [
  {
    slug: "tweet-screenshot-generator",
    /** The footer's label. */
    name: "Tweet screenshot generator",
    /** A small square logo set before the label in the footer. */
    icon: "/media/website/logos/x.svg",
    title: "Free tweet screenshot generator",
    description:
      "Free tweet screenshot generator, always free and with no sign-up. Paste a link to a post on X and download a clean image of it on a gradient.",
  },
  {
    slug: "linkedin-post-screenshot-generator",
    name: "LinkedIn post screenshot generator",
    icon: "/media/website/logos/linkedin.svg",
    title: "Free LinkedIn post screenshot generator",
    description:
      "Free LinkedIn post screenshot generator, always free and with no sign-up. Paste a link to a public post and download a clean image of it.",
  },
  {
    slug: "google-search-console-screenshot-generator",
    name: "Search Console screenshot generator",
    icon: "/media/website/logos/google-search-console.png",
    title: "Free Google Search Console screenshot generator",
    description:
      "Free Google Search Console screenshot generator, always free and with no sign-up. Upload your performance export and download it as a clean image or an animated video.",
  },
  {
    slug: "open-graph-preview",
    name: "Open Graph preview",
    icon: "/media/website/logos/open-graph.png",
    title: "Free Open Graph preview",
    description:
      "Free Open Graph preview, always free and with no sign-up. Paste a link and see its picture, title and description as X, LinkedIn, WhatsApp, Slack and four more apps show them.",
  },
  {
    slug: "sitemap-extractor",
    name: "Sitemap extractor",
    icon: "/media/website/logos/sitemap.svg",
    title: "Free sitemap extractor and analyzer",
    description:
      "Free sitemap extractor and analyzer, always free and with no sign-up. Enter a domain to find its sitemaps, count its pages, sort them into blog posts, comparison pages, integrations and 45 more kinds, see the competitors it names, and download every URL.",
  },
  {
    slug: "clay-alternatives-calculator",
    name: "Clay alternatives calculator",
    icon: "/media/reviews/logos/clay.png",
    title: "Free Clay alternatives calculator",
    description:
      "Free Clay alternatives calculator, always free and with no sign-up. Compare Clay with pipe0, Floqer, Freckle, Bitscale and Deepline two at a time: monthly bill, saving, data model, API and row limits.",
  },
  {
    slug: "lemlist-api-key-encoder",
    name: "Lemlist API key encoder",
    icon: "/media/reviews/logos/lemlist.png",
    title: "Free Lemlist API key encoder",
    description:
      "Free Lemlist API key encoder, always free and with no sign-up. Base64-encodes your key for HTTP Basic auth in your browser; nothing is sent.",
  },
];

export const toolPath = (slug: string) => `/tools/${slug}`;
