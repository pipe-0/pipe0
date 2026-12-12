import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  Watch,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Cover,
  Limitation,
  Loop,
  Said,
  Vessels,
  Weight,
} from "@/components/features/compare/agent-stages";
import { Stations, Stored } from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  tally,
  Versus,
  type VersusRow,
} from "@/components/features/compare/versus";
import { Friends } from "@/components/features/compare/versus-friends";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs Deepline.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-deepline";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Deepline (2026): 101 vs 74 Emails in Our Test";
const description =
  "Compare pipe0 and Deepline for GTM enrichment with AI agents: blocks composed per request vs Plays stored on Deepline's side. In our tests pipe0 found 101 vs 74 work emails and 18 vs 12 mobile numbers, and answered faster.";

/* ---- Where Deepline is ahead ------------------------------------------- */

/* What Deepline has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Website visitor identification",
    what: "Names the companies that visit your site.",
    icon: <Watch />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const results: VersusRow[] = [
  {
    topic: "Work emails found",
    pipe0: "101 of 120",
    them: "74 of 120",
  },
  {
    topic: "Time per work email",
    pipe0: "18 seconds",
    them: "46 seconds",
  },
  {
    topic: "Cost per work email",
    pipe0: "About 3 cents",
    them: "2.8 cents",
  },
  {
    topic: "Mobile numbers found",
    pipe0: "18 of 20",
    them: "12 of 20",
  },
  {
    topic: "Time per mobile number",
    pipe0: "17 seconds",
    them: "145 seconds",
  },
  {
    topic: "Cost per mobile number",
    pipe0: "14 cents",
    them: "41 cents",
  },
];

/* The strip over that table: the mobile test, a tally out of twenty. */
const resultsTally = {
  pipe0: tally(18, "pipe0"),
  them: tally(12, "them"),
};

/* ---- Sources ---------------------------------------------------------- */

