import { createFileRoute, Link } from "@tanstack/react-router";

import {
  Alternative,
  Lineup,
  Site,
} from "@/components/features/alternatives/lineup";
import {
  Homes,
  Kinds,
  ListPrice,
  Reports,
  Started,
  Untested,
} from "@/components/features/alternatives/monid-story";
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
  Cards,
  OpenBox,
  Packed,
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
 * Alternatives page: Monid.
 *
 * A page of its own, like a comparison page. The copy and the order of the
 * sections live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The alternatives pages share one format: above the title the tool's
 * character balancing a toy block for each alternative, the hero with the
 * three alternatives under it (pipe0 first, the others with what they are
 * to a Monid user), chapters on how to think about them, two sister
 * sections (what Monid is good at in green, why to bet on an alternative
 * in red), more tools in a sentence each, and the questions with a short
 * list of links.
 *
 * The story starts the way Treg's does (the drawings: monid-story.tsx):
 * Monid is a gateway that fetches data, and it is not an orchestrator.
 * Both chapters matter more than the rest: a reader who takes Monid for a
 * workflow tool compares it with the wrong things. From there: what we
 * know about its data (we have not tested it), what its "0 Markup" label
 * leaves out, how young and how well funded it is, and that it has no
 * audit report. That Monid is open source, like Treg, is said where the
 * two are compared (chapter 1), among its strengths and in the questions.
 * Only its connector layer is: the hosted gateway is not in the repository.
 *
 * The header art is a still for now. The clip of it (Monid stumbling, as
 * on the Treg page) is specified in the video pipeline under
 * film/alternatives/monid and was not rendered on 2026-12-11; once it is,
 * give `HeroClip` its `src`.
 *
 * Where the facts are from. Treg, Monid and Deepline: their own pages, read
 * on 2026-12-11 and 2026-12-12 (the sources at the end of the page).
 * Monid's overview for agents also advertises "automatic failover"; its
 * run API takes one provider and one endpoint per request, which is what
 * the page says. The test numbers:
 * our benchmark, the same runs the Treg and Deepline reviews print. Treg's
 * team: its LinkedIn page, read on 2026-12-01 for the review. Monid's
 * team: its LinkedIn page, read on 2026-12-11. Monid's funding beyond the
 * $2.1M pre-seed its founder announced is from press reports of a $7.7M
 * seed in October 2026; Monid has not announced it itself, and the page
 * says "by press reports".
 */

const path = "/alternatives/monid";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Monid Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to Monid (monid.ai) for agent data: Treg, Deepline and pipe0. What a gateway does, which tools orchestrate a job, what our test returned.";

/* ---- Where Monid is hard to beat -------------------------------------- */

/* What Monid does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Breadth of tools",
    what: "4,400+ tools from 112 providers behind one key.",
    icon: <Tiles />,
  },
  {
    name: "Open source",
    what: "The connector layer is MIT-licensed and runs locally with your own keys.",
    icon: <OpenBox />,
  },
  {
    name: "A funded team",
    what: "Eleven people, and about $9.8 million raised by press reports.",
    icon: <People />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

/* The sister of the section above, in the same layout: what an alternative
   is for, and under each what Monid does there. */
