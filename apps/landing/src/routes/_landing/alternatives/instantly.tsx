import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Audits,
  Fresh,
  Levels,
  Prices,
  Sends,
} from "@/components/features/alternatives/instantly-story";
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
  Letters,
  People,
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
 * Alternatives page: Instantly.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: instantly-story.tsx), as Florian set it on
 * 2026-12-13: Instantly and lemlist are close to feature parity, so the
 * choice matters less than people think. What none of these tools does
 * well is the list: a big list built on day one goes stale over a campaign
 * of months, and small lists pulled as you go stay current (pipe0's
 * always-on prospecting). None is an orchestrator, and lead data is not
 * their strength. Then price and compliance. Compared with lemlist,
 * Amplemarket, Nooks and HeyReach (LinkedIn only), on his word; EmailBison
 * among the notable ones. pipe0 is not a sequencer, so it is not in the
 * lineup: it comes in where the list does.
 *
 * Where his brief and Instantly's pages differ, the page follows the
 * pages, read on 2026-12-13 (the sources at the end):
 * - Provider matching is not Instantly's alone: lemlist's "Email provider
 *   matchmaker" does the same.
 * - Instantly has no LinkedIn steps of its own: its automations pass leads
 *   to HeyReach, Expandi and others.
 * - Instantly's Lead Finder Agent "keeps a campaign topped up with fresh
 *   leads" from its own database (July 2026), so the page doesn't say it
 *   can't refill a campaign.
 * - No acquisition by Instantly is on its own pages; lemlist bought Claap
 *   in October 2025.
 * Also from its pages: unlimited email accounts and warmup on every plan,
 * inbox rotation, a lead database with a work email waterfall, a CRM from
 * Hypergrowth, API and MCP. CRM sync: a HubSpot connector, Automations that
 * create or update contacts, companies and records, and OutboundSync for
 * logging activity to HubSpot and Salesforce; no page names custom objects.
 * Florian, from demos (2026-12-13): the sync dictates a data model, and
 * custom objects in a CRM are hard to reach. Hypergrowth $107 a month (125,000 emails,
 * 25,000 contacts). SOC 2 Type I and Type II on its trust center. Founded
 * 2021 by Raul Kaevand and Nils Schneider, bootstrapped, fully remote.
 *
 * The "stale" chapter states no rate of job changes: Florian's 20% in
 * three months waits on a source.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/instantly";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "4 Best Instantly Alternatives in 2026 (Features and Prices)";
const description =
  "Four alternatives to Instantly (instantly.ai): lemlist, Amplemarket, Nooks and HeyReach. How they differ, how to keep lists fresh and what a month costs.";

