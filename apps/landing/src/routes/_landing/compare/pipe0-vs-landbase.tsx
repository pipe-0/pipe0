import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  Letters,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Limitation,
  Said,
  Weight,
} from "@/components/features/compare/agent-stages";
import { Sealed, Whole } from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  Engine,
  OneSource,
  tally,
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
 * Comparison page: pipe0 vs Landbase.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-landbase";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Landbase (2026): 18 vs 13 Mobiles in Our Test";
const description =
  "Compare pipe0 and Landbase for agent enrichment: an answer per call vs a dataset first, entry price ($49 vs $499 a month), and our 20-record test: 18 vs 13 mobile numbers found.";

/* ---- Where Landbase is ahead ------------------------------------------- */

/* What Landbase has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Sequencer",
    what: "Runs email, LinkedIn, and AI dialer campaigns.",
    icon: <Letters />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const results: VersusRow[] = [
  {
    topic: "Mobile numbers found",
    pipe0: "18 of 20",
    them: "13 of 20",
  },
  {
    topic: "Time per mobile number",
    pipe0: "17 seconds",
    them: "62 seconds",
  },
];

/* The strip over that table: a tally out of twenty for each tool. */
const resultsTally = {
  pipe0: tally(18, "pipe0"),
  them: tally(13, "them"),
};

const access: VersusRow[] = [
  {
    topic: "Entry price",
    pipe0: "$49 a month, or credits as you go.",
    them: "$499 a month.",
  },
  {
    topic: "Mobile number",
    pipe0: "About 10 cents",
    them: "33 cents",
  },
  {
    topic: "Work email",
    pipe0: "About 3 cents",
    them: "3.3 cents",
  },
  {
    topic: "API",
    pipe0:
      "A full stateless enrichment API that you can build your product or workflow on.",
    them: "Published as a preview. The docs cover the CLI and the MCP server.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* Landbase's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "Landbase pricing",
    href: "https://www.landbase.com/pricing",
  },
  {
    label: "Landbase docs",
    href: "https://www.landbase.com/docs/overview",
  },
  {
    label: "Landbase workflows and commands",
    href: "https://www.landbase.com/docs/overview/concepts/workflows-vs-commands",
  },
  {
    label: "Landbase MCP server",
    href: "https://www.landbase.com/docs/overview/concepts/mcp/overview",
  },
  {
    label: "Landbase API",
    href: "https://api.landbase.com/docs",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a Landbase alternative?",
    a: "For contact data, yes. Landbase sells its own company and people database with free search. pipe0 has no database of its own: it runs the provider you choose for each lookup and returns the answer in the same call.",
  },
  {
    q: "How much does Landbase cost?",
    a: "Landbase's first paid plan is $499 a month for 15,000 credits. A work email costs 1 credit and a mobile number 10. Search, matching, and attribute enrichment are free. pipe0 plans start at $49 a month, and credits can be bought as you go.",
  },
  {
    q: "Which found more phone numbers, Landbase or pipe0?",
    a: "In our test of 20 records, pipe0 found 18 mobile numbers and Landbase found 13. Each tool was run once, through its agent interface, in September 2026.",
  },
  {
    q: "Does Landbase have an API?",
    a: "Landbase's docs cover its CLI and its MCP server. An HTTP API is published, and every endpoint in it is marked as a preview.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-landbase")({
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
            name: "Landbase",
            url: "https://www.landbase.com",
          },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Landbase" },
        ]),
      ),
    ],
  }),
  component: LandbasePage,
});

function LandbasePage() {
  return (
    <>
      <PageHero
        art={<Friends them="Landbase" />}
        wide
        title="Comparing pipe0 and Landbase."
        lede="Landbase sells its own database of companies and people, searched in plain language from a CLI or an MCP server. pipe0 has no database of its own. It runs the provider you choose for each question and hands the answer straight back."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Three limitations and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what Landbase does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Landbase"
            title="A dataset has to exist before a contact does"
            seconds={4.5}
            figure={Weight}
            shows="Two balls get the same push. Landbase's carries a dataset inside it, rolls two cells and settles back. pipe0's is empty and rolls fifteen cells."
          >
            <Said by="Landbase">
              Emails and mobile numbers come out of a dataset. You search or
              upload, onboard the dataset, start the enrichment, publish, and
              download.
            </Said>
            <Said by="pipe0">
              Start from any or no data. Get data back in one call. In our test
              of 20 records that took 17 seconds, against 62.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Landbase"
            title="One waterfall, chosen for you"
            seconds={5}
            figure={Sealed}
            shows="On Landbase's side a request goes into a closed box and an answer comes out; the steps inside are not shown. On pipe0's side the same steps lie open, and one of them is moved to the top."
          >
            <Said by="Landbase">
              Contact data is routed through 20+ providers by BetterContact.
              Which providers, and in what order, is not yours to choose.
            </Said>
            <Said by="pipe0">
              Every provider in a <Term is="waterfall">waterfall</Term> is
              named. You choose which ones run and in what order.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Landbase"
            title="The first plan is $499 a month"
            seconds={5}
            figure={Whole}
            shows="Landbase's side shows a block bought up front, of which a part is used. pipe0's side shows only the cells that were used."
          >
            <Said by="Landbase">
              Search is free, which is great. Contact data starts at $499 a
              month for 15,000 credits, and a mobile number takes 10 of them.
            </Said>
            <Said by="pipe0">
              Plans start at $49, or you buy credits as you go. You pay for the
              results you get.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing results in a test of 20 records ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing results in a test of 20 records."
        />
        <Versus
          them="Landbase"
          label="pipe0's results compared with Landbase's in our test of 20 records"
          shows="Twenty dots per tool, one for each record in the test. Eighteen are filled for pipe0 and thirteen for Landbase: the mobile numbers each one found."
          seconds={4}
          art={resultsTally}
          legend="One run each through each tool's agent interface, September 2026. One dot is one record."
          rows={results}
        />
      </Band>

      {/* ===== Comparing price and API ===== */}
      <Band>
        <SectionHead align="start" boxed title="Comparing price and API." />
        <Versus
          them="Landbase"
          label="pipe0's prices and API compared with Landbase's"
          shows="pipe0 drawn as an engine: a record goes in on one side and comes out enriched on the other. Landbase drawn as one dataset: its tools read from it."
          seconds={4.5}
          art={{ pipe0: Engine, them: OneSource }}
          rows={access}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Landbase is ahead." />
        <Ahead them="Landbase" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Start at $49, or free."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
