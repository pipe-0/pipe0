import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Audits,
  Calls,
  Levels,
  Prices,
  Worked,
} from "@/components/features/alternatives/freckle-story";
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
import {
  Ahead,
  Bars,
  Shield,
  Terminal,
  Tiles,
  Voice,
  Watch,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { Sources } from "@/components/features/compare/sources";
import { HeroClip } from "@/components/features/compare/versus-friends";
import { Band, SectionHead, textLink } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: Freckle.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: freckle-story.tsx) starts with the general, as
 * Florian asked on 2026-12-13: what Freckle is and does, and how the others
 * compare in the same terms. Then where it stands as an orchestrator (a
 * full one, like pipe0 and Clay; Deepline partly), why agents struggle
 * with its table-first data model (Florian's take: AI columns are fragile,
 * and the agent loops over the table), the bill for a job and the
 * company. Its own distinct features (signals charged per event, Freckle
 * in Slack, LinkedIn workflows through Apify and HeyReach, from its Clay
 * comparison and homepage) go to the sister sections. LinkedIn's User
 * Agreement (effective 3 November 2025) bans scraping software and "bots
 * or other unauthorized automated methods to access the Services, add or
 * download contacts, send or redirect messages". No Sales Navigator
 * scraping was found on Freckle's pages. Its careers page names San
 * Francisco. We
 * have not tested Freckle's data, so the page makes no claim about it, and
 * Freckle publishes no docs for its CLI or HTTP API (freckle.io/docs is a
 * 404 and no docs site is linked), so it makes none about how a run works.
 * Compared with Clay (the table tool Freckle started as) and Deepline
 * (another tool built for coding agents), like the Floqer page.
 *
 * From Freckle's own pages, read on 2026-12-13 (the sources at the end),
 * mostly its llms.txt:
 * - "the Clay alternative built for GTM engineers who live in coding
 *   agents"; runs "from your terminal via the `freckle` CLI, driven by
 *   natural language through agents like Claude Code and Codex". It
 *   "began as a SaaS table-based enrichment tool" and since the CLI beta
 *   (May 2026) "the web app is largely a review and observability layer".
 * - Waterfalls across 40+ providers, research agents, signals (job
 *   changes, hiring, funding), CRM integrations, webhooks, an HTTP API.
 * - No action credits; Free 250 credits; Build from $99; not priced per
 *   seat; SOC 2 Type II since 4 March 2026; US data residency (its DPA).
 * - CEO Nathan Merzvinskis; $1.9M pre-seed (December 2024), $4M seed
 *   (September 2025); 7,000+ users by May 2026; San Francisco (careers).
 *
 * Prices: the Clay alternatives calculator (lib/pricing/alternatives.ts),
 * 2,000 contacts a month with a work email and a mobile each, as on the
 * Floqer page.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/freckle";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Freckle Alternatives in 2026 (Compared and Priced)";
const description =
  "Three alternatives to Freckle (freckle.io): Clay, Deepline and pipe0. Who builds the workflow, an agent or your team, and what 2,000 contacts a month cost.";

/* ---- Where Freckle is hard to beat ------------------------------------ */

