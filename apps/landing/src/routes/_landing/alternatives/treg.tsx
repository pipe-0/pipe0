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
  Homes,
  Kinds,
  Outgrown,
  Prices,
  Reports,
  Returned,
} from "@/components/features/alternatives/treg-story";
import { Said } from "@/components/features/compare/agent-stages";
import {
  Ahead,
  Bars,
  Drum,
  Handset,
  OpenBox,
  Packed,
  Tiles,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import { HeroClip } from "@/components/features/compare/versus-friends";
import { Sources } from "@/components/features/compare/sources";
import { Band, SectionHead, textLink } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Alternatives page: Treg.
 *
 * A page of its own, like a comparison page. The copy, the order of the
 * sections and the layout all live in this file; the blocks under
 * components/features/alternatives are there to reuse. Writing rules and
 * the list the index, the footer and the sitemap read:
 * src/lib/alternatives/pages.ts.
 *
 * The page tells a story, in this order. Above the title a three-second
 * clip plays once: Treg balancing a toy block for each alternative. The
 * hero says what Treg is and shows the three alternatives under it, in the
 * same band: the title already says what they are. pipe0 is first, and
 * each of the others carries what it is to a Treg user. Then six chapters
 * on how to think about them. Every chapter opens with a sentence about
 * Treg, compares the tools in one stacked column with their marks above
 * the text, and ends on a wide sheet of paper with one drawing
 * (features/alternatives/story.tsx, the drawings in treg-story.tsx). It
 * closes on two sister sections in one layout, what Treg is good at (green
 * icons) and why to bet on an alternative (red icons), on five more tools
 * in a sentence each, and on the questions with a short list of links
 * beside them.
 *
 * The alternatives pages share this format. The story is this page's own:
 * which chapters it has, what they say and what their drawings show.
 *
 * Where the facts are from. Treg, Monid and Deepline: their own pages, read
 * on 2026-12-11 (the sources at the end of the page). The test numbers:
 * our benchmark, the same runs the Treg and Deepline reviews print. Treg's
 * team: its LinkedIn page, read on 2026-12-01 for the review. Monid's
 * funding beyond the $2.1M pre-seed its founder announced is from press
 * reports of a $7.7M seed in October 2026; Monid has not announced it
 * itself, and the page says "by press reports".
 */

const path = "/alternatives/treg";
/** The whole <title>, written for search results: the count and "Best"
 *  first, the way people search and click; the year says it is current,
 *  and the hook says what only this page has. Under 60 characters. */
const title = "3 Best Treg Alternatives in 2026 (Tested and Priced)";
const description =
  "Three alternatives to Treg (treg.to) for agent data: Monid, Deepline and pipe0. Who builds the workflow, what our test returned, the price and who runs it.";

/* ---- Where Treg is hard to beat --------------------------------------- */

/* What Treg does better than its alternatives. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Breadth of tools",
    what: "4,300+ endpoints from 150 providers, and new ones arrive fast.",
    icon: <Tiles />,
  },
  {
    name: "Price per result",
    what: "The lowest price per usable mobile number in our test: 11 cents.",
    icon: <Handset />,
  },
  {
    name: "Open source",
    what: "Self-host the gateway for your own team.",
    icon: <OpenBox />,
  },
];

/* ---- Why bet on an alternative ---------------------------------------- */

/* The sister of the section above, in the same layout: what an alternative
   is for, and under each what Treg does there. */
const bets: AheadFeature[] = [
  {
    name: "Orchestration",
    what: "Treg has none. Its solutions for webhooks and signals are poor workarounds.",
    icon: <Packed />,
  },
  {
    name: "Working with data",
    what: "Treg's data model leaves it to the agent to work out.",
    icon: <Drum />,
  },
  {
    name: "Volume",
    what: "Past the agent's context a list lives in files, and every turn gets expensive.",
    icon: <Bars />,
  },
];

/* ---- Other notable alternatives --------------------------------------- */

/* The tools a Treg user also comes across, each in one factual sentence.
   The list and its order are Florian's. `review` is the slug of our own
   review, where we have one. */
const notable: NotableTool[] = [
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
  {
    name: "Orthogonal",
    site: "https://www.orthogonal.com",
    what: "A gateway like Treg: one key for 111 APIs, paid per call.",
  },
  {
    name: "o11",
    site: "https://o11.ai",
    what: "Also a gateway: one wallet for 5,600+ paid tools from about 550 providers.",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* The other tools' own pages that the page is taken from. */
const sources = [
  { label: "Treg", href: "https://treg.to" },
  { label: "Treg pricing", href: "https://treg.to/pricing" },
  { label: "Treg skill reference", href: "https://treg.to/skill.md" },
  { label: "Treg trust centre", href: "https://trust.treg.to" },
  { label: "Treg on GitHub", href: "https://github.com/superdesigndev/treg" },
  { label: "Monid run API", href: "https://monid.ai/docs/api/run" },
  { label: "Monid terms", href: "https://monid.ai/legal/terms" },
  { label: "Monid privacy policy", href: "https://monid.ai/legal/privacy" },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
  { label: "Deepline security", href: "https://deepline.com/security" },
  { label: "Floqer concepts", href: "https://floqer.com/docs/concepts.txt" },
  { label: "Freckle CLI", href: "https://freckle.io/blog/cli-announcment" },
  { label: "Clay", href: "https://www.clay.com" },
  { label: "Orthogonal catalog", href: "https://www.orthogonal.com/catalog" },
  { label: "o11", href: "https://o11.ai" },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "What is the closest alternative to Treg?",
    a: "Monid. Both are gateways: one key, a prepaid balance and more than 4,000 tools at the provider's own rate. Treg can route one lookup across several providers, cheapest first. Monid calls the one provider the agent names.",
  },
  {
    q: "How do Treg and Monid make money without a markup?",
    a: "By buying below the price they charge. Treg says on its homepage that it earns on volume pricing with vendors. Monid's terms say it may obtain endpoints on different terms under its own agreements with providers, and that endpoints without the 0 Markup label may include a platform fee.",
  },
  {
    q: "Which Treg alternative runs on a schedule?",
    a: "Deepline and pipe0. Deepline starts a Play from a cron schedule, a webhook or a Monitor. A pipe0 sheet runs on a schedule, on a webhook or on a signal. Treg and Monid have no schedules of their own.",
  },
  {
    q: "Is Treg open source?",
    a: "Yes, with a limit. The code is under Apache 2.0 with added terms. You may run it for your own team. You may not offer it to third parties as a hosted service.",
  },
];

export const Route = createFileRoute("/_landing/alternatives/treg")({
  staticData: {
    close: {
      title: "Ask your agent for a list.",
      lede: "The first 20 credits are on us. No credit card required.",
    },
  },
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about Treg and
      // the three tools it names.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: { "@type": "Thing", name: "Treg", url: "https://treg.to" },
        mentions: [
          { "@type": "Thing", name: "Monid", url: "https://monid.ai" },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
          { name: "Treg alternatives" },
        ]),
      ),
    ],
  }),
  component: TregAlternatives,
});

