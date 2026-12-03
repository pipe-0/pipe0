import { createFileRoute } from "@tanstack/react-router";

import {
  Cover,
  Curves,
  Limitation,
  Loop,
  Said,
  Sieves,
  Vessels,
  Weight,
} from "@/components/features/compare/agent-stages";
import {
  Ahead,
  Letters,
  Packed,
  People,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  Engine,
  Remote,
  SheetToScale,
  TableToScale,
  Versus,
  type VersusRow,
} from "@/components/features/compare/versus";
import { VersusFriends } from "@/components/features/compare/versus-friends";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs Clay.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-clay";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Clay: Data Enrichment & Sales Automation Compared";
const description =
  "Compare pipe0 and Clay (clay.com) for data enrichment and sales automation: spreadsheet UI, API access, row limits, credit billing, scheduling, and AI agents.";

/* ---- Where Clay is ahead -------------------------------------------- */

/* What Clay has and pipe0 does not have yet. An icon, a name and one line,
   a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Functions",
    what: "Package enrichment steps into one reusable column that any table can call.",
    icon: <Packed />,
  },
  {
    name: "Sequencer",
    what: "Send cold email sequences to the leads in a table.",
    icon: <Letters />,
  },
  {
    name: "Audiences",
    what: "Keep one profile per contact, segment it, and sync it to ads.",
    icon: <People />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Where the two tools do the same job, compared row by row. One line of
   text per side and nothing under it. */
const sheets: VersusRow[] = [
  {
    topic: "Scale",
    pipe0: "2 million rows",
    them: "50,000 rows",
  },
  {
    topic: "Schedules",
    pipe0: "Schedule any operation, simple or complex.",
    them: "A schedule can run the rows of a table.",
  },
  {
    topic: "Point-in-time recovery",
    pipe0: "Built in",
    them: { value: "Not available", quiet: true },
  },
  {
    topic: "Search, filter, sort",
    pipe0: "Included",
    them: "Included",
  },
];

const access: VersusRow[] = [
  {
    topic: "API",
    pipe0:
      "A full stateless enrichment API that you can build your product or workflow on.",
    them: "The API gives programmatic access to tables and workflows. It's designed to manipulate state.",
  },
  {
    topic: "MCP server",
    pipe0: "Build complex workflows right in the agent without opening pipe0.",
    them: "A remote control for tables and workflows.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* Clay's own pages that its side of the comparisons is taken from. */
const sources = [
  {
    label: "Clay docs: sources and row limits",
    href: "https://university.clay.com/docs/sources",
  },
  { label: "Clay developer docs", href: "https://developers.clay.com" },
  {
    label: "Clay API and CLI guide",
    href: "https://university.clay.com/docs/clay-api-cli",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a Clay alternative?",
    a: "Yes. pipe0 Sheets does the same job as a Clay table: enrich lists of people and companies across many data providers from a spreadsheet, with waterfalls, conditions, and CRM write-back. The same engine also works as a stateless API and MCP server, so an enrichment can run without a table.",
  },
  {
    q: "Does Clay have a public API?",
    a: "Yes, since July 2026. It works as a remote control for Clay: it runs workflows that were built in Clay first, and tables are read-only. pipe0's API is the data engine itself. Every enrichment and search is an endpoint, so you can build a product on it.",
  },
  {
    q: "Can Claude Code or ChatGPT use pipe0?",
    a: "Yes. pipe0 ships an MCP server that puts 100+ enrichments and searches in front of agents. Any MCP client, including Claude Code, Claude Desktop, ChatGPT, Cursor, and Codex, connects over OAuth and can create sheets, run enrichments, build reports, and manage schedules.",
  },
  {
    q: "How many rows can a pipe0 sheet hold?",
    a: "A sheet holds up to 2 million rows. The grid virtualizes rendering, large runs proceed in resumable background batches, and idle sheets move to cold storage automatically.",
  },
  {
    q: "Can I move a list from Clay to pipe0?",
    a: "Yes. Export your Clay table as a CSV and import it into a sheet. Map the columns to canonical field names during import, add the pipe columns you need, and run.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-clay")({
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
          { "@type": "Thing", name: "Clay", url: "https://www.clay.com" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Clay" },
        ]),
      ),
    ],
  }),
  component: ClayPage,
});

