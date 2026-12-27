import { createFileRoute } from "@tanstack/react-router";
import { Questions } from "@/components/features/compare/questions";
import {
  Flow,
  Quality,
  Records,
  type FlowStep,
  type QualityRow,
} from "@/components/features/crm-page/figures";
import {
  Band,
  Cell,
  Cells,
  GridCtas,
  PaperHead,
  paperPad,
  Section,
  SectionHead,
  sectionRoom,
} from "@/components/grid";
import { CrmFilm, CrmStill } from "@/components/landing/crm-film";
import { figureRoom, Tile } from "@/components/landing/figure-tile";
import { MarkRow, NamedMark, SkyHero } from "@/components/landing/film-hero";
import type { Faq } from "@/components/landing/landing-faq";
import { LandingValue } from "@/components/landing/landing-value";
import {
  faqJsonLd,
  jsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { getProviderTiles } from "@/lib/marketing.functions";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * Product page: CRM enrichment, for the person who looks after a CRM with
 * missing emails, old job titles and duplicates. Most of them meet pipe0
 * here for the first time.
 *
 * It tells one story, and every section answers what the one before it
 * leaves open:
 *
 * 1. Hero: one sentence to the agent, and the Salesforce list gets a
 *    column from the team's own database and its titles brought current.
 * 2. Can it reach my CRM: the three it works with.
 * 3. Will it cover my case: every record the team has, filled once, and
 *    every new one as it lands, whatever the CRM calls them.
 * 4. Can it do my flow: three flows teams ask for, as their steps.
 * 5. Is the data good: every kind of field and how it is got right, then
 *    the homepage's proof of what it finds and costs.
 *
 * Florian, 2026-12-21: show the use case, not pipe0's parts; "looks
 * before it writes" was not a true headline; data quality is about every
 * field, not only emails and phones.
 *
 * The write step is an "assert" in the product. A first-time reader hears
 * nothing in that word, so the page says what it does and names it once,
 * in the questions.
 *
 * Every fact here was read in the catalog (@pipe0/base 1.0.53, 2026-12-21):
 * the three CRMs, the sources to sync from (no Snowflake or BigQuery), and
 * what a write does on no match, one match and several.
 */

const path = "/crm-enrichment";
const description =
  "CRM enrichment for HubSpot, Salesforce, and Attio. Tell an agent what to keep current. pipe0 fills in emails, phone numbers, and job titles, and changes only the fields you name.";

/* ---- Where it works ---------------------------------------------------- */

const crms = ["hubspot", "salesforce", "attio"];

/* ---- Flows -------------------------------------------------------------- */

/* Three flows teams ask for, each step one the catalog has (@pipe0/base
   1.0.54): a webhook stream, contact and account assert, Postgres query,
   account match, merge after a confirm step. */
const flows: { title: string; says: string; steps: FlowStep[] }[] = [
  {
    title: "New signups, straight into your CRM",
    says: "Your app sends a webhook. pipe0 looks the person up and creates the contact, or updates the one you have.",
    steps: [
      { icon: "webhook", says: "A signup arrives" },
      { icon: "providers", says: "Look up the person" },
      { icon: "person", says: "Create or update the contact", ours: true },
    ],
  },
  {
    title: "Your product data, on every account",
    says: "Every night a query reads your database, finds each account by its domain, and writes the numbers onto it.",
    steps: [
      { icon: "time", says: "Every night" },
      { icon: "records", says: "Read paid seats from Postgres" },
      { icon: "object", says: "Write them onto each account", ours: true },
    ],
  },
  {
    title: "Duplicates, cleaned up",
    says: "pipe0 finds the accounts that share a domain, and merges each pair once you approve it.",
    steps: [
      { icon: "globe", says: "Find accounts that share a domain" },
      { icon: "boolean", says: "You approve each one" },
      { icon: "object", says: "Merge into the one you keep", ours: true },
    ],
  },
];

/* ---- Data quality ------------------------------------------------------- */

/* How each kind of field is got right. A number only where the provider
   benchmark has one (brain/positioning/evidence.md, sections A and G):
   ZeroBounce, pipe0's default verifier, passed no fake address on 100
   labelled ones; the page says so without the number. */
const quality: QualityRow[] = [
  {
    icon: "email",
    field: "Work emails",
    how: "From providers we tested on real records, then verified, so invalid addresses are caught before they reach your CRM.",
  },
  {
    icon: "phone",
    field: "Mobile numbers",
    how: "From the providers that find the most on our tests, asked in turn. You pay only for a number found.",
  },
  {
    icon: "title",
    field: "Job titles",
    how: "From current profile data, and checked again on your schedule, so a job change shows up in your CRM.",
  },
  {
    icon: "number",
    field: "Company data",
    how: "Size, funding, tech stack, and locations, from company data providers chosen by test, not by count.",
  },
  {
    icon: "news",
    field: "News and signals",
    how: "Funding rounds, job changes, hiring, and news about your accounts, as they happen.",
  },
  {
    icon: "records",
    field: "Your own data",
    how: "Plans, seats, and usage from Postgres, Databricks, Google Sheets, or any API, next to everything else.",
  },
];

/* ---- Questions ---------------------------------------------------------- */

const faqs: Faq[] = [
  {
    q: "Which CRMs does pipe0 work with?",
    a: "HubSpot, Salesforce, and Attio. You connect your own account, and pipe0 reads and writes contacts, companies, leads, deals, and custom objects.",
    link: { href: "/docs/connections", label: "Connections" },
  },
  {
    q: "What can it enrich?",
    a: "Work emails, mobile numbers, job titles, and full profiles for people. Size, funding, tech stack, and news for companies. A waterfall asks several providers in turn and bills only the one that found the answer.",
    link: { href: "/docs/pipe-catalog", label: "Everything in the catalog" },
  },
  {
    q: "Will it overwrite what my team entered?",
    a: "Not unless you ask it to. The create-or-update step gives a new record every value, and an existing record only the fields you named. A blank value never erases what is in the CRM.",
  },
  {
    q: "Can it create duplicates?",
    a: "Not with its create-or-update step, which looks for the record first: a contact by email, a company by its domain and its other domains, anything else by a unique field. If several records match, it stops, writes nothing, and lists them. Where many rows share one company, a claim step makes sure it is created once. A playbook finds the duplicates you already have and merges them after you approve each one.",
  },
  {
    q: "How is this different from an upsert?",
    a: "An upsert overwrites whatever you send. pipe0 calls its write step an assert. It leaves an existing record alone unless you name the fields to update, skips blank values, stops when more than one record matches, and tells you whether it created or updated.",
  },
  {
    q: "Can I sync data from my own database?",
    a: "Yes. A query against Postgres or Databricks, a Google Sheet, a CSV file, or any HTTP API puts rows in a sheet, and the same write step puts them into your CRM on a schedule.",
    link: { href: "/docs/sheets/add-rows", label: "Where rows come from" },
  },
  {
    q: "How often can it run?",
    a: "On any schedule down to every 15 minutes, or the moment a webhook arrives. A run only fills in what is missing, so a schedule that finds nothing new costs nothing.",
    link: { href: "/docs/sheets/schedules", label: "Schedules" },
  },
  {
    q: "How do I set it up?",
    a: "Tell the agent in pipe0, in Slack, or in Claude or ChatGPT what to enrich and how often. It builds the sheet and the schedule, and you can open and change both. A test run costs nothing and writes nothing to your CRM.",
    link: { href: "/docs/sheets/ai-agents", label: "Working with agents" },
  },
];

/* ---- Page --------------------------------------------------------------- */

export const Route = createFileRoute("/_landing/crm-enrichment")({
  staticData: {
    sky: true,
    close: {
      title: "Tell an agent what your CRM is missing.",
      lede: "Connect HubSpot, Salesforce, or Attio. Reading it is free, and a test run never touches it.",
    },
  },
  loader: async () => {
    const providers = await getProviderTiles();
    return { marks: providers.filter((provider) => crms.includes(provider.id)) };
  },
  head: () => ({
    ...seo({
      title: "CRM enrichment for HubSpot, Salesforce, and Attio",
      description,
      path,
    }),
    scripts: [
      jsonLd(softwareApplicationJsonLd({ description })),
      jsonLd(faqJsonLd(faqs.map((f) => ({ q: f.q, a: f.a })))),
    ],
  }),
  component: CrmEnrichmentPage,
});

function CrmEnrichmentPage() {
  const { marks } = Route.useLoaderData();
  return (
    <>
      {/* ===== Hero: the claim, the way in, and the film, on the sky
              (film-hero.tsx `SkyHero`). ===== */}
      <SkyHero
        title="CRM enrichment you describe once."
        actions={<GridCtas tone="inverse" className="mt-8 justify-center" />}
        still={<CrmStill />}
      >
        <CrmFilm />
      </SkyHero>

      <MarkRow label="Reads and writes your CRM">
        {marks.map((mark) => (
          <NamedMark
            key={mark.id}
            src={mark.logoUrl}
            name={mark.label}
            tile={mark.tileColor}
          />
        ))}
      </MarkRow>

      {/* ===== 3. The job: every record a team has, and every new one.
              One wide card, one drawing that plays once. ===== */}
      <Band>
        <SectionHead
          title="Every record in your CRM enriched, old and new."
          lede="Fill in every contact, lead, account, deal, and opportunity you already have, then every new one as it comes in, on any schedule."
        />
        <Cells>
          <Cell className={cn(paperPad, "lg:px-16 lg:py-14")}>
            <Records className="mx-auto max-w-[900px]" />
          </Cell>
        </Cells>
      </Band>

      {/* ===== 4. Any flow: three a team asks for, each as its steps, the
              step plain create and update tools lack in indigo. ===== */}
      <Band>
        <SectionHead
          title="The building blocks for any CRM flow."
          lede="Enrich and sync data from any source: third-party providers, databases, or warehouses. Write it to HubSpot, Salesforce, or Attio."
        />
        <Cells className="lg:grid-cols-3">
          {flows.map((flow) => (
            <Tile
              key={flow.title}
              figure={<Flow steps={flow.steps} className={figureRoom} />}
              title={flow.title}
            >
              {flow.says}
            </Tile>
          ))}
        </Cells>
      </Band>

      {/* ===== 5. Is the data good: every kind of field and how it is got
              right, straight on the paper, then the homepage's proof. ===== */}
      <Band>
        <SectionHead title="Data you can trust, in every field." />
        <div className="px-6 sm:px-10">
          <Quality rows={quality} className="mx-auto max-w-[1040px]" />
        </div>
      </Band>
      <Section className={cn(sectionRoom, "pb-0 sm:pb-0 lg:pb-0")}>
        <LandingValue
          head={<PaperHead title="It finds more of what your CRM is missing, for less." />}
        />
      </Section>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}
