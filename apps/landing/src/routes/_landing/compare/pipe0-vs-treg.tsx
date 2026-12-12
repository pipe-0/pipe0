import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  OpenBox,
  Tiles,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  FirstAnswer,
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
import {
  tally,
  Versus,
  type VersusRow,
} from "@/components/features/compare/versus";
import { Friends } from "@/components/features/compare/versus-friends";
import { Pieces } from "@/components/features/review/treg-figures";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs Treg.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-treg";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs Treg (2026): Tested Waterfalls vs Cheapest First";
const description =
  "Compare pipe0 and Treg (treg.to) for agent enrichment: benchmark-ordered waterfalls vs cheapest-first routing, a unified data model vs raw provider responses, and the results of our test.";

/* ---- Where Treg is ahead ------------------------------------------- */

/* What Treg has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Breadth of tools",
    what: "4,200+ tools from 142 providers, and new ones arrive fast.",
    icon: <Tiles />,
  },
  {
    name: "Open source",
    what: "Self-host the gateway for your own team.",
    icon: <OpenBox />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const results: VersusRow[] = [
  {
    topic: "Usable mobile numbers",
    pipe0: "93.8%",
    them: "84.5%",
  },
  {
    topic: "Clearly wrong mobile numbers",
    pipe0: "4.2% of those found",
    them: "12.8% of those found",
  },
  {
    topic: "Usable work emails",
    pipe0: "83.3%",
    them: "79.2%",
  },
  {
    topic: "Price",
    pipe0: "Custom rates, negotiated with each provider.",
    them: "The provider's own rate. Treg says it adds no markup.",
  },
];

/* The strip over that table: a tally out of twenty for each tool. */
const resultsTally = {
  pipe0: tally(19, "pipe0"),
  them: tally(17, "them"),
};

/* ---- Sources ---------------------------------------------------------- */

