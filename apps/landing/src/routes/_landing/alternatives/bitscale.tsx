import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Built,
  Calls,
  Homes,
  Prices,
  Providers,
} from "@/components/features/alternatives/bitscale-story";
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
  Lens,
  Shield,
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
 * Alternatives page: Bitscale.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: bitscale-story.tsx), as Florian set it on
 * 2026-12-12: Bitscale is a visual orchestrator, like Clay. It is UI first
 * and table first, built for a person in the browser. It is not agent
 * first: an agent works through the grid, call by call, and has no full
 * stateless API to send a whole job to. Then what its providers found in
 * our benchmark, what a list costs in our calculator, and who builds it,
 * closed source.
 *
 * What the page says Bitscale has and lacks is worded from its own pages,
 * read on 2026-12-12 (the sources at the end):
 * - "A grid is how Bitscale represents a workflow... Each column is a step
 *   in the workflow"; "Bitscale is an orchestration tool". Schedules "from
 *   30 minutes to monthly", auto-run, "Grids can auto-dedupe and auto-run
 *   new rows as they arrive", inbound webhooks, two-way HubSpot (Growth)
 *   and Salesforce (Booster) sync. So it sits with pipe0 and Clay on the
 *   ladder of orchestration, and the page credits it.
 * - The API is on every paid plan. Its Tools API runs "one enrichment tool
 *   on one record... No grid needed", waiting up to 25 seconds before a
 *   202 and a poll; a job of several steps runs in a grid ("Appends a new
 *   row... and triggers all column enrichments"). Florian's "no full
 *   stateless enrichment API" is said as: one tool per call without a grid,
 *   a job of several steps in one.
 * - The MCP server's 49 tools build and run grids (create_grid,
 *   add_column, add_rows, run_grid). Its docs say beta, for "beta users and
 *   enterprise customers"; its MCP guide offers access on a free account.
 *   The five calls in the drawing are the ones a job takes there.
 * - Providers (docs, provider integrations directory). Phone waterfall:
 *   BetterContact, Datagma, PeakAI, Apollo, Upcell, Forager, ContactOut,
 *   Prospeo, Findymail, LeadMagic, RocketReach, Nimbler. Wiza and Icypeas
 *   only with your own key; Surfe, Amplemarket (as a data source) and
 *   Crustdata not found.
 * - Team: "a team of ~15 in Gurgaon" (its careers page), three IIT Kanpur
 *   founders (Entrackr, July 2024). LinkedIn lists San Francisco and
 *   Bitscale Inc.; the page says where the team works. SOC 2 Type II: its
 *   security page. Data processed in the US, the EU and India: its privacy
 *   page. No public repository.
 *
 * Clay is among the options on Florian's word (2026-12-12): it is the
 * model Bitscale follows, so a Bitscale user weighs it first. Its facts
 * come from our Clay review; it is in no drawing but the prices, where its
 * bill is the calculator's Launch plan with top-ups.
 *
 * Our numbers. The providers: our benchmark's mobile run of 150 LinkedIn
 * profiles (August 2026), what the providers each waterfall carries found
 * together among the eight we tested: Bitscale's Forager, Prospeo and
 * LeadMagic 97; Floqer's the same three and Wiza 119; pipe0's default Wiza,
 * Surfe and Crustdata 145. A union of each provider's own results, not a
 * run of either tool; Bitscale's nine other phone providers are not in the
 * benchmark, and the chapter says so. The bills: the Clay alternatives
 * calculator (lib/pricing/alternatives.ts) for 2,000 contacts a month with
 * a work email and a mobile number, no CRM sync. Deepline's mobile test:
 * the 20 people of the Deepline page.
 *
 * The header art is a still made through Sume (Florian, 2026-12-12: in
 * place of fal.ai), framed like the Deepline page's: the Bitscale character
 * balancing a block for each alternative. Its prompt and the raw image are
 * in film/alternatives/bitscale in the video pipeline. With a clip, give
 * `HeroClip` its `src`.
 */

const path = "/alternatives/bitscale";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "4 Best Bitscale Alternatives in 2026 (Tested and Priced)";
const description =
  "Four alternatives to Bitscale (bitscale.ai): Clay, Floqer, Deepline and pipe0. Who builds the workflow, how agents use it, what a list costs.";

/* ---- Where Bitscale is hard to beat ----------------------------------- */

