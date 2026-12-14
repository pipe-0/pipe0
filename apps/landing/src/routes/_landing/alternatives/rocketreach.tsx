import { createFileRoute, Link } from "@tanstack/react-router";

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
import {
  Audits,
  Found,
  Levels,
  Prices,
  Sources as Asked,
} from "@/components/features/alternatives/rocketreach-story";
import { Chapter } from "@/components/features/alternatives/story";
import { Said } from "@/components/features/compare/agent-stages";
import {
  Ahead,
  Bars,
  Drum,
  Lens,
  People,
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
 * Alternatives page: RocketReach.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: rocketreach-story.tsx), as Florian set it on
 * 2026-12-13 for the three contact databases (RocketReach, Cognism,
 * Lusha): say what the tool is and the data it serves; that it answers
 * from one database, and that a waterfall finds more; that it is an
 * enrichment tool and not an orchestrator; what it costs; that it is
 * closed source with a good compliance record. Compared with Surfe and
 * pipe0, on his word.
 *
 * What the page says RocketReach has and lacks is worded from its own
 * pages, read on 2026-12-13 (the sources at the end):
 * - "a leading Lead and Sales Intelligence platform"; verified personal and
 *   professional emails, mobile and direct numbers. Its data comes from
 *   "licensed datasets, publicly available information, human-verified
 *   data, data sharing cooperative". No page mentions a waterfall; Trestle
 *   checks its phone numbers (August 2026).
 * - Ways in: the web app, a Chrome extension (LinkedIn, Recruiter, Sales
 *   Navigator), Salesforce, HubSpot, Outreach, Salesloft, Bullhorn, Zapier;
 *   "MCP & API access" on every individual plan, MCP on free plans too.
 *   Autopilot re-runs a saved search daily, weekly or monthly and can email
 *   each run's contacts.
 * - Prices: Ultimate + Phone, $1,699 a year, unlimited lookups in the app
 *   (a fair-use cap of 10,000 a month) and 20,000 exports a year. Past
 *   that, Enterprise or a custom API package, on request.
 * - SOC 2 Type II and ISO 27001 (its security page). Founded 2015 by
 *   Andrew Tso and Amit Shanbhag (its ten-year post). No public code.
 *
 * Our numbers: the work email test (benchmark run d126, n=120) and the
 * bills in rocketreach-story.tsx. RocketReach is not in our benchmark.
 *
 * The header art is a still made through Sume, like the Floqer page's:
 * the RocketReach character balancing a block for each alternative. Its
 * prompt and the raw image are in film/alternatives/rocketreach in the
 * video pipeline.
 */

const path = "/alternatives/rocketreach";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "2 Best RocketReach Alternatives in 2026 (Tested and Priced)";
const description =
  "Two alternatives to RocketReach (rocketreach.co): Surfe and pipe0. One contact database against waterfalls, what our test found and what a month costs.";

