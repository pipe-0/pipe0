import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Audits,
  Found,
  Homes,
  Levels,
  Sources as Asked,
} from "@/components/features/alternatives/cognism-story";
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
  Drum,
  Lens,
  Shield,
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
 * Alternatives page: Cognism.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: cognism-story.tsx), as Florian set it on
 * 2026-12-13 for the three contact databases: what the tool is and the
 * data it serves; one database against a waterfall; not an orchestrator;
 * price; closed source with a good compliance record. Compared with Surfe,
 * Crustdata and pipe0, on his word. Cognism's own case is compliance, so
 * it comes before orchestration here.
 *
 * What the page says Cognism has and lacks is worded from its own pages,
 * read on 2026-12-13 (the sources at the end):
 * - "a global B2B data company"; emails and phone-verified mobiles,
 *   firmographics, job changes, technographics, Bombora intent on Pro.
 *   Diamond Data "calls the numbers and confirms that it is the right
 *   person who picks up".
 * - One database by design: "Rather than stitching together multiple
 *   sources, Cognism provides a single, governed data foundation" (its
 *   Cognism vs Clay page).
 * - Ways in: web app, Chrome extension, Salesforce, HubSpot, Pipedrive,
 *   Dynamics, Bullhorn, Outreach, Salesloft, Zapier; the Connect API and a
 *   read-only MCP server on Standard and Pro. Scheduled CRM enrichment for
 *   Salesforce and HubSpot, and Net New Contacts at existing accounts.
 * - Prices on request: "1 credit = 1 revealed contact", five seats on
 *   Standard and Pro, sold by the year.
 * - ISO 27001, ISO 27701, SOC 2 Type II; Do Not Call and TPS lists scrubbed
 *   (its FAQ names twelve countries); GDPR on legitimate interest, people
 *   are told they are in the database. Headquarters at The Shard, London;
 *   founded 2015 (its about page). No public code.
 *
 * Our numbers: the mobile number test (benchmark run 237d, n=150). Cognism
 * is not in our benchmark. Surfe's bill for 2,000 contacts: one Pro seat
 * ($89) and 20,000 credits in two monthly packs (€720) at $1.17 a euro;
 * pipe0's: lib/pricing.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/cognism";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Cognism Alternatives in 2026 (With Test Results)";
const description =
  "Three alternatives to Cognism (cognism.com): Surfe, Crustdata and pipe0. One database against waterfalls, our mobile number test, compliance and price.";

/* ---- Where Cognism is hard to beat ------------------------------------ */

const ahead: AheadFeature[] = [
  {
    name: "Compliance",
    what: "Phone numbers checked against Do Not Call lists in many countries.",
    icon: <Shield />,
  }
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Coverage",
    what: "One database: when it lacks someone, there is no second source.",
    icon: <Lens />,
  },
  {
    name: "Price",
    what: "No public prices: yearly plans, on a quote.",
    icon: <Bars />,
  },
  {
    name: "Workflows",
    what: "It keeps your CRM current, but runs no jobs across your tools.",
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
    name: "RocketReach",
    site: "https://rocketreach.co",
    what: "A contact database with self-serve plans and an MCP server on every plan.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "Cognism", href: "https://www.cognism.com" },
  { label: "Cognism pricing", href: "https://www.cognism.com/pricing" },
  { label: "Cognism data", href: "https://www.cognism.com/our-data" },
  { label: "Cognism Diamond Data", href: "https://www.cognism.com/diamond-data" },
  { label: "Cognism vs Clay", href: "https://www.cognism.com/cognism-vs-clay" },
  { label: "Cognism integrations", href: "https://www.cognism.com/integrations" },
  { label: "Cognism MCP server", href: "https://docs.cognism.com/docs/mcp-server" },
  { label: "Cognism changelog", href: "https://www.cognism.com/changelog" },
  { label: "Cognism compliance", href: "https://www.cognism.com/compliance" },
  { label: "Cognism security", href: "https://www.cognism.com/security" },
  { label: "Cognism about", href: "https://www.cognism.com/about-us" },
  { label: "Surfe pricing", href: "https://www.surfe.com/pricing" },
  { label: "Crustdata pricing", href: "https://crustdata.com/pricing" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Cognism?",
    a: "Surfe, if you look people up in LinkedIn and your CRM: it finds work emails and mobile numbers by asking over 20 providers in turn. Crustdata if you want fresh data through an API. pipe0 if you want a waterfall you can see and change, and workflows around it.",
  },
  {
    q: "Does Cognism use a waterfall?",
    a: "No. Cognism answers from its own database on purpose. In its words, it provides a single, governed data foundation rather than stitching together multiple sources.",
  },
  {
    q: "Does Cognism have an API and an MCP server?",
    a: "Yes. Its Connect API and a read-only MCP server come with the Standard and Pro plans, and they share the plan's credits.",
  },
  {
    q: "What does Cognism cost?",
    a: "Cognism publishes no prices. It sells yearly plans with five seats, priced on request. For 2,000 contacts a month, each with a work email and a mobile number, Surfe costs about $930 a month and pipe0 $149.",
  },
  {
    q: "Is Cognism GDPR compliant?",
    a: "Cognism processes data on legitimate interest under GDPR and tells people when they are in its database. It checks phone numbers against Do Not Call lists in many countries, and holds SOC 2 Type II, ISO 27001 and ISO 27701.",
  },
  {
    q: "Is Cognism open source?",
    a: "No. Cognism publishes no source code. Surfe, Crustdata and pipe0 are closed source too.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/cognism")({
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
          name: "Cognism",
          url: "https://www.cognism.com",
        },
        mentions: [
          { "@type": "Thing", name: "Surfe", url: "https://www.surfe.com" },
          { "@type": "Thing", name: "Crustdata", url: "https://crustdata.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Cognism alternatives" },
        ]),
      ),
    ],
  }),
  component: CognismAlternatives,
});

