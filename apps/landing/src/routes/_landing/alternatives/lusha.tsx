import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Alternative,
  Lineup,
  Site,
} from "@/components/features/alternatives/lineup";
import {
  Audits,
  Found,
  Levels,
  Prices,
  Sources as Asked,
} from "@/components/features/alternatives/lusha-story";
import {
  Notable,
  type NotableTool,
} from "@/components/features/alternatives/notable";
import { ReadOn } from "@/components/features/alternatives/read-on";
import { Chapter } from "@/components/features/alternatives/story";
import { Said } from "@/components/features/compare/agent-stages";
import {
  Ahead,
  Drum,
  Lens,
  Shield,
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
 * Alternatives page: Lusha.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: lusha-story.tsx), as Florian set it on
 * 2026-12-13 for the three contact databases: what the tool is and the
 * data it serves; one database against a waterfall; not an orchestrator;
 * price; closed source with a good compliance record. Compared with Surfe,
 * Crustdata and pipe0, on his word. Lusha is no longer a single database:
 * since July 2026 its waterfall asks six outside providers, but only for
 * people Lusha already has. The page says so and makes that its point.
 *
 * What the page says Lusha has and lacks is worded from its own pages,
 * read on 2026-12-13 (the sources at the end):
 * - "We build the B2B data and sales intelligence system for revenue
 *   teams"; business emails, direct dials and phone numbers, firmographics,
 *   signals by plan. Its data comes from an opt-in community, public
 *   sources and licensed partner directories.
 * - Data Waterfall (27 July 2026): "When Lusha's own data has no match for
 *   a work email or phone, Data Waterfall falls through to the additional
 *   providers your admin turned on": DataLegion, Prospeo, Techsalerator,
 *   Bytemine, Wiza and Global Database. It "works only on contacts Lusha
 *   already has".
 * - Ways in: the web app, a Chrome and Edge extension, Salesforce, HubSpot,
 *   Pipedrive, Zoho, Bullhorn, Capsule, monday, Outreach, Salesloft,
 *   Zapier, Make, n8n, Workato, Pipedream; an API key on every plan and an
 *   MCP server on any plan. CRM AutoSync and signal webhooks.
 * - Prices: an email is 1 credit and a phone 5. Premium, $299.95 a month
 *   billed yearly, has 3,400 credits; Scale is priced on request.
 * - SOC 2 Type II; ISO 27001, 27701, 27017, 31700 and 42001. Founded 2016
 *   by Yoni Tserruya and Assaf Eisenstein; Tel Aviv and Boston. Closed
 *   source, apart from an open-source MCP wrapper.
 *
 * Our numbers: the mobile number test (benchmark run 237d, n=150); Wiza and
 * Prospeo are the two of Lusha's six providers in it. Bills in
 * lusha-story.tsx.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/lusha";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Lusha Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to Lusha (lusha.com): Surfe, Crustdata and pipe0. How Lusha's waterfall works, what our mobile number test found and what a month costs.";