/* ---- Where RocketReach is hard to beat -------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "One flat price",
    what: "Up to 10,000 lookups a month in the app, for one subscription.",
    icon: <Bars />,
  },
  {
    name: "Recruiting",
    what: "Works in LinkedIn Recruiter and sends candidates to Bullhorn.",
    icon: <People />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Coverage",
    what: "One database: when it lacks someone, there is no second source.",
    icon: <Lens />,
  },
  {
    name: "Volume",
    what: "Self-serve plans stop at 20,000 contacts a year.",
    icon: <Tiles />,
  },
  {
    name: "Workflows",
    what: "It runs its own searches, not jobs across your other tools.",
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
    name: "Crustdata",
    site: "https://crustdata.com",
    what: "Live company and people data through an API, built for AI agents.",
    review: "crustdata",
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
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "RocketReach", href: "https://rocketreach.co" },
  { label: "RocketReach pricing", href: "https://rocketreach.co/pricing" },
  {
    label: "RocketReach contact database",
    href: "https://rocketreach.co/resources/products/contact-database/",
  },
  {
    label: "RocketReach Autopilot",
    href: "https://rocketreach.co/resources/products/autopilot/",
  },
  {
    label: "RocketReach integrations",
    href: "https://rocketreach.co/resources/products/integrations/",
  },
  { label: "RocketReach MCP", href: "https://docs.rocketreach.co/reference/mcp" },
  {
    label: "RocketReach fair use",
    href: "https://rocketreach.co/resources/unlimitedcredits-faq/",
  },
  {
    label: "RocketReach security",
    href: "https://rocketreach.co/resources/security/",
  },
  {
    label: "RocketReach at ten years",
    href: "https://blog.rocketreach.co/10-anniversary/",
  },
  { label: "Surfe pricing", href: "https://www.surfe.com/pricing" },
  {
    label: "Surfe waterfall enrichment",
    href: "https://www.surfe.com/waterfall-data-enrichment-technology/",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to RocketReach?",
    a: "Surfe, if you look people up while you work in LinkedIn and your CRM. It asks over 20 data providers in turn instead of one database. pipe0 does the same with a waterfall you can see and change, and runs whole workflows around it.",
  },
  {
    q: "Does RocketReach use a waterfall?",
    a: "No. RocketReach answers from its own database, which it builds from licensed datasets, public sources and its own checks.",
  },
  {
    q: "Does RocketReach have an API and an MCP server?",
    a: "Yes. Every individual plan includes API and MCP access, and the MCP server also works on the free plan. Large API volumes are sold as custom packages.",
  },
  {
    q: "What does RocketReach cost?",
    a: "For 1,500 contacts a month, each with a work email and a mobile number, RocketReach costs $142 a month, billed yearly. Surfe costs about $740 and pipe0 $124. Past 20,000 contacts a year, RocketReach prices on request.",
  },
  {
    q: "Is RocketReach open source?",
    a: "No. RocketReach publishes no source code. Surfe and pipe0 are closed source too.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/rocketreach")({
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
        about: {
          "@type": "Thing",
          name: "RocketReach",
          url: "https://rocketreach.co",
        },
        mentions: [
          { "@type": "Thing", name: "Surfe", url: "https://www.surfe.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "RocketReach alternatives" },
        ]),
      ),
    ],
  }),
  component: RocketReachAlternatives,
});

function RocketReachAlternatives() {
  return (
    <>
      {/* ===== What RocketReach is, and the two alternatives ===== */}
      <PageHero
        art={
          // RocketReach balancing a block for each alternative: Surfe on one hand, pipe0 on the other.
          <HeroClip
            poster="/media/website/illustrations/alternatives-rocketreach.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="RocketReach alternatives."
        lede={
          <>
            <Site href="https://rocketreach.co">RocketReach</Site> is a
            contact database for sales and recruiting teams. Use it to find a
            person&apos;s work email, personal email and phone number, on its
            site, in a browser extension on LinkedIn or in your CRM. Every
            answer comes from RocketReach&apos;s own database.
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
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about RocketReach alternatives." />

        <Chapter
          n={1}
          title="RocketReach is a contact database: every answer comes from one source."
          lede={
            <>
              You look a person up, and RocketReach answers from the data it
              holds. It builds that data from licensed datasets, public
              sources and its own checks. When RocketReach doesn&apos;t have
              someone, there is no second source to ask. A{" "}
              <Term is="waterfall">waterfall</Term> asks several data
              providers in turn, so a person one provider misses goes on to
              the next.
            </>
          }
          seconds={7}
          figure={Asked}
          shows="Two rows, each a list of five people looked up one after another. RocketReach's: every lookup goes to one database; three rows fill in, and the two people it lacks turn red. pipe0's: every lookup goes down a line of three databases until one has the person, and all five rows fill in."
        >
          <Said named by="Surfe">
            A waterfall. Surfe picks the providers and their order for each
            person.
          </Said>
          <Said named by="pipe0">
            A waterfall you can see and change. pipe0 picks the providers by
            how they did in our tests, and you can reorder them.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="One database misses people a waterfall finds."
          lede="We asked for the work emails of the same 120 people. Crustdata, answering from its own database, found 61, and Wiza found 79. Surfe found 83 and pipe0 101, each by asking several providers in turn. RocketReach wasn't in this test."
          seconds={6}
          figure={Found}
          shows="Four bars against the 120 people of our test, for the work emails each tool found: 61 for Crustdata, 79 for Wiza, 83 for Surfe and 101 for pipe0."
        >
          <Said named by="Surfe">
            In our tests Surfe found the most of any single provider, for
            work emails and for mobile numbers.
          </Said>
          <Said named by="pipe0">
            Its waterfall of Wiza, Amplemarket, Crustdata and Surfe found 101.
            Surfe is one of its providers.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="RocketReach finds contacts, but it doesn't run your workflow."
          lede="An orchestrator connects your GTM tools and runs a whole job without you: find new people, enrich them, check your CRM and send them to a sequence, on a schedule. RocketReach does part of this with its own data. It can re-run a saved search every day, week or month and email the new contacts, and it sends contacts to your CRM and sequencer. It doesn't combine other tools into one workflow."
          seconds={8}
          figure={Levels}
          shows="Three rows. RocketReach's and Surfe's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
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
          title="On RocketReach, 1,500 contacts a month cost $142."
          lede="We looked at 1,500 contacts a month, each with a work email and a mobile number. On RocketReach that costs $142 a month, billed yearly. Its self-serve plans stop at 20,000 contacts a year; past that, RocketReach prices on request."
          seconds={6}
          figure={Prices}
          shows="Three columns on one line, for the month's bill: $142 on RocketReach, about $740 on Surfe and $124 on pipe0."
        >
          <Said named by="Surfe">About $740 a month.</Said>
          <Said named by="pipe0">$124 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="RocketReach is closed source, with SOC 2 and ISO 27001."
          lede="Andrew Tso and Amit Shanbhag started RocketReach in 2015. It publishes no source code, and it holds SOC 2 Type II and ISO 27001 certifications."
          seconds={5}
          figure={Audits}
          shows="Three reports side by side. An auditor's seal comes down on RocketReach's and Surfe's; pipe0's has none."
        >
          <Said named by="Surfe">
            Closed source, with SOC 2 and ISO 27001. A European company, with
            offices in Paris, Barcelona and New York.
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
        <SectionHead title="Where RocketReach is hard to beat." />
        <Ahead them="RocketReach" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="RocketReach" says="no" features={bets} />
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
            params={{ slug: "what-is-waterfall-enrichment" }}
            className={textLink.primary}
          >
            What is waterfall enrichment?
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "best-waterfall-enrichment-providers" }}
            className={textLink.primary}
          >
            Three waterfall enrichment providers worth your attention
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "long-waterfalls" }}
            className={textLink.primary}
          >
            Your 20-provider waterfall has never been benchmarked
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "surfe" }}
            className={textLink.primary}
          >
            Surfe review
          </Link>
          <Link to="/alternatives/cognism" className={textLink.primary}>
            Cognism alternatives
          </Link>
          <Link to="/alternatives/lusha" className={textLink.primary}>
            Lusha alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
