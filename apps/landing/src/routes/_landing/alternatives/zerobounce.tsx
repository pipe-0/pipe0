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
import { Chapter } from "@/components/features/alternatives/story";
import {
  Audits,
  Found,
  Levels,
  Prices,
  Says,
  Ways,
} from "@/components/features/alternatives/zerobounce-story";
import { Said } from "@/components/features/compare/agent-stages";
import {
  Ahead,
  Bars,
  Clock,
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
 * Alternatives page: ZeroBounce.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: zerobounce-story.tsx): what an email verifier
 * does, and where verifiers part ways (catch-all work domains); what our
 * verification test found; where a verifier stops short of an
 * orchestrator; the bill for a job; compliance, where ZeroBounce leads.
 * Compared with LeadMagic (the most accurate in our test) and Bouncer (the
 * lowest price of the accurate ones). pipe0 puts several verifiers behind
 * one interface: ZeroBounce and MillionVerifier (Florian, 2026-12-13), and
 * nothing else. With ZeroBounce its answers are ZeroBounce's.
 *
 * The first chapter is the overview (his edit of 2026-12-13): what
 * ZeroBounce is and offers (an app for lists, an API, integrations,
 * catch-all checks and deliverability tools, from zerobounce.net that day)
 * and how the others compare, before the story zooms in on catch-all
 * domains.
 *
 * From the vendors' own pages, read on 2026-12-13 (the sources at the
 * end):
 * - ZeroBounce: ONE, $99 a month with a minimum of 10,000 credits; one
 *   credit per address; unknown results free. Trust page: SOC 2 Type 2
 *   since 22 March 2022, ISO/IEC 27001:2022, HIPAA readiness with a BAA;
 *   data centres in Frankfurt and New York. About: "Founded in 2017 by
 *   Liviu Tanase in Santa Barbara, California, and headquartered in Las
 *   Vegas, Nevada." Catch-all results are charged (its pricing FAQ, read
 *   for the review on 2026-12-01).
 * - LeadMagic: "0.25 credits per definitive answer. Unknown is free";
 *   Essential $99 a month for 5,000 credits; "We do not hold a SOC 2
 *   report or ISO 27001 certification."
 * - Bouncer: 10,000 checks $60; credits never expire; data "stored only in
 *   EU AWS data centres"; founded 2017, CEO Radek Kaczynski, Wroclaw.
 *
 * Our numbers: brain/positioning/evidence.md, section G (run 245c, 100
 * labelled addresses, 50 real and 50 fake). Work addresses right, of 50:
 * LeadMagic 47, ZeroBounce 46, Bouncer 44, MillionVerifier 16. ZeroBounce
 * passed no fake as valid; its median check took 0.3 seconds, the
 * fastest. pipe0: email:validate:zerobounce, 0.4 credits a check, 0.3
 * with a high-volume slot; person:email:validate:millionverifier, 0.1.
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/zerobounce";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best ZeroBounce Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to ZeroBounce (zerobounce.net): LeadMagic, Bouncer and pipe0. Our test of 100 known addresses, catch-all domains and what a month costs.";

