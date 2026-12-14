import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Homes,
  Kept,
  Levels,
  Prices,
  Seen,
} from "@/components/features/alternatives/builtwith-story";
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
  OpenBox,
  Tiles,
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
 * Alternatives page: BuiltWith.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The story (the drawings: builtwith-story.tsx): what BuiltWith reads (a
 * website's public code) and so what it can't see (tools used inside a
 * company, which job posts name); what a lookup returns by default (old
 * entries); where it stops short of an orchestrator; the bill for a job;
 * the company. Compared with Wappalyzer (the same method, a lower list
 * price) and TheirStack (job posts). pipe0's case, in Florian's words
 * (2026-12-13): it aggregates many technology data providers behind one
 * interface: Crustdata, Amplemarket, BuiltWith and its own research agent.
 * No single source sees a company's whole stack; together they see more.
 * Its BuiltWith step also keeps only the tools in use today.
 *
 * From the vendors' own pages, read on 2026-12-13 (the sources at the
 * end):
 * - BuiltWith: "We look at the publicly visible code of a website to work
 *   out which technologies it uses" (FAQ, read 2026-12-01). Plans Basic
 *   $295, Pro $495, Team $995 a month; API pay as you go, 2,000 credits
 *   for $99, one credit a lookup, credits that don't expire. FirstDetected
 *   and LastDetected on every technology; LIVEONLY "Only return
 *   technologies considered to be live". BuiltWith Pty Ltd, Sydney,
 *   "Founded in 2007"; Gary Brewer and Andrew Rogers, co-founders; "never
 *   had any funding or investments" (its 2017 blog post).
 * - Wappalyzer: "We check public signals such as HTML, scripts, cookies
 *   and HTTP headers against detection rules". Pro $250 a month (lists, no
 *   API); Business $450 with API access and 20,000 credits a month.
 *   Wappalyzer Pty Ltd, Victoria, Australia.
 * - TheirStack: technographics "inferred from what companies write in
 *   their job posts"; 3 credits a technographics lookup, spent only when
 *   data is returned; 10,000 credits $69 a month; API and MCP on every
 *   plan. Founded 2021 by Xoel López and Christian Palou, A Coruña.
 * - pipe0: company:techstack:builtwith, 2 credits a company, live
 *   technologies by default with non-tool entries dropped; the Crustdata
 *   company search filters on "Technologies detected on the company's web
 *   presence and job postings".
 *
 * Our numbers: the BuiltWith review's fact base (2026-10-17): on 20
 * websites BuiltWith found a technology in 134 of 170 category checks,
 * DataForSEO in 23. One store (store A): 502 technologies by default, 124
 * after pipe0's filter; Magento, last seen 2020-11, among the rest.
 * Amplemarket's numbers from that test are not published here (partner).
 *
 * The header art is a still made through Sume, like the Floqer page's.
 */

const path = "/alternatives/builtwith";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best BuiltWith Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to BuiltWith (builtwith.com): Wappalyzer, TheirStack and pipe0. Why one source misses part of a tech stack, our test and the price.";

/* ---- Where BuiltWith is hard to beat ---------------------------------- */

