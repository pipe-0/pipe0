import { createFileRoute } from "@tanstack/react-router";

import {
  Audited,
  ListPrice,
  Teams,
  Tested,
  Workflow,
} from "@/components/features/alternatives/figures";
import {
  Alternative,
  Lineup,
} from "@/components/features/alternatives/lineup";
import {
  Limitation,
  Said,
} from "@/components/features/compare/agent-stages";
import {
  Ahead,
  OpenBox,
  Tiles,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import { Band, RowLink, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: Monid.
 *
 * A page of its own, like a comparison page. The copy, the order of the
 * sections and the layout all live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * Each difference is a passage with one figure, as on a comparison page.
 * Tools that give the same answer share a side of the passage.
 *
 * Where the facts are from. Treg, Monid and Deepline: their own pages, read
 * on 2026-12-11 (the sources at the end of the page). The test numbers:
 * our benchmark, the same runs the Treg and Deepline reviews print. Treg's
 * team: its LinkedIn page, read on 2026-12-01 for the review. Monid's
 * funding beyond the $2.1M pre-seed its founder announced is from press
 * reports of a $7.7M seed in October 2026; Monid has not announced it
 * itself, and the page says "by press reports".
 */

const path = "/alternatives/monid";
/** The whole <title>, written for search results. */
const title = "Monid Alternatives: Treg, Deepline and pipe0 Compared";
const description =
  "Three alternatives to Monid (monid.ai) for agent data: Treg, Deepline and pipe0. Who builds the workflow, what our test returned, the price and who runs it.";

/* ---- Where Monid is hard to beat -------------------------------------- */

/* What Monid does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Breadth of tools",
    what: "4,400+ tools from 112 providers behind one key.",
    icon: <Tiles />,
  },
  {
    name: "Open-source connectors",
    what: "An MIT-licensed engine that runs locally with your own keys.",
    icon: <OpenBox />,
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* The other tools' own pages that the page is taken from. */
const sources = [
  { label: "Monid", href: "https://monid.ai" },
  { label: "Monid overview for agents", href: "https://monid.ai/llms.txt" },
  { label: "Monid run API", href: "https://monid.ai/docs/api/run" },
  { label: "Monid terms", href: "https://monid.ai/legal/terms" },
  { label: "Monid privacy policy", href: "https://monid.ai/legal/privacy" },
  { label: "Monid on GitHub", href: "https://github.com/monid-ai/monid" },
  { label: "Treg pricing", href: "https://treg.to/pricing" },
  { label: "Treg trust centre", href: "https://trust.treg.to" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
  { label: "Deepline security", href: "https://deepline.com/security" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Monid?",
    a: "Treg. Both are gateways: one key, a prepaid balance and more than 4,000 tools at the provider's own rate. Monid calls the one provider the agent names. Treg also has routed tools that pick the provider for you, cheapest first.",
  },
  {
    q: "How does Monid make money?",
    a: "Monid's terms say that endpoints labelled 0 Markup are priced at the provider's standard self-serve rate, and that Monid may obtain them on different terms under its own agreements with providers. Endpoints without the label may include a platform fee. Card top-ups carry a processing fee.",
  },
  {
    q: "How much funding has Monid raised?",
    a: "About $9.8 million. Monid's founder announced a $2.1 million pre-seed in August 2026. In October 2026 the press reported a $7.7 million seed round led by Long Journey Ventures.",
  },
  {
    q: "Which Monid alternative runs on a schedule?",
    a: "Deepline and pipe0. Deepline starts a Play from a cron schedule, a webhook or a Monitor. A pipe0 sheet runs on a schedule, on a webhook or on a signal. Monid and Treg have no schedules of their own.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/monid")({
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Monid and
      // the three tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: { "@type": "Thing", name: "Monid", url: "https://monid.ai" },
        mentions: [
          { "@type": "Thing", name: "Treg", url: "https://treg.to" },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Monid alternatives" },
        ]),
      ),
    ],
  }),
  component: MonidAlternatives,
});