const bets: AheadFeature[] = [
  {
    name: "Orchestration",
    what: "Monid has none. Nothing runs unless your agent runs it.",
    icon: <Packed />,
  },
  {
    name: "Waterfalls",
    what: "Monid has none. After a miss your agent picks the next provider itself.",
    icon: <Cards />,
  },
  {
    name: "Volume",
    what: "Past the agent's context a list lives in files, and every turn gets expensive.",
    icon: <Bars />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

/* The tools a Monid user also comes across, each in one factual sentence:
   the two other gateways first, then the tools built around a workflow or
   a table. `review` is the slug of our own review, where we have one. */
const notable: NotableTool[] = [
  {
    name: "Orthogonal",
    site: "https://www.orthogonal.com",
    what: "A gateway like Monid: one key for 111 APIs, paid per call.",
  },
  {
    name: "o11",
    site: "https://o11.ai",
    what: "Also a gateway: one wallet for 5,600+ paid tools from about 550 providers.",
  },
  {
    name: "Floqer",
    site: "https://www.floqer.com",
    what: "A workflow built around a sheet, with an API and an MCP server.",
  },
  {
    name: "Freckle",
    site: "https://freckle.io",
    what: "Waterfalls and workflows that a coding agent runs from the terminal.",
  },
  {
    name: "Clay",
    site: "https://www.clay.com",
    what: "Tables for enrichment in the browser, with the largest template library.",
    review: "clay",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* The other tools' own pages that the page is taken from. */
const sources = [
  { label: "Monid", href: "https://monid.ai" },
  { label: "Monid overview for agents", href: "https://monid.ai/llms.txt" },
  { label: "Monid run API", href: "https://monid.ai/docs/api/run" },
  { label: "Monid terms", href: "https://monid.ai/legal/terms" },
  { label: "Monid privacy policy", href: "https://monid.ai/legal/privacy" },
  { label: "Monid on GitHub", href: "https://github.com/monid-ai/monid" },
  { label: "Treg pricing", href: "https://treg.to/pricing" },
  { label: "Treg trust centre", href: "https://trust.treg.to" },
  { label: "Treg on GitHub", href: "https://github.com/superdesigndev/treg" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
  { label: "Deepline security", href: "https://deepline.com/security" },
  { label: "Orthogonal catalog", href: "https://www.orthogonal.com/catalog" },
  { label: "o11", href: "https://o11.ai" },
  { label: "Floqer concepts", href: "https://floqer.com/docs/concepts.txt" },
  { label: "Freckle CLI", href: "https://freckle.io/blog/cli-announcment" },
  { label: "Clay", href: "https://www.clay.com" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Monid?",
    a: "Treg. Both are gateways: one key, a prepaid balance and more than 4,000 tools at the provider's own rate. Monid calls the one provider the agent names. Treg also has routed tools that pick the provider for you, cheapest first.",
  },
  {
    q: "Is Monid open source?",
    a: "Partly. Monid's connector layer is on GitHub under the MIT licence, and it runs an endpoint locally with your own provider key. The hosted gateway is not in the repository. Treg is open source too, under Apache 2.0 with added terms, and a team can host it for itself. Deepline and pipe0 are closed source.",
  },
  {
    q: "How does Monid make money?",
    a: "Monid's terms say that endpoints labelled 0 Markup are priced at the provider's standard self-serve rate, and that Monid may obtain them on different terms under its own agreements with providers. Endpoints without the label may include a platform fee. Card top-ups carry a processing fee.",
  },
  {
    q: "How much funding has Monid raised?",
    a: "About $9.8 million. Monid's founder announced a $2.1 million pre-seed in August 2026. In October 2026 the press reported a $7.7 million seed round led by Long Journey Ventures.",
  },
  {
    q: "Which Monid alternative runs on a schedule?",
    a: "Deepline and pipe0. Deepline starts a Play from a cron schedule, a webhook or a Monitor. A pipe0 sheet runs on a schedule, on a webhook or on a signal. Monid and Treg have no schedules of their own.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/monid")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Monid and
      // the three tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: { "@type": "Thing", name: "Monid", url: "https://monid.ai" },
        mentions: [
          { "@type": "Thing", name: "Treg", url: "https://treg.to" },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Monid alternatives" },
        ]),
      ),
    ],
  }),
  component: MonidAlternatives,
});