const ahead: AheadFeature[] = [
  {
    name: "Coverage",
    what: "On 20 websites, it found the most tools of any lookup we tested.",
    icon: <Lens />,
  },
  {
    name: "Lists",
    what: "Lists of every website that uses a tool.",
    icon: <Tiles />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

const bets: AheadFeature[] = [
  {
    name: "Old entries",
    what: "Returns tools a website dropped years ago, unless you ask for live ones.",
    icon: <Clock />,
  },
  {
    name: "Internal tools",
    what: "Sees only what a website shows.",
    icon: <OpenBox />,
  },
  {
    name: "Workflows",
    what: "It finds companies, but runs no jobs across your tools.",
    icon: <Drum />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

const notable: NotableTool[] = [
  {
    name: "HG Insights",
    site: "https://hginsights.com",
    what: "Technographics, buyer intent and IT spend for enterprise teams, priced on request.",
  },
  {
    name: "DataForSEO",
    site: "https://dataforseo.com",
    what: "An SEO data API that also detects website technologies. In our test it found far fewer than BuiltWith.",
    review: "dataforseo",
  },
  {
    name: "Crustdata",
    site: "https://crustdata.com",
    what: "A company data API whose search filters by technologies seen on websites and in job posts.",
    review: "crustdata",
  },
];

/* ---- Sources ---------------------------------------------------------- */

const sources = [
  { label: "BuiltWith", href: "https://builtwith.com" },
  { label: "BuiltWith plans", href: "https://builtwith.com/plans" },
  { label: "BuiltWith API guide", href: "https://api.builtwith.com/llms.txt" },
  { label: "BuiltWith Domain API", href: "https://api.builtwith.com/domain-api" },
  { label: "BuiltWith FAQ", href: "https://builtwith.com/faq" },
  { label: "BuiltWith about", href: "https://builtwith.com/about" },
  { label: "Wappalyzer pricing", href: "https://www.wappalyzer.com/pricing/" },
  {
    label: "Wappalyzer methodology",
    href: "https://www.wappalyzer.com/docs/methodology",
  },
  { label: "TheirStack", href: "https://theirstack.com/en" },
  { label: "TheirStack pricing", href: "https://theirstack.com/en/pricing" },
  { label: "TheirStack about", href: "https://theirstack.com/en/about-us" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to BuiltWith?",
    a: "Wappalyzer. It also reads a website's code to find the tools it runs, and builds lists of companies by technology, from $250 a month. TheirStack reads job posts instead, so it also finds tools used inside a company.",
  },
  {
    q: "Is BuiltWith data accurate?",
    a: "BuiltWith found the most tools in our test of 20 websites. By default it also returns tools a website stopped using years ago. Ask its API for live technologies only before you filter on a tool.",
  },
  {
    q: "What does the BuiltWith API cost?",
    a: "One credit per website lookup. 2,000 credits cost $99 and don't expire. For the tech stack of 2,000 companies a month, TheirStack costs $69, Wappalyzer's plan with API access $450, and pipe0 $133.",
  },
  {
    q: "Can BuiltWith see a company's internal software?",
    a: "Only when it shows on the company's website. Accounting, HR or data tools used inside a company rarely do. TheirStack finds those in the company's job posts.",
  },
  {
    q: "Can I use BuiltWith in pipe0?",
    a: "Yes. pipe0's tech stack step calls BuiltWith, returns only the technologies in use today and drops entries that aren't tools. It costs 2 credits per company. The same interface also reaches Amplemarket, Crustdata and pipe0's own research agent.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/builtwith")({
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
          name: "BuiltWith",
          url: "https://builtwith.com",
        },
        mentions: [
          {
            "@type": "Thing",
            name: "Wappalyzer",
            url: "https://www.wappalyzer.com",
          },
          {
            "@type": "Thing",
            name: "TheirStack",
            url: "https://theirstack.com",
          },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "BuiltWith alternatives" },
        ]),
      ),
    ],
  }),
  component: BuiltWithAlternatives,
});

