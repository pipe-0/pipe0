import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Fresh,
  Homes,
  Levels,
  Prices,
  Sends,
} from "@/components/features/alternatives/lemlist-story";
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
  Letters,
  People,
  Shield,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { Sources } from "@/components/features/compare/sources";
import { HeroClip } from "@/components/features/compare/versus-friends";
import { Band, SectionHead, textLink } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: lemlist.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: lemlist-story.tsx) is the Instantly page's,
 * told from lemlist's side (Florian, 2026-12-13): lemlist's own case is
 * every channel in one sequence, so it opens there; then the list that
 * goes stale, data and orchestration, price, and where the team works.
 * pipe0 is not a sequencer and is not in the lineup.
 *
 * From lemlist's own pages, read on 2026-12-13 (the sources at the end):
 * - "sales engagement and multichannel outbound automation platform".
 *   Automatic steps: email, WhatsApp, LinkedIn messages, InMail, voice
 *   messages, invitations and profile visits; call tasks and SMS; branches
 *   on what each person does. LinkedIn, calls and SMS need Multichannel.
 * - lemwarm and inbox rotation on every plan; "Email provider matchmaker"
 *   matches Google and Microsoft senders to recipients.
 * - A lead database, an email finder and a waterfall of 14+ providers;
 *   about 30 signals. Leads keep coming in from a CRM filter, or from a
 *   Signal Agent.
 * - CRM sync: contacts are "the core object"; HubSpot contacts, companies
 *   and deals, Salesforce Contacts or Leads and Accounts; "lemlist can only
 *   map to fields that already exist in HubSpot"; no page names custom
 *   objects. Florian, from demos (2026-12-13): the sync dictates a data
 *   model, and custom objects in a CRM are hard to reach.
 * - Multichannel Expert $109 per user a month (up to five sending emails
 *   per user). API, MCP and CLI on every plan.
 * - SOC 2 Type II; data stored in France (OVH). lempire SAS, Paris;
 *   "Founded in Paris in 2018"; founder Guillaume Moubeche; bootstrapped.
 *   Bought Claap in October 2025.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/lemlist";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "4 Best lemlist Alternatives in 2026 (Features and Prices)";
const description =
  "Four alternatives to lemlist (lemlist.com): Instantly, Amplemarket, Nooks and HeyReach. How they differ, how to keep lists fresh and what a month costs.";

/* ---- Where lemlist is hard to beat ------------------------------------ */

