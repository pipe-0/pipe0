import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Found,
  Homes,
  Levels,
  Prices,
  Sources as Asked,
} from "@/components/features/alternatives/ai-ark-story";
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
  Clock,
  Drum,
  Lens,
  Terminal,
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
 * Alternatives page: AI Ark.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: ai-ark-story.tsx) follows the contact database
 * pages (RocketReach, Cognism, Lusha) with Florian's edits of 2026-12-13
 * applied: what the tool is, then what one database means for the result,
 * our test, where it stops short of an orchestrator (one plain sentence,
 * no definition of the category), the bill for a job, and the company.
 * Compared with Surfe (the most found) and Blitz (another database API,
 * the fastest we tested).
 *
 * What the page says AI Ark has is worded from its own pages, read on
 * 2026-12-13 (the sources at the end):
 * - "a B2B data platform and API" (llms.txt). A work email costs "1 per
 *   found valid email ... 0 if not found", a mobile number 5 per number
 *   found. Each email is checked by BounceBan as it is returned. The docs
 *   describe one database and no waterfall.
 * - REST API, a hosted MCP server and a CLI. Free plan: 100 credits a
 *   month, API at 5 requests a minute; "Paid plans start at $49/month";
 *   "Starter has no API access".
 * - Shadavar Inc, doing business as AI Ark, Houston, Texas (terms). The
 *   about page: the AI bees founders started on it in 2021; "2025 AI Ark
 *   officially launched".
 * - ai-ark.com/pricing is drawn in the browser and could not be read on
 *   2026-12-13. The $49 bill assumes the plan we read on 2026-10-16 (5,000
 *   credits a month) still exists; the plan names have changed since.
 *
 * Our numbers: brain/positioning/evidence.md, "AI Ark (2026-10-16)", and
 * the Blitz review (run 27b0): work emails for the same 120 LinkedIn
 * profiles, AI Ark 50, Blitz 45, Surfe 83, pipe0's default waterfall 101.
 * AI Ark's median lookup took 6 seconds over 228 profiles; Blitz's 0.3.
 * The review's verdict: coverage and data accuracy below average.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/ai-ark";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best AI Ark Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to AI Ark (ai-ark.com): Surfe, Blitz and pipe0. One database against a waterfall, what our work email test found and what a month costs.";