function ClayPage() {
  return (
    <>
      <PageHero
        art={<VersusFriends />}
        wide
        title="Comparing pipe0 and Clay."
        lede="pipe0 competes with clay.com in a friendly way. The most important aspect for your comparison is pipe0's core. We built a new foundation for Clay-like tools that addresses many of Clay's limitations. Whatever tool you choose, understanding pipe0 can make you a more informed user. Keep reading."
      />

      {/* ===== Six limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Six limitations in Clay and how we addressed them."
          lede=""
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. No
            walls between them; the right halves make one sheet. Every
            passage says what Clay does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Clay"
            title="Working with AI can feel slow and brittle"
            seconds={7}
            figure={Loop}
            shows="An agent bounces from wall to wall inside a closed box, crossing its own path again and again, and ends up dizzy close to where it started. It stands for the back and forth between an AI agent and a Clay table."
          >
            <Said by="Clay">
              The agent reads the table before each change. No teammate can edit
              the table while it thinks. It applies a change and checks again.
              It fetches more context and... checks again. The constant back and
              forth slows agents down. Eventually they get confused.
            </Said>
            <Said by="pipe0">
              In pipe0, the agent receives a table as a contract. The contract
              fits into context. Every change is committed to the contract. No
              round trips. 30x faster agent loops.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Clay"
            title="A question needs a table or a workflow"
            seconds={4.5}
            figure={Weight}
            shows="Two balls get the same push. The Clay ball carries its state inside it, rolls two cells and settles back. The empty pipe0 ball rolls fifteen cells."
          >
            <Said by="Clay">
              Every question creates a table or a workflow. A simple question
              turns into a multi-step construction.
            </Said>
            <Said by="pipe0">
              Nothing has to be built to get an answer. If all you want is an
              answer, the agent gives it from its context alone. It can still
              decide to create a sheet.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Clay"
            title="Scaling past 50,000 rows"
            seconds={5}
            figure={Vessels}
            shows="Two vessels of the same size. Four heavy rows fill the Clay vessel and a fifth is left outside. The pipe0 vessel fills with hair-thin rows."
          >
            <Said by="Clay">
              Every row is a heavy, highly contextualized thing that is costly
              to write. That limits a table to around 50,000 rows.
            </Said>
            <Said by="pipe0">
              A row is a simple database row, thin and nimble. A sheet grows to
              millions of rows.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Clay"
            title="Pricing at scale"
            seconds={5.5}
            figure={Curves}
            shows="A chart of price against volume. Contact data gets much cheaper as volume grows, AI tokens stay level, and Clay's one credit for both can only fall a little. The area between the credit and the contact data is what a buyer overpays for data at scale. pipe0 prices data on its own curve."
          >
            <Said by="Clay">
              One credit pays for everything. You pay more and credits become
              cheaper. But the real world does not work this way. Contact data
              gets far cheaper at volume. AI tokens don&apos;t. A credit that
              buys both has to stay priced for the one that never gets cheaper,
              so at scale Clay has to overcharge for data or run in the red.
            </Said>
            <Said by="pipe0">
              We discount the operation, not the currency. Each lookup follows
              its own volume curve, and AI is billed by the tokens a run uses.
              We&apos;re 6–12x cheaper.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            them="Clay"
            title="Searching more than one provider"
            seconds={5}
            figure={Cover}
            shows="A square stands for everyone a search is looking for. One circle, the single dataset behind Clay's standard search, covers part of it. Three more circles, datasets from pipe0's search catalog, cover the rest."
          >
            <Said by="Clay">
              Standard search is free, which is great (ours is not). It also
              means every list comes from one dataset, powered by one provider,
              and whoever that provider misses stays missing.
            </Said>
            <Said by="pipe0">
              You get a whole catalog of searches, from providers like
              Amplemarket, Crustdata, and Exa. Search the ones that know your
              market.
            </Said>
          </Limitation>

          <Limitation
            n={6}
            them="Clay"
            title="Great data quality is hard to reach with cheap providers"
            seconds={7}
            figure={Sieves}
            shows="A waterfall drawn as a stack of sieves, with three contacts dropped into each stack. Clay's fourteen sieves have nearly the same gaps, and one contact falls through all of them. pipe0's four sieves have different gaps and catch all three."
          >
            <Said by="Clay">
              The default <Term is="waterfall">waterfalls</Term> for emails and
              mobile numbers each chain 14 providers, many of them on the
              cheaper side. The strategy is breadth: what one misses, the next
              may find.
            </Said>
            <Said by="pipe0">
              We found that the datasets of most cheap providers overlap by more
              than 99%. There is no benefit in chaining them. We bet on
              benchmarked premium providers at custom rates.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Sheets and tables ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing pipe0 sheets and Clay tables."
        />
        <Versus
          them="Clay"
          label="pipe0 sheets compared with Clay tables"
          shows="Drawn to scale, with one cell of the paper for 50,000 rows. A pipe0 sheet of 2 million rows fills forty cells. A Clay table of 50,000 rows fills one."
          seconds={4}
          art={{ pipe0: SheetToScale, them: TableToScale }}
          names={{ pipe0: "Sheets", them: "Tables" }}
          legend="To scale: one cell is 50,000 rows."
          rows={sheets}
        />
      </Band>

      {/* ===== API and MCP server ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing API and MCP server."
        />
        <Versus
          them="Clay"
          label="The API and MCP server of pipe0 compared with Clay's"
          shows="pipe0 drawn as an engine: a record goes in on one side and comes out enriched on the other. Clay drawn as a remote control: a signal fills a row in a table that stays where it is."
          seconds={4.5}
          art={{ pipe0: Engine, them: Remote }}
          rows={access}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Clay is ahead." />
        <Ahead them="Clay" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Operate at infinite scale."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