const ahead: AheadFeature[] = [
  {
    name: "Every channel",
    what: "Email, LinkedIn, WhatsApp and calls in one sequence.",
    icon: <People />,
  },
  {
    name: "Data in Europe",
    what: "Stored on servers in France.",
    icon: <Shield />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Inboxes",
    what: "Up to five sending inboxes per user on the multichannel plan.",
    icon: <Letters />,
  },
  {
    name: "Price per user",
    what: "Every rep is another seat.",
    icon: <Bars />,
  },
  {
    name: "Workflows",
    what: "It sends sequences, but runs no jobs across your tools.",
    icon: <Drum />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "EmailBison",
    site: "https://emailbison.com",
    what: "A private email sequencer on dedicated IP addresses, for agencies and GTM teams.",
  },
  {
    name: "Smartlead",
    site: "https://www.smartlead.ai",
    what: "Cold email from unlimited inboxes, with warmup and sender rotation.",
  },
  {
    name: "Loopster",
    site: "https://loopster.ai",
    what: "Lead data and GTM workflows for one flat fee, from the team behind HeyReach.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "lemlist", href: "https://www.lemlist.com" },
  { label: "lemlist pricing", href: "https://www.lemlist.com/pricing" },
  { label: "lemlist overview", href: "https://www.lemlist.com/ai-info" },
  {
    label: "lemlist provider matching",
    href: "https://help.lemlist.com/en/articles/12750538-use-matching-esp-to-improve-deliverability-in-lemlist",
  },
  {
    label: "lemlist CRM import",
    href: "https://developer.lemlist.com/api-reference/endpoints/leads/import-leads-from-crm",
  },
  {
    label: "lemlist HubSpot field mapping",
    href: "https://help.lemlist.com/en/articles/11008151-map-fields-for-the-hubspot-integration",
  },
  {
    label: "lemlist Salesforce field mapping",
    href: "https://help.lemlist.com/en/articles/15377661-how-to-configure-field-and-user-mapping-in-salesforce",
  },
  { label: "lemlist MCP", href: "https://developer.lemlist.com/mcp/setup" },
  { label: "lemlist trust center", href: "https://trust.lemlist.com/" },
  {
    label: "lemlist and GDPR",
    href: "https://help.lemlist.com/en/articles/10213761-gdpr-and-lemlist-staying-compliant",
  },
  {
    label: "lemlist buys Claap",
    href: "https://www.lemlist.com/blog/lemlist-just-spent-over-15m-to-buy-ai-sales-intelligence-platform-claap",
  },
  { label: "Instantly pricing", href: "https://instantly.ai/pricing" },
  {
    label: "Instantly Lead Finder Agent",
    href: "https://feedback.instantly.ai/changelog/robot-new-never-run-out-of-leads-again",
  },
  { label: "Instantly trust center", href: "https://trust.instantly.ai/" },
  { label: "Amplemarket pricing", href: "https://www.amplemarket.com/pricing" },
  { label: "Nooks pricing", href: "https://www.nooks.ai/pricing" },
  { label: "Nooks trust center", href: "https://trust.nooks.ai/" },
  { label: "HeyReach pricing", href: "https://www.heyreach.io/pricing" },
  {
    label: "HeyReach data processing addendum",
    href: "https://www.heyreach.io/data-processing-addendum",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to lemlist?",
    a: "Instantly. Both send email sequences from many inboxes with warmup, rotation and provider matching, and both sell leads from their own database. Instantly is priced per workspace and sends email only; LinkedIn steps run through a partner tool such as HeyReach.",
  },
  {
    q: "Which lemlist alternative does LinkedIn?",
    a: "HeyReach does LinkedIn only, from many accounts at one price. Amplemarket runs LinkedIn steps through its browser extension, next to email, calls and WhatsApp.",
  },
  {
    q: "What does lemlist cost?",
    a: "For one rep writing to 3,000 new contacts a month, lemlist costs $109 a month with LinkedIn included. Instantly costs $107 for email only, HeyReach $79 for one LinkedIn account, and Amplemarket $600 for two users, billed yearly. Nooks prices on request.",
  },
  {
    q: "Is lemlist GDPR compliant?",
    a: "lemlist says it is GDPR and CCPA compliant, stores its data on servers in France and holds a SOC 2 Type II report.",
  },
  {
    q: "Is lemlist open source?",
    a: "No. lemlist publishes no source code, and neither do Instantly, Amplemarket, Nooks or HeyReach.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/lemlist")({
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
          name: "lemlist",
          url: "https://www.lemlist.com",
        },
        mentions: [
          { "@type": "Thing", name: "Instantly", url: "https://instantly.ai" },
          {
            "@type": "Thing",
            name: "Amplemarket",
            url: "https://www.amplemarket.com",
          },
          { "@type": "Thing", name: "Nooks", url: "https://www.nooks.ai" },
          { "@type": "Thing", name: "HeyReach", url: "https://www.heyreach.io" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "lemlist alternatives" },
        ]),
      ),
    ],
  }),
  component: LemlistAlternatives,
});