function MonidAlternatives() {
  return (
    <>
      <PageHero
        wide
        title="Monid alternatives."
        lede="Monid puts 4,400+ data tools behind one key and one prepaid balance for an AI agent. If you are weighing it against something else, this page is for you. It covers Treg, Deepline and pipe0, and the five things the four differ in."
      />

      {/* ===== The alternatives, once each ===== */}
      <Band>
        <SectionHead align="start" boxed title="Three alternatives to Monid." />
        <Lineup>
          <Alternative
            tool="Treg"
            site="https://treg.to"
            more={
              <RowLink to="/reviews/$slug" params={{ slug: "treg" }}>
                Treg review
              </RowLink>
            }
          >
            The closest to Monid. One token and one prepaid balance reach
            4,300+ tools. Its routed tools pick the provider for you, cheapest
            first.
          </Alternative>
          <Alternative
            tool="Deepline"
            site="https://deepline.com"
            more={
              <RowLink to="/reviews/$slug" params={{ slug: "deepline" }}>
                Deepline review
              </RowLink>
            }
          >
            Built for GTM work. A workflow is saved as a Play and runs on
            Deepline&apos;s servers, on a schedule if you want. It connects
            137+ integrations.
          </Alternative>
          <Alternative
            tool="pipe0"
            more={<RowLink to="/compare/pipe0-vs-monid">pipe0 vs Monid</RowLink>}
          >
            Fewer providers, each one benchmarked. One request chains searches
            and enrichments. A list can move into a sheet and run on a
            schedule.
          </Alternative>
        </Lineup>
      </Band>

      {/* ===== The differences ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Five differences between Monid and its alternatives."
        />
        {/* Set like an article, as on a comparison page: each difference is
            a passage on the left half and one figure on the right half.
            Tools that give the same answer share a side. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Monid"
            title="A gateway fetches data. It does not build the workflow."
            seconds={6}
            figure={Workflow}
            shows="Two rows of the same three pieces: a circle, a triangle and a square. In the first row, Monid's and Treg's, the pieces arrive one at a time and lie apart. In the second row, Deepline's and pipe0's, they stand on one line and a run passes through them."
          >
            <Said named by={["Monid", "Treg"]}>
              One call fetches one answer. When a job needs several tools, the
              agent works out the steps itself, every time.
            </Said>
            <Said named by="Deepline">
              A workflow is saved as a Play and runs on Deepline&apos;s
              servers. Results land in a database it hosts for you.
            </Said>
            <Said named by="pipe0">
              One request chains searches, enrichments and checks. A list can
              move into a sheet and run on a schedule.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Monid"
            title="Three of the four, tested on the same 120 people."
            seconds={6}
            figure={Tested}
            shows="Three blocks of 120 cells, one cell per person, filled where a usable work email came back: 95 for Treg, 74 for Deepline and 100 for pipe0. Treg ran live in October 2026 and Deepline in December 2026; pipe0's side replays its providers' answers."
          >
            <p>
              We asked each tool for the work email of the same 120 people,
              from a LinkedIn URL. A usable address came back for 100 of them
              on pipe0, 95 on Treg and 74 on Deepline. Treg returned 103
              addresses, and 8 were private ones.
            </p>
            <Said named by="Monid">
              Not in this test. A run calls the one provider the agent names,
              so its result is that provider&apos;s.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Monid"
            title={'"No markup" means list price, not cost.'}
            seconds={6}
            figure={ListPrice}
            shows="A bar for the price you pay a gateway: the provider's list price. A dashed line cuts off the part that stays with the gateway. The line wanders before it comes to rest, because how large that part is, is not public."
          >
            <Said named by={["Monid", "Treg"]}>
              You pay each provider&apos;s own self-serve rate from a prepaid
              balance. What the gateway pays the provider is not public.
            </Said>
            <Said named by="Deepline">
              Deepline sets its own price for each provider and action.
            </Said>
            <Said named by="pipe0">
              pipe0 sets a price per result. You pay only for the provider that
              answers.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Monid"
            title="Where a team works can rule a vendor out."
            seconds={5}
            figure={Teams}
            shows="A world map with each tool's mark where its team works: Treg in Nanjing, Dhaka and New South Wales, Monid in San Francisco, Deepline in New York and pipe0 in Berlin."
          >
            <Said named by={["Monid", "Deepline"]}>
              Both work from the United States: Monid from San Francisco,
              Deepline from New York. Monid has raised about $9.8 million by
              press reports, Deepline a $3.3 million pre-seed.
            </Said>
            <Said named by="Treg">
              Two of Treg&apos;s four people work from Nanjing, China. The
              company is registered in Australia, and its funding is not
              public.
            </Said>
            <Said named by="pipe0">A German company, working from Berlin.</Said>
          </Limitation>

          <Limitation
            n={5}
            them="Monid"
            title="Only one of the four holds a SOC 2 report."
            seconds={5}
            figure={Audited}
            shows="Four reports in a row, one for each tool. Only Deepline's carries an auditor's seal."
          >
            <Said named by="Deepline">SOC 2 Type 2, shared under NDA.</Said>
            <Said named by={["Monid", "pipe0"]}>
              No SOC 2 or ISO 27001 report. Monid signs a DPA on request. pipe0
              acts as a GDPR processor and signs a DPA with standard
              contractual clauses.
            </Said>
            <Said named by="Treg">
              The SOC 2 report in its trust centre does not cover Treg. Answers
              are stored and served to other customers unless an admin turns
              that off.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Credit where it is due ===== */}
      <Band>
        <SectionHead align="start" title="Where Monid is hard to beat." />
        <Ahead them="Monid" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Ask your agent for a list."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
