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
  CompareVideos,
  type CompareVideo,
} from "@/components/features/compare/compare-videos";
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
import { Band, SectionHead, type } from "@/components/grid";
import { Image } from "@/components/image";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLd,
  videoJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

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

/* What Clay has and pipe0 does not have yet. A name and one line, a dozen
   words at most. */
const ahead = [
  {
    name: "Functions",
    what: "Package enrichment steps into one reusable column that any table can call.",
  },
  {
    name: "Sequencer",
    what: "Send cold email sequences to the leads in a table.",
  },
  {
    name: "Audiences",
    what: "Keep one profile per contact, segment it, and sync it to ads.",
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Where the two tools do the same job, compared row by row. One line of
   text per side and nothing under it. */
const sheets: VersusRow[] = [
  {
    topic: "Scale",
    pipe0: { value: "2 million rows" },
    Clay: { value: "50,000 rows" },
  },
  {
    topic: "Schedules",
    pipe0: { value: "Schedule any operation, simple or complex." },
    Clay: { value: "A schedule can run the rows of a table." },
  },
  {
    topic: "Point-in-time recovery",
    pipe0: { value: "Built in" },
    Clay: { value: "Not available", quiet: true },
  },
  {
    topic: "Search, filter, sort",
    pipe0: { value: "Included" },
    Clay: { value: "Included" },
  },
];

const access: VersusRow[] = [
  {
    topic: "API",
    pipe0: {
      value:
        "A full stateless enrichment API that you can build your product or workflow on.",
    },
    Clay: {
      value:
        "The API gives programmatic access to tables and workflows. It's designed to manipulate state.",
    },
  },
  {
    topic: "MCP server",
    pipe0: {
      value:
        "Build complex workflows right in the agent without opening pipe0.",
    },
    Clay: { value: "A remote control for tables and workflows." },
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

/* ---- Video ----------------------------------------------------------- */

const videos: CompareVideo[] = [
  {
    youtubeId: "zFNhJiC2laQ",
    title: "Clay.com vs pipe0: The Data Enrichment Frontier Has Moved",
    description:
      "A seven minute walkthrough of Clay and pipe0 on the same data enrichment work: where the two tables overlap and where they part ways.",
    uploadDate: "2026-09-21",
    duration: "PT7M17S",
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
      jsonLd(faqJsonLd(faqs)),
      ...videos.map((video) => jsonLd(videoJsonLd(video))),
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
          title="Six limitations and how we addressed them."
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
            title="Working with AI can feel slow and brittle"
            seconds={7}
            figure={(progress) => <Loop progress={progress} />}
          >
            <Said by="Clay">
              The agent reads the table before each change. No teammate can edit the table while it thinks.
              It applies a change and checks again. It fetches more context and... checks again. The constant back and forth slows agents down.
              Eventually they get confused.
            </Said>
            <Said by="pipe0">
              In pipe0, the agent receives a table as a contract. The contract fits into context. Every change is committed to the contract. No
              round trips. 30x faster agent loops.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            title="A question needs a table or a workflow"
            seconds={4.5}
            figure={(progress) => <Weight progress={progress} />}
          >
            <Said by="Clay">
              Every question creates a table or a workflow. A simple question turns into a multi-step construction.
            </Said>
            <Said by="pipe0">
              Nothing has to be built to get an answer. If all you want is an
              answer, the agent gives it from its context alone. It can still
              decide to create a sheet.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            title="Scaling past 50,000 rows"
            seconds={5}
            figure={(progress) => <Vessels progress={progress} />}
          >
            <Said by="Clay">
              Every row is a heavy, highly contextualized thing that is costly
              to write. That limits a table to around 50,000 rows.
            </Said>
            <Said by="pipe0">
              A row is a simple database row, thin and nimble. A sheet grows
              to millions of rows.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            title="Pricing at scale"
            seconds={5.5}
            figure={(progress) => <Curves progress={progress} />}
          >
            <Said by="Clay">
              One credit pays for everything. You pay more and credits become cheaper.
              But the real world does not work this way. Contact data gets far cheaper at
              volume. AI tokens don&apos;t. A credit that buys both has to
              stay priced for the one that never gets cheaper, so at scale
              Clay has to overcharge for data or run in the red.
            </Said>
            <Said by="pipe0">
              We discount the operation, not the currency. Each lookup follows
              its own volume curve, and AI is billed by the tokens a run uses. We&apos;re 6–12x cheaper.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            title="Searching more than one provider"
            seconds={5}
            figure={(progress) => <Cover progress={progress} />}
          >
            <Said by="Clay">
              Standard search is free, which is great (ours is not). It also means every
              list comes from one dataset, powered by one provider, and
              whoever that provider misses stays missing.
            </Said>
            <Said by="pipe0">
              You get a whole catalog of searches, from providers like
              Amplemarket, Crustdata, and Exa. Search the ones that know your
              market.
            </Said>
          </Limitation>

          <Limitation
            n={6}
            title="Great data quality is hard to reach with cheap providers"
            seconds={7}
            figure={(progress) => <Sieves progress={progress} />}
          >
            <Said by="Clay">
              The default waterfalls for emails and mobile numbers each chain
              14 providers, many of them on the cheaper side. The strategy is
              breadth: what one misses, the next may find.
            </Said>
            <Said by="pipe0">
              We found that the datasets of most cheap providers overlap {">"}99%. There is no benefit in chaining them. We bet on benchmarked premium providers at custom rates.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Sheets and tables ===== */}
      <Band>
        <SectionHead align="start" title="pipe0 sheets vs Clay tables." />
        <Versus
          label="pipe0 sheets and Clay tables"
          seconds={4}
          art={{ pipe0: SheetToScale, Clay: TableToScale }}
          names={{ pipe0: "Sheets", Clay: "Tables" }}
          caption="To scale: one cell is 50,000 rows."
          rows={sheets}
        />
      </Band>

      {/* ===== API and MCP server ===== */}
      <Band>
        <SectionHead align="start" title="The API and the MCP server." />
        <Versus
          label="The API and MCP server of pipe0 and of Clay"
          seconds={4.5}
          art={{ pipe0: Engine, Clay: Remote }}
          rows={access}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead
          align="start"
          title="Where Clay is ahead."
          lede=""
        />
        <div className="grid gap-10 px-6 pb-14 sm:px-10 lg:grid-cols-12 lg:gap-x-16 lg:px-12 lg:pb-20">
          <div className="lg:col-span-3">
            <Image
              src="/media/website/logos/replaced-clay.png"
              alt="Clay"
              width={128}
              height={128}
              className="size-16"
            />
            <p className={cn("mt-4 max-w-[24ch]", type.small)}>
              Three things Clay has that pipe0 doesn&apos;t have yet.
            </p>
          </div>
          <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-3 lg:col-span-9">
            {ahead.map((feature) => (
              <li key={feature.name}>
                <h3 className={type.subheading}>{feature.name}</h3>
                <p className={cn("mt-2", type.body)}>{feature.what}</p>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* ===== Video ===== */}
      <Band>
        <SectionHead align="start" title="Watch the comparison." />
        <CompareVideos videos={videos} />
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