const ahead: AheadFeature[] = [
  {
    name: "Coding agents",
    what: "Built for Claude Code and Codex, from the terminal.",
    icon: <Terminal />,
  },
  {
    name: "Signals",
    what: "Checks for job changes and new hires daily, and charges only when one happens.",
    icon: <Watch />,
  },
  {
    name: "Slack",
    what: "Reps run saved workflows by mentioning Freckle in Slack.",
    icon: <Voice />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Agents",
    what: "An agent loops over a table to get each step right.",
    icon: <Tiles />,
  },
  {
    name: "LinkedIn",
    what: "Its LinkedIn steps automate your account, which LinkedIn's terms don't allow.",
    icon: <Shield />,
  },
  {
    name: "Price",
    what: "2,000 contacts a month cost $259; on pipe0, $149.",
    icon: <Bars />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "Floqer",
    site: "https://floqer.com",
    what: "A visual GTM orchestrator: you build a workflow, and a table receives what comes out.",
  },
  {
    name: "Bitscale",
    site: "https://bitscale.ai",
    what: "A visual orchestrator like Clay: a grid you build in the browser.",
  },
  {
    name: "Cargo",
    site: "https://www.getcargo.ai",
    what: "A TypeScript workspace that a coding agent writes, with a web app for the same resources.",
  },
  {
    name: "Databar",
    site: "https://databar.ai",
    what: "Tables with enrichments, an API and an MCP server.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "Freckle", href: "https://freckle.io" },
  { label: "Freckle guide for AI agents", href: "https://freckle.io/llms.txt" },
  { label: "Freckle pricing", href: "https://freckle.io/pricing" },
  {
    label: "Freckle provider breakdown",
    href: "https://freckle.io/provider-breakdown",
  },
  {
    label: "Freckle CLI announcement",
    href: "https://freckle.io/blog/cli-announcment",
  },
  {
    label: "Freckle SOC 2 Type II",
    href: "https://freckle.io/blog/soc-2-type-ii-compliance",
  },
  {
    label: "Freckle vs Clay",
    href: "https://www.freckle.io/blog/freckle-vs-clay",
  },
  { label: "Freckle careers", href: "https://www.freckle.io/careers" },
  {
    label: "LinkedIn User Agreement",
    href: "https://www.linkedin.com/legal/user-agreement",
  },
  {
    label: "Freckle's seed round",
    href: "https://freckle.io/blog/freckle-seed-2025",
  },
  { label: "Clay", href: "https://www.clay.com" },
  { label: "Clay pricing", href: "https://www.clay.com/pricing" },
  { label: "Deepline", href: "https://deepline.com" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Freckle?",
    a: "Clay, if your team builds in the browser: it is the table tool Freckle started out like, with the largest template library. Deepline, if you want another tool built for coding agents. pipe0, if agents and people should work on the same workflows.",
  },
  {
    q: "Is Freckle a Clay alternative?",
    a: "Yes. Freckle calls itself the Clay alternative built for GTM engineers who work in coding agents. It started as a table tool like Clay. Since May 2026 a coding agent runs it from the terminal, and the web app is mostly for review.",
  },
  {
    q: "What does Freckle cost?",
    a: "Freckle has a free plan with 250 credits a month, and paid plans from $99 a month. For 2,000 contacts a month, each with a work email and a mobile number, Freckle costs $259, Clay $640, Deepline $404 and pipe0 $149.",
  },
  {
    q: "Does Freckle work with Claude Code?",
    a: "Yes. Freckle is built to be run by coding agents such as Claude Code and Codex. You describe the job in plain language, and the agent runs Freckle's waterfalls and workflows through its command-line tool.",
  },
  {
    q: "Does Freckle automate LinkedIn?",
    a: "Through other tools. Freckle's own example scrapes the people who engage with a LinkedIn post through Apify, then sends them connection requests from your LinkedIn account through HeyReach. LinkedIn's User Agreement does not allow scraping software, or bots that add contacts or send messages.",
  },
  {
    q: "Is Freckle SOC 2 compliant?",
    a: "Yes. Freckle has held a SOC 2 Type II report since March 2026, and keeps customer data in the United States.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/freckle")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: { "@type": "Thing", name: "Freckle", url: "https://freckle.io" },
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
          { name: "Freckle alternatives" },
        ]),
      ),
    ],
  }),
  component: FreckleAlternatives,
});