/* What Bitscale does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Visual grids",
    what: "Templates, AI columns and a copilot that builds grids for you.",
    icon: <Tiles />,
  },
  {
    name: "Grids that keep up",
    what: "Schedules, auto-dedupe and two-way CRM sync keep a grid current.",
    icon: <Clock />,
  },
  {
    name: "SOC 2",
    what: "A SOC 2 Type II report, shared with enterprise customers.",
    icon: <Shield />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

/* The sister of the section above, in the same layout: what an alternative
   is for, and under each what Bitscale does there. */
const bets: AheadFeature[] = [
  {
    name: "Agents",
    what: "An agent builds and runs a grid one call at a time.",
    icon: <Terminal />,
  },
  {
    name: "Coverage",
    what: "Its phone waterfall leaves out the providers that found the most.",
    icon: <Lens />,
  },
  {
    name: "Price",
    what: "2,000 contacts a month cost $349. On pipe0, $149.",
    icon: <Bars />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

/* The tools a Bitscale user also comes across, each in one factual
   sentence. `review` is the slug of our own review, where we have one. */
const notable: NotableTool[] = [
  {
    name: "Databar",
    site: "https://databar.ai",
    what: "Tables with enrichments, an API and an MCP server, with no documented row limit.",
  },
  {
    name: "Freckle",
    site: "https://freckle.io",
    what: "Waterfalls and workflows that a coding agent runs from the terminal.",
  },
  {
    name: "Cargo",
    site: "https://www.getcargo.ai",
    what: "A TypeScript workspace that a coding agent writes, with schedules and webhooks.",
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
  { label: "Bitscale", href: "https://bitscale.ai" },
  { label: "Bitscale pricing", href: "https://bitscale.ai/pricing" },
  {
    label: "Bitscale grids",
    href: "https://docs.bitscale.ai/basics/run-grids-on-bitscale",
  },
  {
    label: "Bitscale API",
    href: "https://docs.bitscale.ai/api-reference/introduction",
  },
  {
    label: "Bitscale Tools API",
    href: "https://docs.bitscale.ai/api-reference/tools/overview",
  },
  {
    label: "Bitscale MCP tools",
    href: "https://docs.bitscale.ai/mcp-reference/capabilities",
  },
  {
    label: "Bitscale providers",
    href: "https://docs.bitscale.ai/playbook/provider-integrations-directory",
  },
  { label: "Bitscale security", href: "https://bitscale.ai/security" },
  { label: "Bitscale privacy policy", href: "https://bitscale.ai/privacy" },
  {
    label: "Bitscale careers",
    href: "https://bitscale.ai/careers/entrepreneur-in-residence-eir",
  },
  {
    label: "Bitscale's first round (Entrackr)",
    href: "https://entrackr.com/2024/07/saas-startup-bitscale-raises-maiden-funding-led-by-first-cheque",
  },
  { label: "Clay", href: "https://www.clay.com" },
  { label: "Clay pricing", href: "https://www.clay.com/pricing" },
  { label: "Floqer", href: "https://floqer.com" },
  { label: "Floqer pricing", href: "https://floqer.com/pricing" },
  { label: "Floqer concepts", href: "https://floqer.com/docs/concepts.txt" },
  {
    label: "Floqer phone waterfall",
    href: "https://floqer.com/docs/action-detail/personal_phone_number_by_linkedin_url_waterfall.txt",
  },
  { label: "Floqer privacy policy", href: "https://floqer.com/privacy-policy" },
  { label: "Deepline", href: "https://deepline.com" },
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
    q: "What is the closest alternative to Bitscale?",
    a: "Clay. Both build an enrichment as columns in a table in the browser, with waterfalls, schedules and CRM sync. Floqer does the same jobs around a workflow instead of a table, and a list costs about half as much.",
  },
  {
    q: "Does Bitscale have an API?",
    a: "Yes, on every paid plan. Its Tools API runs one enrichment on one record without a grid and waits up to 25 seconds before you poll. A job of several steps runs in a grid: the API adds a row and runs the grid's columns.",
  },
  {
    q: "Does Bitscale have an MCP server?",
    a: "Yes. Its 49 tools create grids, add columns and rows, run them and set schedules. Bitscale's docs call it a beta for beta users and enterprise customers; its MCP guide offers access on a free account.",
  },
  {
    q: "Which data providers does Bitscale use?",
    a: "Its phone waterfall asks BetterContact, Datagma, PeakAI, Apollo, Upcell, Forager, ContactOut, Prospeo, Findymail, LeadMagic, RocketReach and Nimbler. Its email waterfall has Apollo, Forager, ContactOut, BetterContact, Prospeo, Findymail, Hunter and others. Wiza and Icypeas run only with your own API key.",
  },
  {
    q: "What does a list cost on Bitscale and its alternatives?",
    a: "For 2,000 contacts a month, each with a work email and a mobile number, Bitscale costs $349, Clay $640, Floqer $176, Deepline $404 and pipe0 $149.",
  },
  {
    q: "Is Bitscale open source?",
    a: "No. Bitscale publishes no repository of its product. Clay, Floqer, Deepline and pipe0 are closed source too.",
  },
  {
    q: "Where is Bitscale based?",
    a: "Its team of about 15 works in Gurgaon, India. The company, Bitscale Inc., lists San Francisco on LinkedIn. It processes data in the United States, the European Union and India.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/bitscale")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Bitscale
      // and the four tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: {
          "@type": "Thing",
          name: "Bitscale",
          url: "https://bitscale.ai",
        },
        mentions: [
          { "@type": "Thing", name: "Clay", url: "https://www.clay.com" },
          { "@type": "Thing", name: "Floqer", url: "https://floqer.com" },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Bitscale alternatives" },
        ]),
      ),
    ],
  }),
  component: BitscaleAlternatives,
});