function CognismAlternatives() {
  return (
    <>
      {/* ===== What Cognism is, and the three alternatives ===== */}
      <PageHero
        art={
          // Cognism balancing a block for each alternative: Surfe and Crustdata on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-cognism.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Cognism alternatives."
        lede={
          <>
            <Site href="https://www.cognism.com">Cognism</Site> is a B2B
            contact database. Sales teams use it to find work emails and
            mobile numbers, and to keep their CRM up to date. It checks many of
            its mobile numbers by calling them, and it answers every lookup
            from its own database.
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
            tool="Crustdata"
            site="https://crustdata.com"
            tag="Built for agents"
          >
            A company and people data API that crawls the web itself, so its
            data is fresh when you ask. Emails and phone numbers come with its
            Enterprise plan.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Cognism alternatives." />

        <Chapter
          n={1}
          title="Cognism is one database, on purpose."
          lede={
            <>
              Cognism says it provides &ldquo;a single, governed data
              foundation&rdquo; rather than stitching together many sources.
              It builds its data itself and confirms many of its mobile numbers
              by calling them. The trade-off: when Cognism doesn&apos;t have
              someone, there is no second source to ask. A{" "}
              <Term is="waterfall">waterfall</Term> asks several data
              providers in turn, so a person one provider misses goes on to
              the next.
            </>
          }
          seconds={7}
          figure={Asked}
          shows="Two rows, each a list of five people looked up one after another. Cognism's: every lookup goes to one database; three rows fill in, and the two people it lacks turn red. pipe0's: every lookup goes down a line of three databases until one has the person, and all five rows fill in."
        >
          <Said named by="Surfe">
            A waterfall. Surfe picks the providers and their order for each
            person.
          </Said>
          <Said named by="Crustdata">
            One database too, built by crawling the web when you ask.
          </Said>
          <Said named by="pipe0">
            A waterfall you can see and change. pipe0 picks the providers by
            how they did in our tests, and you can reorder them.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Waterfalls find more results."
          lede="Cognism is a single provider and finds fewer results than a well-designed enrichment waterfall. We asked for the mobile numbers of the same 150 people. Wiza's database found 98 and Crustdata's 117. Surfe found 144 and pipe0 145, each by asking several providers in turn."
          seconds={6}
          figure={Found}
          shows="Four bars against the 150 people of our test, for the mobile numbers each tool found: 98 for Wiza, 117 for Crustdata, 144 for Surfe and 145 for pipe0."
        >
          <Said named by="Surfe">
            144 of the 150, the most of any single provider we tested.
          </Said>
          <Said named by="Crustdata">
            117 of the 150 from its own data, and the fastest answers, in under
            a second.
          </Said>
          <Said named by="pipe0">
            Its waterfall of Wiza, Crustdata and Surfe found 145.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="Cognism's compliance is hard to beat."
          lede="Cognism checks its phone numbers against Do Not Call lists in more than a dozen countries and hides the numbers you may not call. It tells people when they are in its database, as GDPR asks, and holds SOC 2 Type II, ISO 27001 and ISO 27701."
          seconds={5}
          figure={Audits}
          shows="Three reports side by side. An auditor's seal comes down on Cognism's and Surfe's; pipe0's has none."
        >
          <Said named by="Surfe">
            SOC 2 and ISO 27001, and compliant with GDPR and CCPA.
          </Said>
          <Said named by="pipe0">It holds no SOC 2 report.</Said>
        </Chapter>

        <Chapter
          n={4}
          title="Cognism keeps your CRM current, but it doesn't run your workflow."
          lede="Cognism enriches the records in Salesforce and HubSpot on a schedule and adds new contacts at the accounts you already have. That covers its own data. It's not a full orchestrator, and it struggles with complex workflows."
          seconds={8}
          figure={Levels}
          shows="Three rows. Cognism's, and Surfe's and Crustdata's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="Surfe">
            A contact data tool, not an orchestrator. It enriches the people
            you look at on LinkedIn or in your CRM.
          </Said>
          <Said named by="Crustdata">
            A data API. Your own code or AI agent runs the workflow.
          </Said>
          <Said named by="pipe0">
            A full GTM orchestrator. A sheet can search, enrich, filter and
            send people to your CRM or sequencer on a schedule. An AI agent
            can run the same job through MCP.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="Cognism works from London and prices on request."
          lede="Cognism is a London company, founded in 2015, and publishes no source code. It sells yearly plans with five seats and publishes no prices. To compare, we looked at 2,000 contacts a month, each with a work email and a mobile number."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Cognism in London, Surfe in Paris, Crustdata in San Francisco and pipe0 in Zurich."
        >
          <Said named by="Surfe">
            About $930 a month. Closed source, working from Paris, Barcelona
            and New York.
          </Said>
          <Said named by="Crustdata">
            Emails and phone numbers come with its Enterprise plan, priced on
            request. Closed source, working from San Francisco.
          </Said>
          <Said named by="pipe0">
            $149 a month. Closed source, working from Zurich and San
            Francisco.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Cognism is hard to beat." />
        <Ahead them="Cognism" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Cognism" says="no" features={bets} />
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
            params={{ slug: "linkedin-phone-number-finder" }}
            className={textLink.primary}
          >
            Finding mobile numbers from LinkedIn
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "zoominfo-alternatives" }}
            className={textLink.primary}
          >
            ZoomInfo alternatives
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "surfe" }}
            className={textLink.primary}
          >
            Surfe review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "crustdata" }}
            className={textLink.primary}
          >
            Crustdata review
          </Link>
          <Link to="/alternatives/rocketreach" className={textLink.primary}>
            RocketReach alternatives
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
