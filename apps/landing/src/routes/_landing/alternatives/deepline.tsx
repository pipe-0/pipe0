import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Found,
  Homes,
  Kept,
  Levels,
  Prices,
  Waits,
  Worked,
} from "@/components/features/alternatives/deepline-story";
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
  Clock,
  Drum,
  Lens,
  Shield,
  Terminal,
  Tiles,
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
 * Alternatives page: Deepline.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The alternatives pages share one format: above the title the tool's
 * character balancing a toy block for each alternative, the hero with the
 * three alternatives under it (pipe0 first, the others with what they are
 * to a Deepline user), chapters on how to think about them, two sister
 * sections (what Deepline is good at in green, why to bet on an
 * alternative in red), more tools in a sentence each, and the questions
 * with a short list of links.
 *
 * The story is this page's own (the drawings: deepline-story.tsx). It
 * starts with the two things a reader has to place Deepline by. It is
 * agent first: there is no app to build an enrichment in. And it is
 * partly an orchestrator: more than a gateway like Treg or Monid, because
 * a Play chains steps and runs on a schedule, and less than pipe0 or
 * Clay, because no table keeps itself in sync. From there it follows what
 * a Play costs: the wait for a run, the contacts found, what a waterfall
 * bills, the database the results land in. It ends on what is closed and
 * where it is hosted. Prices are what a result cost in our tests, never a
 * plan's list price.
 *
 * What the page says Deepline lacks is worded from its own docs, read on
 * 2026-12-12: the web app shows data and starts a manual run, and nothing
 * names it for writing a Play; a run's rows are that run's ("Durable does
 * not mean it is the authoritative business table for every future run"),
 * and a write to a destination needs "a supported idempotency key or
 * reconciliation". Its MCP pages name nothing drawn in the chat, so the
 * page says where pipe0's table shows up and leaves Deepline's side
 * unsaid. Its Monitors do deliver only new results of a web search; that
 * is why the page speaks of a table that keeps itself in sync, not of
 * schedules.
 *
 * It replaces the blog post /blog/deepline-alternatives (September 2026),
 * which redirects here: the same three tools and the same test of 20
 * mobile numbers, with Treg added.
 *
 * The header art is a still for now. The clip of it (Deepline stumbling,
 * as on the Treg page) is specified in the video pipeline under
 * film/alternatives/deepline and was not rendered on 2026-12-11; once it
 * is, give `HeroClip` its `src`.
 *
 * Where the facts are from. Deepline and Treg: their own pages, read on
 * 2026-12-03, 2026-12-11 and 2026-12-12. Landbase: its own pages, read on 2026-12-11
 * (the sources at the end of the page). The work emails: our benchmark,
 * the same runs the Treg and Deepline reviews print (Treg in October 2026,
 * Deepline through its API on 2026-12-03, pipe0's side replayed on the
 * same 120 people). The mobile numbers, their time and their price for
 * Deepline, Landbase and pipe0: 20 people, looked up once through each
 * tool's own agent in September 2026. Treg's 11 cents and 7 seconds: its
 * review. Deepline's team: a pipe0 people search on 2026-12-03, for the
 * review.
 */

const path = "/alternatives/deepline";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Deepline Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to Deepline (deepline.com) for agent data: Landbase, Treg and pipe0. How each runs a workflow, how long a lookup took, what we found.";

/* ---- Where Deepline is hard to beat ----------------------------------- */

/* What Deepline does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Checked answers",
    what: "Every email is verified before you get it. None in our test was private.",
    icon: <Shield />,
  },
  {
    name: "Workflows as code",
    what: "A Play is a TypeScript file with revisions, schedules and triggers.",
    icon: <Terminal />,
  },
  {
    name: "Integrations",
    what: "137+ integrations, website visitors and ad audiences behind one CLI.",
    icon: <Tiles />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

/* The sister of the section above, in the same layout: what an alternative
   is for, and under each what Deepline does there. */
const bets: AheadFeature[] = [
  {
    name: "Speed",
    what: "One mobile number took 145 seconds. Every lookup waits on a Play run.",
    icon: <Clock />,
  },
  {
    name: "Coverage",
    what: "Deepline found 74 of 120 work emails. pipe0 found 101.",
    icon: <Lens />,
  },
  {
    name: "Upkeep",
    what: "Plays to write and publish, and a database to look after.",
    icon: <Drum />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

/* The tools a Deepline user also comes across, each in one factual
   sentence. `review` is the slug of our own review, where we have one. */
const notable: NotableTool[] = [
  {
    name: "Monid",
    site: "https://monid.ai",
    what: "A gateway like Treg: one key and one prepaid balance for 4,400+ tools.",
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
    name: "Floqer",
    site: "https://www.floqer.com",
    what: "A workflow built around a sheet, with an API and an MCP server.",
  },
  {
    name: "Clay",
    site: "https://www.clay.com",
    what: "Tables for enrichment in the browser, with the largest template library.",
    review: "clay",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* The other tools' own pages that the page is taken from. */
const sources = [
  { label: "Deepline", href: "https://deepline.com" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
  {
    label: "Deepline database",
    href: "https://deepline.com/docs/features/postgresql-database",
  },
  {
    label: "Deepline Play triggers",
    href: "https://deepline.com/docs/play-triggers",
  },
  {
    label: "Deepline data lifecycle",
    href: "https://deepline.com/docs/data-lifecycle",
  },
  { label: "Deepline MCP setup", href: "https://deepline.com/docs/mcp/setup" },
  { label: "Deepline on GitHub", href: "https://github.com/getaero-io" },
  { label: "Deepline security", href: "https://deepline.com/security" },
  { label: "Landbase", href: "https://www.landbase.com" },
  { label: "Landbase pricing", href: "https://www.landbase.com/pricing" },
  { label: "Landbase docs", href: "https://www.landbase.com/docs" },
  { label: "Landbase trust centre", href: "https://trust.landbase.com" },
  {
    label: "Landbase privacy policy",
    href: "https://www.landbase.com/legal/privacy-policy",
  },
  { label: "Treg", href: "https://treg.to" },
  { label: "Treg pricing", href: "https://treg.to/pricing" },
  { label: "Treg trust centre", href: "https://trust.treg.to" },
  { label: "Treg on GitHub", href: "https://github.com/superdesigndev/treg" },
  { label: "Monid", href: "https://monid.ai" },
  { label: "Freckle CLI", href: "https://freckle.io/blog/cli-announcment" },
  { label: "Cargo models", href: "https://docs.getcargo.ai/models/overview.md" },
  { label: "Floqer concepts", href: "https://floqer.com/docs/concepts.txt" },
  { label: "Clay", href: "https://www.clay.com" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Deepline?",
    a: "Landbase. Both give an AI agent GTM data through a CLI and an MCP server. Deepline calls many providers and saves every workflow as a Play. Landbase answers from its own database and has no Plays to write.",
  },
  {
    q: "Which Deepline alternative is the fastest?",
    a: "pipe0, in our test. Finding one mobile number through each tool's own agent took 17 seconds on pipe0, 62 seconds on Landbase and 145 seconds on Deepline.",
  },
  {
    q: "Which Deepline alternative found the most phone numbers?",
    a: "pipe0. We asked each tool for the mobile numbers of the same 20 people. pipe0 found 18, Landbase 13 and Deepline 12.",
  },
  {
    q: "What does a mobile number cost on Deepline and its alternatives?",
    a: "In our tests one mobile number cost 41 cents on Deepline, 43 cents on Landbase, 14 cents on pipe0 at its volume rate and 11 cents on Treg.",
  },
  {
    q: "Does Deepline have a web app?",
    a: "Yes, for looking at results. The web app shows your data and your bill, and it can start a Play. Plays are written and published by an agent through the CLI, the MCP server, the SDK or the API.",
  },
  {
    q: "Is Deepline open source?",
    a: "No. Deepline publishes its agent skills and plugins under the MIT licence. The service itself is closed and runs only on Deepline's servers. pipe0 is closed source too. Treg is open source under Apache 2.0 with added terms, and a team can host it for itself.",
  },
  {
    q: "Does Deepline run workflows on a schedule?",
    a: "Yes. A Play starts from a cron schedule, a webhook, a SQL listener or a Monitor. Among the alternatives, a pipe0 sheet runs on a schedule, on a webhook or on a signal. Treg has no schedules, and Landbase's docs describe none.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/deepline")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Deepline
      // and the three tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: {
          "@type": "Thing",
          name: "Deepline",
          url: "https://deepline.com",
        },
        mentions: [
          {
            "@type": "Thing",
            name: "Landbase",
            url: "https://www.landbase.com",
          },
          { "@type": "Thing", name: "Treg", url: "https://treg.to" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Deepline alternatives" },
        ]),
      ),
    ],
  }),
  component: DeeplineAlternatives,
});