function TregAlternatives() {
  return (
    <>
      {/* ===== What Treg is, and the three alternatives ===== */}
      <PageHero
        art={
          // Treg balancing a block for each alternative. It stumbles once,
          // the blocks shake, and it comes to rest where it began (the
          // poster). Made with fal: film/alternatives/treg in the video
          // pipeline.
          <HeroClip
            src="/media/website/illustrations/alternatives-treg.mp4"
            poster="/media/website/illustrations/alternatives-treg.webp"
            width={720}
            height={540}
            className="w-[240px] sm:w-[300px]"
          />
        }
        wide
        title="Treg alternatives."
        lede={
          <>
            <Site href="https://treg.to">Treg</Site> is a gateway for AI
            agents. One token and one prepaid balance open 4,300+ data tools
            from 150 providers.
          </>
        }
        actions={false}
      >
        <Lineup>
          <Alternative tool="pipe0">
            A <Term is="universalEngine">universal engine</Term> for GTM data.
            Your agent sends a whole workflow in one request, and no workflow
            is stored on a server.
          </Alternative>
          <Alternative
            tool="Monid"
            site="https://monid.ai"
            tag="Drop-in replacement"
          >
            Also a gateway, and the closest to Treg: one key and one prepaid
            balance for 4,400+ tools.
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
        <SectionHead title="How to think about Treg alternatives." />

        <Chapter
          n={1}
          title="Treg is a gateway that fetches data."
          lede="It forwards your requests to third-party providers unchanged. It does not build the workflow."
          seconds={7}
          figure={Kinds}
          shows="Three rows of the same three pieces: a circle, a triangle and a square. In Treg's and Monid's row they arrive one at a time and lie apart. In Deepline's row they are joined and kept in a folder. In pipe0's row they stand on one line and a run passes through them."
        >
          <Said named by={["Treg", "Monid"]}>
            Both are simple gateways. One call fetches one answer, and the
            agent works out the steps of a job itself.
          </Said>
          <Said named by="Deepline">
            Deepline comes with a twist: workflows are saved as Plays and run
            on its servers. That is slower to work on with AI, and faster once
            a built workflow runs over a large list.
          </Said>
          <Said named by="pipe0">
            pipe0 is a universal engine. It runs entire workflows and stores
            none on a server, so the agent keeps the whole workflow in context.
            That makes it much faster than Deepline, and about as fast as a
            gateway.
          </Said>
        </Chapter>

        <Chapter
          n={2}
          title="Treg's coverage is good. Its accuracy is poor."
          lede="We asked Treg, Deepline and pipe0 for the work email of the same 120 people. A bar is what came back, the dashed line is all 120, and the red end is what we could not use. We have not tested Monid yet."
          seconds={6}
          figure={Returned}
          shows="Three bars for the same 120 people, asked for a work email. Treg returned 103 addresses, of which 8 could not be used. Deepline returned 74, all of them usable. pipe0 returned 101, of which 1 could not be used. A dashed line marks where a bar would end had all 120 been found."
        >
          <Said named by="Treg">
            103 addresses. 8 of them were private, not work addresses.
          </Said>
          <Said named by="Deepline">74 addresses, none of them private.</Said>
          <Said named by="pipe0">101 addresses, 1 of them unusable.</Said>
        </Chapter>

        <Chapter
          n={3}
          title={`Treg's "no markup" means list price, not cost.`}
          lede="You pay each provider's own self-serve rate from a prepaid balance. What Treg pays the provider is not public. Each column is what one usable mobile number cost in our tests."
          seconds={6}
          figure={Prices}
          shows="Three columns on one line, for what one usable mobile number cost in our tests: 11 cents on Treg, 41 cents on Deepline and 14 cents on pipe0."
        >
          <Said named by={["Treg", "Monid"]}>
            Both charge the provider&apos;s list price. On Treg a usable mobile
            number cost 11 cents. We have not tested Monid.
          </Said>
          <Said named by="Deepline">
            Deepline sets its own price for each provider and action. A mobile
            number cost 41 cents.
          </Said>
          <Said named by="pipe0">
            pipe0 sets a price per result, and you pay only for the provider
            that answers. A mobile number cost 14 cents at its volume rate.
          </Said>
        </Chapter>

        <Chapter
          n={4}
          title="Treg's model breaks at volume."
          lede="Every answer lands in the agent's context. A list that outgrows it has to be kept in files and loaded a part at a time. Every turn gets expensive, and that eats into the cheap price of a small list."
          seconds={7}
          figure={Outgrown}
          shows="A list kept in four files of four rows each. The agent's frame fits around one file, and only the rows inside the frame are dark. The agent moves its frame from file to file, and ends up dizzy."
        >
          <Said named by={["Treg", "Monid"]}>
            Both hand every answer back to the agent. Agents eventually trip over large lists.
          </Said>
          <Said named by="Deepline">
            Results land in a Postgres database that Deepline hosts for the
            workspace.
          </Said>
          <Said named by="pipe0">
            A list can move into a sheet, so it stays out of the agent&apos;s
            context.
          </Said>
        </Chapter>

        <Chapter
          n={5}
          title="Half of Treg's team works from China."
          lede="Two of its four people are in Nanjing. The company is registered in Australia, and its funding is not public."
          seconds={5}
          figure={Homes}
          shows="A world map with each tool's mark where its team works: Treg in Nanjing, Dhaka and New South Wales, Monid in San Francisco, Deepline in New York and pipe0 in Berlin."
        >
          <Said named by={["Monid", "Deepline"]}>
            Both work from the United States: Monid from San Francisco,
            Deepline from New York. Monid has raised about $9.8 million by
            press reports, Deepline a $3.3 million pre-seed.
          </Said>
          <Said named by="pipe0">A German company, working from Berlin.</Said>
        </Chapter>

        <Chapter
          n={6}
          title="Treg holds no SOC 2 report."
          lede="The report in its trust centre does not cover Treg, and it has no ISO 27001 certificate. Answers are stored and served to other customers unless an admin turns that off."
          seconds={5}
          figure={Reports}
          shows="Four reports in a row, one for each tool. Only Deepline's carries an auditor's seal."
        >
          <Said named by="Deepline">SOC 2 Type 2, shared under NDA.</Said>
          <Said named by={["Monid", "pipe0"]}>
            No SOC 2 or ISO 27001 report. Monid signs a DPA on request. pipe0
            acts as a GDPR processor and signs a DPA with standard contractual
            clauses.
          </Said>
        </Chapter>
      </Band>

      {/* ===== Two sister sections: the credit in green, the case in red.
          The titles stay ink: the icons carry the colour. ===== */}
      <Band>
        <SectionHead title="Where Treg is hard to beat." />
        <Ahead them="Treg" says="yes" features={ahead} />
      </Band>

      <Band>
        <SectionHead title="Why bet on an alternative?" />
        <Ahead them="Treg" says="no" features={bets} />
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
          <Link to="/compare/pipe0-vs-treg" className={textLink.primary}>
            pipe0 vs Treg
          </Link>
          <Link to="/alternatives/monid" className={textLink.primary}>
            Monid alternatives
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
