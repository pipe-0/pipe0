import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Homes,
  Levels,
  Prices,
  Says,
  Sent,
  Ways,
} from "@/components/features/alternatives/bouncer-story";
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
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: Bouncer.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: bouncer-story.tsx) is the ZeroBounce page's,
 * told from Bouncer's side: its own case is clear answers on catch-all
 * work domains at a lower price, with data kept in the EU, so it opens
 * there. The test chapter shows what you would send after a check (the
 * one fake Bouncer passed), not the same bars as the ZeroBounce page.
 * Compared with ZeroBounce (no fake passed) and LeadMagic (the most
 * accurate). pipe0 puts several verifiers behind one interface:
 * ZeroBounce and MillionVerifier (Florian, 2026-12-13), and nothing else.
 *
 * The first chapter is the overview (his edit of 2026-12-13): what Bouncer
 * is and offers (an app for lists, an API, integrations, catch-all checks,
 * a toxicity check and a deliverability kit, from usebouncer.com that day)
 * and how the others compare, before the story zooms in on catch-all
 * domains.
 *
 * From the vendors' own pages, read on 2026-12-13 (the sources at the
 * end):
 * - Bouncer: "An easy-to-use SaaS application that allows you to quickly
 *   verify mailing lists"; 10,000 checks $60; "Email verification credits
 *   never expire"; unknowns and duplicates free; "Your data are stored
 *   only in EU AWS data centres"; founded 2017, CEO Radek Kaczynski,
 *   footer "Made with ❤ in Wroclaw". No SOC 2 or ISO 27001 on the pages
 *   read; its security URL is a 404.
 * - Catch-all, from its docs (read for the review on 2026-12-01): Bouncer
 *   "treats catch-all email servers as an attribute"; a registered
 *   address is "marked as deliverable, even within a catch-all domain".
 * - ZeroBounce and LeadMagic: as on the ZeroBounce page.
 *
 * Our numbers: brain/positioning/evidence.md, section G (run 245c). Sent
 * to only the addresses called valid, of the 50 real: Emailable 36 and 1
 * fake, ZeroBounce 47 and none, Bouncer 47 and 1, LeadMagic 49 and none.
 * Bouncer flagged 17 of 30 real work addresses accept-all and still
 * confirmed 16 of them.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/bouncer";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Bouncer Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to the Bouncer email verifier (usebouncer.com): ZeroBounce, LeadMagic and pipe0. Our test of 100 known addresses and what a month costs.";

/* ---- Where Bouncer is hard to beat ------------------------------------ */

const ahead: AheadFeature[] = [
  {
    name: "Price",
    what: "10,000 checks for $60, in credits that never expire.",
    icon: <Bars />,
  },
  {
    name: "Data in the EU",
    what: "Your data is stored only in EU data centres.",
    icon: <Shield />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Fakes passed",
    what: "It passed one fake address as valid in our test.",
    icon: <Lens />,
  },
  {
    name: "Compliance",
    what: "ZeroBounce holds SOC 2 Type 2 and ISO 27001.",
    icon: <Shield />,
  },
  {
    name: "Workflows",
    what: "It checks your lists, but runs no jobs across your tools.",
    icon: <Drum />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "MillionVerifier",
    site: "https://www.millionverifier.com",
    what: "A low-cost verifier whose credits never expire. On work domains it often answers catch-all.",
    review: "millionverifier",
  },
  {
    name: "Emailable",
    site: "https://emailable.com",
    what: "A verifier for bulk lists, single addresses and developers, with credits that never expire.",
    review: "emailable",
  },
  {
    name: "Hunter",
    site: "https://hunter.io",
    what: "An email finder with a verifier built in.",
    review: "hunter",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "Bouncer", href: "https://www.usebouncer.com" },
  { label: "Bouncer pricing", href: "https://www.usebouncer.com/pricing/" },
  { label: "Bouncer and GDPR", href: "https://www.usebouncer.com/gdpr/" },
  { label: "Bouncer about", href: "https://www.usebouncer.com/about-us/" },
  {
    label: "Bouncer catch-all verification",
    href: "https://www.usebouncer.com/catch-all-email-verification/",
  },
  { label: "ZeroBounce pricing", href: "https://www.zerobounce.net/pricing" },
  { label: "ZeroBounce trust", href: "https://www.zerobounce.net/trust" },
  {
    label: "LeadMagic email validation",
    href: "https://leadmagic.io/product/email-validation",
  },
  { label: "LeadMagic security", href: "https://leadmagic.io/company/security" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Bouncer?",
    a: "ZeroBounce. It gives clear answers on catch-all work domains too, and it passed no fake address as valid in our test. It costs $99 a month for 10,000 checks, where Bouncer costs $60.",
  },
  {
    q: "Is Bouncer accurate?",
    a: "Yes. We checked 100 addresses whose answer we knew, and Bouncer got 93 right. Only LeadMagic and ZeroBounce did better. It passed one fake address as valid.",
  },
  {
    q: "What does Bouncer cost?",
    a: "10,000 checks cost $60, in credits that never expire. Unknown results and duplicates are free. ZeroBounce and LeadMagic cost $99 a month for the same 10,000 checks.",
  },
  {
    q: "Is Bouncer GDPR compliant?",
    a: "Bouncer stores your data only in EU data centres on AWS and offers a data processing agreement. Its pages name no SOC 2 report; ZeroBounce holds SOC 2 Type 2 and ISO 27001.",
  },
  {
    q: "Does Bouncer handle catch-all domains?",
    a: "Yes. In our test it flagged 17 of 30 real work addresses as accept-all and still confirmed 16 of them. Budget verifiers answered catch-all for most of those.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/bouncer")({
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
          name: "Bouncer",
          url: "https://www.usebouncer.com",
        },
        mentions: [
          {
            "@type": "Thing",
            name: "ZeroBounce",
            url: "https://www.zerobounce.net",
          },
          { "@type": "Thing", name: "LeadMagic", url: "https://leadmagic.io" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Bouncer alternatives" },
        ]),
      ),
    ],
  }),
  component: BouncerAlternatives,
});