/* Deepline's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "Deepline Plays",
    href: "https://deepline.com/docs/plays/plays-overview",
  },
  {
    label: "Deepline data lifecycle",
    href: "https://deepline.com/docs/data-lifecycle",
  },
  {
    label: "Deepline API reference",
    href: "https://deepline.com/docs/api-reference",
  },
  {
    label: "Deepline pricing",
    href: "https://deepline.com/pricing",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a Deepline alternative?",
    a: "Yes. Both give coding agents GTM enrichment and search. Deepline organizes work as Plays stored on its side. pipe0 composes small blocks per request, and adds sheets when the data should stay.",
    link: {
      href: "/alternatives/deepline",
      label: "All Deepline alternatives",
    },
  },
  {
    q: "Does Deepline have an MCP server?",
    a: "Yes. Deepline has a remote MCP server, a CLI, a TypeScript SDK, and an HTTP API. The CLI is its main surface.",
  },
  {
    q: "How much does Deepline cost per enrichment?",
    a: "Deepline's Solo plan is $0 a month plus usage at $0.10 per credit, with work emails from 1.3 cents and mobile numbers from 6.5 cents. In our tests a work email cost 2.8 cents on Deepline and about 3 cents on pipe0. A mobile number cost 41 cents on Deepline and 14 cents on pipe0.",
  },
  {
    q: "Is pipe0 faster than Deepline?",
    a: "In our tests, yes. A work email took 46 seconds on average through Deepline's API and 18 seconds on pipe0. Finding a mobile number through an AI agent took 145 seconds on Deepline and 17 seconds on pipe0.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-deepline")({
  head: () => ({
    ...seo({ title, documentTitle: title, description, path }),
    scripts: [
      // Says in data what the title says in words: a page about two tools.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: absoluteUrl(path),
        about: [
          { "@type": "Thing", name: "pipe0", url: absoluteUrl("/") },
          { "@type": "Thing", name: "Deepline", url: "https://deepline.com" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Deepline" },
        ]),
      ),
    ],
  }),
  component: DeeplinePage,
});

function DeeplinePage() {
  return (
    <>
      <PageHero
        art={<Friends them="Deepline" />}
        wide
        title="Comparing pipe0 and Deepline."
        lede="Deepline and pipe0 both give agents GTM data. Deepline organizes the work as Plays, workflows that live on its side, and writes results into a database it keeps for you. pipe0 keeps the work in the request. That one difference explains most of what follows."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Six Deepline limitations and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what Deepline does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Deepline"
            title="A waterfall has to exist before it can answer"
            seconds={4.5}
            figure={Weight}
            shows="Two balls get the same push. Deepline's carries a saved workflow inside it, rolls two cells and settles back. pipe0's is empty and rolls fifteen cells."
          >
            <Said by="Deepline">
              A <Term is="waterfall">waterfall</Term> in Deepline is a Play: a
              versioned workflow that is saved, run, and polled. 32 come
              prebuilt. Anything else has to be created.
            </Said>
            <Said by="pipe0">
              Blocks compose on the fly. The agent names the pipes it wants and
              gets the answer back in the same call. In our test of 20 records,
              a mobile number took <b>17 seconds with pipe0</b>, against{" "}
              <b>145 seconds with Deepline</b>.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Deepline"
            title="The agent works on something outside its context"
            seconds={7}
            figure={Loop}
            shows="An agent bounces from wall to wall inside a closed box, crossing its own path again and again, and ends up dizzy close to where it started. It stands for the back and forth between an AI agent and a Play that lives on Deepline's side."
          >
            <Said by="Deepline">
              A Play lives on Deepline&apos;s side. Before the agent changes
              one, it has to read it, and it has to check whether somebody
              published a new revision in the meantime.
            </Said>
            <Said by="pipe0">
              The request is the whole program, and it fits into context. There
              is nothing to look up and nothing that changes behind the
              agent&apos;s back.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Deepline"
            title="Results land in a database"
            seconds={6}
            figure={Stored}
            shows="An agent asks a provider for something. On Deepline's side the answer is put into a database on the way back, and the agent has to query it there. On pipe0's side the answer comes straight back to the agent."
          >
            <Said by="Deepline">
              Play runs write their rows into a Postgres database that Deepline
              keeps for each customer. It is a database of record with a schema,
              and the agent queries it to read its results.
            </Said>
            <Said by="pipe0">
              The answer comes straight back to the caller. Keeping it is your
              decision: move it into a sheet when you want it to stay.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Deepline"
            title="Tool calls alone break at scale"
            seconds={5}
            figure={Vessels}
            shows="Two vessels of the same size, each standing for an agent's context. Four raw answers fill Deepline's and a fifth is left outside. The same answers in pipe0's data model are hair-thin rows, and many more fit."
          >
            <Said by="Deepline">
              Things start to break after a few hundred rows. The responses no
              longer fit into the agent&apos;s context, and the agent is forced
              to make up workarounds.
            </Said>
            <Said by="pipe0">
              pipe0 gives the agent a data model for lists. The model is compact
              enough to keep working in context as the data grows. When a list
              outgrows the local environment, it moves into a sheet in the
              cloud. There, lists of up to 2M rows are still fast.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            them="Deepline"
            title="The API runs one tool at a time"
            seconds={5}
            figure={Stations}
            shows="A record on a line. Through Deepline's API it passes one station per call. Through pipe0's it passes three in the same call."
          >
            <Said by="Deepline">
              The HTTP API runs one provider tool per call. A waterfall has to
              be a saved Play run that you start and then poll.
            </Said>
            <Said by="pipe0">
              One stateless call runs a single pipe or a chain of them,
              waterfalls included. That is an API you can build a product on.
            </Said>
          </Limitation>

          <Limitation
            n={6}
            them="Deepline"
            title="Data quality lags behind what is possible"
            seconds={6}
            figure={Cover}
            shows="A square stands for everyone you are looking for. One circle, Deepline's email waterfall, covers part of it. Three more circles, further providers in pipe0, cover the rest."
          >
            <Said by="Deepline">
              Its email waterfall from a LinkedIn profile asks four
              providers. In our test of 120 people it found{" "}
              <b>74 work emails</b>. Its answers matched those of premium
              providers about three times in four.
            </Said>
            <Said by="pipe0">
              We partner with premium providers only, at custom rates. Each one
              earns its place in our benchmarks. pipe0 found{" "}
              <b>101 work emails</b> for the same people.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing results in a test of 20 records ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing results in our tests."
        />
        <Versus
          them="Deepline"
          label="pipe0's results compared with Deepline's in our tests"
          shows="Twenty dots per tool, one for each record in the mobile test. Eighteen are filled for pipe0 and twelve for Deepline: the mobile numbers each one found."
          seconds={4}
          art={resultsTally}
          legend="Work emails: the same 120 people for both tools, December 2026. Mobile numbers: 20 records through each tool's agent, September 2026. One dot is one record of the mobile test."
          rows={results}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Deepline is ahead." />
        <Ahead them="Deepline" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Try the 17-second version."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
