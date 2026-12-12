import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  OpenBox,
  Tiles,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Cover,
  Limitation,
  Said,
  Vessels,
} from "@/components/features/compare/agent-stages";
import {
  Shapes,
  Sifted,
  Stations,
} from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import { Friends } from "@/components/features/compare/versus-friends";
import { Pieces } from "@/components/features/review/treg-figures";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs Monid.
 *
 * Built on the Treg page: Monid is the same kind of tool, a gateway that
 * gives an agent one key and one balance for thousands of data APIs. It has
 * no test section, because we have not benchmarked Monid. Monid's side is
 * taken from its own pages (sources below, read December 2026): a run calls
 * one endpoint, the agent picks it and retries with another (the skill says
 * "Try another endpoint that fits before leaving a value empty", not which
 * one; "The endpoint is chosen per call" and nothing is saved between
 * calls), discover shows price, health and latency and nothing on accuracy,
 * each endpoint declares its own output, most endpoints carry "0 Markup",
 * and the connector engine is MIT-licensed on GitHub. Its llms.txt names
 * "automatic failover" for when a provider throttles; that is not a
 * waterfall over empty answers. Monid makes no cheapest-first routing
 * claim, so this page does not make one for it. The 84% and 69% are from
 * our email benchmark (/blog/find-email-from-linkedin).
 *
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-monid";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Monid (2026): Waterfalls vs One Provider a Call";
const description =
  "Compare pipe0 and Monid (monid.ai) for agent enrichment: one provider per call vs benchmark-ordered waterfalls, a catalog of 4,400+ tools vs providers that passed a benchmark, and what happens after the answer.";

/* ---- Where Monid is ahead -------------------------------------------- */