function BitscaleAlternatives() {
  return (
    <>
      {/* ===== What Bitscale is, and the four alternatives ===== */}
      <PageHero
        art={
          // Bitscale balancing a block for each alternative: Clay and Floqer on its hands, Deepline on its head and pipe0 on top.
          <HeroClip
            poster="/media/website/illustrations/alternatives-bitscale.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Bitscale alternatives."
        lede={
          <>
            <Site href="https://bitscale.ai">Bitscale</Site> is a GTM data
            enrichment and orchestration tool, like Clay. Use it to build lead
            lists with contact and company data, or to power your outbound
            campaigns. It follows a <Term is="tableFirst">table-first</Term>{" "}
            approach. That makes your data easy to see and shape, but makes AI
            agents struggle.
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
          <Alternative tool="Clay" site="https://www.clay.com" tag="Same model">
            The best-known GTM orchestrator, and the one Bitscale is modelled
            on. It has the largest template library and the most integrations.
          </Alternative>
          <Alternative tool="Floqer" site="https://floqer.com" tag="Lower bill">
            Also built in the browser, around a workflow instead of a grid. A
            list costs about half as much.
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
        <SectionHead title="How to think about Bitscale alternatives." />

        <Chapter
          n={1}
          title="Bitscale is a visual orchestrator, like Clay."
          lede={
            <>
              In Bitscale you work in a table, called a grid. Each column is
              an enrichment step, such as find a work email or find a phone
              number, and each row is a company or a person.
              It is{" "}
              <Link
                to="/reviews/$slug"
                params={{ slug: "clay" }}
                className={textLink.primary}
              >
                Clay&apos;s data model
              </Link>
              , called <Term is="tableFirst">table first</Term>: a person
              builds it in the browser. Schedules, webhooks and a
              two-way CRM sync can automate it.
            </>
          }
          seconds={7}
          figure={Built}
          shows="Three rows. Bitscale's: a pointer goes from one column of a grid to the next, and each column fills down the rows. Deepline's: the agent's window and, where an app would stand, an empty dashed frame. pipe0's: the agent's window joined by a line to a sheet. Three rows of the sheet fill in, and a pointer comes to rest on them."
        >
          <Said named by="Clay">
            The same data model, and the original. A person builds the table
            in the browser. Clay has the largest template library among all GTM
            orchestrators.
          </Said>
          <Said named by="Floqer">
            Also an orchestrator that users operate through the browser. Floqer
            follows the <Term is="workflowFirst">workflow-first</Term> approach.
            You build a chain of steps, called a Floq, and it produces a flat
            table that stores the output.
          </Said>
          <Said named by="Deepline">
            An agent-first Bitscale alternative, with no visual app. Your agent
            writes each workflow as a Play. This mixes the{" "}
            <Term is="agentFirst">agent-first</Term> and{" "}
            <Term is="workflowFirst">workflow-first</Term> approaches.
          </Said>
          <Said named by="pipe0">
            A full orchestrator built for agents, people and programs. A person
            works in the sheet, an agent through MCP and a program through the
            API, all on one data model.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Bitscale is built for people but slows down agents."
          lede="Bitscale's MCP server builds and runs grids. For a job of several steps the agent creates a grid, adds a column, adds the rows, runs the grid and reads the rows back, and it checks the grid between calls. This makes agents slow and confuses them."
          seconds={8}
          figure={Calls}
          shows="Three rows, each an agent joined by a line to a sheet. A dot goes out and back for every call the agent makes, and a stroke under the line counts it. Bitscale: five calls. Floqer: seven. pipe0: one, and its sheet fills first."
        >
          <Said named by="Clay">
            Similar to Bitscale. An agent needs to create a workbook or a
            workflow, and it has to check its canvas after each step. This slows
            agents down and confuses them.
          </Said>
          <Said named by="Floqer">
            Seven calls to create any workflow: create a workflow, add its
            inputs, add an action, configure it, add the rows, run, read the
            rows. Fewer steps than Clay and Bitscale, but still too many to be
            effective.
          </Said>
          <Said named by="Deepline">
            Built for agents, but it still needs stateful workflows. Workflows
            chain several steps into Plays. Agents need to find or create a Play
            before the work can start.
          </Said>
          <Said named by="pipe0">
            Built for humans, agents, and programs alike. One request holds the
            whole job and returns the answer. The same engine powers Clay-like
            tables, an MCP server, and programs through a stateless API.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="Bitscale's phone waterfall leaves out the providers that found the most."
          lede="We asked eight providers for the mobile numbers of the same 150 people. Surfe found 144, Amplemarket 119 and Crustdata 117. Bitscale's phone waterfall carries none of the three. The three it carries that we tested, Forager, Prospeo and LeadMagic, found 97 together. Wiza runs on Bitscale only with your own Wiza key, and its other nine providers are not in our test."
          seconds={6}
          figure={Providers}
          shows="Three bars against the 150 people of our test, for the mobile numbers found by the providers each tool's phone waterfall carries, among the eight we tested: 97 for Bitscale's, 119 for Floqer's and 145 for pipe0's."
        >
          <Said named by="Floqer">
            Its phone waterfall carries Wiza as well. With the same three, the
            four found 119.
          </Said>
          <Said named by="Deepline">
            Not in this test. Asked for the mobile numbers of 20 people,
            Deepline found 12 and pipe0 18.
          </Said>
          <Said named by="pipe0">
            Its waterfall of Wiza, Surfe and Crustdata found 145.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="On Bitscale, a list of 2,000 contacts costs $349 a month."
          lede={
            <>
              We looked at 2,000 contacts a month, each with a work email and
              a mobile number. Here is what that costs on each tool.
            </>
          }
          seconds={6}
          figure={Prices}
          shows="Five columns on one line, for the month's bill: $349 on Bitscale, $640 on Clay, $176 on Floqer, $404 on Deepline and $149 on pipe0."
        >
          <Said named by="Clay">
            $640 a month.
          </Said>
          <Said named by="Floqer">
            $176 a month.
          </Said>
          <Said named by="Deepline">
            $404 a month.
          </Said>
          <Said named by="pipe0">$149 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="Bitscale is closed source and built in Gurgaon."
          lede="Three founders from IIT Kanpur started it in 2024: Sanket Goyal, Abhinay Kumar and Yash Sharma. Its team of about 15 works in Gurgaon, India, and data is processed in the United States, the European Union and India. Bitscale holds a SOC 2 Type II report, shared with enterprise customers."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Bitscale in Gurgaon, Floqer in Toronto, and pipe0 in Zurich and San Francisco."
        >
          <Said named by="Clay">
            Closed source too. It works from New York and holds SOC 2 and ISO
            27001 reports.
          </Said>
          <Said named by="Floqer">
            Closed source too. Its eight people work in Toronto, and its
            homepage lists a SOC 2 Type II report.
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
        <SectionHead title="Where Bitscale is hard to beat." />
        <Ahead them="Bitscale" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Bitscale" says="no" features={bets} />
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
          <Link to="/alternatives/floqer" className={textLink.primary}>
            Floqer alternatives
          </Link>
          <Link to="/alternatives/deepline" className={textLink.primary}>
            Deepline alternatives
          </Link>
          <Link to="/compare/pipe0-vs-deepline" className={textLink.primary}>
            pipe0 vs Deepline
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
