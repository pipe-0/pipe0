import { createFileRoute } from "@tanstack/react-router";

import {
  CompareTabs,
  type CompareGroup,
} from "@/components/features/compare/compare-tabs";
import {
  CompareVideos,
  type CompareVideo,
} from "@/components/features/compare/compare-videos";
import {
  DifferenceCards,
  type DifferenceCard,
} from "@/components/features/compare/difference-cards";
import { RelatedLinks } from "@/components/features/compare/related-links";
import { TheirEdgePanel } from "@/components/features/compare/their-edge-panel";
import { Band, SectionHead } from "@/components/grid";
import { LandingFaq, type Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLd,
  videoJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs ZoomInfo.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-zoominfo";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs ZoomInfo: Data Enrichment Compared";
const description =
  "Compare pipe0 and ZoomInfo for B2B data: annual contracts vs usage-based credits, one database vs 50+ provider waterfalls, plus spreadsheet, API, and MCP access.";

/* ---- Side by side ---------------------------------------------------- */

const table: CompareGroup[] = [
  {
    label: "Platform",
    rows: [
      {
        feature: "Spreadsheet enrichment UI",
        pipe0: { v: "yes", note: "Sheets, up to 2M rows" },
        competitor: { v: "no" },
      },
      {
        feature: "Public API",
        pipe0: { v: "yes", note: "included on every plan" },
        competitor: { v: "yes", note: "enterprise add-on" },
      },
      {
        feature: "AI agents over MCP",
        pipe0: { v: "yes", note: "Claude Code, ChatGPT, Cursor" },
        competitor: { v: "no" },
      },
      {
        feature: "Point-in-time recovery",
        pipe0: { v: "yes", note: "undo, restore points, time travel" },
        competitor: { v: "no" },
      },
    ],
  },
  {
    label: "Data & coverage",
    rows: [
      {
        feature: "Data sources",
        pipe0: { v: "text", text: "50+ providers in waterfalls" },
        competitor: { v: "text", text: "ZoomInfo's own database" },
      },
      {
        feature: "Org charts and intent signals",
        pipe0: { v: "no" },
        competitor: { v: "yes" },
      },
    ],
  },
  {
    label: "Pricing",
    rows: [
      {
        feature: "Pricing",
        pipe0: { v: "text", text: "Usage-based credits, from $49/mo" },
        competitor: { v: "text", text: "Annual contract, not published" },
      },
      {
        feature: "Self-serve start",
        pipe0: { v: "yes", note: "20 free credits, no card" },
        competitor: { v: "no", note: "sales-led" },
      },
    ],
  },
];

/* ---- Differences ----------------------------------------------------- */

const differences: DifferenceCard[] = [
  {
    title: "Usage pricing, not procurement",
    body: "ZoomInfo starts with a sales call and an annual commitment. pipe0 starts with 20 free credits, then bills per successful enrichment from $49/mo. A failed lookup costs nothing, and re-running a finished sheet costs nothing.",
    link: { label: "See pricing", href: "/pricing" },
  },
  {
    title: "Coverage that compounds",
    body: "Every database is strong somewhere and thin elsewhere; ZoomInfo's strength is US enterprise. A waterfall across findymail, Prospeo, Hunter, Crustdata, and 30 more providers falls through until someone has the answer, which is what holds up outside the US.",
    link: { label: "Browse the pipe catalog", href: "/docs/pipe-catalog" },
  },
  {
    title: "A workspace, not an export",
    body: "Database exports go stale in your CRM. In pipe0 the same engine runs as Sheets, a REST API, and an MCP server, so scheduled workflows and agents keep CRM enrichment, lead routing, and signal engines converging instead of aging. One toolset instead of a database plus sync and enrichment add-ons.",
    link: { label: "Read the Sheets docs", href: "/docs/sheets" },
  },
];

/* ---- Video ----------------------------------------------------------- */

const videos: CompareVideo[] = [
  {
    youtubeId: "zFNhJiC2laQ",
    title: "Clay.com vs pipe0: The Data Enrichment Frontier Has Moved",
    description:
      "A seven minute walkthrough of pipe0 next to Clay. If you are leaving a database vendor for a workflow tool, this shows the difference in how the work runs.",
    uploadDate: "2026-09-21",
    duration: "PT7M17S",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a ZoomInfo alternative?",
    a: "For data enrichment, yes. pipe0 finds emails, phones, and company data by waterfalling 50+ providers instead of querying one database. It does not replace ZoomInfo's org charts or intent signals.",
  },
  {
    q: "How much does ZoomInfo cost compared to pipe0?",
    a: "ZoomInfo sells annual contracts that are orders of magnitude more expensive than pipe0. pipe0 is usage-based from $49/mo.",
  },
  {
    q: "Does pipe0 have better data than ZoomInfo?",
    a: "No single vendor wins everywhere, including ZoomInfo. pipe0's waterfall model means coverage is the union of many providers, which typically holds up better outside US enterprise segments. Test on your own list; marketing claims do not survive contact with real data.",
  },
  {
    q: "Can AI agents use pipe0 or ZoomInfo?",
    a: "pipe0 ships an MCP server, so Claude Code, ChatGPT, and Cursor can search, enrich, and schedule work directly. ZoomInfo does not offer an MCP server; its API is an enterprise add-on.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-zoominfo")({
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      jsonLd(faqJsonLd(faqs)),
      ...videos.map((video) => jsonLd(videoJsonLd(video))),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs ZoomInfo" },
        ]),
      ),
    ],
  }),
  component: ZoomInfoPage,
});

