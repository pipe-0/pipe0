import { seo, SITE_DESCRIPTION } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { MarkRow, SkyHero } from "@/components/landing/film-hero";
import { HeroMorph, HeroStill } from "@/components/landing/hero-morph";
import { LandingData } from "@/components/landing/landing-data";
import { faqItems } from "@/components/landing/landing-faq";
import { LandingFounder } from "@/components/landing/landing-founder";
import { LandingReplaces } from "@/components/landing/landing-replaces";
// Off the homepage for now; see where it used to render, below.
// import { LandingSpotlight } from "@/components/landing/landing-spotlight";
import { LandingLevels } from "@/components/landing/landing-story";
import { Sunrise } from "@/components/landing/landing-sunrise";
import { LandingWell } from "@/components/landing/landing-well";
import { OurKind, SlowKinds } from "@/components/landing/landing-pov";
import { LandingValue } from "@/components/landing/landing-value";
import {
  GridCtas,
  PaperHead,
  Section,
  frame,
  frameBox,
  type,
} from "@/components/grid";
import { cn } from "@/lib/utils";
import { QuestionList } from "@/components/features/compare/questions";
import type { ReactNode } from "react";
import {
  jsonLd,
  faqJsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { Image } from "@/components/image";

/* What the product is and does, for the structured data. The description
   people see in a share or a search result is the site's (lib/seo.ts). */
const homeDescription =
  "Turns any GTM play or data idea into a production system with pipe0. Find and enrich B2B contacts across 50+ providers, build Clay-like tables, and run automations from an agent, the API, or MCP. Pay only for results.";

/* The cost multiple vs Clay, approved in the positioning evidence file. The
   word joiner after the dash keeps "6–" from ending a line on a phone. */
const CLAY_MULTIPLE = "6–\u206012x";

type Logo = {
  src: string;
  alt: string;
  className: string;
  width: number;
  height: number;
  /** For a company that publishes only a mark: its name, set beside it. */
  name?: string;
  /** Already drawn in black and white, so it is not flattened to black. */
  asIs?: boolean;
  /** Left out below lg, so the marks that remain fill even rows. */
  wide?: boolean;
};

/* Two rows on desktop: seven beside the label, then eight across the full
   width, on the same columns. */
const trustedLogos: Logo[][] = [
  [
    {
      src: "/media/website/logos/zeroclick.svg",
      alt: "ZeroClick",
      className: "block h-5 w-auto",
      width: 159,
      height: 30,
    },
    {
      src: "/media/website/logos/lightfield.svg",
      alt: "Lightfield",
      className: "block h-[18px] w-auto",
      width: 87,
      height: 16,
    },
    {
      src: "/media/website/logos/augusta-dark.svg",
      alt: "Augusta Labs",
      className: "block h-[18px] w-auto",
      width: 4288,
      height: 924,
    },
    {
      src: "/media/website/logos/aries-light.svg",
      alt: "Aries",
      className: "block h-5 w-auto",
      width: 28,
      height: 11,
      wide: true,
    },
    {
      src: "/media/website/logos/tempo.svg",
      alt: "Tempo",
      className: "block h-[18px] w-auto",
      width: 141,
      height: 30,
    },
    {
      src: "/media/website/logos/fulfillment.webp",
      alt: "Fulfillment.com",
      className: "block h-7 w-auto",
      width: 360,
      height: 96,
    },
    {
      src: "/media/website/logos/mercor-mark.svg",
      alt: "Mercor",
      className: "block h-5 w-auto",
      width: 22,
      height: 20,
      name: "Mercor",
    },
  ],
  [
    {
      src: "/media/website/logos/thecompany.svg",
      alt: "The Company Company",
      className: "block h-[26px] w-auto",
      width: 986,
      height: 200,
    },
    {
      src: "/media/website/logos/expand.svg",
      alt: "Expand",
      className: "block h-4 w-auto",
      width: 115,
      height: 20,
    },
    {
      src: "/media/website/logos/zeroprime.svg",
      alt: "Zero Prime",
      className: "block h-5 w-auto",
      width: 160,
      height: 31,
      wide: true,
    },
    {
      src: "/media/website/logos/taleva-mark.png",
      alt: "Taleva",
      className: "block h-[22px] w-auto",
      width: 398,
      height: 419,
      name: "Taleva",
    },
    {
      src: "/media/website/logos/imdigital-mark.svg",
      alt: "IM Digital",
      className: "block h-6 w-auto",
      width: 121,
      height: 45,
    },
    {
      src: "/media/website/logos/continual-mark.svg",
      alt: "Continual",
      className: "block h-5 w-auto",
      width: 24,
      height: 24,
      name: "Continual",
    },
    {
      // One colour, with the white of its mascot's face kept.
      src: "/media/website/logos/qodo.svg",
      alt: "Qodo",
      className: "block h-8 w-auto",
      width: 135,
      height: 46,
      asIs: true,
    },
    {
      // Greyscale, so the U stays cut out of its square.
      src: "/media/website/logos/usermotion.png",
      alt: "UserMotion",
      className: "block h-4 w-auto",
      width: 560,
      height: 76,
      asIs: true,
      wide: true,
    },
  ],
];

export const Route = createFileRoute("/_landing/")({
  staticData: { sky: true },
  head: () => {
    const page = seo({
      description: SITE_DESCRIPTION,
      path: "/",
    });
    return {
      ...page,
      scripts: [
        jsonLd(softwareApplicationJsonLd({ description: homeDescription })),
        jsonLd(faqJsonLd(faqItems.map((f) => ({ q: f.q, a: f.a })))),
      ],
    };
  },
  component: Home,
});

/** A column's title that runs on: the name in ink (wrap it in
 *  `text-foreground`), the rest of the sentence in grey. */
const halfTitle = cn(type.title, "text-pretty text-muted-foreground");

function Home() {
  return (
    <>
      {/* ===== Hero: the sky runs from the top of the page, behind the
              header, to the foot of the film. On it, in white, the claim
              and the way in; under them the film, which is the
              explanation. Nothing else. Sizes: film-hero.tsx `SkyHero`.

              The film's size follows the screen's height. Up to about
              1060px of height it is 1200px wide. On taller screens it
              grows into the room the claim leaves (--film-max), up to
              1400px. ===== */}
      <SkyHero
        title="Agentic GTM to scale human ideas"
        actions={<GridCtas tone="inverse" className="mt-8 justify-center" />}
        still={<HeroStill />}
      >
        <HeroMorph />
      </SkyHero>

      {/* From here the page is paper (grid.tsx, "Paper"): no rails, no
          rules. Type and drawings stand on it, and white cards. */}

      {/* ===== Customers: one quiet line and the marks, straight on the
              paper. From tablet width up they are all there, in rows. On a
              phone they are one row that drifts by on its own, so the
              reader reaches what pipe0 is without reading fifteen names
              and without having to swipe (Florian, 2026-12-14: "definitely
              not a horizontal scroll"). ===== */}
      <MarkRow
        label="Used by GTM and product teams at"
        drift
        className="sm:gap-x-0 sm:gap-y-9"
      >
        {trustedLogos.flat().map((logo) => {
          const mark = (
            <Image
              src={logo.src}
              alt={logo.name ? "" : `${logo.alt} logo`}
              width={logo.width}
              height={logo.height}
              className={`${logo.className} max-w-none object-contain`}
            />
          );
          return (
            <li
              key={logo.alt}
              className={cn(
                // Eight to a row on a desktop, so fifteen make two
                // rows; four to a row on a tablet.
                "flex h-9 shrink-0 items-center opacity-70 sm:basis-1/4 sm:justify-center lg:basis-[12.5%]",
                !logo.asIs && "[&_img]:brightness-0",
              )}
            >
              {logo.name ? (
                // A mark without a wordmark is set with its name.
                <span className="flex items-center gap-2">
                  {mark}
                  <span className="text-[18px] font-semibold tracking-[-0.02em] text-black">
                    {logo.name}
                  </span>
                </span>
              ) : (
                mark
              )}
            </li>
          );
        })}
      </MarkRow>

      {/* ===== What pipe0 is: the three kinds of product it combines, by
              name, falling into one. A head and one drawing, the width of
              the screen, moved by the reader's scrolling. ===== */}
      <Section className="lg:pb-16">
        {/* The words stay in front of a cloud that drifts up over them. */}
        <PaperHead
          className="z-10"
          title={"Tables, MCP servers, and data\u00a0APIs, forged into one product."}
          lede="It makes sense the moment you try it."
        />
        <div className="mt-6 sm:mt-8">
          <LandingWell />
        </div>
      </Section>

      {/* ===== What that makes possible: the three levels go-to-market
              work happens on, and what pipe0 does on each. ===== */}
      <Section>
        {/* The head is the levels' own: it stops with them while the
            page's scrolling goes through the three. */}
        <LandingLevels
          head={<PaperHead title="One framework for three levels of GTM." />}
        />
      </Section>

      {/* ===== Surfaces ("Work anywhere."): the row of interface cards that
              moves sideways as the page scrolls. Commented out on purpose
              (Florian, 2026-11-13): the section is good, it just doesn't
              sit well on this page. The component is complete and unused,
              ready for another page: components/landing/landing-spotlight.
              It draws its own ground and rules, so it is not a Band.

      <LandingSpotlight />
          ===== */}

      {/* ===== Our point of view, from /mcp: the two kinds of tool an
              agent is slow with, each drawn, and then what pipe0 does
              instead, one wide card with its words beside its drawing and
              the sun coming up behind it. No tool is named. ===== */}
      <Section>
        <PaperHead title="Why today’s agentic GTM tools are slow & brittle." />
        {/* In front of the sunrise, whose first light reaches up to it. */}
        <div className={cn(frame, "relative z-10 mt-10 sm:mt-14")}>
          <SlowKinds />
        </div>
        <Sunrise>
          <OurKind />
        </Sunrise>
      </Section>

      {/* ===== The stack it replaces, and what the one system holds:
              two columns straight on the paper, with no card. After two
              sections of cards the page needs a place that is only type
              and small things, and before the charts' cards it gets one.
              Each column has its sentence and its list. ===== */}
      <Section>
        <div
          className={cn(
            frameBox,
            "grid gap-x-20 gap-y-20 max-sm:px-6 lg:grid-cols-2",
          )}
        >
          <div>
            <h2 className={halfTitle}>
              <span className="text-foreground">Replace a tangled stack</span>{" "}
              <span className="whitespace-nowrap">with one system.</span>
            </h2>
            <div className="mt-10 max-w-[30rem] sm:mt-12">
              <LandingReplaces />
            </div>
          </div>
          <div>
            <h2 className={halfTitle}>
              <span className="text-foreground">
                An entire catalog of GTM data.
              </span>{" "}
              <span className="whitespace-nowrap">
                High&#8209;quality &amp; curated.
              </span>
            </h2>
            <div className="mt-10 max-w-[30rem] sm:mt-12">
              <LandingData card />
            </div>
          </div>
        </div>
      </Section>

      {/* ===== Proof: how much comes back, how fresh it is and what it
              costs, on three cards the page’s scrolling deals onto one another. ===== */}
      <Section>
        <LandingValue
          head={
            <PaperHead title="Built for companies betting on world-class data quality." />
          }
        />
      </Section>

      {/* ===== Founder: a person and a sentence, with no card. ===== */}
      <Section>
        <LandingFounder />
      </Section>

      {/* ===== Questions: closed, in one column. Every answer is in the
              page either way. ===== */}
      {/* No room under it: the footer brings its own. */}
      <Section className="pb-0 sm:pb-0 lg:pb-0 lg:pt-16">
        <PaperHead title="Questions teams ask before switching." />
        <div className={cn(frameBox, "mt-8 max-sm:px-6 sm:mt-12")}>
          <div className="mx-auto max-w-[760px]">
            <QuestionList items={faqItems} />
          </div>
        </div>
      </Section>

      {/* The page's close is its footer: _landing.tsx, `Footer paper`. */}
    </>
  );
}
