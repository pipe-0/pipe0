import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  Shield,
  Voice,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Cover,
  Limitation,
  Loop,
  Said,
} from "@/components/features/compare/agent-stages";
import { Sealed, Whole } from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  Engine,
  ManySources,
  OneSource,
  Versus,
  type VersusRow,
} from "@/components/features/compare/versus";
import { Friends } from "@/components/features/compare/versus-friends";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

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
const title = "pipe0 vs ZoomInfo (2026): Pay as You Go vs Annual Contracts";
const description =
  "Compare pipe0 and ZoomInfo for B2B data: one enterprise database on annual licenses vs many providers paid as you go. Data sources, waterfalls, compliance, API and MCP access.";

/* ---- Where ZoomInfo is ahead ------------------------------------------- */

/* What ZoomInfo has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Security certifications",
    what: "SOC 2 Type II and three ISO certifications. pipe0 holds none yet.",
    icon: <Shield />,
  },
  {
    name: "Conversation intelligence",
    what: "Chorus records, transcribes, and analyzes your sales calls.",
    icon: <Voice />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const data: VersusRow[] = [
  {
    topic: "Sources",
    pipe0: "Many benchmarked providers, with new ones added continuously.",
    them: "Its own database, with 25+ unnamed vendors behind it.",
  },
  {
    topic: "Waterfalls",
    pipe0: "You choose the providers and their order.",
    them: "ZoomInfo first. The rest is chosen for you.",
  },
  {
    topic: "Pricing",
    pipe0: "Credits as you go, from the first lookup.",
    them: "Annual licenses without a public price.",
  },
  {
    topic: "Compliance",
    pipe0: "A GDPR processor with a DPA.",
    them: "SOC 2 Type II and ISO 27001, 27701, and 27017.",
  },
];

const access: VersusRow[] = [
  {
    topic: "API",
    pipe0:
      "A full stateless enrichment API that you can build your product or workflow on.",
    them: "Search and enrichment on ZoomInfo's data. 25 records per search request, one credit per record.",
  },
  {
    topic: "MCP server",
    pipe0: "Build complex workflows right in the agent without opening pipe0.",
    them: "Search and enrichment from an agent, 10 records per search.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* ZoomInfo's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "ZoomInfo trust center",
    href: "https://www.zoominfo.com/trust-center",
  },
  {
    label: "ZoomInfo data sources",
    href: "https://www.zoominfo.com/data-sources",
  },
  {
    label: "ZoomInfo waterfall enrichment",
    href: "https://pipeline.zoominfo.com/operations/gtm-studio-waterfall-enrichment",
  },
  {
    label: "ZoomInfo license terms",
    href: "https://www.zoominfo.com/legal/ltc",
  },
  {
    label: "GTM.AI pricing",
    href: "https://gtm.ai/pricing",
  },
  {
    label: "GTM.AI API rate limits",
    href: "https://docs.gtm.ai/docs/rate-limits",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a ZoomInfo alternative?",
    a: "For contact and company data, yes. pipe0 enriches and searches across many providers from a sheet, an API, or an MCP server, and you pay as you go. It does not have ZoomInfo's call recording or certifications.",
  },
  {
    q: "Is pipe0 as compliant as ZoomInfo?",
    a: "No. ZoomInfo holds SOC 2 Type II and ISO 27001, 27701, and 27017. pipe0 does not hold SOC 2 or ISO 27001 yet. pipe0 acts as a GDPR processor, signs a DPA with standard contractual clauses, and keeps no contact database of its own.",
  },
  {
    q: "How much does ZoomInfo cost compared with pipe0?",
    a: "ZoomInfo's main plans have no public price and are sold as annual licenses. Its self-serve plan, GTM.AI, sells data credits from $0.38 each at the $1,000 tier. pipe0 sells credits as you go: about 3 cents for a work email and 10 cents for a mobile number.",
  },
  {
    q: "Can AI agents use ZoomInfo?",
    a: "Yes. ZoomInfo has a hosted MCP server that works with Claude, ChatGPT, and Cursor. A search returns up to 10 records.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-zoominfo")({
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about two tools.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: [
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
          {
            "@type": "Thing",
            name: "ZoomInfo",
            url: "https://www.zoominfo.com",
          },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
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
        art={<Friends them="ZoomInfo" />}
        wide
        title="Comparing pipe0 and ZoomInfo."
        lede="ZoomInfo is the enterprise standard: one large database, sold by annual license. pipe0 is younger and more powerful. It puts many providers behind one engine. You pay for what you use."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Four ZoomInfo limitations and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what ZoomInfo does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="ZoomInfo"
            title="Search comes from one database"
            seconds={5}
            figure={Cover}
            shows="A square stands for everyone you are looking for. One circle, ZoomInfo's own database, covers part of it. Three more circles, datasets from pipe0's search catalog, cover the rest."
          >
            <Said by="ZoomInfo">
              Search runs on ZoomInfo&apos;s own database. It is large and
              maintained, but whoever it misses stays missing.
            </Said>
            <Said by="pipe0">
              You get a catalog of searches from providers like Amplemarket,
              Crustdata, and Exa. Search the ones that know your market. The
              list of search providers is growing each month.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="ZoomInfo"
            title="A waterfall you can't see into"
            seconds={5}
            figure={Sealed}
            shows="On ZoomInfo's side a request goes into a closed box and an answer comes out; the steps inside are not shown. On pipe0's side the same steps lie open, and one of them is moved to the top."
          >
            <Said by="ZoomInfo">
              ZoomInfo now has <Term is="waterfall">waterfalls</Term>: its own
              data first, then 25+ third-party vendors. The vendors are not
              named, and the order is ZoomInfo&apos;s.
            </Said>
            <Said by="pipe0">
              Every provider in a waterfall is named and benchmarked. You choose
              which ones run and in what order.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="ZoomInfo"
            title="Bought by the year"
            seconds={5}
            figure={Whole}
            shows="ZoomInfo's side shows a block bought up front, of which a part is used. pipe0's side shows only the cells that were used."
          >
            <Said by="ZoomInfo">
              The main plans have no public price. They are sold as licenses
              with monthly credits, and the license terms say the agreement is
              not cancellable.
            </Said>
            <Said by="pipe0">
              Start free and buy credits as you go. You pay for the results you
              get, and there is no contract.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="ZoomInfo"
            title="Working with AI can feel slow and brittle"
            seconds={7}
            figure={Loop}
            shows="An agent bounces from wall to wall inside a closed box, crossing its own path again and again, and ends up dizzy close to where it started. It stands for the back and forth between an AI agent and work that lives in ZoomInfo's workspace, outside the agent's context."
          >
            <Said by="ZoomInfo">
              Orchestration lives in GTM Studio, a workspace of audiences and
              plays on ZoomInfo&apos;s side. Agents have to manage
              ZoomInfo&apos;s internal data assets.
            </Said>
            <Said by="pipe0">
              The agent receives a sheet as a contract that fits into its
              context. Every change is committed to the contract. No round
              trips. The same sheet runs schedules, lead routing, and CRM
              enrichment: one flexible orchestration layer.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing data ===== */}
      <Band>
        <SectionHead align="start" boxed title="Comparing data." />
        <Versus
          them="ZoomInfo"
          label="pipe0's data compared with ZoomInfo's"
          shows="pipe0 drawn as four overlapping datasets. ZoomInfo drawn as one."
          seconds={4}
          art={{ pipe0: ManySources, them: OneSource }}
          rows={data}
        />
      </Band>

      {/* ===== Comparing API and MCP server ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing API and MCP server."
        />
        <Versus
          them="ZoomInfo"
          label="The API and MCP server of pipe0 compared with ZoomInfo's"
          shows="pipe0 drawn as an engine: a record goes in on one side and comes out enriched on the other. ZoomInfo drawn as one dataset: its API and MCP server read from it."
          seconds={4.5}
          art={{ pipe0: Engine, them: OneSource }}
          rows={access}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where ZoomInfo is ahead." />
        <Ahead them="ZoomInfo" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Start without the sales call."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