function BouncerAlternatives() {
  return (
    <>
      {/* ===== What Bouncer is, and the three alternatives ===== */}
      <PageHero
        art={
          // Bouncer balancing a block for each alternative: ZeroBounce and LeadMagic on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-bouncer.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Bouncer alternatives."
        lede={
          <>
            <Site href="https://www.usebouncer.com">Bouncer</Site> is an email
            verification tool. Marketing and sales teams use it to check that
            an address exists before they send to it, so their emails
            don&apos;t bounce. You upload a list, connect a tool or call its
            API.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A GTM orchestrator for data enrichment and automation. It puts
            several email verifiers behind one interface: ZeroBounce and
            MillionVerifier.
          </Alternative>
          <Alternative
            tool="ZeroBounce"
            site="https://www.zerobounce.net"
            tag="No fakes passed"
          >
            An email verifier with SOC 2 and ISO 27001. It was the fastest we
            tested.
          </Alternative>
          <Alternative
            tool="LeadMagic"
            site="https://leadmagic.io"
            tag="Most accurate"
          >
            A B2B data platform with an email verifier. It charges only for
            clear answers; an unknown result is free.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Bouncer alternatives." />

        <Chapter
          n={1}
          title="Bouncer checks an address before you send to it."
          lede="Bouncer is an email verifier. You upload a list in its app, connect it to your CRM or email tool, or check one address at a time through its API. It answers each address as deliverable, risky, undeliverable or unknown, including addresses on catch-all domains. Around the check, it offers a toxicity check and a deliverability kit. ZeroBounce and LeadMagic offer the same ways in; they differ in accuracy, price and what comes around the check."
          seconds={7}
          figure={Ways}
          shows="Bouncer's mark beside two ways in: a list in a browser window and a terminal for single addresses. Addresses go from both to one check against the mail server, and the answers land in a row: three valid, two invalid and one left open."
        >
          <Said named by="ZeroBounce">
            The same ways in, with deliverability tools around them: email
            warmup, inbox placement tests and blacklist monitoring.
          </Said>
          <Said named by="LeadMagic">
            The same ways in, inside a B2B data platform that also finds
            emails and mobile numbers.
          </Said>
          <Said named by="pipe0">
            Puts several verifiers behind one interface: ZeroBounce and
            MillionVerifier. You run them in a sheet (visually), through its
            API or from an AI agent.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="On catch-all domains, Bouncer still gives a clear answer."
          lede="A verifier asks the address's mail server whether the mailbox exists. Many company domains are catch-all: their server says yes to every address. Many verifiers stop there and answer 'catch-all'. Bouncer notes that the domain is catch-all and still says whether the address exists. In our test it did that for 16 of 17 such addresses."
          seconds={7}
          figure={Says}
          shows="Two rows, each a list of six addresses checked against a mail server. Emailable's: one valid, two invalid and three left open as catch-all. Bouncer's: three valid and three invalid, every address answered."
        >
          <Said named by="ZeroBounce">
            Gives a clear answer on most of them too.
          </Said>
          <Said named by="LeadMagic">
            Gives a clear answer on most of them, and charges only for clear
            answers.
          </Said>
          <Said named by="pipe0">
            Lets you pick the verifier for each job: ZeroBounce for clear
            answers on catch-all domains, MillionVerifier for a lower price.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="Bouncer is nearly as accurate as the best, for less."
          lede="We checked 100 addresses whose answer we knew: 50 real and 50 fake. If you send only to the addresses Bouncer calls valid, you reach 47 of the 50 real people, and one fake address bounces. ZeroBounce reaches 47 with no bounce, and LeadMagic 49."
          seconds={6}
          figure={Sent}
          shows="Four bars against the 50 real addresses of our test, for the addresses each verifier called valid, with the fakes among them in red: 36 and one fake for Emailable, 47 for ZeroBounce, 47 and one fake for Bouncer, 49 for LeadMagic."
        >
          <Said named by="ZeroBounce">
            47 of the 50 real addresses, and no fake.
          </Said>
          <Said named by="LeadMagic">
            49 of the 50 real addresses, and no fake. The most accurate of the
            six verifiers we tested.
          </Said>
          <Said named by="pipe0">
            Its answers are those of the verifier you pick: ZeroBounce or
            MillionVerifier.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Bouncer checks your lists, but it doesn't run your workflow."
          lede="Bouncer cleans the lists you upload, and its integrations check the contacts in your CRM and email tools. It's not an orchestrator, though. Finding the people, and deciding where each one goes after the check, happens somewhere else."
          seconds={8}
          figure={Levels}
          shows="Three rows. Bouncer's, and ZeroBounce's and LeadMagic's: a check goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="ZeroBounce">
            A verifier too, with an API for your forms and CRM.
          </Said>
          <Said named by="LeadMagic">
            Also finds emails and phone numbers through its API, a lookup at a
            time.
          </Said>
          <Said named by="pipe0">
            A GTM orchestrator. A sheet finds people, gets their emails, checks
            each one with ZeroBounce or MillionVerifier and sends only the valid ones to your CRM
            or sequencer, on a schedule.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="On Bouncer, 10,000 checks cost $60."
          lede="We looked at 10,000 checks a month. On Bouncer they cost $60, in credits that never expire. Unknown results and duplicates are free."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $60 on Bouncer, $99 on ZeroBounce, $99 on LeadMagic and $98 on pipe0."
        >
          <Said named by="ZeroBounce">
            $99 a month. A catch-all result costs a credit.
          </Said>
          <Said named by="LeadMagic">
            $99 a month, with credits left for other lookups. An unknown result
            is free.
          </Said>
          <Said named by="pipe0">
            $98 a month with ZeroBounce&apos;s check, or $49 with
            MillionVerifier&apos;s.
          </Said>
        </Chapter>

        <Chapter
          n={6}
          title="Bouncer works from Poland and keeps your data in the EU."
          lede="Bouncer was founded in 2017. Radek Kaczynski leads it from Wroclaw, and it stores your data only in EU data centres on AWS. It publishes no source code."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Bouncer in Wroclaw, ZeroBounce in Las Vegas and pipe0 in Zurich."
        >
          <Said named by="ZeroBounce">
            Based in Las Vegas, with data centres in Frankfurt and New York.
            SOC 2 Type 2 and ISO 27001.
          </Said>
          <Said named by="LeadMagic">
            States that it holds no SOC 2 report or ISO 27001 certification.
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
        <SectionHead title="Where Bouncer is hard to beat." />
        <Ahead them="Bouncer" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Bouncer" says="no" features={bets} />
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
            params={{ slug: "best-email-verification-tools" }}
            className={textLink.primary}
          >
            Best email verification tools: six tested
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "leadmagic-email-validation-benchmark" }}
            className={textLink.primary}
          >
            LeadMagic&apos;s email validation beat ZeroBounce
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "bouncer" }}
            className={textLink.primary}
          >
            Bouncer review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "zerobounce" }}
            className={textLink.primary}
          >
            ZeroBounce review
          </Link>
          <Link to="/alternatives/zerobounce" className={textLink.primary}>
            ZeroBounce alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
