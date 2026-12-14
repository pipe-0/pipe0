import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Fresh,
  Homes,
  Levels,
  Prices,
  Sends,
  Sources as Asked,
} from "@/components/features/alternatives/amplemarket-story";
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
  Handset,
  Lens,
  Letters,
  Packed,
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
 * Alternatives page: Amplemarket.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: amplemarket-story.tsx) starts with the general:
 * what Amplemarket is and offers, and how the other sequencers compare.
 * Then Florian's points (2026-12-13): its contact data is much better than
 * lemlist's and Instantly's, but behind tools that focus on data (Surfe,
 * FullEnrich, ContactOut) and orchestrators like pipe0; like other
 * sequencers it has no progressive search, so a big list goes stale while
 * the sequence runs; its CRM sync struggles with custom objects. Then the
 * price and the company. Most teams use it for the sequencer and the
 * dialer, some for signals (his word).
 *
 * The data verdict is his and carries no number: pipe0 buys Amplemarket's
 * data, and the page prints no benchmark figure for it.
 *
 * Custom objects: his claim, from demos. Its Salesforce FAQ answers "Does
 * Amplemarket map to custom objects in Salesforce?" with "Yes! You would
 * decide these in your mappings", while its mapping guide lists Leads,
 * Contacts and Accounts. Its HubSpot guide maps Contacts and Companies and
 * asks for contacts, companies and deals scopes, with none for custom
 * objects. So the page says custom objects are hard to make work.
 *
 * From Amplemarket's own pages, read on 2026-12-13 (the sources at the
 * end):
 * - "an all-in-one sales platform with AI agents built in": verified B2B
 *   data, buying signals, multichannel sequences (email, calls, social,
 *   WhatsApp, iMessage/SMS), a parallel dialer (up to 5 lines),
 *   deliverability tools (warmup, domain health), workflows, an MCP
 *   server and an API.
 * - Native two-way sync with Salesforce and HubSpot; activity logged on
 *   the lead or contact; exclusion lists from the CRM.
 * - Warmup: 2 to 4 new conversations a weekday on a 12-week plan.
 * - Duo Copilot: agents that watch signals and bring reps people every
 *   day.
 * - Startup $600 a month on an annual term, 2 users included; Growth and
 *   Elite custom-priced.
 * - Founded 2019, San Francisco; founders João Batalha (CEO), Luís Batalha
 *   (CPO), Mica Oliveira (CRO); $12M seed and Series A (April 2022); SOC 2
 *   Type II.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/amplemarket";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "4 Best Amplemarket Alternatives in 2026 (Data and Prices)";
const description =
  "Four alternatives to Amplemarket (amplemarket.com): pipe0, lemlist, Instantly and Nooks. Its data next to theirs, fresh lists, CRM sync and price.";