function LemlistAlternatives() {
  return (
    <>
      {/* ===== What lemlist is, and the four alternatives ===== */}
      <PageHero
        art={
          // lemlist balancing a block for each alternative.
          <HeroClip
            poster="/media/website/illustrations/alternatives-lemlist.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="lemlist alternatives."
        lede={
          <>
            <Site href="https://www.lemlist.com">lemlist</Site> is a sales
            engagement tool. Use it to run outreach sequences that mix email,
            LinkedIn, WhatsApp and calls, with warmup and a lead database built
            in.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="Instantly" site="https://instantly.ai" tag="Email at scale">
            A cold email tool for sending from unlimited inboxes, priced per
            workspace. LinkedIn steps run through partner tools.
          </Alternative>
          <Alternative
            tool="Amplemarket"
            site="https://www.amplemarket.com"
            tag="Data included"
          >
            A sales platform with its own contact data, sequences across email,
            LinkedIn and calls, and a parallel dialer.
          </Alternative>
          <Alternative tool="Nooks" site="https://www.nooks.ai" tag="Calls first">
            A sales platform built around a parallel dialer, with sequences for
            email, SMS and social tasks.
          </Alternative>
          <Alternative
            tool="HeyReach"
            site="https://www.heyreach.io"
            tag="LinkedIn only"
          >
            LinkedIn outreach from many accounts at one price. It works with an
            email tool for the email steps.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about lemlist alternatives." />

        <Chapter
          n={1}
          title="lemlist puts every channel in one sequence."
          lede="A lemlist sequence can send an email, visit a LinkedIn profile, send an invitation, leave a voice note and set a call, and branch on what each person does. Apart from channels, lemlist and Instantly are close to feature parity: warmup, inbox rotation, matching the recipient's email provider, a lead database, an API and an MCP server."
          seconds={6}
          figure={Sends}
          shows="Three rows, a sequence each, its steps joined in order: a square for an email, a circle for a LinkedIn step, a triangle for a call. lemlist's: email, LinkedIn, LinkedIn, email, call, LinkedIn. Amplemarket's: email, LinkedIn, call, email, call. Instantly's: four emails."
        >
          <Said named by="Instantly">
            Email only, from unlimited inboxes. LinkedIn steps run through
            partner tools such as HeyReach.
          </Said>
          <Said named by="Amplemarket">
            Email, LinkedIn steps through its browser extension, calls,
            WhatsApp and SMS.
          </Said>
          <Said named by="Nooks">
            Calls first: a parallel dialer, with email, SMS and social tasks.
          </Said>
          <Said named by="HeyReach">
            LinkedIn only, from up to 300 accounts. The email steps run in a
            second tool.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="A big list goes stale before a lemlist campaign ends."
          lede="A campaign runs for weeks or months. If you build the whole list on day one, some people on it change jobs before your message reaches them. Small lists, pulled as you go, stay current. lemlist can keep importing people from a CRM filter, or from signals such as job changes."
          seconds={8}
          figure={Fresh}
          shows="Two rows, three months of a campaign from left to right, and ten people written to along it. The usual way: one list built at the start; three of the people written to late have changed jobs, and their dots turn red. pipe0's: a small list pulled every two weeks, each written to while it is new; none turns red."
        >
          <Said named by="Instantly">
            Its Lead Finder Agent refills a campaign from Instantly&apos;s own
            lead database.
          </Said>
          <Said named by="pipe0">
            Searches for more people only when fewer than two days&apos; worth
            are waiting, and each search picks up where the last one stopped.
            It checks every email and enrolls the people in lemlist, Instantly
            or Amplemarket. A step can also check that each person still works
            at the company.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="lemlist is built to send, not to manage your data."
          lede="lemlist's lead database and email waterfall are there to fill its campaigns. It syncs with HubSpot and Salesforce, but on its own data model: contacts, companies and their activity. You can map fields, but sending data to a custom object in your CRM is hard."
          seconds={8}
          figure={Levels}
          shows="Three rows. lemlist's, and Instantly's and Amplemarket's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="Instantly">
            Built to send too. Its lead database fills its campaigns, and its
            CRM sync follows its own data model.
          </Said>
          <Said named by="Amplemarket">
            Brings its own contact data, and the sequences to use it.
          </Said>
          <Said named by="pipe0">
            A GTM orchestrator for data enrichment and automation. It finds
            and enriches the people, then enrolls them in your sequencer. It
            writes to any object in HubSpot, Salesforce or Attio, custom
            objects included.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="On lemlist, one rep's month costs $109, LinkedIn included."
          lede="We looked at one rep writing to 3,000 new contacts a month, with their emails already found. On lemlist that costs $109 a month, with LinkedIn steps in the same sequence."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $109 on lemlist, $107 on Instantly, $79 on HeyReach and $600 on Amplemarket."
        >
          <Said named by="Instantly">
            $107 a month, for email. LinkedIn steps need a second tool.
          </Said>
          <Said named by="Amplemarket">
            $600 a month for two users, billed yearly, with its contact data.
          </Said>
          <Said named by="Nooks">Priced on request.</Said>
          <Said named by="HeyReach">$79 a month for one LinkedIn account.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="lemlist works from Paris and keeps its data in France."
          lede="Guillaume Moubeche founded lemlist in Paris in 2018, with no outside funding. It publishes no source code, holds a SOC 2 Type II report and stores its data on servers in France. In 2025 it bought Claap, a tool that records and analyzes sales calls."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: lemlist in Paris, Amplemarket in San Francisco and pipe0 in Zurich."
        >
          <Said named by="Instantly">
            Fully remote, with SOC 2 Type I and Type II reports.
          </Said>
          <Said named by="Amplemarket">
            San Francisco, with a SOC 2 Type II report.
          </Said>
          <Said named by="Nooks">
            San Francisco, with SOC 2 Type II and ISO 27001.
          </Said>
          <Said named by="HeyReach">
            States that it holds no SOC 2 or ISO 27001 certification.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where lemlist is hard to beat." />
        <Ahead them="lemlist" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="lemlist" says="no" features={bets} />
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
            params={{ slug: "tools-to-make-gtm-teams-faster" }}
            className={textLink.primary}
          >
            6 tools that make GTM teams faster
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "sales-signals" }}
            className={textLink.primary}
          >
            Sales signals: what they are and what converts
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "amplemarket" }}
            className={textLink.primary}
          >
            Amplemarket review
          </Link>
          <Link to="/alternatives/instantly" className={textLink.primary}>
            Instantly alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