/* Treg's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "Treg overview for agents",
    href: "https://treg.to/llms.txt",
  },
  {
    label: "Treg skill reference",
    href: "https://treg.to/skill.md",
  },
  {
    label: "Treg pricing",
    href: "https://treg.to/pricing",
  },
  {
    label: "Treg phone route",
    href: "https://treg.to/catalog/endpoints/treg.people.phone.find",
  },
  {
    label: "Treg on GitHub",
    href: "https://github.com/superdesigndev/treg",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a Treg alternative?",
    a: "For GTM data, yes. Both give an agent enrichment and search through one account. Treg forwards 4,200+ tools unchanged. pipe0 offers fewer providers, benchmarked and unified, plus sheets, schedules, signals, webhooks, and more.",
    link: { href: "/alternatives/treg", label: "All Treg alternatives" },
  },
  {
    q: "Does Treg have waterfall enrichment?",
    a: "Yes, for its routed tools. A routed lookup tries your own keys first and then the cheapest provider per hit. It stops at the first answer. A caller can change the order or ask for two providers to agree.",
  },
  {
    q: "Do pipe0 and Treg return the same contact data?",
    a: "Often not. In our test, when both tools returned an answer, they disagreed on 37% of work emails and 27% of mobile numbers.",
  },
  {
    q: "Is Treg cheaper than pipe0?",
    a: "They are in the same range. Treg charges the provider's own rate from a prepaid balance and claims to add no markup. pipe0 negotiates custom rates with each provider. You pay only for the provider that returned a result.",
  },
  {
    q: "Does Treg store data or run schedules?",
    a: "No. Treg routes calls for an agent and has no triggers or scheduled workflows.",
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-treg")({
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
          { "@type": "Thing", name: "Treg", url: "https://treg.to" },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs Treg" },
        ]),
      ),
    ],
  }),
  component: TregPage,
});

function TregPage() {
  return (
    <>
      <PageHero
        art={<Friends them="Treg" />}
        wide
        title="Comparing pipe0 and Treg."
        lede="Treg is an open gateway: one token and one balance for 4,200+ tools. It is cheap, and it adds tools fast. pipe0 makes the opposite bet. We benchmark providers, keep the ones that are world-class, and make them work together."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Six limitations in Treg and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what Treg does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="Treg"
            title="Cheapest first is not most accurate first"
            seconds={6}
            figure={FirstAnswer}
            shows="The same four providers twice, drawn as stacked sieves. In Treg's order the provider that always answers stands first, and one of three contacts is caught with a wrong answer. In pipe0's order it stands last, behind three that pass on what they do not know, and all three contacts are caught correctly."
          >
            <Said by="Treg">
              A routed lookup uses your own keys first, then the cheapest
              provider per hit. A <Term is="waterfall">waterfall</Term> stops at
              the first answer, so by default{" "}
              <Term is="firstProvider">
                the cheapest answer is the one you get
              </Term>
              .
            </Said>
            <Said by="pipe0">
              Our default order comes from benchmarks. First come the providers
              that are right when they answer and say nothing when they
              don&apos;t know. In our test, 4.2% of pipe0&apos;s mobile numbers
              were clearly wrong, against 12.8% of Treg&apos;s.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="Treg"
            title="A catalog is not a recommendation"
            seconds={5}
            figure={Sifted}
            shows="Two fields of small dots, each a catalog of tools. Treg's stays as it is. Over pipe0's a line passes, and behind it only nine dots are left: the providers that passed a benchmark."
          >
            <Said by="Treg">
              Treg gives agents access to 4,200+ tools from 142 providers. Its
              provider list is growing fast. Which of them you trust is up to
              you.
            </Said>
            <Said by="pipe0">
              We benchmark providers and add the ones that are world-class at
              something, at custom rates. You get fewer tools, and every one has
              earned its place.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="Treg"
            title="Every provider answers in its own shape"
            seconds={5}
            figure={Shapes}
            shows="Four answers from four providers. Passed on as they come, each has a different shape and they end in a heap. Brought to one shape by pipe0, they stack into a neat block."
          >
            <Said by="Treg">
              A direct call reaches the provider unchanged. Its answer comes
              back verbatim. Rate limits are relayed as they are.
            </Said>
            <Said by="pipe0">
              Every answer is brought to a composable shape. Field names carry
              from one provider to the next.
            </Said>
          </Limitation>

          <Limitation
            n={4}
            them="Treg"
            title="Retrieval is not orchestration"
            seconds={8}
            figure={Pieces}
            shows="Three calls go out through Treg's gate, one to each of three providers, and three answers come back: a circle, a triangle and a square. They end up as loose pieces beside the agent, which is left to put them together itself."
          >
            <Said by="Treg">
              Treg is often taken for an orchestrator. It is a proxy. It only
              fetches data, one call at a time. When a job needs more than one
              tool, the agent has to work out the workflow itself. It does that
              from scratch every time.
            </Said>
            <Said by="pipe0">
              pipe0 is the orchestrator. One request chains searches,
              enrichments, and checks. Each step feeds the next. It runs the
              same way every time.
            </Said>
          </Limitation>

          <Limitation
            n={5}
            them="Treg"
            title="Tool calls alone break at scale"
            seconds={5}
            figure={Vessels}
            shows="Two vessels of the same size, each standing for an agent's context. Four raw answers fill Treg's and a fifth is left outside. The same answers in pipe0's data model are hair-thin rows, and many more fit."
          >
            <Said by="Treg">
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
            them="Treg"
            title="It stops at the answer"
            seconds={5}
            figure={Stations}
            shows="A record on a line. With Treg it passes one station and stops. With pipe0 it goes on through two more."
          >
            <Said by="Treg">
              Treg routes a call and returns the result. There are no triggers
              or scheduled workflows.
            </Said>
            <Said by="pipe0">
              Data moves from an agent session into a sheet. There it can run on
              a schedule, answer a webhook, or react to a signal. One tool,
              every automation.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing results in a test ===== */}
      <Band>
        <SectionHead align="start" boxed title="Comparing results in a test." />
        <Versus
          them="Treg"
          label="pipe0's results compared with Treg's in our test"
          shows="Twenty dots per tool, one for every 5% of the mobile numbers looked up. Nineteen are filled for pipe0 and seventeen for Treg: the share that came back usable."
          seconds={4}
          art={resultsTally}
          legend="Treg ran live in October 2026: 97 mobile and 120 email lookups. pipe0's side replays its providers' answers from the same benchmark. One dot is 5%."
          rows={results}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where Treg is ahead." />
        <Ahead them="Treg" features={ahead} />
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

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
