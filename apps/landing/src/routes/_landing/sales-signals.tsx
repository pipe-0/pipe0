import { createFileRoute } from "@tanstack/react-router";
import { Questions } from "@/components/features/compare/questions";
import {
  Catalog,
  Engine,
  FixedMenu,
  Outreach,
  OwnMenu,
} from "@/components/features/signals-page/figures";
import {
  figureRoom,
  Tile,
  tiles,
} from "@/components/landing/figure-tile";
import {
  Band,
  Cell,
  Cells,
  GridCtas,
  paperPad,
  SectionHead,
} from "@/components/grid";
import { SkyHero } from "@/components/landing/film-hero";
import type { Faq } from "@/components/landing/landing-faq";
import { SignalFilm, SignalStill } from "@/components/landing/signal-film";
import {
  faqJsonLd,
  jsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * Product page: sales signals, for the person who wants to know when an
 * account or a contact is worth a message, and has looked at tools that
 * sell a fixed list of signals.
 *
 * pipe0 does not collect signals itself. It brings the ones data providers
 * sell, the ones a team's own tools produce, and the ones somebody can
 * work out from a search into one place, and every one arrives the same
 * way: as a row. The page tells that in four steps, and every section
 * answers what the one before it leaves open:
 *
 * 1. Hero: signals land on each account's last 30 days, and two of them
 *    join into the signal nobody sells.
 * 2. What can I get without building anything: the ready-made signals, by
 *    what you give pipe0 to watch. An index straight on the paper.
 * 3. Why the usual tools stop short: the same menu twice; a fixed list
 *    leaves out the signal a team wants, pipe0 switches it on.
 * 4. And beyond one signal: a team adds its CRM, its database and its own
 *    question to its signals, and the list ranks itself every morning.
 * 5. Then what: the account on top goes to its owner and into a sequence.
 *
 * Florian, 2026-12-21: "Then it finds the buyer and tells your team" and
 * "Build your own signal from three parts" carried no value for him. The
 * page now says what a signal engine is (4) and how signals turn into
 * outreach (5), with lemlist, Instantly and Amplemarket, which the
 * catalog enrols into.
 *
 * The words are a reader's: a signal, a list, a row, a search, a question.
 *
 * Every signal named here is one the catalog has (@pipe0/base 1.0.53, read
 * 2026-12-21). It has no signal for a changed web page or sitemap, and no
 * step that compares a value with the one before, so the page shows
 * neither.
 */

const path = "/sales-signals";
const description =
  "Track job changes, funding rounds, news, and booked meetings for lists of up to 10,000 people or companies. Build any other sales signal from a search and a question.";

/* ---- Questions ---------------------------------------------------------- */

const faqs: Faq[] = [
  {
    q: "What is a sales signal?",
    a: "Something that happens to a person or a company and tells you that now is a good time to get in touch: a new job, a funding round, a booked demo, a new job post.",
  },
  {
    q: "Which signals are ready-made?",
    a: "For a list of people: job changes, new titles, and relocations. For a list of companies: funding rounds, acquisitions, news mentions, and changes in headcount and hiring. From your own tools: Cal.com bookings, replies to email campaigns, incoming emails, and any webhook. From the open web: mentions on Hacker News and new posts in any RSS feed.",
  },
  {
    q: "Where do the signals come from?",
    a: "From data providers such as Crustdata, from your own tools such as Cal.com, and from the open web. pipe0 does not collect signals itself. It brings the sources into one place, so you are not limited to what one vendor tracks.",
  },
  {
    q: "How do I build a signal that is not on the list?",
    a: "Put a search on a schedule and ask a question about each new result. The search can be job posts, company news, LinkedIn or X posts, ads, or reviews. A scheduled search adds only results it has not seen before, and an AI step answers yes or no.",
  },
  {
    q: "How many people or companies can I watch?",
    a: "Up to 10,000 in one list, and as many lists as you need.",
  },
  {
    q: "How often does a signal I built run?",
    a: "On the schedule you give it, down to every 15 minutes.",
    link: { href: "/docs/sheets/schedules", label: "Schedules" },
  },
  {
    q: "What happens after a signal arrives?",
    a: "It is a row in a sheet, and the sheet's steps run on it: find the right person, find their work email, add them to HubSpot, Salesforce, or Attio, post to Slack, or start an email sequence.",
    link: { href: "/gtm-workflows", label: "GTM workflows" },
  },
  {
    q: "What does it cost?",
    a: "Watching a list costs nothing. A ready-made signal is billed when it arrives. A signal you build costs what its search and its steps cost.",
    link: { href: "/pricing", label: "Pricing" },
  },
];

/* ---- Page --------------------------------------------------------------- */

export const Route = createFileRoute("/_landing/sales-signals")({
  staticData: {
    sky: true,
    close: {
      title: "Start with the list you already have.",
      lede: "Give pipe0 your accounts or your contacts. Watching them costs nothing until something happens.",
    },
  },
  head: () => ({
    ...seo({
      title: "Sales signals: track any signal, build your own",
      description,
      path,
    }),
    scripts: [
      jsonLd(softwareApplicationJsonLd({ description })),
      jsonLd(faqJsonLd(faqs.map((f) => ({ q: f.q, a: f.a })))),
    ],
  }),
  component: SalesSignalsPage,
});

function SalesSignalsPage() {
  return (
    <>
      {/* ===== Hero: the claim, the way in, and the film, on the sky
              (film-hero.tsx `SkyHero`). ===== */}
      <SkyHero
        title={
          <>
            Track any sales signal.
            <br className="max-sm:hidden" /> Build the ones you can&#8217;t
            buy.
          </>
        }
        actions={<GridCtas tone="inverse" className="mt-8 justify-center" />}
        still={<SignalStill />}
      >
        <SignalFilm />
      </SkyHero>

      {/* ===== 2. Ready-made: an index straight on the paper, with no
              card and nothing moving. ===== */}
      <Band>
        <SectionHead
          title="Ready-made signals from data providers, your own tools, and the open web."
          lede="Watch up to 10,000 people or companies per list."
        />
        <div className="px-6 sm:px-10">
          <Catalog className="mx-auto max-w-[1040px]" />
        </div>
      </Band>

      {/* ===== 3. Why the usual tools stop short, as the homepage says it
              for agents (landing-pov.tsx): two cards side by side, each a
              drawing and its words. No tool is named. ===== */}
      <Band>
        <SectionHead title="Why most signal tools fall short." />
        <Cells className={tiles}>
          <Tile
            figure={<FixedMenu className={figureRoom} />}
            title="Fixed signal lists"
          >
            You choose from a list of standard signals: job changes,
            funding, news. Every GTM team acts on the same data. This leads to low-performing campaigns.
          </Tile>
          <Tile
            figure={<OwnMenu className={figureRoom} />}
            title="Ready-made signals, and your own"
          >
            Next to standard signals, pipe0 makes creating custom signals trivial. Build highly effective
            signal engines from third- and first-party data.
          </Tile>
        </Cells>
      </Band>

      {/* ===== 4. What a team builds around simple signals: one wide card,
              one table that fills and sorts itself, once. ===== */}
      <Band>
        <SectionHead
          title="Custom signal engines that previously required 1,000+ engineering hours."
          lede="Compose any signal from third-party data. Mix it with data from your CRM, database, or any other data source."
        />
        <Cells>
          <Cell className={cn(paperPad, "lg:px-16 lg:py-14")}>
            <Engine className="mx-auto max-w-[980px]" />
          </Cell>
        </Cells>
      </Band>

      {/* ===== 5. Then what: the account on top goes out. Straight on the
              paper after two sections of cards. ===== */}
      <Band>
        <SectionHead title="Turn a signal into outreach the moment it lands." />
        <div className="px-6 sm:px-10">
          <Outreach className="mx-auto max-w-[860px]" />
        </div>
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Questions about signals." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}