/* ---- Where ZeroBounce is hard to beat --------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Speed",
    what: "The fastest verifier we tested: 0.3 seconds a check.",
    icon: <Clock />,
  },
  {
    name: "Compliance",
    what: "SOC 2 Type 2, ISO 27001 and HIPAA readiness.",
    icon: <Shield />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Price",
    what: "10,000 checks cost $99 a month; Bouncer charges $60.",
    icon: <Bars />,
  },
  {
    name: "Catch-all",
    what: "A catch-all result costs a credit, like a clear answer.",
    icon: <Lens />,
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
  { label: "ZeroBounce", href: "https://www.zerobounce.net" },
  { label: "ZeroBounce pricing", href: "https://www.zerobounce.net/pricing" },
  { label: "ZeroBounce trust", href: "https://www.zerobounce.net/trust" },
  { label: "ZeroBounce about", href: "https://www.zerobounce.net/about" },
  {
    label: "ZeroBounce status codes",
    href: "https://www.zerobounce.net/docs/email-validation-api-quickstart/status-codes-v2",
  },
  {
    label: "LeadMagic email validation",
    href: "https://leadmagic.io/product/email-validation",
  },
  { label: "LeadMagic security", href: "https://leadmagic.io/company/security" },
  { label: "Bouncer pricing", href: "https://www.usebouncer.com/pricing/" },
  { label: "Bouncer and GDPR", href: "https://www.usebouncer.com/gdpr/" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to ZeroBounce?",
    a: "Bouncer. It was nearly as accurate in our test, gives clear answers on catch-all work domains, and costs $60 for 10,000 checks. LeadMagic was the most accurate verifier we tested and charges only for clear answers.",
  },
  {
    q: "Is ZeroBounce accurate?",
    a: "Yes. We checked 100 addresses whose answer we knew. ZeroBounce got 96 right and passed no fake address as valid. Only LeadMagic did better, with 97.",
  },
  {
    q: "What does ZeroBounce cost?",
    a: "For 10,000 checks a month, ZeroBounce ONE costs $99 a month. Bouncer costs $60 for the same 10,000 checks, and LeadMagic $99 a month. ZeroBounce charges for catch-all results; LeadMagic charges only for clear answers.",
  },
  {
    q: "What is a catch-all email address?",
    a: "An address on a domain whose mail server accepts mail for every address, whether the mailbox exists or not. Many company domains work this way, so a verifier can't simply ask the server. ZeroBounce, Bouncer and LeadMagic gave clear answers on most of them in our test.",
  },
  {
    q: "Is ZeroBounce SOC 2 compliant?",
    a: "ZeroBounce has been audited for SOC 2 Type 2 since 2022 and holds ISO 27001. It also offers HIPAA readiness with a business associate agreement.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/zerobounce")({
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
          name: "ZeroBounce",
          url: "https://www.zerobounce.net",
        },
        mentions: [
          { "@type": "Thing", name: "LeadMagic", url: "https://leadmagic.io" },
          {
            "@type": "Thing",
            name: "Bouncer",
            url: "https://www.usebouncer.com",
          },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "ZeroBounce alternatives" },
        ]),
      ),
    ],
  }),
  component: ZeroBounceAlternatives,
});

function ZeroBounceAlternatives() {
  return (
    <>
      {/* ===== What ZeroBounce is, and the three alternatives ===== */}
      <PageHero
        art={
          // ZeroBounce balancing a block for each alternative: LeadMagic and Bouncer on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-zerobounce.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="ZeroBounce alternatives."
        lede={
          <>
            <Site href="https://www.zerobounce.net">ZeroBounce</Site> is an
            email verification tool. Sales and marketing teams use it to check
            that an address exists before they send to it, so their emails
            don&apos;t bounce. You upload a list or call its API, and it says
            whether each address is valid.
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
            tool="LeadMagic"
            site="https://leadmagic.io"
            tag="Most accurate"
          >
            A B2B data platform with an email verifier. It charges only for
            clear answers; an unknown result is free.
          </Alternative>
          <Alternative
            tool="Bouncer"
            site="https://www.usebouncer.com"
            tag="Lower price"
          >
            An email verifier that keeps your data in the EU. Its credits
            never expire.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about ZeroBounce alternatives." />

        <Chapter
          n={1}
          title="ZeroBounce checks an address before you send to it."
          lede="ZeroBounce is an email verifier. You upload a list in its app, connect it to your CRM or email tool, or check one address at a time through its API. It answers each address as valid, invalid, catch-all or unknown. Around the check, it offers email warmup, inbox placement tests, blacklist monitoring and an email finder. LeadMagic and Bouncer offer the same ways in; they differ in accuracy, price and what comes around the check."
          seconds={7}
          figure={Ways}
          shows="ZeroBounce's mark beside two ways in: a list in a browser window and a terminal for single addresses. Addresses go from both to one check against the mail server, and the answers land in a row: three valid, two invalid and one left open."
        >
          <Said named by="LeadMagic">
            The same ways in, inside a B2B data platform that also finds
            emails and mobile numbers.
          </Said>
          <Said named by="Bouncer">
            The same ways in, with a toxicity check and a deliverability kit
            around them.
          </Said>
          <Said named by="pipe0">
            Puts several verifiers behind one interface: ZeroBounce and
            MillionVerifier. You run them in a sheet (visually), through its
            API or from an AI agent.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="On catch-all domains, ZeroBounce still gives a clear answer."
          lede="A verifier asks the address's mail server whether the mailbox exists, and stops before any email is sent. Many company domains are catch-all: their server says yes to every address. A budget verifier answers 'catch-all' there and leaves the decision to you. ZeroBounce gave a clear answer on most of them."
          seconds={7}
          figure={Says}
          shows="Two rows, each a list of six addresses checked against a mail server. MillionVerifier's, a budget verifier: one valid, two invalid and three left open as catch-all. ZeroBounce's: three valid and three invalid, every address answered."
        >
          <Said named by="LeadMagic">
            Gives a clear answer on most catch-all addresses, and charges only
            for clear answers.
          </Said>
          <Said named by="Bouncer">
            Treats catch-all as a property of the domain, and still says
            whether the address exists.
          </Said>
          <Said named by="pipe0">
            Lets you pick the verifier for each job: ZeroBounce for clear
            answers on catch-all domains, MillionVerifier for a lower price.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="On work addresses, ZeroBounce got 46 of 50 right."
          lede="We checked 100 addresses whose answer we knew: 50 real and 50 fake. Every verifier got the gmail addresses and the made-up domains right. The 50 work addresses decided the test. ZeroBounce got 46 of them right, and it passed no fake address as valid."
          seconds={6}
          figure={Found}
          shows="Four bars against the 50 work addresses of our test, for the ones each verifier got right: 16 for MillionVerifier, a budget verifier, 44 for Bouncer, 46 for ZeroBounce and 47 for LeadMagic."
        >
          <Said named by="LeadMagic">
            47 of the 50, the most of the six verifiers we tested.
          </Said>
          <Said named by="Bouncer">
            44 of the 50. It passed one fake address as valid.
          </Said>
          <Said named by="pipe0">
            Its answers are those of the verifier you pick: ZeroBounce or
            MillionVerifier.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="ZeroBounce checks your lists, but it doesn't run your workflow."
          lede="ZeroBounce cleans the lists you upload, and its API checks new addresses as they come in from your forms and CRM. It's not an orchestrator, though. Finding the people, and deciding where each one goes after the check, happens somewhere else."
          seconds={8}
          figure={Levels}
          shows="Three rows. ZeroBounce's, and LeadMagic's and Bouncer's: a check goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="LeadMagic">
            Also finds emails and phone numbers through its API, a lookup at a
            time.
          </Said>
          <Said named by="Bouncer">
            A verifier too, with integrations for CRMs and email tools.
          </Said>
          <Said named by="pipe0">
            A GTM orchestrator. A sheet finds people, gets their emails, checks
            each one with ZeroBounce or MillionVerifier and sends only the valid ones to your CRM
            or sequencer, on a schedule.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="On ZeroBounce, 10,000 checks a month cost $99."
          lede="We looked at 10,000 checks a month. ZeroBounce ONE costs $99 a month for them, with deliverability tools included. A catch-all result costs a credit, like a clear answer."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $99 on ZeroBounce, $99 on LeadMagic, $60 on Bouncer and $98 on pipe0."
        >
          <Said named by="LeadMagic">
            $99 a month, with credits left for other lookups. An unknown result
            is free.
          </Said>
          <Said named by="Bouncer">$60, in credits that never expire.</Said>
          <Said named by="pipe0">
            $98 a month with ZeroBounce&apos;s check, or $49 with
            MillionVerifier&apos;s.
          </Said>
        </Chapter>

        <Chapter
          n={6}
          title="ZeroBounce has the strongest paperwork of the verifiers."
          lede="ZeroBounce has been audited for SOC 2 Type 2 since 2022 and holds ISO 27001. Liviu Tanase founded it in 2017 in Santa Barbara, and it is based in Las Vegas, with data centres in Frankfurt and New York. It publishes no source code."
          seconds={5}
          figure={Audits}
          shows="Four reports side by side. An auditor's seal comes down on ZeroBounce's; LeadMagic's, Bouncer's and pipe0's have none."
        >
          <Said named by="LeadMagic">
            States that it holds no SOC 2 report or ISO 27001 certification.
          </Said>
          <Said named by="Bouncer">
            Stores your data only in EU data centres. Founded in 2017 in
            Poland.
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
        <SectionHead title="Where ZeroBounce is hard to beat." />
        <Ahead them="ZeroBounce" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="ZeroBounce" says="no" features={bets} />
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
            to="/blog/$slug"
            params={{ slug: "zerobounce-vs-millionverifier" }}
            className={textLink.primary}
          >
            ZeroBounce vs. MillionVerifier
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "zerobounce" }}
            className={textLink.primary}
          >
            ZeroBounce review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "bouncer" }}
            className={textLink.primary}
          >
            Bouncer review
          </Link>
          <Link to="/alternatives/bouncer" className={textLink.primary}>
            Bouncer alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