function ZoomInfoPage() {
  return (
    <>
      <PageHero
        title="pipe0 vs ZoomInfo."
        lede="ZoomInfo is the enterprise reference database for US B2B data, sold on annual contracts. pipe0 is an agentic GTM workspace on usage-based credits: 50+ providers in waterfalls, with agents and schedules keeping CRM enrichment and signal engines running instead of exporting lists that age."
      />

      {/* ===== Comparison, tabbed ===== */}
      <Band>
        <SectionHead title="Side by side." />
        <CompareTabs
          competitor="ZoomInfo"
          groups={table}
          footnote="Verified July 2026 against ZoomInfo's public docs. Contract terms vary; ZoomInfo does not publish list prices."
        />
      </Band>

      {/* ===== Differences ===== */}
      <Band>
        <SectionHead title="Contract database or metered waterfall." />
        <DifferenceCards cards={differences} />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead
          title="Where ZoomInfo is ahead."
          lede="ZoomInfo is the incumbent for a reason, and for large US-focused sales organizations several of its strengths have no real substitute."
        />
        <TheirEdgePanel
          competitor="ZoomInfo"
          points={[
            "Deep US enterprise coverage with org charts",
            "Intent signals and buyer-interest data",
            "The compliance posture large procurement teams require",
            "A brand security reviews already know",
          ]}
          pickThem="You are a US-focused enterprise sales org that needs org charts, intent data, and a vendor your procurement team has already approved."
          pickUs="You want to start today without a contract, your pipeline extends beyond US enterprise, or you need enrichment inside sheets, your product, or your AI agents."
        />
      </Band>

      {/* ===== Video ===== */}
      <Band>
        <SectionHead title="More material." />
        <CompareVideos videos={videos} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <LandingFaq items={faqs} />
        <RelatedLinks
          links={[
            {
              label: "ZoomInfo alternatives",
              href: "/blog/zoominfo-alternatives",
            },
            {
              label: "Best MCP servers for GTM",
              href: "/blog/best-mcp-servers-gtm",
            },
            { label: "pipe0 vs Clay", href: "/compare/pipe0-vs-clay" },
          ]}
        />
      </Band>

      <CloseBand
        title="Start without the sales call."
        lede="The first 20 credits are on us. No credit card required."
      />
    </>
  );
}