/* ---- Where AI Ark is hard to beat ------------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Pay per find",
    what: "Charges only for the emails and numbers it finds.",
    icon: <Bars />,
  },
  {
    name: "Agent access",
    what: "A REST API, a hosted MCP server and a CLI.",
    icon: <Terminal />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Coverage",
    what: "It found a work email for fewer than half the people we tested.",
    icon: <Lens />,
  },
  {
    name: "Speed",
    what: "A lookup took about six seconds.",
    icon: <Clock />,
  },
  {
    name: "Workflows",
    what: "It answers lookups, but runs no jobs across your tools.",
    icon: <Drum />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "FullEnrich",
    site: "https://fullenrich.com",
    what: "A waterfall for emails and mobile numbers: upload a list, pay per result.",
    review: "fullenrich",
  },
  {
    name: "Wiza",
    site: "https://wiza.co",
    what: "Emails and mobile numbers for the people you find on LinkedIn.",
    review: "wiza",
  },
  {
    name: "LeadMagic",
    site: "https://leadmagic.io",
    what: "A low-cost contact data API with accurate email validation.",
    review: "leadmagic",
  },
  {
    name: "Crustdata",
    site: "https://crustdata.com",
    what: "A company and people data API that crawls the web when you ask.",
    review: "crustdata",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "AI Ark", href: "https://ai-ark.com" },
  { label: "AI Ark guide for AI agents", href: "https://ai-ark.com/llms.txt" },
  { label: "AI Ark API quickstart", href: "https://docs.ai-ark.com/docs/get-started" },
  { label: "AI Ark MCP server", href: "https://docs.ai-ark.com/reference/mcp" },
  { label: "AI Ark pricing", href: "https://ai-ark.com/pricing" },
  { label: "AI Ark about", href: "https://ai-ark.com/about-us" },
  { label: "AI Ark terms", href: "https://ai-ark.com/terms" },
  { label: "Blitz pricing", href: "https://www.blitz-api.ai/pricing" },
  { label: "Surfe pricing", href: "https://www.surfe.com/pricing" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to AI Ark?",
    a: "Blitz, if you want another contact data API that answers from its own database: it was the fastest we tested. Surfe if you want the most emails found. pipe0 if you want a waterfall you can see and change, and workflows around it.",
  },
  {
    q: "Does AI Ark use a waterfall?",
    a: "No. AI Ark answers from its own database and checks each email with a verifier before it returns it. When its database doesn't have someone, there is no second source.",
  },
  {
    q: "How many emails does AI Ark find?",
    a: "We asked for the work emails of 120 people from their LinkedIn profiles. AI Ark found 50. Surfe found 83, and pipe0's waterfall found 101.",
  },
  {
    q: "What does AI Ark cost?",
    a: "AI Ark charges one credit for each work email it finds, and nothing when it finds none. For 2,000 LinkedIn profiles a month, its $49 plan covers the emails it finds. pipe0 costs the same $49 and finds about twice as many.",
  },
  {
    q: "Is AI Ark open source?",
    a: "No. AI Ark publishes the source of its command-line tool on GitHub, but not of its product. Surfe, Blitz and pipe0 are closed source too.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/ai-ark")({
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
        about: { "@type": "Thing", name: "AI Ark", url: "https://ai-ark.com" },
        mentions: [
          { "@type": "Thing", name: "Surfe", url: "https://www.surfe.com" },
          { "@type": "Thing", name: "Blitz", url: "https://www.blitz-api.ai" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "AI Ark alternatives" },
        ]),
      ),
    ],
  }),
  component: AiArkAlternatives,
});

function AiArkAlternatives() {
  return (
    <>
      {/* ===== What AI Ark is, and the three alternatives ===== */}
      <PageHero
        art={
          // AI Ark balancing a block for each alternative: Surfe and Blitz on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-ai-ark.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="AI Ark alternatives."
        lede={
          <>
            <Site href="https://ai-ark.com">AI Ark</Site> is a B2B contact
            database with an API. Sales teams and developers use it to search
            for people and find their work emails and mobile numbers. It
            charges only for the emails and numbers it finds.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A GTM orchestrator for data enrichment and automation. Its
            waterfalls ask several data providers in turn, and you can see and
            change their order.
          </Alternative>
          <Alternative tool="Surfe" site="https://www.surfe.com" tag="Most found">
            A contact data tool that works inside LinkedIn and your CRM. It
            asks over 20 data providers in turn and charges only when it finds
            something.
          </Alternative>
          <Alternative
            tool="Blitz"
            site="https://www.blitz-api.ai"
            tag="Fastest answers"
          >
            A contact data API that answers from its own database in a
            fraction of a second, for a flat monthly fee.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about AI Ark alternatives." />

        <Chapter
          n={1}
          title="AI Ark answers every lookup from one database."
          lede={
            <>
              AI Ark builds its own database of people and companies, and
              checks each email with a verifier before it returns it. Its
              results are only as complete as that database. When it
              doesn&apos;t have someone, there is no second source to ask. A{" "}
              <Term is="waterfall">waterfall</Term> asks the next provider
              instead.
            </>
          }
          seconds={7}
          figure={Asked}
          shows="Two rows, each a list of five people looked up one after another. AI Ark's: every lookup goes to one database; three rows fill in, and the two people it lacks turn red. pipe0's: every lookup goes down a line of three databases until one has the person, and all five rows fill in."
        >
          <Said named by="Surfe">
            A waterfall. Surfe picks the providers and their order for each
            person.
          </Said>
          <Said named by="Blitz">
            One database too, with an answer in a fraction of a second.
          </Said>
          <Said named by="pipe0">
            A waterfall you can see and change. pipe0 picks the providers by
            how they did in our tests, and you can reorder them.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="AI Ark found a work email for fewer than half."
          lede="We asked for the work emails of the same 120 people, from their LinkedIn profiles. AI Ark found 50 and Blitz 45, each from its own database. Surfe found 83 and pipe0 101, each by asking several providers in turn. A lookup on AI Ark took about six seconds."
          seconds={6}
          figure={Found}
          shows="Four bars against the 120 people of our test, for the work emails each tool found: 45 for Blitz, 50 for AI Ark, 83 for Surfe and 101 for pipe0."
        >
          <Said named by="Surfe">
            83 of the 120, the most of any single provider we tested.
          </Said>
          <Said named by="Blitz">
            45 of the 120, with the fastest answers we measured: 0.3 seconds a
            lookup.
          </Said>
          <Said named by="pipe0">
            Its waterfall of Wiza, Amplemarket, Crustdata and Surfe found 101.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="AI Ark is a data API, not an orchestrator."
          lede="Your own code or AI agent can call AI Ark through its API, MCP server or command-line tool, and it fits into Clay. It's not an orchestrator, though. The workflow around each lookup is yours to build and run."
          seconds={8}
          figure={Levels}
          shows="Three rows. AI Ark's, and Blitz's and Surfe's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="Blitz">
            A data API too. Your own code or AI agent runs the workflow.
          </Said>
          <Said named by="Surfe">
            A contact data tool, not an orchestrator. It enriches the people
            you look at on LinkedIn or in your CRM.
          </Said>
          <Said named by="pipe0">
            A full GTM orchestrator. A sheet can search, enrich, filter and
            send people to your CRM or sequencer on a schedule. An AI agent
            can run the same job through MCP.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="On AI Ark, 2,000 lookups a month cost $49."
          lede="We looked at 2,000 LinkedIn profiles a month and a work email for each. AI Ark charges only for the emails it finds: about 830 at our test's rate, on its $49 plan. pipe0's waterfall finds about twice as many for the same $49."
          seconds={6}
          figure={Prices}
          shows="Three columns on one line, for the month's bill: $49 on AI Ark, $99 on Blitz and $49 on pipe0."
        >
          <Said named by="Blitz">
            $99 a month, flat. A lookup that finds nothing counts nothing.
          </Said>
          <Said named by="pipe0">
            $49 a month, for about 1,680 emails.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="AI Ark launched in 2025 and works from Houston."
          lede="AI Ark is run by Shadavar Inc in Houston, Texas. The founders of AI bees started building it in 2021, and it launched in 2025. It publishes no source code for its product."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: AI Ark in Houston and pipe0 in Zurich."
        >
          <Said named by="Surfe">
            Closed source, with SOC 2 and ISO 27001. A European company, with
            offices in Paris, Barcelona and New York.
          </Said>
          <Said named by="pipe0">
            Closed source. A Swiss company, working from Zurich and San
            Francisco.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where AI Ark is hard to beat." />
        <Ahead them="AI Ark" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="AI Ark" says="no" features={bets} />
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
            to="/blog/$slug"
            params={{ slug: "find-email-from-linkedin" }}
            className={textLink.primary}
          >
            LinkedIn email finder: 12 providers tested
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "what-is-waterfall-enrichment" }}
            className={textLink.primary}
          >
            What is waterfall enrichment?
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "ai-ark" }}
            className={textLink.primary}
          >
            AI Ark review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "blitz" }}
            className={textLink.primary}
          >
            Blitz review
          </Link>
          <Link to="/alternatives/rocketreach" className={textLink.primary}>
            RocketReach alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
