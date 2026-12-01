import { createFileRoute, Link } from "@tanstack/react-router";
import { CodeSample } from "@/components/code-sample";
import { InAndOut, TwoIdeas } from "@/components/features/api-page/figures";
import { Questions } from "@/components/features/compare/questions";
import { tally, Versus } from "@/components/features/compare/versus";
import {
  Band,
  Break,
  breakFrame,
  BreakHead,
  ButtonLink,
  card,
  SectionHead,
  type,
} from "@/components/grid";
import { ApiFilm } from "@/components/landing/api-film";
import { FilmHero, FilmSky, InlineScene } from "@/components/landing/film-hero";
import { rows as prices } from "@/components/landing/landing-economics";
import type { Faq } from "@/components/landing/landing-faq";
import { coverageBars } from "@/components/landing/landing-proof";
import { CloseBand } from "@/components/landing-shell";
import {
  faqJsonLd,
  jsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { getCatalogCounts, getProviderTiles } from "@/lib/marketing.functions";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * Product page: the API, for people who build products and scripts on it.
 * Most of them meet pipe0 here for the first time.
 *
 * It tells one story, and every section is one step of it:
 *
 * 1. Two ideas are enough: search finds records, pipes add properties.
 * 2. A whole workflow of them is one request.
 * 3. What you can put in it: the catalog.
 * 4. It is an engine you can build a product on.
 * 5. The data and the price.
 *
 * Rules (2026-12-01, after several rejected versions):
 * - It is made of the site's own parts and nothing else (grid.tsx, the
 *   drafting sheet, the compare pages' table). No ground, shadow, type size
 *   or link style of its own. If a part is missing something, the part gets
 *   it.
 * - One thing to look at per screen, and nothing on it that says nothing.
 * - Code in two places, the film and the request, and always whole: a
 *   reader who has never seen a pipe ID gets it inside the call it belongs
 *   to, next to what it does in plain words.
 * - Sections have room between them, and not always the same room.
 * - It says what pipe0 is and gives, never what other tools are not.
 *
 * The request is checked against @pipe0/client 1.0.45 (2026-12-01).
 */

const path = "/enrichment-api";
const description =
  "A fully featured, stateless API for enrichment and orchestration. Search finds records, pipes add properties to them, and a whole workflow is one request. From any language, with a typed client for TypeScript.";

/* ---- The request, line by line ------------------------------------------ */

/* The whole call, and beside five of its lines what they do, in words. */
const request: { code: string; does?: string }[] = [
  { code: "await pipe0.pipes.pipe({" },
  { code: "  input: people,", does: "For every person on your list" },
  { code: "  pipes: [" },
  {
    code: '    { pipe_id: "person:profile:waterfall@2" },',
    does: "Look them up",
  },
  {
    code: '    { pipe_id: "prompt:run@1", config: question },',
    does: "Ask AI if they fit",
  },
  {
    code: '    { pipe_id: "person:workemail:profileurl:waterfall@1", run_if: fits },',
    does: "If so, find their work email",
  },
  {
    code: '    { pipe_id: "message:send:slack@1", run_if: fits, ...slack },',
    does: "And tell your team in Slack",
  },
  { code: "  ]," },
  { code: "});" },
];

/** One request, as one card. The left half is what happens, in words; the
 *  right half is the call itself, on grey. Below desktop width each line of
 *  the call stands under the words for it. */
function Request() {
  const last = request.length - 1;
  return (
    <div className={cn(card, "overflow-hidden")}>
      {request.map((line, i) => (
        <div key={line.code} className="xl:grid xl:grid-cols-[38%_62%]">
          <div
            className={cn(
              "flex items-center px-6 sm:px-10",
              line.does ? "pt-5 max-xl:pb-2 xl:py-4" : "max-xl:hidden",
            )}
          >
            {line.does && <p className={type.heading}>{line.does}</p>}
          </div>
          <pre
            className={cn(
              "whitespace-pre-wrap break-words px-6 font-mono sm:px-10 xl:flex xl:items-center xl:border-l xl:border-[var(--rule)] xl:bg-[var(--well)]",
              type.small,
              // The lines that do something are in ink and stand apart.
              line.does ? "pb-5 text-foreground xl:py-4" : "py-1",
              i === 0 && "pt-8",
              i === last && "pb-8",
            )}
          >
            <CodeSample code={line.code} />
          </pre>
        </div>
      ))}
    </div>
  );
}

/* ---- Questions ---------------------------------------------------------- */

const faqs: Faq[] = [
  {
    q: "What does stateless mean here?",
    a: "A request contains everything that should happen. You send records and a list of pipes, and you get the records back with more on them. There is no table or workflow to create first, and nothing to keep in sync.",
  },
  {
    q: "Which languages can I use?",
    a: "Any language that can send JSON over HTTP. There is a typed client for TypeScript, and the docs show every example in TypeScript, Python, and cURL.",
    link: { href: "/docs", label: "Quickstart" },
  },
  {
    q: "Can one request do more than one enrichment?",
    a: "Yes. Pipes stack in one request, and each reads what the ones before it found. A pipe can also have a condition, so it only runs for records that meet it.",
    link: { href: "/docs/examples/qualify-and-email", label: "An example" },
  },
  {
    q: "How do large jobs work?",
    a: "A request takes up to 100 records, and small ones are answered in the same call. For larger jobs the client splits the records into batches, polls for the results, and waits when a rate limit asks it to.",
    link: { href: "/docs/rate-limits", label: "Rate limits" },
  },
  {
    q: "Can I test without paying?",
    a: "Yes. Sandbox requests return mock data in the same shape as real ones and cost nothing. New accounts also get 20 free credits for real requests.",
  },
  {
    q: "Can I use my own provider contracts?",
    a: "Yes. Store your own key for a provider and pipe0 uses it, for a small platform fee per call.",
    link: { href: "/docs/connections", label: "Connections" },
  },
];

/* ---- Page --------------------------------------------------------------- */

export const Route = createFileRoute("/_landing/enrichment-api")({
  loader: async () => {
    const [providers, catalog] = await Promise.all([
      getProviderTiles(),
      getCatalogCounts(),
    ]);
    return { providers, catalog };
  },
  head: () => ({
    ...seo({ title: "Enrichment and orchestration API", description, path }),
    scripts: [
      jsonLd(softwareApplicationJsonLd({ description })),
      jsonLd(faqJsonLd(faqs.map((f) => ({ q: f.q, a: f.a })))),
    ],
  }),
  component: EnrichmentApiPage,
});

/** Where a figure stands under its section's head. */
const figure = "px-6 pb-16 sm:px-10 sm:pb-24 lg:px-12";

function EnrichmentApiPage() {
  const { providers, catalog } = Route.useLoaderData();
  const [mobile, email] = prices;
  return (
    <>
      <FilmHero
        title={
          <>
            Orchestrate any enrichment
            <br className="max-sm:hidden" />{" "}
            <span className="whitespace-nowrap">
              in one{" "}
              <InlineScene name="api" className="-ml-[0.1em] -mr-[0.18em]" /> API
              call.
            </span>
          </>
        }
      >
        <div className="mt-8">
          <ButtonLink to="/docs">Visit the docs</ButtonLink>
        </div>
      </FilmHero>

      <FilmSky>
        <ApiFilm />
      </FilmSky>

      {/* ===== 1. The two ideas ===== */}
      <Band>
        <SectionHead
          title="Search finds records. Pipes add properties."
          lede="With these two ideas you can build almost any enrichment workflow."
        />
        <div className={figure}>
          <TwoIdeas className="mx-auto max-w-[940px] max-sm:-mx-6" />
        </div>
      </Band>

      {/* ===== 2. One request. The page's one break from the grid: a card
              on the muted ground. ===== */}
      <Break>
        <BreakHead
          title="A whole workflow is one request."
          lede="A pipe is one step: find an email, ask AI a question, send a message. List the steps, and pipe0 runs them for every record."
        />
        <div className={breakFrame}>
          <Request />
        </div>
        {/* Room for the ground to fade back to white under the card. */}
        <div aria-hidden className="h-24 sm:h-44" />
      </Break>

      {/* ===== 3. The catalog: dense and short ===== */}
      <Band>
        <div className="lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-12">
            <h2 className={type.title}>
              {catalog.searches}&nbsp;searches.
              <br />
              {catalog.pipes}&nbsp;pipes. One&nbsp;key.
            </h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/docs/search-catalog" tone="secondary">
                Search catalog
              </ButtonLink>
              <ButtonLink to="/docs/pipe-catalog" tone="secondary">
                Pipe catalog
              </ButtonLink>
            </div>
          </div>
          <ul className="grid grid-cols-6 gap-px border-[var(--rule)] bg-[var(--rule)] max-lg:border-t sm:grid-cols-9 lg:border-l">
            {providers.map((provider, i) => (
              <li
                key={provider.id}
                className={cn(
                  "flex h-16 items-center justify-center bg-background sm:h-24",
                  // 27 fill three rows of nine; on a phone 24 fill four of six.
                  i > 23 && "max-sm:hidden",
                )}
              >
                <img
                  src={provider.logoUrl}
                  alt={provider.label}
                  title={provider.label}
                  loading="lazy"
                  className="size-7 rounded-[8px] object-contain sm:size-8"
                  style={{ backgroundColor: provider.tileColor ?? undefined }}
                />
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* ===== 4. The engine ===== */}
      <Band>
        <SectionHead
          title="An engine, not a remote control."
          lede="A fully featured, stateless API. Strong enough to power a CRM or an applicant tracking system."
        />
        <div className={figure}>
          <InAndOut className="mx-auto max-w-[860px]" />
        </div>
      </Band>

      {/* ===== 5. The data and the price, set as the compare pages set a
              result: counted out on paper, then a table. ===== */}
      <Band>
        <SectionHead
          boxed
          title="World-class data, at a new price point."
        />
        <Versus
          names={{ pipe0: "Waterfall", them: "Traditional waterfall" }}
          label="pipe0's waterfall compared with a traditional waterfall"
          shows="Twenty dots for each waterfall, one for every 5% of 150 people looked up. Nineteen are filled for pipe0 and fourteen for a traditional waterfall: the share whose mobile number was found."
          seconds={4}
          art={{ pipe0: tally(19, "pipe0"), them: tally(14, "them") }}
          legend={
            <>
              150 LinkedIn profiles, the same for both. One dot is 5%.{" "}
              <Link
                to="/blog/$slug"
                params={{ slug: "cheapest-first-waterfall" }}
                className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              >
                Method and data
              </Link>
            </>
          }
          rows={[
            {
              topic: "Mobile numbers found",
              pipe0: coverageBars[0].value,
              them: coverageBars[1].value,
            },
            {
              topic: "Cost per mobile number",
              pipe0: `${mobile.ours.volume}¢`,
              them: mobile.range,
            },
            {
              topic: "Cost per work email",
              pipe0: `${email.ours.volume}¢`,
              them: email.range,
            },
          ]}
        />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand title="Make your first call." />
    </>
  );
}
