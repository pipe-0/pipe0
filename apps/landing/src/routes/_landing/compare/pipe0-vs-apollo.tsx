import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  Handset,
  Lens,
  Letters,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Cover,
  Limitation,
  Loop,
  Said,
} from "@/components/features/compare/agent-stages";
import {
  Docked,
  Stations,
  StepByStep,
} from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  Engine,
  ManySources,
  OneSource,
  Remote,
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
 * Comparison page: pipe0 vs Apollo.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-apollo";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Apollo.io: Data Enrichment & GTM Automation Compared";
const description =
  "Compare pipe0 and Apollo.io: many benchmarked data providers behind one sheet, API and MCP server vs a contact database with a built-in sequencer. Data sources, waterfalls, API and MCP access.";

/* ---- Where Apollo is ahead ------------------------------------------- */

/* What Apollo has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Sequences",
    what: "Multichannel outreach cadences, sent from the same tool.",
    icon: <Letters />,
  },
  {
    name: "Dialer",
    what: "Calls with recording and AI transcripts inside the product.",
    icon: <Handset />,
  },
  {
    name: "Free people search",
    what: "Searching its own 240M+ contacts costs no credits.",
    icon: <Lens />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const data: VersusRow[] = [
  {
    topic: "Sources",
    pipe0: "Many benchmarked providers, with billions of profiles.",
    them: "Its own database of 240M+ contacts.",
  },
  {
    topic: "Waterfalls",
    pipe0: "You choose the providers and their order.",
    them: "Apollo is always first. An admin orders up to 20 other sources behind it.",
  },
  {
    topic: "Search",
    pipe0: "A catalog of searches across providers.",
    them: "Search one database.",
  },
  {
    topic: "Sending",
    pipe0: "Hands leads to lemlist, Instantly, Amplemarket, or Nooks.",
    them: "Built in: sequences and a dialer.",
  },
];

const access: VersusRow[] = [
  {
    topic: "API",
    pipe0:
      "A full stateless enrichment API that you can build your product or workflow on.",
    them: "Search and enrichment on Apollo's data, plus access to the contacts, deals, and sequences in an Apollo account.",
  },
  {
    topic: "MCP server",
    pipe0: "Build complex workflows right in the agent without opening pipe0.",
    them: "Searches, enriches, builds sequences, and edits CRM records in Apollo.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* Apollo's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "Apollo pricing",
    href: "https://www.apollo.io/pricing",
  },
  {
    label: "Apollo data overview",
    href: "https://knowledge.apollo.io/hc/en-us/articles/45824429846669-Apollo-Data-Overview",
  },
  {
    label: "Apollo waterfall enrichment",
    href: "https://knowledge.apollo.io/hc/en-us/articles/34071089002509-Waterfall-Enrichment-Overview",
  },
  {
    label: "Apollo API rate limits",
    href: "https://docs.apollo.io/reference/rate-limits",
  },
  {
    label: "Apollo MCP docs",
    href: "https://docs.apollo.io/docs/apollo-mcp",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 an Apollo alternative?",
    a: "For data, yes. pipe0 covers contact and company enrichment and search across many providers, as a sheet, an API, and an MCP server. It is not a sequencer or a dialer. For sending, it hands leads to the tool you already use.",
  },
  {
    q: "Does Apollo have an API?",
    a: "Yes. Apollo's API searches and enriches against its own database and gives access to the contacts, deals, and sequences in an Apollo account. Bulk enrichment takes up to 10 records per call.",
  },
  {
    q: "Does Apollo have an MCP server?",
    a: "Yes. Apollo runs a hosted MCP server on every plan, including the free one. An agent can search, enrich, build sequences, and edit CRM records through it.",
  },
  {
    q: "Can I use Apollo and pipe0 together?",
    a: "Yes. Keep Apollo for sequences and calls, and run enrichment in pipe0, where you choose the providers. pipe0 can also hand leads to lemlist, Instantly, Amplemarket, or Nooks.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-apollo")({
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
          { "@type": "Thing", name: "Apollo", url: "https://www.apollo.io" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Apollo" },
        ]),
      ),
    ],
  }),
  component: ApolloPage,
});

function ApolloPage() {
  return (
    <>
      <PageHero
        art={<Friends them="Apollo" />}
        wide
        title="Comparing pipe0 and Apollo."
        lede="Apollo is a contact database with a sequencer on top. pipe0 is an orchestrator: many providers and tools, feeding the sequencer you already run. If you only need one of those two halves, the difference matters."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Five limitations and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what Apollo does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Apollo"
            title="Search comes from one database"
            seconds={5}
            figure={Cover}
            shows="A square stands for everyone you are looking for. One circle, Apollo's own database, covers part of it. Three more circles, datasets from pipe0's search catalog, cover the rest."
          >
            <Said by="Apollo">
              Every search runs on Apollo&apos;s own database. Searching it is
              free, which is great (ours is not). It also means whoever that
              database misses stays missing. Apollo&apos;s own data also comes
              first in every enrichment <Term is="waterfall">waterfall</Term>.
            </Said>
            <Said by="pipe0">
              You get a catalog of searches from providers like Amplemarket,
              Crustdata, and Exa. We keep adding more, and no provider is fixed
              in first place.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Apollo"
            title="The sequencer and the data come as one"
            seconds={5}
            figure={Docked}
            shows="Above, a dataset and a sequencer joined into one piece: Apollo. Below, pipe0's data left open, with three different sequencers plugged into it."
          >
            <Said by="Apollo">
              Apollo is a sequencer and a dialer with a database attached.
              Choose it for one and you have chosen the other, and every seat
              pays for both.
            </Said>
            <Said by="pipe0">
              pipe0 is a data and orchestration layer. Build lead lists from
              trusted providers and forward them to external sequencers and
              dialers: lemlist, Instantly, Amplemarket, or Nooks.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Apollo"
            title="Automation comes as fixed features"
            seconds={6}
            figure={StepByStep}
            shows="On Apollo's side, three separate boxes, each with a request running through it from start to finish: a feature. On pipe0's side, one table that fills a column at a time, each step added after looking at the last."
          >
            <Said by="Apollo">
              Apollo automates through fixed features: sequences, rule-based
              workflows, AI research, and enrichment jobs. Its orchestration is
              rudimentary.
            </Said>
            <Said by="pipe0">
              Rich orchestration for every workflow. You add a step, add the
              next one, then put the whole workflow on a schedule. Lead routing,
              CRM enrichment, signal engines, webhooks, and more: it is one
              flexible orchestration layer, not a list of features.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Apollo"
            title="Working with AI can feel slow and brittle"
            seconds={7}
            figure={Loop}
            shows="An agent bounces from wall to wall inside a closed box, crossing its own path again and again, and ends up dizzy close to where it started. It stands for the back and forth between an AI agent and work that lives in an Apollo account, outside the agent's context."
          >
            <Said by="Apollo">
              Switching between sequences, lists, and enrichment can feel slow.
              Agents have to read Apollo&apos;s workspace state before each
              change, making agentic workflows slow.
            </Said>
            <Said by="pipe0">
              The agent receives a sheet as a contract. The contract fits into
              context, and every change is committed to it. No round trips.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            them="Apollo"
            title="An API for looking things up"
            seconds={5}
            figure={Stations}
            shows="A record on a line. With Apollo it passes one station and has one more thing written on it. With pipe0 it passes three stations of three kinds and comes out with all of it."
          >
            <Said by="Apollo">
              The API uses Apollo&apos;s data to search and enrich. Records are
              managed via your Apollo workspace. Bulk enrichment takes 10
              records a call, and general endpoints stop at 2,000 calls a day on
              Basic and Professional.
            </Said>
            <Said by="pipe0">
              Every operation is a stateless call: contact data, company news,
              firmographics, formulas, classification. Chain them and you have a
              workflow, and something to build a product on.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing data ===== */}
      <Band>
        <SectionHead align="start" boxed title="Comparing data." />
        <Versus
          them="Apollo"
          label="pipe0's data compared with Apollo's"
          shows="pipe0 drawn as four overlapping datasets. Apollo drawn as one."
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
          them="Apollo"
          label="The API and MCP server of pipe0 compared with Apollo's"
          shows="pipe0 drawn as an engine: a record goes in on one side and comes out enriched on the other. Apollo drawn as a remote control: a signal changes a record in an account that stays where it is."
          seconds={4.5}
          art={{ pipe0: Engine, them: Remote }}
          rows={access}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Apollo is ahead." />
        <Ahead them="Apollo" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Automate the whole motion."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
