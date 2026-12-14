import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Apart,
  Calls,
  Homes,
  Levels,
  Prices,
} from "@/components/features/alternatives/floqer-story";
import {
  Alternative,
  Lineup,
  Site,
} from "@/components/features/alternatives/lineup";
import {
  Notable,
  type NotableTool,
} from "@/components/features/alternatives/notable";
import { ReadOn } from "@/components/features/alternatives/read-on";
import { Chapter } from "@/components/features/alternatives/story";
import { Said } from "@/components/features/compare/agent-stages";
import { HeroClip } from "@/components/features/compare/versus-friends";
import {
  Ahead,
  Bars,
  Clock,
  Drum,
  Lens,
  Terminal,
  Tiles,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { Sources } from "@/components/features/compare/sources";
import { Band, SectionHead, textLink } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: Floqer.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: floqer-story.tsx), as Florian set it on
 * 2026-12-12: Floqer is workflow first. The workflow has to exist before
 * the data: you build the chain of steps apart from the table, every row
 * runs through it, and the table holds flat values. It has no stateless
 * API. Then what a list costs in our calculator, set against Clay,
 * Bitscale, Deepline and pipe0, and who builds it. Bitscale is on the Clay
 * side of every comparison (table first), not among the three options.
 *
 * What the page says Floqer has and lacks is worded from its own pages,
 * read on 2026-12-12 (the sources at the end):
 * - "A workflow is a container for one or more sheets... Every operation
 *   on inputs, actions, data, or runs happens at the sheet level." The
 *   steps are built in "the Floq view (the step canvas)"; "After building
 *   (inputs + actions configured), add data and run." Rows hold one value a
 *   column; a list becomes rows on another sheet. Florian says "flock"; the
 *   product's word is Floq.
 * - API: create a workflow, add inputs, add actions, configure, add rows,
 *   run, poll the rows (its quick start: the seven calls of the drawing).
 *   "Execution is asynchronous". A Shortcut "wraps a workflow behind a
 *   typed input/output schema so it runs as one call", and is polled too.
 *   The one synchronous call is a web research agent. No endpoint enriches
 *   one record. The MCP tools build and run workflows and Shortcuts.
 * - Orchestration: schedules ("Every scheduled run re-runs EVERY row on
 *   the sheet"), webhooks, signal sources (job posts, LinkedIn posts),
 *   two-way Salesforce, HubSpot and Snowflake sync. CRM sources send "a
 *   record to your workflow only the first time it sees it"; people and
 *   company searches are "one-time". Hence "again" on the ladder: one
 *   sheet, a run goes over every row, a search adds no new people.
 * - Prices: $0.0135 a credit on every monthly plan, "a typical verified
 *   work email comes to about 1.5 credits".
 * - Team: Shivam Mahajan (CEO) and Zaaheda Islam (CTO), founded 2024, a
 *   $2 million CAD pre-seed (its own post, June 2026), eight people
 *   (TechCrunch, October 2026), "join our on-site team in Toronto" (its job
 *   form); reported as Halifax-based, "based in Canada" (privacy policy),
 *   "may process personal information in the United States". SOC 2 Type 2
 *   on its homepage; its pricing table marks it Enterprise only. Its only
 *   public repository is the GitHub profile.
 *
 * Our numbers. The bills: the Clay alternatives calculator
 * (lib/pricing/alternatives.ts) for 2,000 contacts a month with a work
 * email and a mobile number, no CRM sync. Clay's facts: the Clay review.
 *
 * The header art is a still made through Sume (Florian, 2026-12-12: in
 * place of fal.ai), framed like the Deepline page's: the Floqer character
 * balancing a block for each alternative. Its prompt and the raw image are
 * in film/alternatives/floqer in the video pipeline. With a clip, give
 * `HeroClip` its `src`.
 */

const path = "/alternatives/floqer";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Floqer Alternatives in 2026 (With Prices)";
const description =
  "Three alternatives to Floqer (floqer.com) for GTM data: Clay, Deepline and pipe0. How each one works, how AI agents use it and what a list costs.";

/* ---- Where Floqer is hard to beat ------------------------------------- */

/* What Floqer does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Price",
    what: "Floqer is among the cheapest GTM orchestrators out there.",
    icon: <Bars />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

/* The sister of the section above, in the same layout: what an alternative
   is for, and under each what Floqer does there. */
const bets: AheadFeature[] = [
  {
    name: "Agents",
    what: "An agent takes seven steps before it sees the first result.",
    icon: <Terminal />,
  },
  {
    name: "Fresh lists",
    what: "A scheduled run re-runs every row.",
    icon: <Drum />,
  },
  {
    name: "Quick lookups",
    what: "Every lookup needs a workflow first, even for a single contact.",
    icon: <Lens />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

/* The tools a Floqer user also comes across, each in one factual
   sentence. `review` is the slug of our own review, where we have one. */
const notable: NotableTool[] = [
  {
    name: "Cargo",
    site: "https://www.getcargo.ai",
    what: "Also workflow first: a TypeScript workspace that a coding agent writes.",
  },
  {
    name: "Freckle",
    site: "https://freckle.io",
    what: "Waterfalls and workflows that a coding agent runs from the terminal.",
  },
  {
    name: "Databar",
    site: "https://databar.ai",
    what: "Tables with enrichments, an API and an MCP server, with no documented row limit.",
  },
  {
    name: "Treg",
    site: "https://treg.to",
    what: "An open-source gateway: one key and one prepaid balance for 4,300+ tools.",
    review: "treg",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* The other tools' own pages that the page is taken from. */
const sources = [
  { label: "Floqer", href: "https://floqer.com" },
  { label: "Floqer pricing", href: "https://floqer.com/pricing" },
  { label: "Floqer concepts", href: "https://floqer.com/docs/concepts.txt" },
  {
    label: "Floqer core concepts",
    href: "https://floqer.com/docs/workflows/core-concepts",
  },
  {
    label: "Floqer API",
    href: "https://floqer.com/docs/api/llms-full.txt",
  },
  { label: "Floqer MCP tools", href: "https://floqer.com/docs/mcp/tools" },
  {
    label: "Floqer runs and schedules",
    href: "https://floqer.com/docs/concepts-detail/rows-runs-and-exports.txt",
  },
  {
    label: "Floqer sources",
    href: "https://floqer.com/docs/source-catalog.txt",
  },
  {
    label: "Floqer waterfall guide",
    href: "https://floqer.com/guides/waterfall-enrichment",
  },
  { label: "Floqer privacy policy", href: "https://floqer.com/privacy-policy" },
  {
    label: "Floqer's pre-seed round",
    href: "https://floqer.com/blog/floqer-raises-2m",
  },
  { label: "Clay", href: "https://www.clay.com" },
  { label: "Clay pricing", href: "https://www.clay.com/pricing" },
  { label: "Bitscale", href: "https://bitscale.ai" },
  { label: "Bitscale pricing", href: "https://bitscale.ai/pricing" },
  {
    label: "Bitscale MCP tools",
    href: "https://docs.bitscale.ai/mcp-reference/capabilities",
  },
  { label: "Deepline", href: "https://deepline.com" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Floqer?",
    a: "Clay. It does the same jobs in the browser, around a table instead of a workflow, with every step as a column. Bitscale works the way Clay does. Cargo is workflow first like Floqer, as code a coding agent writes.",
  },
  {
    q: "Does Floqer have an API?",
    a: "Yes, on its paid plans. The API builds and runs workflows: create a workflow, add its steps and rows, run it and check back for the rows. A Shortcut packs a workflow into one call, and you check back for its result too. Its one synchronous call is a web research agent, which researches a question rather than enriching a record.",
  },
  {
    q: "Does Floqer have an MCP server?",
    a: "Yes. It builds and runs workflows and Shortcuts from Claude, ChatGPT, Cursor and other clients. It has no tool that enriches one record directly.",
  },
  {
    q: "What does a list cost on Floqer and its alternatives?",
    a: "For 2,000 contacts a month, each with a work email and a mobile number, Floqer costs $176, Clay $640, Bitscale $349, Deepline $404 and pipe0 $149.",
  },
  {
    q: "Does Floqer run workflows on a schedule?",
    a: "Yes. A workflow runs twice a day, daily, weekly, monthly or on a custom schedule, and every scheduled run re-runs every row on the sheet. Webhooks and signal sources such as new job posts start a workflow too.",
  },
  {
    q: "Which data providers does Floqer use?",
    a: "Its work email waterfall asks Hunter, LeadMagic, Prospeo, Wiza, Datagma, Apollo, Findymail and others. Its phone waterfall asks Wiza, LeadMagic, Prospeo, Findymail, Forager, Datagma and others. You can add your own API keys.",
  },
  {
    q: "Is Floqer open source?",
    a: "No. Floqer publishes no source code. Clay, Bitscale, Deepline and pipe0 are closed source too.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/floqer")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Floqer and
      // the three tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: {
          "@type": "Thing",
          name: "Floqer",
          url: "https://floqer.com",
        },
        mentions: [
          { "@type": "Thing", name: "Clay", url: "https://www.clay.com" },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Floqer alternatives" },
        ]),
      ),
    ],
  }),
  component: FloqerAlternatives,
});

