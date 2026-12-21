import { createFileRoute, Link } from "@tanstack/react-router";
import { Questions } from "@/components/features/compare/questions";
import {
  CanvasKind,
  Places,
  Playbooks,
  Replaced,
} from "@/components/features/workflows-page/figures";
import { ContractKind } from "@/components/landing/landing-kinds";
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
  textLink,
  type,
} from "@/components/grid";
import { MarkRow, NamedMark, SkyHero } from "@/components/landing/film-hero";
import type { Faq } from "@/components/landing/landing-faq";
import {
  WorkflowFilm,
  WorkflowStill,
} from "@/components/landing/workflow-film";
import {
  faqJsonLd,
  jsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { getProviderTiles } from "@/lib/marketing.functions";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * Product page: GTM workflows, for the person who builds a team's sales
 * and marketing automations and wants an agent to build them instead.
 *
 * It tells one story, and every section answers what the one before it
 * leaves open:
 *
 * 1. Hero: a workflow built in a chat leaves it as a thin contract and
 *    runs in the cloud, then comes back.
 * 2. Does it reach my tools: where a workflow can send things.
 * 3. What is it: a workflow engine redesigned for AI, in place of Clay,
 *    n8n, Zapier, and Make. One sentence and their marks.
 * 4. Where does it live: work has moved into agents; the same steps in an
 *    agent, in code, and in the cloud.
 * 5. How do I begin: the ready-made workflows, by name, straight on the
 *    paper. Air after two sections of cards.
 * 6. Why not the tools I have: canvas builders keep the workflow outside
 *    the agent's context; pipe0's contract fits in it (the homepage's
 *    argument and its drawing, `ContractKind`). The old way is drawn pale.
 *
 * Florian, 2026-12-21: "steps fit together on their own" was not true as
 * the reason pipe0 is faster; the reason is the homepage's.
 *
 * Every fact here was read in the catalog (@pipe0/base 1.0.53, 2026-12-21).
 */

const path = "/gtm-workflows";
const description =
  "Build GTM workflows with AI. Describe what should happen, and an agent assembles it from about 150 steps. pipe0 checks every step before it runs, in your agent, your code, or a sheet.";

/* ---- Where a workflow can send things ---------------------------------- */

const tools = ["slack", "hubspot", "salesforce", "attio", "gmail", "googlesheets"];

/* ---- Questions ---------------------------------------------------------- */

const faqs: Faq[] = [
  {
    q: "What is a GTM workflow?",
    a: "A chain of steps that does a piece of sales or marketing work without anybody doing it by hand. For example: when someone signs up, find their company, check whether it fits, and tell the right rep in Slack.",
  },
  {
    q: "What can a workflow do?",
    a: "It can find people and companies, enrich them from 50+ data providers, research them on the web, ask an AI a question about each one, read and write your CRM, send messages and emails, and call any API. There are about 150 steps and 40 searches to build from.",
    link: { href: "/docs/pipe-catalog", label: "Everything in the catalog" },
  },
  {
    q: "Do I need to write code?",
    a: "No. You describe what you want to an agent in pipe0, in Slack, or in Claude or ChatGPT, and it builds the workflow as a sheet you can open and change. If you do write code, the same workflow runs from one API request.",
  },
  {
    q: "How do I know the AI built it right?",
    a: "pipe0 checks a workflow before it runs. If a step needs something no earlier step provides, nothing starts, and the message names the step and what is missing. A test run then plays the whole workflow without charging you or sending anything.",
  },
  {
    q: "How is this different from Zapier or n8n?",
    a: "General automation tools connect apps, and you bring the data and the logic. pipe0 comes with the go-to-market parts built in: the data providers, the waterfalls that try several of them, the CRM writes that avoid duplicates, and a table that holds every row and its state.",
  },
  {
    q: "What starts a workflow?",
    a: "You can run it once, put it on a schedule down to every 15 minutes, or start it from a webhook, an email, a booked meeting, or a signal such as a job change or a funding round.",
    link: { href: "/sales-signals", label: "Sales signals" },
  },
  {
    q: "What does it cost?",
    a: "Each step has its own price. A waterfall bills only the provider that found the answer, and a miss costs nothing. Building, checking, and test runs are free.",
    link: { href: "/pricing", label: "Pricing" },
  },
];

/* ---- Page --------------------------------------------------------------- */

export const Route = createFileRoute("/_landing/gtm-workflows")({
  staticData: {
    sky: true,
    close: {
      title: "Describe your first workflow.",
      lede: "Tell an agent what should happen. A test run shows you every step before anything is sent or charged.",
    },
  },
  loader: async () => {
    const providers = await getProviderTiles();
    return {
      marks: tools.flatMap(
        (id) => providers.find((provider) => provider.id === id) ?? [],
      ),
    };
  },
  head: () => ({
    ...seo({
      title: "GTM workflows built with AI, run anywhere",
      description,
      path,
    }),
    scripts: [
      jsonLd(softwareApplicationJsonLd({ description })),
      jsonLd(faqJsonLd(faqs.map((f) => ({ q: f.q, a: f.a })))),
    ],
  }),
  component: GtmWorkflowsPage,
});

function GtmWorkflowsPage() {
  const { marks } = Route.useLoaderData();
  return (
    <>
      {/* ===== Hero: the claim, the way in, and the film, on the sky
              (film-hero.tsx `SkyHero`). ===== */}
      <SkyHero
        title={
          <>
            Build any GTM workflow with AI.
            <br className="max-sm:hidden" /> Run it anywhere.
          </>
        }
        actions={<GridCtas tone="inverse" className="mt-8 justify-center" />}
        still={<WorkflowStill />}
      >
        <WorkflowFilm />
      </SkyHero>

      <MarkRow label="Sends to the tools your team already uses" drift>
        {marks.map((mark) => (
          <NamedMark
            key={mark.id}
            src={mark.logoUrl}
            name={mark.label}
            tile={mark.tileColor}
          />
        ))}
      </MarkRow>

      {/* ===== 3. What it is, in one sentence, with the tools it replaces
              as marks inside the sentence. Air after the film. Florian,
              2026-12-21: "just introduce the whole thing", short, so the
              reader wants to learn more. ===== */}
      <Band>
        <SectionHead
          title="A workflow engine, redesigned for the age of AI."
          lede={
            <>
              It replaces <Replaced name="Clay" />, <Replaced name="n8n" />,{" "}
              <Replaced name="Zapier" />, and <Replaced name="Make" />. The
              canvas becomes a thin contract that moves from your agent into
              the cloud, where it runs workflows at any scale.
            </>
          }
        />
      </Band>

      {/* ===== 4. Where it lives, said about the reader: work has moved
              into agents, and pipe0 is where they already are. One card,
              three columns, the same four steps in each. ===== */}
      <Band>
        <SectionHead
          title="Work has moved into agents. pipe0 meets you there."
          lede="A new kind of workflow engine for GTM: in your agent, in your code, and in the cloud when a job gets big."
        />
        <Cells>
          <Cell>
            <Places />
          </Cell>
        </Cells>
      </Band>

      {/* ===== 5. How it begins: the ready-made workflows by name,
              straight on the paper, and one sentence on what sets them
              off. Air after two sections of cards. ===== */}
      <Band>
        <SectionHead
          title="Or start from a playbook."
          lede="Six ready-made workflows. Ask your agent for one by name."
        />
        <div className="px-6 sm:px-10">
          <Playbooks className="mx-auto max-w-[940px]" />
          <p
            className={cn(
              "mx-auto mt-14 max-w-[940px] text-pretty sm:text-center",
              type.body,
            )}
          >
            Run one once, on a schedule, or when something happens.{" "}
            <Link to="/sales-signals" className={textLink.primary}>
              Sales signals
            </Link>
          </p>
        </div>
      </Band>

      {/* ===== 6. Why the usual workflow tools are slow and brittle, as
              the homepage says it for agents (landing-pov.tsx): two cards
              side by side, each a drawing and its words. No tool is named.
              Florian, 2026-12-21: keep every section above, and add the
              argument and the pitch under the playbooks. ===== */}
      <Band>
        <SectionHead title="Why other workflow tools feel slow and brittle." />
        <Cells className={tiles}>
          <Tile
            figure={<CanvasKind className={figureRoom} />}
            title="Canvas builders"
            before
          >
            They were built for people who drag boxes. The workflow lives
            outside the agent&apos;s context, so it reads every box, wires
            every field, and reads it all again to check. That is slow, and
            it breaks.
          </Tile>
          <Tile
            figure={<ContractKind className={figureRoom} />}
            title="pipe0 fits into the agent's context."
          >
            Instead of a canvas, the agent works with a thin contract it can
            hold in full. It never needs to look at the data, so it puts the
            building blocks together in one pass, 9–30x faster.
          </Tile>
        </Cells>
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}