function MonidAlternatives() {
  return (
    <>
      {/* ===== What Monid is, and the three alternatives ===== */}
      <PageHero
        art={
          // Monid balancing a block for each alternative: a still, until
          // its clip is rendered (film/alternatives/monid in the video
          // pipeline).
          <HeroClip
            poster="/media/website/illustrations/alternatives-monid.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Monid alternatives."
        lede={
          <>
            <Site href="https://monid.ai">Monid</Site> is a gateway for AI
            agents. One key and one prepaid balance open 4,400+ data tools
            from 112 providers.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A <Term is="universalEngine">universal engine</Term> for GTM data.
            One request chains searches and enrichments, and a waterfall tries
            the next provider for you.
          </Alternative>
          <Alternative
            tool="Treg"
            site="https://treg.to"
            tag="Drop-in replacement"
          >
            Also a gateway, and also open source: one token and one prepaid
            balance for 4,300+ tools.
          </Alternative>
          <Alternative
            tool="Deepline"
            site="https://deepline.com"
            tag="A competitor with a twist"
          >
            Also built for agents. Its workflows are stateful: they are saved
            as Plays and run on Deepline&apos;s servers.
          </Alternative>
        </Lineup>
      </PageHero>

      {/* ===== The story ===== */}
      <Band>
        <SectionHead title="How to think about Monid alternatives." />

        <Chapter
          n={1}
          title="Monid is a gateway that fetches data."
          lede={`It calls itself "the OpenRouter for agent tools". It forwards each request to a third-party provider unchanged. It does not help your agent build workflows from multiple tools.`}
          seconds={7}
          figure={Kinds}
          shows="Three rows of the same three pieces: a circle, a triangle and a square. In Monid's and Treg's row they arrive one at a time and lie apart. In Deepline's row they are joined and kept in a folder. In pipe0's row they stand on one line and a run passes through them."
        >
          <Said named by="Treg">
            Also a simple gateway, and open source like Monid. One call
            fetches one answer, and the agent works out the steps of a job
            itself. Treg&apos;s routed tools pick the provider for you.
          </Said>
          <Said named by="Deepline">
            Workflows are saved as Plays and run
            on its servers. Much slower for simple requests, faster once
            a built workflow runs over a large list.
          </Said>
          <Said named by="pipe0">
            pipe0 is a universal engine. It runs entire workflows and stores
            none on a server, so the agent keeps the whole workflow in context.
            That makes it much faster than Deepline, and about as fast as a
            gateway. All while being a full orchestrator.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Monid is not an orchestrator."
          lede="An orchestrator chains the steps of a job, starts them on a schedule and keeps one list up to date. Monid does none of it. It's a simple gateway. Schedules, webhooks & signals need workarounds."
          seconds={7}
          figure={Started}
          shows="Four mornings on a line, three times. In Monid's and Treg's row the agent starts one run and the other three mornings stay empty. In Deepline's row and in pipe0's row a clock stands in the agent's place, and every morning has its run."
        >
          <Said named by="Treg">
            Not an orchestrator either. It has no schedules or triggers, and
            the agent runs the steps.
          </Said>
          <Said named by="Deepline">
            Partly an orchestrator. A Play chains steps and starts from a cron
            schedule or a webhook. Keeping a list in sync is code you write.
          </Said>
          <Said named by="pipe0">
            An orchestrator. A sheet runs a search on a schedule, adds only
            the rows it does not have yet and enriches them.
          </Said>
        </Chapter>

        <Chapter
          n={3}
          title="Monid's data is as good as the provider you pick."
          lede="One run asks one provider, and no waterfall tries a second. We asked the three alternatives for the work email of the same 120 people. A bar is what came back (coverage), and the red is wrong results that providers claimed to be correct (accuracy)."
          seconds={6}
          figure={Untested}
          shows="Four rows for the same 120 people, asked for a work email. Monid's row is an empty frame: we have not tested it. Treg returned 103 addresses, of which 8 could not be used. Deepline returned 74, all of them usable. pipe0 returned 101, of which 1 could not be used. A dashed line marks where a bar would end had all 120 been found."
        >
          <Said named by="Treg">
            103 addresses. 8 of them were private, not work addresses.
          </Said>
          <Said named by="Deepline">74 addresses, none of them private.</Said>
          <Said named by="pipe0">
            101 addresses, 1 of them unusable. A waterfall tried the next
            provider after every miss.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title={`Monid's "0 Markup" label means list price, not cost.`}
          lede="Monid's claims to charge no markup compared to the provider cost. But it's terms say it may buy that endpoint on different terms. In the end, it prices like most other providers and prices derive meaningfully from provider rates at volume."
          seconds={6}
          figure={ListPrice}
          shows="A bar for the price you pay a gateway: the provider's list price. A dashed line cuts off the part that stays with the gateway. The line wanders before it comes to rest, because how large that part is, is not public."
        >
          <Said named by="Treg">
            The same model. Treg charges each provider&apos;s list price and
            says it earns on volume pricing with vendors.
          </Said>
          <Said named by="Deepline">
            Deepline sets its own price for each provider and action.
          </Said>
          <Said named by="pipe0">
            pipe0 sets a price per result, and you pay only for the provider
            that answers. Special prices at high volume that you can opt into.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="Monid launched in April 2026."
          lede="Its LinkedIn page lists eleven people, and the company is based in San Francisco. By press reports it has raised about $9.8 million."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Monid in San Francisco, Treg in Nanjing, Dhaka and New South Wales, Deepline in New York and pipe0 in Berlin."
        >
          <Said named by="Treg">
            Two of its four people work from Nanjing, China. The company is
            registered in Australia, and its funding is not public.
          </Said>
          <Said named by="Deepline">
            Five people in New York, and a $3.3 million pre-seed.
          </Said>
          <Said named by="pipe0">A Swiss company, working from Zurich and San Francisco.</Said>
        </Chapter>

        <Chapter
          n={6}
          title="Monid holds no SOC 2 report."
          lede="It has no ISO 27001 certificate either. Monid signs a DPA on request and hosts in the United States."
          seconds={5}
          figure={Reports}
          shows="Four reports in a row, one for each tool. Only Deepline's carries an auditor's seal."
        >
          <Said named by="Deepline">SOC 2 Type 2, shared under NDA.</Said>
          <Said named by="Treg">
            The SOC 2 report in its trust centre does not cover Treg. Answers
            are stored and served to other customers unless an admin turns
            that off.
          </Said>
          <Said named by="pipe0">
            No SOC 2 or ISO 27001 report either. pipe0 acts as a GDPR
            processor and signs a DPA with standard contractual clauses.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Monid is hard to beat." />
        <Ahead them="Monid" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Monid" says="no" features={bets} />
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
            params={{ slug: "treg" }}
            className={textLink.primary}
          >
            Treg review
          </Link>
          <Link
            to="/reviews/$slug"
            params={{ slug: "deepline" }}
            className={textLink.primary}
          >
            Deepline review
          </Link>
          <Link to="/compare/pipe0-vs-monid" className={textLink.primary}>
            pipe0 vs Monid
          </Link>
          <Link to="/alternatives/treg" className={textLink.primary}>
            Treg alternatives
          </Link>
          <Link to="/alternatives/deepline" className={textLink.primary}>
            Deepline alternatives
          </Link>
        </ReadOn>
      </Band>

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
