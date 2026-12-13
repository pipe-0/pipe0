import { createFileRoute } from "@tanstack/react-router";
import { Band, SectionHead, pad } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { ProductAd } from "@/components/blog/blog-cta";
import { Questions } from "@/components/features/compare/questions";
import { SitemapAnalyzer } from "@/components/features/tools/sitemap-analyzer";
import {
  faqJsonLd,
  jsonLd,
  webApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { categories } from "@/lib/sitemap/categories";
import { LIMITS } from "@/lib/sitemap/types";
import { toolPages, toolPath } from "@/lib/tools/pages";

const tool = toolPages.find((t) => t.slug === "sitemap-extractor")!;

const n = (value: number) => value.toLocaleString("en-US");

const faqs = [
  {
    q: "What is the sitemap extractor?",
    a: "A free tool that reads the sitemaps of any website. Enter a domain and it finds the site's sitemaps, counts the pages they list, sorts the pages into kinds such as blog posts, comparison pages, integrations and customer stories, names the competitors the site writes about, and lets you download every URL as a CSV.",
  },
  {
    q: "Is it free?",
    a: "Yes. There is no sign-up and no limit beyond a few dozen sites a minute.",
  },
  {
    q: "How does it find a site's sitemaps?",
    a: "The way a search engine does. It reads the Sitemap lines of the site's robots.txt, and when there are none it tries /sitemap.xml, /sitemap_index.xml, /sitemap-index.xml and /wp-sitemap.xml. A sitemap index is followed to the sitemaps it lists, and gzipped sitemaps are unpacked. You can also paste the link to a single sitemap.",
  },
  {
    q: "How does it sort pages into kinds?",
    a: `From the address alone: the folder a page sits in, such as /blog/ or /integrations/, and the words of its last part, such as "-vs-", "-alternatives" or "how-to-". There are ${categories.length} kinds. A large folder that fits none of them is shown under its own name, so a site's own sections still stand out. A page and its translations count once.`,
  },
  {
    q: "How does it find a site's competitors?",
    a: `From the addresses of its comparison and alternatives pages: "/vs/hubspot", "/compare/acme-vs-zoominfo", "/blog/best-apollo-alternatives". The site's own name is left out, and so are comparisons of two ideas rather than two products.`,
  },
  {
    q: "How large a site can it read?",
    a: `Up to ${n(LIMITS.pages)} pages and ${LIMITS.sitemaps} sitemap files in one go, and files up to 50 MB, which is the limit Google sets. On larger sites it says how much it read, and it reads each index's own sitemaps before their translations.`,
  },
  {
    q: "Why can it not read some sites?",
    a: "Some sites turn away every visitor that is not a browser, sitemaps included; review sites and data vendors often do. Then the tool reads the Internet Archive's latest copy of each sitemap instead and says from which month the oldest copy is. When the archive has no copy either, there is nothing to read.",
  },
  {
    q: "Why does it show no dates for some sites?",
    a: "A sitemap may give each page the day it last changed. Many sites leave the date out or stamp every page with the day the site was last built, which says nothing about any one page. When most pages have no date, or most share one day, the tool shows none.",
  },
  {
    q: "Does a sitemap list every page of a site?",
    a: "It lists the pages the site wants search engines to find. Pages behind a login, old pages and pages the site keeps out of search are usually missing, and some sites list pages that no longer exist.",
  },
  {
    q: "Do you store the sites I look up?",
    a: "No. A reading is kept for half an hour, so a second look at the same site is fast. The CSV is made in your browser.",
  },
];

export const Route = createFileRoute("/_landing/tools/sitemap-extractor")({
  // ?site= opens the page on that site, for sharing a look with someone.
  validateSearch: (search: Record<string, unknown>): { site?: string } =>
    typeof search.site === "string" ? { site: search.site } : {},
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle: "Free sitemap extractor: every page of any site, sorted | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      keywords: [
        "sitemap extractor",
        "free sitemap extractor",
        "sitemap analyzer",
        "sitemap finder",
        "find sitemap of website",
        "sitemap url extractor",
        "extract urls from sitemap",
        "count pages on website",
        "competitor website analysis",
      ].join(","),
    }),
    scripts: [
      jsonLd(
        webApplicationJsonLd({
          name: tool.title,
          description: tool.description,
          path: toolPath(tool.slug),
          category: "BusinessApplication",
          features: [
            "Finds a website's sitemaps through robots.txt and the usual addresses",
            "Counts the pages listed in all of a site's sitemaps",
            `Sorts pages into ${categories.length} kinds, such as blog posts, comparison pages and integrations`,
            "Lists the competitors named in a site's comparison and alternatives pages",
            "Shows the pages a site changed last",
            "Downloads every URL as a CSV",
          ],
        }),
      ),
      jsonLd(faqJsonLd(faqs)),
    ],
  }),
  component: SitemapExtractorPage,
});

function SitemapExtractorPage() {
  const { site } = Route.useSearch();
  return (
    <>
      <PageHero
        plain
        title="Free sitemap extractor."
        lede="Enter a company's domain. You see how many pages it publishes, what they are, which competitors it writes about and what it changed last, and you can download every URL."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <SitemapAnalyzer initialSite={site} />
        </div>
      </Band>

      <Band plain>
        <div className={pad}>
          <ProductAd variant="sky" />
        </div>
      </Band>

      <Band plain>
        <SectionHead title="Frequently asked questions." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}
