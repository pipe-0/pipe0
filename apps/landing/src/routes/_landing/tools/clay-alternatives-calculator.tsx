import { createFileRoute } from "@tanstack/react-router";
import { Band, SectionHead, pad } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { ProductAd } from "@/components/blog/blog-cta";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import { ClayAlternatives } from "@/components/features/tools/clay-alternatives";
import {
  faqJsonLd,
  jsonLd,
  webApplicationJsonLd,
} from "@/components/seo/json-ld";
import { Mark } from "@/components/tool-mark";
import { factSources } from "@/lib/compare/alternatives";
import { sources, sourcesChecked } from "@/lib/pricing/alternatives";
import { seo } from "@/lib/seo";
import { toolPages, toolPath } from "@/lib/tools/pages";

const tool = toolPages.find((t) => t.slug === "clay-alternatives-calculator")!;

/* The numbers in these answers are the ones lib/pricing/alternatives.ts
   computes with. Change them together. */
const faqs = [
  {
    q: "What is the Clay alternatives calculator?",
    a: "A free tool for exploring Clay alternatives with real numbers. It compares two tools at a time out of Clay, pipe0, Floqer, Freckle, Bitscale and Deepline. You set how many contacts you enrich a month and whether you need work emails, mobile numbers or both. It shows each tool's monthly bill from its published prices, what you save, and how the two differ: table first or agent first, an API without a table, and rows per table. To change a tool, drag another one onto its name.",
  },
  {
    q: "Is the Clay alternatives calculator free?",
    a: "Yes. There is no sign-up, and the bills are worked out in your browser.",
  },
  {
    q: "How is each bill worked out?",
    a: "From the prices each tool publishes, on monthly billing. A list needs a number of credits, and the bill is the cheapest way to buy them: the smallest plan that covers the list, or a smaller plan and extra credits where the tool publishes a price for them. The prices were read in December 2026 and the pages are linked at the end of this one.",
  },
  {
    q: "What does a work email or a mobile number cost on each tool?",
    a: "Five of the six tools charge what the provider that answers costs, so one tool has many prices for the same mobile number. The calculator prices one provider's result on every tool: LeadMagic's, where the tool publishes it. That is 0.25 credits for a work email and 2 for a mobile number on pipe0 at its high-volume price, 1.5 and 5 credits on Floqer, 1 and 6 on Bitscale, and 3.4¢ and 16.8¢ on Deepline. Freckle charges 0.28 credits for the email and lists no LeadMagic price for a mobile number, so its own source stands in at 2.06 credits. Clay shows a provider's price only inside its app, so the figures of its own pricing calculator are used: 1 Data Credit and 3 Actions for a work email, 5 and 3 for a phone number.",
  },
  {
    q: "What is pipe0's high-volume price?",
    a: "A lower credit price for a lookup you run a lot. A plan has billing slots, one on the $49 plan and six on the $149 plan, and a slot puts one lookup on its high-volume price. The calculator uses that price wherever the plan has a slot for it, and the standard one, 0.5 and 3 credits, where it has none.",
  },
  {
    q: "Does a tool charge for a contact it finds nothing for?",
    a: "pipe0, Floqer and Bitscale charge for a result, not for an attempt. Clay charges nothing when a whole waterfall finds nothing, and charges every step that returns data, also a result that then fails validation. Deepline's docs say the earlier calls of a waterfall can be billable, misses included. Freckle's pricing page does not say. The calculator counts found contacts on every tool.",
  },
  {
    q: "What do table first and agent first mean?",
    a: "They are kinds of Clay alternative. In a table-first tool the list is a table and every enrichment is a column, as in Clay. An agent-first tool gives the data to an AI agent directly. A workflow-first tool runs every record through one workflow. pipe0 is table first and agent first: a team works in the table, and an agent gets the same data in one call. An API without a table returns the enriched record in the same call. Clay and Floqer have APIs too; theirs operate a table or a workflow. Row limits are the ones each tool publishes for its self-serve plans, and Bitscale and Floqer publish a higher one for Enterprise.",
  },
  {
    q: "What does the calculator leave out?",
    a: "How many contacts each tool finds. No tool returns a mobile number for every row, and how many it returns differs by tool and by list, so the lowest bill is not always the lowest price for the list you end up with. Annual billing, your own provider keys and everything a table does besides these two lookups are left out as well.",
  },
];

export const Route = createFileRoute("/_landing/tools/clay-alternatives-calculator")({
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle:
        "Free Clay alternatives calculator: compare 6 tools on real prices | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      keywords: [
        "free clay alternatives calculator",
        "clay alternatives calculator",
        "clay alternatives pricing",
        "clay cost calculator",
        "clay pricing calculator",
        "floqer pricing",
        "bitscale pricing",
        "freckle pricing",
        "deepline pricing",
      ].join(","),
    }),
    scripts: [
      jsonLd(
        webApplicationJsonLd({
          name: tool.title,
          description: tool.description,
          path: toolPath(tool.slug),
          category: "BusinessApplication",
          features: [
            "Compares two of Clay, pipe0, Floqer, Freckle, Bitscale and Deepline at a time",
            "Monthly bill for a contact list, from each tool's published prices",
            "What one tool saves against the other",
            "Data model, API and rows per table side by side",
          ],
        }),
      ),
      jsonLd(faqJsonLd(faqs)),
    ],
  }),
  component: ClayAlternativesCalculatorPage,
});

function ClayAlternativesCalculatorPage() {
  return (
    <>
      <PageHero
        plain
        title={
          <>
            Free{" "}
            <span className="whitespace-nowrap">
              {/* Clay's mark, at the height of the letters. */}
              <span className="mr-[0.18em] inline-block size-[0.8em] align-[-0.06em]">
                <Mark tool="Clay" size="100%" />
              </span>
              Clay
            </span>{" "}
            alternatives calculator.
          </>
        }
        lede="Explore Clay alternatives with real numbers. Compare two of Clay, pipe0, Floqer, Freckle, Bitscale and Deepline at a time: the monthly bill for your list, what you save, and how the two tools differ."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <ClayAlternatives />
        </div>
      </Band>

      <Band plain>
        <div className={pad}>
          <ProductAd variant="sky" />
        </div>
      </Band>

      <Band plain>
        <SectionHead title="Frequently asked questions." />
        <Questions items={faqs} />
      </Band>

      <Sources
        plain
        items={[...sources, ...factSources]}
        checked={sourcesChecked}
      />
    </>
  );
}
