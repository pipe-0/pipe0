import { createFileRoute } from "@tanstack/react-router";

import {
  Ahead,
  Handset,
  Packed,
  People,
  type AheadFeature,
} from "@/components/features/compare/ahead";
import {
  Cover,
  Limitation,
  Said,
} from "@/components/features/compare/agent-stages";
import { Sealed, Stations } from "@/components/features/compare/figures";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import {
  ClosedBox,
  OpenSteps,
  Versus,
  type VersusRow,
} from "@/components/features/compare/versus";
import { Friends } from "@/components/features/compare/versus-friends";
import { Band, SectionHead } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { CloseBand, PageHero } from "@/components/landing-shell";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/components/seo/json-ld";
import { Term, termUrl } from "@/components/term";
import { absoluteUrl, seo } from "@/lib/seo";

/**
 * Comparison page: pipe0 vs FullEnrich.
 *
 * A page of its own. The copy, the order of the sections and the layout all
 * live in this file; the blocks under components/features/compare are there
 * to reuse, and any of them can give way to something built for this page.
 * Writing rules and the list the sitemap reads: src/lib/compare/pages.ts.
 */

const path = "/compare/pipe0-vs-fullenrich";
/** The whole <title>, written for search results; both brand names. */
const title = "pipe0 vs FullEnrich (2026): Waterfalls and Prices Compared";
const description =
  "Compare pipe0 and FullEnrich for waterfall enrichment: a waterfall you can reorder vs a fixed one, contact data vs a full enrichment engine, and what an email or a mobile number costs.";

/* ---- Where FullEnrich is ahead ------------------------------------------- */

/* What FullEnrich has and pipe0 does not have yet. An icon, a name and one
   line, a dozen words at most. */
const ahead: AheadFeature[] = [
  {
    name: "Phone verification",
    what: "Checks line status and, in North America, the owner's name.",
    icon: <Handset />,
  },
  {
    name: "No-code apps",
    what: "Zapier, Make, and n8n nodes run enrichment without code.",
    icon: <Packed />,
  },
  {
    name: "Sub-accounts",
    what: "Separate API activity and webhook routing inside one workspace.",
    icon: <People />,
  },
];

/* ---- Like for like --------------------------------------------------- */

/* Compared row by row. One line of text per side and nothing under it. */
const waterfalls: VersusRow[] = [
  {
    topic: "Providers",
    pipe0: "Named, benchmarked, and yours to pick.",
    them: "20+ providers behind one brand.",
  },
  {
    topic: "Order",
    pipe0: "You set it, per waterfall.",
    them: "Set by FullEnrich, by location and industry.",
  },
  {
    topic: "Validation",
    pipe0: "A step you add, with the validator you choose.",
    them: "Built in: every email is checked before it is returned.",
  },
  {
    topic: "Work email",
    pipe0: "About 3 cents",
    them: "3.5 to 5.8 cents",
  },
  {
    topic: "Mobile number",
    pipe0: "About 10 cents",
    them: "35 to 58 cents",
  },
];

/* ---- Sources ---------------------------------------------------------- */

/* FullEnrich's own pages that its side of the page is taken from. */
const sources = [
  {
    label: "FullEnrich waterfall enrichment",
    href: "https://fullenrich.com/waterfall-enrichment",
  },
  {
    label: "FullEnrich pricing",
    href: "https://fullenrich.com/pricing",
  },
  {
    label: "FullEnrich API docs",
    href: "https://docs.fullenrich.com",
  },
  {
    label: "FullEnrich providers",
    href: "https://docs.fullenrich.com/api/v2/providers/overview.md",
  },
  {
    label: "FullEnrich MCP server",
    href: "https://help.fullenrich.com/en/articles/14190120-mcp-server",
  },
];

/* ---- Questions ------------------------------------------------------- */

/** Also the page's FAQPage structured data, so the two can't drift. */
const faqs: Faq[] = [
  {
    q: "Is pipe0 a FullEnrich alternative?",
    a: "Yes. pipe0 runs waterfalls for work emails and mobile numbers like FullEnrich does, and you can change the providers and their order. It also covers company data, search, formulas, and classification in the same engine.",
  },
  {
    q: "Which is cheaper, FullEnrich or pipe0?",
    a: "pipe0. A work email is about 3 cents and a mobile number about 10 cents. FullEnrich charges 3.5 to 5.8 cents and 35 to 58 cents, depending on the plan. For 1,000 of each, that is about $130 against $385 to $638.",
  },
  {
    q: "Does FullEnrich have an API?",
    a: "Yes. Enrichment is asynchronous: you send up to 100 contacts per request and results arrive by webhook. FullEnrich also has an MCP server and a CLI.",
  },
  {
    q: "What is waterfall enrichment?",
    a: "A waterfall asks several data providers for the same thing, one after the other, and stops at the first answer. It raises coverage. Which provider comes first decides how accurate the result is.",
    link: {
      href: termUrl("waterfall"),
      label: "Waterfall enrichment, explained",
    },
  },
];