function FloqerAlternatives() {
  return (
    <>
      {/* ===== What Floqer is, and the three alternatives ===== */}
      <PageHero
        art={
          // Floqer balancing a block for each alternative: Clay and Deepline on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-floqer.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Floqer alternatives."
        lede={
          <>
            <Site href="https://floqer.com">Floqer</Site> is a GTM data
            enrichment and orchestration tool. Use it to build lead lists with
            contact and company data, or to power your outbound campaigns. It
            follows a <Term is="workflowFirst">workflow-first</Term> approach.
            That powers effective UIs, but makes AI agents struggle.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A GTM orchestrator for data enrichment and automation that runs on
            a <Term is="universalEngine">universal engine</Term>. Humans, agents
            and programs can use it effectively through one data model.
          </Alternative>
          <Alternative tool="Clay" site="https://www.clay.com" tag="Most templates">
            The best-known GTM orchestrator. You enrich your data in a table in
            the browser, with the largest template library.
          </Alternative>
          <Alternative
            tool="Deepline"
            site="https://deepline.com"
            tag="Agent first"
          >
            A GTM data tool for coding agents, with no visual app. Your agent
            calls the data providers and saves each workflow as a Play.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Floqer alternatives." />

        <Chapter
          n={1}
          title="Floqer is a visual GTM orchestrator, built workflow first."
          lede={
            <>
              In Floqer you build a workflow, called a Floq. The Floq lists the
              enrichment steps you want to run on your data. Your data runs through the
              Floq and comes out enriched. This happens visually. Zapier and n8n made the{" "}
              <Term is="workflowFirst">workflow-first</Term> model popular.
              Floqer adds the data providers.
            </>
          }
          seconds={7}
          figure={Apart}
          shows="Two rows. Floqer's: three steps are set down one after another on a canvas of their own and joined in a chain. A table appears beside it, and three rows come out of the chain into the table, one whole row at a time. pipe0's: a sheet whose head holds the three steps, one to a column; each column fills down in turn."
        >
          <Said named by={["Clay"]}>
            A visual GTM orchestrator built{" "}
            <Term is="tableFirst">table first</Term>. You add each enrichment
            step as a column of a table and watch the results fill in.
          </Said>
          <Said named by="Deepline">
            Built <Term is="agentFirst">agent first</Term>, for coding agents,
            with no visual app. Your agent writes each workflow as code and
            saves it as a Play.
          </Said>
          <Said named by="pipe0">
            In the visual app you work in a table like Clay&apos;s, with each
            enrichment step as a column. An agent or a program runs the same
            steps without opening the table. The universal engine powers each interface effectively.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Floqer runs on its own, but a scheduled run starts over."
          lede="An orchestrator connects to various GTM tools and can build workflows from them. Additionally, it can run workflows without you: on a schedule, when another app sends a webhook, or when a signal such as a new job post appears. Floqer does all three."
          seconds={8}
          figure={Levels}
          shows="Three rows. Deepline's: a clock starts a Play twice, and each run leaves a small table of its own. Floqer's: a clock starts three joined steps twice. Both runs end in one sheet, and the second goes over the same three rows again. pipe0's: both runs end in one sheet, and the second adds one row."
        >
          <Said named by={["Clay", "Bitscale"]}>
            Visual GTM orchestrators built around a UI. Both connect to a vast
            ecosystem of tools. But schedules and automations are limited to
            simple row and column executions. Complex schedules require
            workarounds.
          </Said>
          <Said named by="Deepline">
            Partly an orchestrator. A Play can run on a schedule, but each run
            keeps its results apart from the last one. No visual UI.
          </Said>
          <Said named by="pipe0">
            A full GTM orchestrator. It connects to a vast ecosystem of tools,
            and a table can run anything on a schedule: row execution, search,
            row deletion and filtering.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="AI agents struggle with Floqer: every lookup needs a workflow."
          lede="An AI agent builds a workflow for every lookup. It takes seven steps: create a workflow, add its inputs, add an action, configure it, add the rows, run it, then check the rows until they are done. Every step is a separate request, and the agent waits on each one, keeps their results in its context and gets confused."
          seconds={8}
          figure={Calls}
          shows="Three rows, each an agent joined by a line to a sheet. A dot goes out and back for every call the agent makes, and a stroke under the line counts it. Floqer: seven calls. Bitscale: five. pipe0: one, and its sheet fills first."
        >
          <Said named by="Bitscale">
            Follows a table-first approach that is even more complex for agents to use. Every task requires a multi-step table construction.
          </Said>
          <Said named by="Clay">
            Follows the most complex table-first approach among all tools. Creating tables can take hours and is brittle. In 2026, Clay shipped workflows to get around this issue.
            Workflows shrink the problem space but still require a multi-step construction to answer each question.
          </Said>
          <Said named by="pipe0">
            One request: the agent sends the contact and the steps, and gets
            the enriched contact back. The construction happens right in the
            agent&apos;s context and never overflows it.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Floqer is among the cheapest GTM orchestrators."
          lede={
            <>
              We looked at 2,000 contacts a month, each with a work email and
              a mobile number. On Floqer, that costs $176 a month.
            </>
          }
          seconds={6}
          figure={Prices}
          shows="Five columns on one line, for the month's bill: $176 on Floqer, $640 on Clay, $349 on Bitscale, $404 on Deepline and $149 on pipe0."
        >
          <Said named by={["Clay", "Bitscale"]}>
            $640 a month on Clay, $349 on Bitscale.
          </Said>
          <Said named by="Deepline">
            $404 a month.
          </Said>
          <Said named by="pipe0">$149 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="Floqer is closed source and works from Toronto."
          lede="Shivam Mahajan and Zaaheda Islam started Floqer in 2024 and raised a $2 million CAD pre-seed round in 2026. The company is Canadian, its eight people work on site in Toronto, and it may process data in the United States. Its homepage lists a SOC 2 Type II report."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Floqer in Toronto, Bitscale in Gurgaon, and pipe0 in Zurich and San Francisco."
        >
          <Said named by={["Clay", "Bitscale"]}>
            Closed source too. Clay works from New York and holds SOC 2 and ISO
            27001. Bitscale&apos;s team of about 15 is in Gurgaon, India, with
            a SOC 2 Type II report.
          </Said>
          <Said named by="Deepline">
            Closed source, with five people in New York. Its SOC 2 Type II
            report is shared under NDA.
          </Said>
          <Said named by="pipe0">
            Closed source. A Swiss company, working from Zurich and San
            Francisco. It holds no SOC 2 report.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Floqer is hard to beat." />
        <Ahead them="Floqer" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Floqer" says="no" features={bets} />
      </Band>

      {/* ===== The rest of the field ===== */}
      <Band>
        <SectionHead title="Other notable alternatives." />
        <Notable tools={notable} />
      </Band>

      {/* ===== Questions, and where to read on ===== */}
      <Band>
        <ReadOn faqs={faqs}>
          <Link
            to="/tools/clay-alternatives-calculator"
            className={textLink.primary}
          >
            Clay alternatives calculator
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "clay" }}
            className={textLink.primary}
          >
            Clay review
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "gtm-orchestration-data-models" }}
            className={textLink.primary}
          >
            The four data models of GTM orchestration
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "clay-alternatives" }}
            className={textLink.primary}
          >
            Clay alternatives
          </Link>
          <Link to="/alternatives/bitscale" className={textLink.primary}>
            Bitscale alternatives
          </Link>
          <Link to="/alternatives/deepline" className={textLink.primary}>
            Deepline alternatives
          </Link>
          <Link to="/compare/pipe0-vs-clay" className={textLink.primary}>
            pipe0 vs Clay
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