function DeeplineAlternatives() {
  return (
    <>
      {/* ===== What Deepline is, and the three alternatives ===== */}
      <PageHero
        art={
          // Deepline balancing a block for each alternative: a still, until
          // its clip is rendered (film/alternatives/deepline in the video
          // pipeline).
          <HeroClip
            poster="/media/website/illustrations/alternatives-deepline.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Deepline alternatives."
        lede={
          <>
            <Site href="https://deepline.com">Deepline</Site> is an
            agent-first tool for GTM data. Your agent calls many providers
            through a CLI, and every workflow is a Play that runs on
            Deepline&apos;s servers.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A <Term is="universalEngine">universal engine</Term> for GTM data.
            Your agent sends the whole workflow in one request. There is no
            Play to write or publish.
          </Alternative>
          <Alternative
            tool="Landbase"
            site="https://www.landbase.com"
            tag="Closest match"
          >
            Also a CLI and an MCP server for GTM data. It answers from its own
            database instead of calling other providers.
          </Alternative>
          <Alternative tool="Treg" site="https://treg.to" tag="A plain gateway">
            An open-source gateway: one token and one prepaid balance for
            4,300+ data tools. One call fetches one answer.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Deepline alternatives." />

        <Chapter
          n={1}
          title="Deepline is agent first. There is no app UI to build in."
          lede="Your agent builds and runs everything through a CLI, an MCP server, an SDK or an API. The web app shows your data and your bill, and it can start a Play that already exists."
          seconds={6}
          figure={Worked}
          shows="Two rows. Deepline's: a window with a prompt and the agent on its corner, and beside it an empty dashed frame where an app would be. pipe0's: the same window with the agent, joined by a line to a sheet. Three rows of the sheet fill in, and a pointer comes to rest on them."
        >
          <Said named by="Landbase">
            Agent first: a CLI and an MCP server. Its web platform is
            for browsing the datasets.
          </Said>
          <Said named by="Treg">
            Built for agents. People get a dashboard to set the
            registry up.
          </Said>
          <Said named by="pipe0">
            Built for agents, humans, and programs. Choose between a UI, MCP, and API. Data flows seemlessly between all three interfaces. Everything is powered through one universal data model.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Deepline is partly an orchestrator."
          lede="An orchestrator chains the steps of a job, starts them on a schedule and keeps one list up to date. A Play does the first two, which a gateway like Treg or Monid cannot. It stops short of pipe0 or Clay on the third: each run writes rows of its own, and a Play that adds to a list has to check what is already there."
          seconds={8}
          figure={Levels}
          shows="Three rows. Treg's and Monid's: the agent makes one call and one step comes back. Deepline's: a clock starts a Play twice. Each run passes three joined steps and leaves a small table of its own, so two tables stand side by side. pipe0's: a clock starts the same three steps twice, and both runs end in one sheet. The first run fills three rows and the second adds one."
        >
          <Said named by="Landbase">
            A workflow runs steps over a dataset and saves a new dataset
            every time.
          </Said>
          <Said named by={["Treg", "Monid"]}>
            Gateways, not orchestrators. One call fetches one answer, and the
            agent runs the steps.
          </Said>
          <Said named by="pipe0">
            A full orchestrator. Use triggers, schedules, signals, and webhooks to run data enrichment, sync, and a GTM infrastructure.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="A lookup on Deepline waits on a Play run."
          lede="When no Play fits the job, the agent writes one, checks it and publishes it. Each lookup then starts a run and waits for it to finish. Finding one mobile number through Deepline's agent took 145 seconds. Each bar is that time for one tool."
          seconds={7}
          figure={Waits}
          shows="Three bars for the time it took to find one mobile number through each tool's own agent: 145 seconds on Deepline, 62 seconds on Landbase and 17 seconds on pipe0."
        >
          <Said named by="Landbase">
            62 seconds on average. There is nothing to write or publish: the
            agent runs a command.
          </Said>
          <Said named by="Treg">
            Not in this test. Called directly, a mobile lookup took 7 seconds
            on average.
          </Said>
          <Said named by="pipe0">
            17 seconds. The agent sends the whole workflow in one request, and
            there is no Play to write or publish.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Deepline finds fewer contacts. What it finds holds up."
          lede="We asked Deepline, Treg and pipe0 for the work email of the same 120 people. A filled cell is a person with a usable address. Deepline returned 74, and none of them was private."
          seconds={6}
          figure={Found}
          shows="Three blocks of 120 cells, one cell for each person, filled where a usable work email came back: 74 for Deepline, 95 for Treg and 100 for pipe0."
        >
          <Said named by="Landbase">
            Not in this test. Asked for the mobile numbers of 20 people,
            Landbase found 13, Deepline 12 and pipe0 18.
          </Said>
          <Said named by="Treg">
            103 addresses. 8 of them were private, not work addresses.
          </Said>
          <Said named by="pipe0">101 addresses, 1 of them unusable.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="On Deepline a waterfall can bill a miss."
          lede="Each provider and action has its own price, and an earlier call in a waterfall can be billed when it found nothing. In our test one mobile number cost 41 cents. Each column is that cost for one tool."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for what one mobile number cost in our tests: 41 cents on Deepline, 11 cents on Treg, 43 cents on Landbase and 14 cents on pipe0."
        >
          <Said named by="Landbase">
            A miss is free. In our test one mobile number cost 43 cents.
          </Said>
          <Said named by="Treg">
            Treg charges each provider&apos;s list price from a prepaid
            balance. A usable mobile number cost 11 cents.
          </Said>
          <Said named by="pipe0">
            You pay only for the provider that answers. A mobile number cost
            14 cents at its volume rate.
          </Said>
        </Chapter>

        <Chapter
          n={6}
          title="Deepline keeps your results in a database you look after."
          lede="Every team gets a Postgres database. Play runs write their rows into it, and you read them with SQL. You design the tables."
          seconds={6}
          figure={Kept}
          shows="Four ways to keep what a run returns, side by side. Deepline: a database. Treg: the agent's own context, drawn as a dashed frame with the agent on its corner. Landbase: three separate files, a new dataset for every workflow. pipe0: a sheet with a row for every answer."
        >
          <Said named by="Landbase">
            A search or a workflow saves a dataset on Landbase. Every workflow
            writes a new one.
          </Said>
          <Said named by="Treg">
            Hands every answer back to the agent. Agents eventually trip over large lists.
          </Said>
          <Said named by="pipe0">
            The answer comes back with the request. A list can move into a
            sheet, so it stays out of the agent&apos;s context.
          </Said>
        </Chapter>

        <Chapter
          n={7}
          title="Deepline is closed source and hosted in the United States."
          lede="Its agent skills are public. The product is not: it runs only on Deepline's servers, in the United States, and there is no EU option. All five people work in New York. Deepline holds a SOC 2 Type 2 report, shared under NDA."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Deepline in New York, Landbase in Palo Alto, Treg in Nanjing, Dhaka and New South Wales, and pipe0 in Berlin."
        >
          <Said named by="Landbase">
            Also in the United States, with the company in Palo Alto. Its
            trust centre lists a SOC 2 Type 2 report.
          </Said>
          <Said named by="Treg">
            Open source, so a team can host the gateway itself. Two of its
            four people work from Nanjing, China, and the company is
            registered in Australia. The SOC 2 report in its trust centre does
            not cover Treg.
          </Said>
          <Said named by="pipe0">
            Closed source. A Swiss company, working from Zurich and San Francisco. It
            acts as a data processor and signs a DPA with standard contractual
            clauses. It holds no SOC 2 report.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Deepline is hard to beat." />
        <Ahead them="Deepline" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Deepline" says="no" features={bets} />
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
            to="/reviews/$slug"
            params={{ slug: "deepline" }}
            className={textLink.primary}
          >
            Deepline review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "treg" }}
            className={textLink.primary}
          >
            Treg review
          </Link>
          <Link to="/compare/pipe0-vs-deepline" className={textLink.primary}>
            pipe0 vs Deepline
          </Link>
          <Link to="/compare/pipe0-vs-landbase" className={textLink.primary}>
            pipe0 vs Landbase
          </Link>
          <Link to="/alternatives/treg" className={textLink.primary}>
            Treg alternatives
          </Link>
          <Link to="/alternatives/monid" className={textLink.primary}>
            Monid alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