function BuiltWithAlternatives() {
  return (
    <>
      {/* ===== What BuiltWith is, and the three alternatives ===== */}
      <PageHero
        art={
          // BuiltWith balancing a block for each alternative: Wappalyzer and TheirStack on its hands and pipe0 on its head.
          <HeroClip
            poster="/media/website/illustrations/alternatives-builtwith.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="BuiltWith alternatives."
        lede={
          <>
            <Site href="https://builtwith.com">BuiltWith</Site> is a
            technology lookup tool. Sales and marketing teams use it to see
            which software a company&apos;s website runs, such as its shop
            platform, CRM or analytics, and to build lists of companies that
            use a given tool.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A GTM orchestrator for data enrichment and automation. It puts
            several sources of technology data behind one interface:
            BuiltWith, Amplemarket, Crustdata and its own research agent.
          </Alternative>
          <Alternative
            tool="Wappalyzer"
            site="https://www.wappalyzer.com"
            tag="Cheaper lists"
          >
            A technology lookup tool that also reads website code. It builds
            lists of companies by the tools they use, with an API on its
            larger plan.
          </Alternative>
          <Alternative
            tool="TheirStack"
            site="https://theirstack.com"
            tag="Sees internal tools"
          >
            A job post data platform. It finds the tools a company uses from
            what it writes in its job posts, through an API on every plan.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about BuiltWith alternatives." />

        <Chapter
          n={1}
          title="BuiltWith sees only what a company's website shows."
          lede="BuiltWith crawls websites the way a search engine does and looks at their public code. That finds the shop platform, analytics, ad pixels and the forms that send leads to a CRM. Tools a company uses inside, like accounting or HR software, rarely show on its website. Job posts name them more often. No single source sees a company's whole stack."
          seconds={8}
          figure={Seen}
          shows="Three rows, each reading the same company's six tools: three that show on its website and three used inside it. BuiltWith reads the website and finds the three on it. TheirStack reads job posts and finds one tool from the website and two of the internal ones. pipe0 reads several sources at once and finds five of the six."
        >
          <Said named by="Wappalyzer">
            Reads websites too: their code, scripts, cookies and headers.
          </Said>
          <Said named by="TheirStack">
            Reads job posts, so it also finds tools used inside a company.
          </Said>
          <Said named by="pipe0">
            Puts several sources behind one interface: BuiltWith, Amplemarket,
            Crustdata, which also reads job posts, and its own research agent
            for what none of them lists.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="BuiltWith keeps tools a website dropped years ago."
          lede="BuiltWith records when it first and last saw each tool, and by default it returns all of them. For one online store we looked up, it returned 502 technologies. Among them was a shop platform the store had left in 2020. Ask its API for live technologies only before you filter on a tool."
          seconds={6}
          figure={Kept}
          shows="Two bars for the same online store. BuiltWith's: 502 technologies, most of its length in red for the ones no longer in use or not tools at all. pipe0's: the 124 tools in use today."
        >
          <Said named by="pipe0">
            Returns only the tools in use today and drops entries that
            aren&apos;t tools: 124 for the same store.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="BuiltWith finds the companies, but it doesn't run your workflow."
          lede="BuiltWith builds lists of companies by the tools they use and sends them to your CRM. It's not an orchestrator, though. Finding the right people at those companies and reaching out to them happens somewhere else."
          seconds={8}
          figure={Levels}
          shows="Three rows. BuiltWith's, and Wappalyzer's and TheirStack's: a lookup goes out and one answer comes back. pipe0's: a clock starts a job of three steps twice; both runs end in one sheet, and the second adds only the new row."
        >
          <Said named by="Wappalyzer">
            Lists and lookups too, with CRM integrations on its larger plan.
          </Said>
          <Said named by="TheirStack">
            A data API with webhooks. Your own code or AI agent runs the
            workflow.
          </Said>
          <Said named by="pipe0">
            A full GTM orchestrator. A sheet can find companies by their tools,
            find the right people and their emails, and send them to your CRM
            or sequencer on a schedule.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="On BuiltWith, 2,000 lookups cost $99."
          lede="We looked at the tech stack of 2,000 companies a month, through an API. On BuiltWith that costs $99, in credits that don't expire. Building lists in BuiltWith's app takes a separate plan."
          seconds={6}
          figure={Prices}
          shows="Four columns on one line, for the month's bill: $99 on BuiltWith, $69 on TheirStack, $450 on Wappalyzer and $133 on pipe0."
        >
          <Said named by="TheirStack">
            $69 a month. A lookup that finds nothing costs nothing.
          </Said>
          <Said named by="Wappalyzer">
            $450 a month: its API comes with the Business plan.
          </Said>
          <Said named by="pipe0">$133 a month.</Said>
        </Chapter>

        <Chapter
          n={5}
          title="BuiltWith is a small team in Sydney, without outside funding."
          lede="Gary Brewer started BuiltWith in Sydney in 2007, as a weekend project. Andrew Rogers joined him in 2012. By its own account, BuiltWith has never taken outside money. It publishes no source code."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: BuiltWith in Sydney, TheirStack in A Coruña, Spain, and pipe0 in Zurich."
        >
          <Said named by="Wappalyzer">
            Closed source, working from Victoria, Australia.
          </Said>
          <Said named by="TheirStack">
            Closed source. Founded in 2021, with offices in A Coruña, Spain.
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
        <SectionHead title="Where BuiltWith is hard to beat." />
        <Ahead them="BuiltWith" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="BuiltWith" says="no" features={bets} />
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
            params={{ slug: "builtwith-api" }}
            className={textLink.primary}
          >
            BuiltWith API: tech stack history, pricing, alternatives
          </Link>
          <Link
            to="/blog/$slug"
            params={{ slug: "builtwith-vs-dataforseo" }}
            className={textLink.primary}
          >
            BuiltWith vs DataForSEO
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "builtwith" }}
            className={textLink.primary}
          >
            BuiltWith review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "dataforseo" }}
            className={textLink.primary}
          >
            DataForSEO review
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
