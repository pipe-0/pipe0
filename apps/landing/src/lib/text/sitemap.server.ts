import {
  categorySlug,
  lastRevised,
  usedCategories,
} from "@/components/blog/blog-utils";
import { sortedPosts } from "@/lib/blog";
import { publishedReviews } from "@/lib/reviews";
import { AUTHORS, authorUrl } from "@/lib/authors";
import { alternativesPages } from "@/lib/alternatives/pages";
import { comparePages } from "@/lib/compare/pages";
import { toolPages, toolPath } from "@/lib/tools/pages";
import { catalogPages } from "@/lib/catalog.server";
import { blog, legal } from "@/lib/collections.server";
import { source } from "@/lib/source.server";
import { getBaseUrl } from "@/lib/utils";

type Entry = {
  url: string;
  lastModified?: Date;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
};

const toXml = (entries: Entry[]) =>
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...entries.map(
      (entry) =>
        `<url>\n<loc>${entry.url}</loc>\n${
          entry.lastModified
            ? `<lastmod>${entry.lastModified.toISOString()}</lastmod>\n`
            : ""
        }<changefreq>${entry.changeFrequency}</changefreq>\n<priority>${entry.priority}</priority>\n</url>`,
    ),
    `</urlset>`,
  ].join("\n");

async function entries(): Promise<Entry[]> {
  const baseUrl = getBaseUrl();
  const url = (path: string): string => new URL(path, baseUrl).toString();

  const docPages = await Promise.all(
    source.getPages().map(async (page) => {
      const { lastModified } = await page.data.load();
      return {
        url: url(page.url),
        changeFrequency: "weekly" as const,
        priority: 0.6,
        ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
      };
    }),
  );

  // Authored docs pages carry more weight than generated catalog entries.
  const catalogEntries = catalogPages.map((page) => ({
    url: url(page.url),
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const blogPages = blog
    .getPages()
    .filter((page) => page.data.draft !== true)
    .map((page) => ({
      url: url(page.url),
      changeFrequency: "monthly" as const,
      priority: 0.4,
      lastModified: lastRevised(page),
    }));

  const reviews = publishedReviews();
  const reviewPages = [
    ...(reviews.length > 0
      ? [
          {
            url: url("/reviews"),
            changeFrequency: "weekly" as const,
            priority: 0.6,
            // The hub changes whenever any review does.
            lastModified: new Date(
              Math.max(...reviews.map((r) => lastRevised(r).getTime())),
            ),
          },
        ]
      : []),
    ...reviews.map((page) => ({
      url: url(page.url),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: lastRevised(page),
    })),
  ];

  const authorPages = AUTHORS.map((author) => ({
    url: url(authorUrl(author)),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const blogCategoryPages = usedCategories(sortedPosts()).map((category) => ({
    url: url(`/blog/category/${categorySlug(category)}`),
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const legalPages = legal.getPages().map((page) => ({
    url: url(page.url),
    changeFrequency: "yearly" as const,
    priority: 0.2,
  }));

  return [
    {
      url: url("/"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: url("/mcp"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: url("/enrichment-api"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: url("/sales-signals"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: url("/crm-enrichment"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: url("/gtm-workflows"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: url("/pricing"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: url("/integrations/slack"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/integrations/google-workspace"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/ai-instructions"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: url("/support"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: url("/privacy-request"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: url("/blog"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: url("/docs"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...comparePages.map((page) => ({
      url: url(`/compare/${page.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: url("/alternatives"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...alternativesPages.map((page) => ({
      url: url(page.href),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...toolPages.map((tool) => ({
      url: url(toolPath(tool.slug)),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...docPages,
    ...catalogEntries,
    ...blogPages,
    ...blogCategoryPages,
    ...reviewPages,
    ...authorPages,
    ...legalPages,
  ];
}

export async function sitemapXml() {
  return new Response(toXml(await entries()), {
    headers: { "Content-Type": "application/xml" },
  });
}