/* What Monid has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Breadth of tools",
    what: "4,400+ tools from 112+ providers behind one key.",
    icon: <Tiles />,
  },
  {
    name: "Open-source connectors",
    what: "An MIT-licensed engine that runs locally with your own keys.",
    icon: <OpenBox />,
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* Monid's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "Monid homepage",
    href: "https://monid.ai",
  },
  {
    label: "Monid overview for agents",
    href: "https://monid.ai/llms.txt",
  },
  {
    label: "Monid: how it works",
    href: "https://monid.ai/docs/guide/how-it-works",
  },
  {
    label: "Monid pricing",
    href: "https://monid.ai/docs/guide/pricing",
  },
  {
    label: "Monid run API",
    href: "https://monid.ai/docs/api/run",
  },
  {
    label: "Monid skill reference",
    href: "https://monid.ai/SKILL.md",
  },
  {
    label: "Monid on GitHub",
    href: "https://github.com/monid-ai/monid",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a Monid alternative?",
    a: "For GTM data, yes. Both give an agent enrichment and search through one account. Monid opens 4,400+ tools and calls one of them per run. pipe0 offers fewer providers, benchmarked and chained into waterfalls, plus sheets, schedules, signals and webhooks.",
    link: { href: "/alternatives/monid", label: "All Monid alternatives" },
  },
  {
    q: "Does Monid have waterfall enrichment?",
    a: "No. A Monid run calls one endpoint. Its agent skill tells the agent to try another endpoint before leaving a value empty, so the agent builds the chain one call at a time.",
  },
  {
    q: "Is Monid cheaper than pipe0?",
    a: "They are in the same range. Most Monid endpoints charge the provider's standard rate from a prepaid wallet, and the rest may add a platform fee. pipe0 negotiates custom rates with each provider. You pay only for the provider that returned a result.",
  },
  {
    q: "Does Monid store data or run schedules?",
    a: "No. Monid runs calls and keeps a history of the runs. It has no triggers or scheduled workflows.",
  },
  {
    q: "Is Monid open source?",
    a: "Partly. Its connector layer and engine are on GitHub under the MIT license, and they run locally with your own provider keys. The hosted service with the shared balance is run by Monid.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-monid")({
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
          { "@type": "Thing", name: "Monid", url: "https://monid.ai" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Monid" },
        ]),
      ),
    ],
  }),
  component: MonidPage,
});

function MonidPage() {
  return (
    <>
      <PageHero
        art={<Friends them="Monid" />}
        wide
        title="Comparing pipe0 and Monid."
        lede="Monid hands an agent one key and one prepaid balance for 4,400+ tools. Each call reaches a single provider, and the agent works out the rest. pipe0 chains the providers that won our benchmarks, so one request keeps looking until one of them has the answer."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Six limitations in Monid and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what Monid does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Monid"
            title="Retrieval is not orchestration"
            seconds={8}
            figure={Pieces}
            shows="Three calls go out through Monid's gate, one to each of three providers, and three answers come back: a circle, a triangle and a square. They end up as loose pieces beside the agent, which is left to put them together itself."
          >
            <Said by="Monid">
              Monid is a gateway. A run fetches data from one endpoint. When a
              job needs more than one tool, the agent has to work out the
              workflow itself. It does that from scratch every time.
            </Said>
            <Said by="pipe0">
              pipe0 is the orchestrator. One request chains searches,
              enrichments, and checks. Each step feeds the next. It runs the
              same way every time.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Monid"
            title="A catalog says nothing about data quality"
            seconds={5}
            figure={Sifted}
            shows="Two fields of small dots, each a catalog of tools. Monid's stays as it is. Over pipe0's a line passes, and behind it only nine dots are left: the providers that passed a benchmark."
          >
            <Said by="Monid">
              Monid gives agents 4,400+ tools from 112+ providers. Its discover
              step shows each endpoint&apos;s price, health and latency. It
              doesn&apos;t show how accurate the data is. Finding that out is up
              to you.
            </Said>
            <Said by="pipe0">
              We benchmark providers for coverage and accuracy before we add
              them. Only the ones that are world-class at something get in, at
              custom rates. You get fewer tools, and every one has earned its
              place.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Monid"
            title="The agent builds every waterfall itself"
            seconds={5}
            figure={Cover}
            shows="A square stands for everyone you are looking for. One circle, the single provider a Monid run calls, covers part of it. Three more circles, the further providers in pipe0's waterfall, cover the rest."
          >
            <Said by="Monid">
              A run calls one endpoint from one provider. When it comes back
              empty, Monid&apos;s agent skill tells the agent to try another
              endpoint. It doesn&apos;t say which one. The agent builds the{" "}
              <Term is="waterfall">waterfall</Term> itself, call by call, every
              time.
            </Said>
            <Said by="pipe0">
              Waterfalls are a first-class concept in pipe0. They are how we
              return highly accurate data: one request tries the providers in
              the order our benchmarks set and stops at the first answer. On 120
              LinkedIn profiles, that found a work email for 84%, against 69%
              for the best single provider.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Monid"
            title="Every provider answers in its own shape"
            seconds={5}
            figure={Shapes}
            shows="Four answers from four providers. Passed on as they come, each has a different shape and they end in a heap. Brought to one shape by pipe0, they stack into a neat block."
          >
            <Said by="Monid">
              A run returns the endpoint&apos;s own output. Each endpoint has
              its own contract, so the agent learns the shape of every answer
              one endpoint at a time.
            </Said>
            <Said by="pipe0">
              Every answer is brought to a composable shape. Field names carry
              from one provider to the next.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            them="Monid"
            title="Tool calls alone break at scale"
            seconds={5}
            figure={Vessels}
            shows="Two vessels of the same size, each standing for an agent's context. Four raw answers fill Monid's and a fifth is left outside. The same answers in pipe0's data model are hair-thin rows, and many more fit."
          >
            <Said by="Monid">
              The agent gets tools, and every answer lands in its context. Long
              lists tend to break or confuse agents.
            </Said>
            <Said by="pipe0">
              pipe0 gives the agent one data model for lists, compact enough to
              keep working in context as they grow. When a list outgrows that,
              it moves into a sheet in the cloud, where you can see it and keep
              working on it step by step.
            </Said>
          </Limitation>

          <Limitation
            n={6}
            them="Monid"
            title="It stops at the answer"
            seconds={5}
            figure={Stations}
            shows="A record on a line. With Monid it passes one station and stops. With pipe0 it goes on through two more."
          >
            <Said by="Monid">
              Monid runs a call, returns the result and keeps a history of the
              runs. There are no triggers or scheduled workflows.
            </Said>
            <Said by="pipe0">
              Data moves from an agent session into a sheet. There it can run on
              a schedule, answer a webhook, or react to a signal. One tool,
              every automation.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Monid is ahead." />
        <Ahead them="Monid" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Ask your agent for a list."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="December 2026" />
    </>
  );
}