/* ---- Where Lusha is hard to beat -------------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Integrations",
    what: "Seven CRMs, Outreach, Salesloft, Zapier, Make, n8n and Workato.",
    icon: <Tiles />,
  },
  {
    name: "Compliance",
    what: "SOC 2 Type II and five ISO certifications.",
    icon: <Shield />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Coverage",
    what: "Its waterfall only fills in people Lusha already has.",
    icon: <Lens />,
  },
  {
    name: "Volume",
    what: "Self-serve plans stop near 560 contacts a month with phones.",
    icon: <Tiles />,
  },
  {
    name: "Workflows",
    what: "It syncs your CRM, but runs no jobs across your tools.",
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
    name: "Cognism",
    site: "https://www.cognism.com",
    what: "A contact database known for compliance and phone-checked mobile numbers.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "Lusha", href: "https://www.lusha.com" },
  { label: "Lusha pricing", href: "https://www.lusha.com/pricing/" },
  { label: "Lusha data sources", href: "https://www.lusha.com/data-sources/" },
  {
    label: "Lusha Data Waterfall",
    href: "https://docs.lusha.com/user-guide/lushas-api/data-waterfall",
  },
  {
    label: "Lusha credits",
    href: "https://docs.lusha.com/user-guide/getting-started/how-credits-work-in-lusha",
  },
  { label: "Lusha integrations", href: "https://www.lusha.com/integrations/" },
  {
    label: "Lusha MCP server",
    href: "https://docs.lusha.com/user-guide/mcp/lusha-model-context-protocol-mcp-server",
  },
  { label: "Lusha releases", href: "https://www.lusha.com/releases/" },
  {
    label: "Lusha compliance",
    href: "https://www.lusha.com/trust-center/tc-compliance/",
  },
  { label: "Lusha about", href: "https://www.lusha.com/about/" },
  { label: "Surfe pricing", href: "https://www.surfe.com/pricing" },
  { label: "Crustdata pricing", href: "https://crustdata.com/pricing" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Lusha?",
    a: "Surfe. It also works inside LinkedIn and your CRM, and it finds work emails and mobile numbers by asking over 20 providers in turn for anyone you look up. pipe0 does the same with a waterfall you can see and change, and runs whole workflows around it.",
  },
  {
    q: "Does Lusha use a waterfall?",
    a: "Yes, since July 2026. When Lusha's own data has no email or phone for a contact, it asks the outside providers your admin turned on, such as Wiza. It works only on contacts Lusha already has.",
  },
  {
    q: "Does Lusha have an API and an MCP server?",
    a: "Yes. Every plan gets an API key, with strict limits on Free and Starter, and the MCP server works on any plan.",
  },
  {
    q: "What does Lusha cost?",
    a: "For 500 contacts a month, each with a work email and a mobile number, Lusha costs $300 a month, billed yearly. Surfe costs about $290 and pipe0 $49. Past about 560 such contacts a month, Lusha prices on request.",
  },
  {
    q: "Is Lusha open source?",
    a: "No. Lusha publishes no source code for its product, only a small open-source wrapper for its MCP server. Surfe, Crustdata and pipe0 are closed source too.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/lusha")({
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
        about: { "@type": "Thing", name: "Lusha", url: "https://www.lusha.com" },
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
          { name: "Lusha alternatives" },
        ]),
      ),
    ],
  }),
  component: LushaAlternatives,
});

function LushaAlternatives() {
  return (
    <>
      {/* ===== What Lusha is, and the three alternatives ===== */}
      <PageHero
        art={
          // Lusha balancing a block for each alternative: Surfe and Crustdata on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-lusha.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Lusha alternatives."
        lede={
          <>
            <Site href="https://www.lusha.com">Lusha</Site> is a B2B contact
            database. Sales teams use it to find work emails and phone numbers,
            mostly from a browser extension on LinkedIn or inside their CRM.
            Since July 2026 it asks outside providers when its own data has no
            email or phone.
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
        <SectionHead title="How to think about Lusha alternatives." />

        <Chapter
          n={1}
          title="Accuracy hinges on one provider."
          lede={
            <>
              Lusha works off a proprietary dataset. If the data is not found
              in that dataset, you can fall back to a{" "}
              <Term is="waterfall">waterfall</Term>. Lusha is always first. Its
              accuracy determines the accuracy of the entire platform.
              Lusha&apos;s accuracy is average.
            </>
          }
          seconds={7}
          figure={Asked}
          shows="Two rows, each a list of five people looked up one after another. Lusha's: every lookup goes to its own database first, and people it knows go on down a line of two more databases; one person it does not know is lost at the first and turns red, and four rows fill in. pipe0's: every lookup goes down the line until one database has the person, and all five rows fill in."
        >
          <Said named by="Surfe">
            A waterfall from the start: it asks over 20 providers for anyone
            you look up.
          </Said>
          <Said named by="Crustdata">
            One database, built by crawling the web when you ask.
          </Said>
          <Said named by="pipe0">
            A waterfall from the start, which you can see and reorder. pipe0
            picks the providers by how they did in our tests.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Lusha's waterfall leaves out the providers that found the most."
          lede="We asked for the mobile numbers of the same 150 people. Two of the six providers in Lusha's waterfall are in our test, Wiza and Prospeo, and they found 104 together. Crustdata found 117 and Surfe 144, and neither is in Lusha's waterfall. pipe0's waterfall of Wiza, Crustdata and Surfe found 145."
          seconds={6}
          figure={Found}
          shows="Four bars against the 150 people of our test, for the mobile numbers found: 104 by the two of Lusha's providers we tested, 117 by Crustdata, 144 by Surfe and 145 by pipe0."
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
          title="Lusha syncs your CRM, but it doesn't run your workflow."
          lede="Lusha keeps your Salesforce and HubSpot records up to date, and it sends signals such as job changes to your other tools. That covers its own data. It's not a full orchestrator, though. It struggles with complex custom workflows."
          seconds={8}
          figure={Levels}
          shows="Three rows. Lusha's, and Surfe's and Crustdata's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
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
          n={4}
          title="On Lusha, 500 contacts a month cost $300."
          lede="We looked at 500 contacts a month, each with a work email and a mobile number. On Lusha that costs $300 a month, billed yearly. Its self-serve plans stop at about 560 such contacts a month; past that, Lusha prices on request."
          seconds={6}
          figure={Prices}
          shows="Three columns on one line, for the month's bill: $300 on Lusha, about $290 on Surfe and $49 on pipe0."
        >
          <Said named by="Surfe">About $290 a month.</Said>
          <Said named by="Crustdata">
            Emails and phone numbers come with its Enterprise plan, priced on
            request.
          </Said>
          <Said named by="pipe0">$49 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="Lusha is closed source, with SOC 2 and five ISO certifications."
          lede="Yoni Tserruya and Assaf Eisenstein started Lusha in 2016. It works from Tel Aviv and Boston and publishes no source code. It holds SOC 2 Type II and five ISO certifications, ISO 27001 among them."
          seconds={5}
          figure={Audits}
          shows="Three reports side by side. An auditor's seal comes down on Lusha's and Surfe's; pipe0's has none."
        >
          <Said named by="Surfe">
            Closed source, with SOC 2 and ISO 27001. A European company, with
            offices in Paris, Barcelona and New York.
          </Said>
          <Said named by="Crustdata">
            Closed source, working from San Francisco.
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
        <SectionHead title="Where Lusha is hard to beat." />
        <Ahead them="Lusha" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Lusha" says="no" features={bets} />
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
          <Link to="/alternatives/cognism" className={textLink.primary}>
            Cognism alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