export const Route = createFileRoute("/_landing/compare/pipe0-vs-fullenrich")({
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
          {
            "@type": "Thing",
            name: "FullEnrich",
            url: "https://fullenrich.com",
          },
        ],
      }),
      jsonLd(faqJsonLd(faqs)),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "pipe0 vs FullEnrich" },
        ]),
      ),
    ],
  }),
  component: FullEnrichPage,
});

function FullEnrichPage() {
  return (
    <>
      <PageHero
        art={<Friends them="FullEnrich" />}
        wide
        title="Comparing pipe0 and FullEnrich."
        lede="FullEnrich does one thing well: it runs a waterfall of 20+ providers and returns an email or a mobile number. pipe0 has waterfalls like it, with the lid off. You can change them, and they sit next to everything else an enrichment workflow needs."
      />

      {/* ===== Limitations ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Three limitations and how we addressed them."
        />
        {/* Set like an article: each limitation is a passage on the left
            half and a figure on the right half, on blueprint paper. Every
            passage says what FullEnrich does and then what pipe0 does, each
            under its mark. */}
        <div className="border-t border-[var(--rule)]">
          <Limitation
            n={1}
            them="FullEnrich"
            title="A waterfall you can't open"
            seconds={5}
            figure={Sealed}
            shows="On FullEnrich's side a request goes into a closed box and an answer comes out; the steps inside are not shown. On pipe0's side the same steps lie open, and one of them is moved to the top."
          >
            <Said by="FullEnrich">
              FullEnrich picks the providers and their order for each contact,
              by location and industry. The order is not published, and the
              result does not say which provider found it.
            </Said>
            <Said by="pipe0">
              You choose the providers and their order for every{" "}
              <Term is="waterfall">waterfall</Term>. Chain a validation step
              behind it, and choose who validates.
            </Said>
          </Limitation>

          <Limitation
            n={2}
            them="FullEnrich"
            title="Built for one job"
            seconds={5}
            figure={Stations}
            shows="A record on a line. With FullEnrich it passes one station and has one more thing written on it. With pipe0 it passes three stations of three kinds and comes out with all of it."
          >
            <Said by="FullEnrich">
              FullEnrich finds emails and mobile numbers, and it does that well.
              The steps before and after belong to another tool.
            </Said>
            <Said by="pipe0">
              Contact data is one operation among many: company data, news,
              formulas, classification. They sit behind one interface and chain
              into a workflow.
            </Said>
          </Limitation>

          <Limitation
            n={3}
            them="FullEnrich"
            title="Coverage ends at one waterfall"
            seconds={5}
            figure={Cover}
            shows="A square stands for everyone you are looking for. One circle, FullEnrich's waterfall, covers part of it. Three more circles, further providers in pipe0, cover the rest."
          >
            <Said by="FullEnrich">
              What FullEnrich finds is what its 20+ providers find together.
            </Said>
            <Said by="pipe0">
              A whole waterfall provider is one step for us. Surfe runs inside
              pipe0&apos;s default waterfalls, next to providers like Wiza and
              Crustdata, and we keep adding more. Our coverage and accuracy are
              industry-leading.
            </Said>
          </Limitation>
        </div>
      </Band>

      {/* ===== Comparing waterfalls and price ===== */}
      <Band>
        <SectionHead
          align="start"
          boxed
          title="Comparing waterfalls and price."
        />
        <Versus
          them="FullEnrich"
          label="pipe0's waterfalls and prices compared with FullEnrich's"
          shows="pipe0 drawn as three steps in the open, with the last one moved to the top. FullEnrich drawn as a closed box: a request goes in and an answer comes out."
          seconds={4}
          art={{ pipe0: OpenSteps, them: ClosedBox }}
          legend="FullEnrich's prices are from its Pro plans, November 2026."
          rows={waterfalls}
        />
      </Band>

      {/* ===== Honest verdict ===== */}
      <Band>
        <SectionHead align="start" title="Where FullEnrich is ahead." />
        <Ahead them="FullEnrich" features={ahead} />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand
        title="Waterfalls, and the rest of the job."
        lede="The first 20 credits are on us. No credit card required."
      />

      <Sources items={sources} checked="November 2026" />
    </>
  );
}