/* ---- Where Amplemarket is hard to beat -------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Dialer",
    what: "Calls up to five numbers at once, and puts the rep through only when a person answers.",
    icon: <Handset />,
  },
  {
    name: "All in one",
    what: "Contact data, sequences, a dialer and signals in one place.",
    icon: <Packed />,
  },
  {
    name: "Deliverability",
    what: "Warmup and health checks for every mailbox and domain.",
    icon: <Letters />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Data",
    what: "Tools that focus on contact data find more emails and phone numbers.",
    icon: <Lens />,
  },
  {
    name: "Fresh lists",
    what: "A big list goes stale while the sequence runs.",
    icon: <Clock />,
  },
  {
    name: "Custom objects",
    what: "Its CRM sync struggles with custom objects.",
    icon: <Tiles />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "Apollo",
    site: "https://www.apollo.io",
    what: "A sales platform with its own contact database, sequences and a dialer.",
    review: "apollo",
  },
  {
    name: "Outreach",
    site: "https://www.outreach.io",
    what: "A sales engagement platform for large sales teams, with sequences, calls and deal tracking.",
  },
  {
    name: "Salesloft",
    site: "https://www.salesloft.com",
    what: "A sales engagement platform with cadences, a dialer and conversation recording.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "Amplemarket", href: "https://www.amplemarket.com" },
  { label: "Amplemarket overview", href: "https://www.amplemarket.com/llms.txt" },
  { label: "Amplemarket pricing", href: "https://www.amplemarket.com/pricing" },
  { label: "Amplemarket dialer", href: "https://www.amplemarket.com/dialer" },
  {
    label: "Amplemarket email warmup",
    href: "https://knowledge.amplemarket.com/articles/7743417186-about-email-warmup",
  },
  {
    label: "Amplemarket HubSpot integration",
    href: "https://knowledge.amplemarket.com/articles/8661663156-integrating-with-hubspot",
  },
  {
    label: "Amplemarket Salesforce integration",
    href: "https://knowledge.amplemarket.com/articles/2232810312-salesforce-integration-guide",
  },
  {
    label: "Amplemarket Salesforce FAQ",
    href: "https://knowledge.amplemarket.com/articles/6961682497-salesforce-faq",
  },
  { label: "Amplemarket trust center", href: "https://trust.amplemarket.com/" },
  { label: "Amplemarket funding", href: "https://www.amplemarket.com/funding" },
  { label: "lemlist pricing", href: "https://www.lemlist.com/pricing" },
  { label: "lemlist trust center", href: "https://trust.lemlist.com/" },
  { label: "Instantly pricing", href: "https://instantly.ai/pricing" },
  { label: "Instantly trust center", href: "https://trust.instantly.ai/" },
  { label: "Nooks pricing", href: "https://www.nooks.ai/pricing" },
  { label: "Nooks trust center", href: "https://trust.nooks.ai/" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Amplemarket?",
    a: "lemlist, if you want email and LinkedIn in one sequence. Instantly, if you send cold email at volume. Nooks, if the dialer is what your team uses most. pipe0, for the contact data: it finds and checks the emails and phone numbers, then enrolls the people in your sequencer.",
  },
  {
    q: "Does Amplemarket have its own contact data?",
    a: "Yes. Amplemarket comes with its own database of work emails, phone numbers and company data. It is much better than the data built into lemlist or Instantly. Tools that focus on contact data, such as Surfe, FullEnrich and pipe0, find more.",
  },
  {
    q: "What does Amplemarket cost?",
    a: "Amplemarket's Startup plan costs $600 a month on an annual term, for two users, with its data included. Larger plans are priced on request. For one rep writing to 3,000 new contacts a month, lemlist costs $109 and Instantly $107; finding and checking those 3,000 work emails costs $49 on pipe0.",
  },
  {
    q: "Does Amplemarket sync with HubSpot and Salesforce?",
    a: "Yes, both ways. It syncs leads, contacts and accounts, logs calls, emails and LinkedIn steps on them, and builds exclusion lists from your CRM. Custom objects are hard to make work.",
  },
  {
    q: "Is Amplemarket SOC 2 compliant?",
    a: "Yes. Amplemarket holds a SOC 2 Type II report.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/amplemarket")({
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
          name: "Amplemarket",
          url: "https://www.amplemarket.com",
        },
        mentions: [
          { "@type": "Thing", name: "pipe0", url: "https://pipe0.com" },
          { "@type": "Thing", name: "lemlist", url: "https://www.lemlist.com" },
          { "@type": "Thing", name: "Instantly", url: "https://instantly.ai" },
          { "@type": "Thing", name: "Nooks", url: "https://www.nooks.ai" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Amplemarket alternatives" },
        ]),
      ),
    ],
  }),
  component: AmplemarketAlternatives,
});

function AmplemarketAlternatives() {
  return (
    <>
      {/* ===== What Amplemarket is, and the four alternatives ===== */}
      <PageHero
        art={
          // Amplemarket balancing a block for each alternative.
          <HeroClip
            poster="/media/website/illustrations/alternatives-amplemarket.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Amplemarket alternatives."
        lede={
          <>
            <Site href="https://www.amplemarket.com">Amplemarket</Site> is a
            sales platform. Use it to find contacts, reach them in sequences of
            emails, LinkedIn steps and calls, and call them from its dialer.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A GTM orchestrator for data enrichment and automation. Its{" "}
            <Term is="waterfall">waterfalls</Term> ask many data providers in
            turn, then enroll the people in your sequencer.
          </Alternative>
          <Alternative
            tool="lemlist"
            site="https://www.lemlist.com"
            tag="Every channel"
          >
            A sales engagement tool for sequences that mix email, LinkedIn,
            WhatsApp and calls, priced per user.
          </Alternative>
          <Alternative tool="Instantly" site="https://instantly.ai" tag="Email at scale">
            A cold email tool for sending from unlimited inboxes, priced per
            workspace. LinkedIn steps run through partner tools.
          </Alternative>
          <Alternative tool="Nooks" site="https://www.nooks.ai" tag="Calls first">
            A sales platform built around a parallel dialer, with sequences for
            email, SMS and social tasks.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Amplemarket alternatives." />

        <Chapter
          n={1}
          title="Amplemarket is a sales platform for sequences and calls."
          lede="Amplemarket brings its own contact data, sequences that mix email and LinkedIn steps with calls, and a dialer that calls up to five numbers at once. Around them sit email warmup, buying signals and a two-way sync with Salesforce and HubSpot. Most teams use it for the sequencer and the dialer, and some for its signals. lemlist and Instantly are sequencers too, and Nooks is built around a dialer."
          seconds={6}
          figure={Sends}
          shows="Three rows, a sequence each, its steps joined in order: a square for an email, a circle for a LinkedIn step, a triangle for a call. Amplemarket's: email, LinkedIn, call, email, call. lemlist's: email, LinkedIn, LinkedIn, email, call, LinkedIn. Instantly's: four emails."
        >
          <Said named by="lemlist">
            Email, LinkedIn, WhatsApp and call steps in one sequence, with
            warmup and a lead database of its own.
          </Said>
          <Said named by="Instantly">
            Email only, from unlimited inboxes, with warmup. LinkedIn steps run
            through partner tools such as HeyReach.
          </Said>
          <Said named by="Nooks">
            Calls first: a parallel dialer, with email, SMS and social tasks.
          </Said>
          <Said named by="pipe0">
            Neither a sequencer nor a dialer. It finds and enriches the people,
            then enrolls them in Amplemarket, lemlist or Instantly.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Amplemarket has better data than other sequencers."
          lede="Amplemarket answers from its own database of work emails, phone numbers and company data. That data is much better than what comes with lemlist or Instantly. Tools that focus on contact data still find more: contact finders such as Surfe and ContactOut, waterfalls such as FullEnrich, which ask many providers in turn, and orchestrators such as pipe0."
          seconds={8}
          figure={Asked}
          shows="Two rows, the same five people looked up in each. Amplemarket's: one database answers, and the people it does not have turn red. pipe0's: three sources asked in turn, and a person the first does not have goes on to the next."
        >
          <Said named by="lemlist">
            A lead database and an email waterfall, there to fill its
            campaigns.
          </Said>
          <Said named by="Instantly">
            A lead database of its own, there to fill its campaigns.
          </Said>
          <Said named by="pipe0">
            Asks many providers in turn, Amplemarket among them, and checks
            every email before you send.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="A big list goes stale before an Amplemarket sequence ends."
          lede="A sequence runs for weeks. Like other sequencers, Amplemarket takes a list in one go: it has no progressive search that adds people a few at a time as the sequence needs them. If you enroll a large list on day one, some of the people change jobs before your message reaches them. Its signal agents do bring reps new people every day."
          seconds={8}
          figure={Fresh}
          shows="Two rows, three months of a campaign from left to right, and ten people written to along it. The usual way: one list built at the start; three of the people written to late have changed jobs, and their dots turn red. pipe0's: a small list pulled every two weeks, each written to while it is new; none turns red."
        >
          <Said named by="lemlist">
            Can keep importing people from a CRM filter or from signals such as
            job changes.
          </Said>
          <Said named by="Instantly">
            Its Lead Finder Agent refills a campaign from Instantly&apos;s own
            lead database.
          </Said>
          <Said named by="pipe0">
            Searches for more people only when fewer than two days&apos; worth
            are waiting, and each search picks up where the last one stopped.
            It checks every email and enrolls the people in Amplemarket,
            lemlist or Instantly.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Amplemarket syncs with your CRM on its own data model."
          lede="Amplemarket syncs both ways with Salesforce and HubSpot. It pulls your accounts and exclusion lists, pushes leads, contacts and accounts, and logs every email, call and LinkedIn step on them. You map fields onto those records. Making it work with custom objects is hard."
          seconds={8}
          figure={Levels}
          shows="Three rows. Amplemarket's, and lemlist's and Instantly's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="lemlist">
            Syncs contacts, companies and their activity, on lemlist&apos;s
            own data model.
          </Said>
          <Said named by="Instantly">
            Its CRM sync follows its own data model too.
          </Said>
          <Said named by="pipe0">
            A GTM orchestrator for data enrichment and automation. It writes to
            any object in HubSpot, Salesforce or Attio, custom objects
            included.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="Amplemarket costs $600 a month, its data included."
          lede="We looked at one rep writing to 3,000 new contacts a month. Amplemarket's smallest plan costs $600 a month on an annual term, for two users, with the contact data included. A sequencer and a data tool bought apart cost less."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $600 on Amplemarket, $109 on lemlist, $107 on Instantly and $49 on pipe0."
        >
          <Said named by="lemlist">
            $109 a month for one user, LinkedIn steps included.
          </Said>
          <Said named by="Instantly">$107 a month, for email.</Said>
          <Said named by="Nooks">Priced on request.</Said>
          <Said named by="pipe0">
            $49 a month to find and check the 3,000 work emails. With lemlist
            for the sending, the month comes to $158.
          </Said>
        </Chapter>

        <Chapter
          n={6}
          title="Amplemarket works from San Francisco, with SOC 2 Type II."
          lede="João Batalha, Luís Batalha and Mica Oliveira founded Amplemarket in 2019. It works from San Francisco and raised $12 million in a seed and a Series A round in 2022. It holds a SOC 2 Type II report and publishes no source code."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Amplemarket in San Francisco, lemlist in Paris and pipe0 in Zurich."
        >
          <Said named by="lemlist">
            Paris, with a SOC 2 Type II report and its data in France.
          </Said>
          <Said named by="Instantly">
            Fully remote, with SOC 2 Type I and Type II reports.
          </Said>
          <Said named by="Nooks">
            San Francisco, with SOC 2 Type II and ISO 27001.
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
        <SectionHead title="Where Amplemarket is hard to beat." />
        <Ahead them="Amplemarket" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Amplemarket" says="no" features={bets} />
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
            params={{ slug: "amplemarket" }}
            className={textLink.primary}
          >
            Amplemarket review
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "tools-to-make-gtm-teams-faster" }}
            className={textLink.primary}
          >
            6 tools that make GTM teams faster
          </Link>
          <Link to="/alternatives/lemlist" className={textLink.primary}>
            lemlist alternatives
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