function FreckleAlternatives() {
  return (
    <>
      {/* ===== What Freckle is, and the three alternatives ===== */}
      <PageHero
        art={
          // Freckle balancing a block for each alternative: Clay and Deepline on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-freckle.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Freckle alternatives."
        lede={
          <>
            <Site href="https://freckle.io">Freckle</Site> is a GTM data
            enrichment and orchestration tool. Use it to build lead lists,
            enrich them with contact and company data, and watch for buying
            signals. Since May 2026 it is built for coding agents: you run it
            from the terminal.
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
            tag="No monthly fee"
          >
            A GTM data tool for coding agents, with no visual app. You pay per
            call, and your agent saves each workflow as a Play.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Freckle alternatives." />

        <Chapter
          n={1}
          title="Freckle is a GTM orchestrator built for coding agents."
          lede="Freckle runs waterfalls across more than 40 data providers, builds lead lists, watches for signals such as job changes and new roles, and syncs the results to your CRM. It started as a table tool like Clay. Since May 2026 it is built for the terminal: you tell a coding agent what you want, and the agent runs Freckle. The web app is mostly for reviewing what the agent did."
          seconds={7}
          figure={Worked}
          shows="Two rows. Freckle's: a window with a prompt and the agent on its corner, joined by a line to a table. Three rows of the table fill in, and a pointer comes to rest on them. pipe0's: the same window and a sheet. Three rows fill in, the pointer comes to rest, and then a new column appears at the sheet's right: the person adds a step of their own."
        >
          <Said named by="Clay">
            Built <Term is="tableFirst">table first</Term>, for people. You add
            each enrichment step as a column of a table in the browser.
          </Said>
          <Said named by="Deepline">
            Built <Term is="agentFirst">agent first</Term>, for coding agents,
            with no visual app. Your agent writes each workflow as code and
            saves it as a Play.
          </Said>
          <Said named by="pipe0">
            Built around a <Term is="universalEngine">universal engine</Term>{" "}
            that serves Clay-like interfaces, MCP servers and API consumers
            efficiently through one data model.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Freckle is a full GTM orchestrator."
          lede="An orchestrator connects to your GTM tools and builds workflows from them. It also runs those workflows without you: on a schedule, when another app sends a webhook, or when a signal such as a job change appears. Freckle does all of this. It checks for signals every day, takes webhooks from other apps and syncs your CRM every five minutes."
          seconds={8}
          figure={Levels}
          shows="Three rows. Deepline's: a clock starts a Play twice, and each run leaves a small table of its own. Freckle's and pipe0's: a clock starts three joined steps twice. Both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="Clay">
            A full orchestrator too, built around a table in the browser.
          </Said>
          <Said named by="Deepline">
            Partly an orchestrator. A Play can run on a schedule, but each run
            keeps its results apart from the last one.
          </Said>
          <Said named by="pipe0">
            A full GTM orchestrator. A sheet can run anything on a schedule:
            row execution, search, row deletion and filtering.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="AI agents struggle with Freckle's tables."
          lede="Freckle kept the table-first data model it started with. A workflow is a table, and each step is a column, AI columns included. The table lives on Freckle's servers, so the agent only sees the parts it reads back. To get one step right, it adds a column, runs it on ten sample rows, reads them, rewrites the column where rows came back wrong, runs the sample again, reads it and runs the whole table. Each of those is a separate call that the agent waits on and keeps in its context."
          seconds={8}
          figure={Calls}
          shows="Two rows, each an agent joined by a line to a sheet. A dot goes out and back for every call the agent makes, and a stroke under the line counts it. Freckle: seven calls. pipe0: one, and its sheet fills first."
        >
          <Said named by="Clay">
            Table first too, with the same loop. In 2026 Clay shipped workflows
            to shorten it.
          </Said>
          <Said named by="Deepline">
            No table: the agent calls the data providers directly and writes
            the workflow as code.
          </Said>
          <Said named by="pipe0">
            One request: the agent sends the contact and the steps, and gets
            the enriched contact back. The construction happens right in the
            agent&apos;s context and never overflows it.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Freckle charges for data only, and less than Clay."
          lede="Freckle charges credits for data, with no credits for actions, and it is not priced per seat. We looked at 2,000 contacts a month, each with a work email and a mobile number. On Freckle, that costs $259 a month."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $259 on Freckle, $640 on Clay, $404 on Deepline and $149 on pipe0."
        >
          <Said named by="Clay">$640 a month.</Said>
          <Said named by="Deepline">
            $404, paid per call: its usage plan has no monthly fee.
          </Said>
          <Said named by="pipe0">$149 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="Freckle works from San Francisco, with SOC 2 Type II."
          lede="Nathan Merzvinskis founded Freckle and leads it as CEO, from San Francisco. It raised a $1.9 million pre-seed round in December 2024 and a $4 million seed round in September 2025, and says it had over 7,000 users by May 2026. It has held a SOC 2 Type II report since March 2026 and keeps customer data in the United States. It publishes no source code."
          seconds={5}
          figure={Audits}
          shows="Four reports side by side. An auditor's seal comes down on Freckle's, Clay's and Deepline's; pipe0's has none."
        >
          <Said named by="Clay">
            Closed source, with SOC 2 and ISO 27001. Works from New York.
          </Said>
          <Said named by="Deepline">
            Closed source, with a SOC 2 Type 2 report shared under NDA. Works
            from New York.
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
        <SectionHead title="Where Freckle is hard to beat." />
        <Ahead them="Freckle" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Freckle" says="no" features={bets} />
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
          <Link to="/compare/pipe0-vs-clay" className={textLink.primary}>
            pipe0 vs Clay
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