/* ---- Where Instantly is hard to beat ---------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Unlimited inboxes",
    what: "Connect and warm up as many email accounts as you need.",
    icon: <Letters />,
  },
  {
    name: "One price per team",
    what: "Priced per workspace, not per user.",
    icon: <Bars />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "LinkedIn",
    what: "LinkedIn steps need a second tool.",
    icon: <People />,
  },
  {
    name: "Lead data",
    what: "Leads come from its own database, to fill campaigns.",
    icon: <Lens />,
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
  { label: "Instantly", href: "https://instantly.ai" },
  { label: "Instantly pricing", href: "https://instantly.ai/pricing" },
  {
    label: "Instantly ESP matching",
    href: "https://help.instantly.ai/en/articles/7044069-email-service-providers-matching",
  },
  {
    label: "Instantly LinkedIn automations",
    href: "https://help.instantly.ai/en/articles/12838955-automations",
  },
  {
    label: "Instantly Lead Finder Agent",
    href: "https://feedback.instantly.ai/changelog/robot-new-never-run-out-of-leads-again",
  },
  { label: "Instantly MCP", href: "https://developer.instantly.ai/mcp/introduction" },
  { label: "Instantly trust center", href: "https://trust.instantly.ai/" },
  { label: "Instantly company", href: "https://instantly.ai/llms.txt" },
  {
    label: "Instantly HubSpot automations",
    href: "https://help.instantly.ai/en/articles/13342530-hubspot-integration-in-automations",
  },
  {
    label: "Instantly CRM sync via OutboundSync",
    href: "https://help.instantly.ai/en/articles/10536090-salesforce-and-hubspot-integration-via-outboundsync",
  },
  { label: "lemlist pricing", href: "https://www.lemlist.com/pricing" },
  {
    label: "lemlist provider matching",
    href: "https://help.lemlist.com/en/articles/12750538-use-matching-esp-to-improve-deliverability-in-lemlist",
  },
  { label: "lemlist trust center", href: "https://trust.lemlist.com/" },
  { label: "Amplemarket pricing", href: "https://www.amplemarket.com/pricing" },
  { label: "Amplemarket trust center", href: "https://trust.amplemarket.com/" },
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
    q: "What is the closest alternative to Instantly?",
    a: "lemlist. Both send email sequences from many inboxes with warmup, rotation and provider matching, and both sell leads from their own database. lemlist adds LinkedIn, WhatsApp and calls to the same sequence.",
  },
  {
    q: "Does Instantly do LinkedIn outreach?",
    a: "Not on its own. Instantly's automations pass leads to LinkedIn tools such as HeyReach, which run the LinkedIn steps.",
  },
  {
    q: "Does Instantly match email providers?",
    a: "Yes. ESP matching sends from accounts on the recipient's own email provider, Google to Google and Microsoft to Microsoft. lemlist has the same feature.",
  },
  {
    q: "What does Instantly cost?",
    a: "For one rep writing to 3,000 new contacts a month, Instantly costs $107 a month. lemlist costs $109 with LinkedIn included, HeyReach $79 for one LinkedIn account, and Amplemarket $600 for two users, billed yearly. Nooks prices on request.",
  },
  {
    q: "How do I keep an Instantly campaign's list fresh?",
    a: "Pull small lists as the campaign runs instead of one big list at the start. Instantly's Lead Finder Agent refills a campaign from Instantly's own database. pipe0 searches for more people only when a campaign runs low, finds their emails through waterfalls and enrolls them in Instantly.",
  },
  {
    q: "Is Instantly open source?",
    a: "No. Instantly publishes no source code, and neither do lemlist, Amplemarket, Nooks or HeyReach.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/instantly")({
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
          name: "Instantly",
          url: "https://instantly.ai",
        },
        mentions: [
          { "@type": "Thing", name: "lemlist", url: "https://www.lemlist.com" },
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
          { name: "Instantly alternatives" },
        ]),
      ),
    ],
  }),
  component: InstantlyAlternatives,
});

function InstantlyAlternatives() {
  return (
    <>
      {/* ===== What Instantly is, and the four alternatives ===== */}
      <PageHero
        art={
          // Instantly balancing a block for each alternative.
          <HeroClip
            poster="/media/website/illustrations/alternatives-instantly.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Instantly alternatives."
        lede={
          <>
            <Site href="https://instantly.ai">Instantly</Site> is a cold email
            tool. Use it to send email sequences at scale from many inboxes,
            with warmup that keeps them out of spam. It also sells leads from
            its own database. LinkedIn steps run through partner tools.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="lemlist" site="https://www.lemlist.com" tag="All channels">
            A sales engagement tool that mixes email, LinkedIn, WhatsApp and
            calls in one sequence, with a lead database built in.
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
            LinkedIn outreach from many accounts at one price. It works with
            Instantly for the email steps.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Instantly alternatives." />

        <Chapter
          n={1}
          title="Instantly and lemlist are close to feature parity."
          lede="Both send sequences from many inboxes, warm them up and rotate between them. Both send from the same email provider as the recipient's, sell leads from their own database, and connect to your CRM through an API and an MCP server. The difference is channels. Instantly sends email and passes LinkedIn steps to partner tools. lemlist runs email, LinkedIn, WhatsApp and calls in one sequence."
          seconds={6}
          figure={Sends}
          shows="Three rows, a sequence each, its steps joined in order: a square for an email, a circle for a LinkedIn step, a triangle for a call. Instantly's: four emails. lemlist's: email, LinkedIn, email, call, LinkedIn. HeyReach's: four LinkedIn steps."
        >
          <Said named by="lemlist">
            Email, LinkedIn, WhatsApp and calls in one sequence, with branches
            on what each person does.
          </Said>
          <Said named by="Amplemarket">
            Email, LinkedIn steps through its browser extension, calls,
            WhatsApp and SMS.
          </Said>
          <Said named by="Nooks">
            Calls first: a parallel dialer, with email, SMS and social tasks.
          </Said>
          <Said named by="HeyReach">
            LinkedIn only, from up to 300 accounts. The email steps run in
            Instantly, Smartlead or EmailBison.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="A big list goes stale before an Instantly campaign ends."
          lede="A campaign runs for weeks or months. If you build the whole list on day one, some people on it change jobs before your email reaches them. Small lists, pulled as you go, stay current. Instantly's Lead Finder Agent refills a campaign from Instantly's own lead database."
          seconds={8}
          figure={Fresh}
          shows="Two rows, three months of a campaign from left to right, and ten people written to along it. The usual way: one list built at the start; three of the people written to late have changed jobs, and their dots turn red. pipe0's: a small list pulled every two weeks, each written to while it is new; none turns red."
        >
          <Said named by="lemlist">
            Keeps importing people from a CRM filter, or from signals such as
            job changes.
          </Said>
          <Said named by="pipe0">
            Searches for more people only when fewer than two days&apos; worth
            are waiting, and each search picks up where the last one stopped.
            It checks every email and enrolls the people in Instantly, lemlist
            or Amplemarket. A step can also check that each person still works
            at the company.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="Instantly is built to send, not to manage your data."
          lede="Instantly's lead database and email finder are there to fill its campaigns. It syncs with HubSpot and Salesforce, but on its own data model: contacts, companies and their activity. Sending data to a custom object in your CRM is hard."
          seconds={8}
          figure={Levels}
          shows="Three rows. Instantly's and lemlist's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="lemlist">
            Built to send too. Its lead database and enrichment fill its
            campaigns, and its CRM sync follows its own data model.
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
          title="On Instantly, one rep's month costs $107."
          lede="We looked at one rep writing to 3,000 new contacts a month, with their emails already found. On Instantly that costs $107 a month, for email. LinkedIn steps need a second tool, such as HeyReach at $79."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $107 on Instantly, $109 on lemlist, $79 on HeyReach and $600 on Amplemarket."
        >
          <Said named by="lemlist">$109 a month, LinkedIn included.</Said>
          <Said named by="Amplemarket">
            $600 a month for two users, billed yearly, with its contact data.
          </Said>
          <Said named by="Nooks">Priced on request.</Said>
          <Said named by="HeyReach">$79 a month for one LinkedIn account.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="Instantly is closed source, with a SOC 2 report."
          lede="Raul Kaevand and Nils Schneider started Instantly in 2021, with no outside funding, and the team works fully remote. It publishes no source code, and its trust center lists SOC 2 Type I and Type II reports."
          seconds={5}
          figure={Audits}
          shows="Four reports side by side. An auditor's seal comes down on Instantly's, lemlist's and Amplemarket's; HeyReach's has none."
        >
          <Said named by="lemlist">
            SOC 2 Type II, with its data stored on servers in France.
          </Said>
          <Said named by="Amplemarket">SOC 2 Type II.</Said>
          <Said named by="Nooks">SOC 2 Type II and ISO 27001.</Said>
          <Said named by="HeyReach">
            States that it holds no SOC 2 or ISO 27001 certification.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Instantly is hard to beat." />
        <Ahead them="Instantly" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Instantly" says="no" features={bets} />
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
            to="/blog/$slug"
            params={{ slug: "what-is-waterfall-enrichment" }}
            className={textLink.primary}
          >
            What is waterfall enrichment?
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "amplemarket" }}
            className={textLink.primary}
          >
            Amplemarket review
          </Link>
          <Link to="/alternatives/lemlist" className={textLink.primary}>
            lemlist alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
