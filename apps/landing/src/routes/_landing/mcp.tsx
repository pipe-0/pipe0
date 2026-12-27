import { createFileRoute, Link } from "@tanstack/react-router";
import { Questions } from "@/components/features/compare/questions";
import { Cloud, Models, Overflows } from "@/components/features/mcp-page/figures";
import { InlineTable } from "@/components/features/mcp-page/inline-table";
import { CopyCommand } from "@/components/copy-command";
import {
  Band,
  Cell,
  Cells,
  PaperHead,
  paperPad,
  Section,
  SectionHead,
  sectionRoom,
  type,
} from "@/components/grid";
import { Image } from "@/components/image";
import { AgentFilm } from "@/components/landing/agent-film";
import { Tile, tiles } from "@/components/landing/figure-tile";
import { MarkRow, SkyHero } from "@/components/landing/film-hero";
import { LandingData } from "@/components/landing/landing-data";
import type { Faq } from "@/components/landing/landing-faq";
import { LandingPov } from "@/components/landing/landing-pov";
import { LandingValue } from "@/components/landing/landing-value";
import {
  faqJsonLd,
  jsonLd,
  softwareApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * Product page: pipe0 for agents, over MCP. Any agent, not only coding
 * agents.
 *
 * Opens like the homepage: the claim, the server URL to copy, the film on
 * the sky, who it works in. Then one point per section, each told as a
 * problem and an answer, so a reader always knows whose side they are on:
 *
 * 1. Why today's agentic tools are slow. Why pipe0 is fast.
 * 2. Why agentic tools break on larger lists. Why pipe0 doesn't.
 * 3. Local agents where they shine, the cloud for everything else.
 * 4. The UI inside the conversation: a picture, and nothing to read.
 * 5. Data quality and cost, shared with the homepage (landing-value.tsx).
 *
 * The problems are told as kinds of tool, never as brands; the brands and
 * their measurements are on the compare pages.
 *
 * Facts: server URL and client steps from docs/sdks/mcp.mdx. Which clients
 * show the table: closed/apps/core mcp.ui.ts and the MCP extension support
 * matrix (modelcontextprotocol.io/extensions/client-matrix, read
 * 2026-12-01). "9–30x" is Florian's figure from his own testing
 * (2026-12-01).
 */

const path = "/mcp";
const description =
  "The fastest way for AI agents to work with GTM data. One MCP server for Claude, ChatGPT, Cursor, and Codex: 100+ searches and enrichments across 50+ providers, a table inside the conversation, and sheets that hold 2M records.";

const MCP_URL = "https://api.pipe0.com/v1/mcp";

/* ---- Where it works ---------------------------------------------------- */

/* Each is a link to its own few setup steps in the docs. */
const media = "/media/website/logos";
const agents: { name: string; logo: string; setup: string }[] = [
  { name: "Claude", logo: "agent-claude.svg", setup: "claude-and-cowork" },
  { name: "ChatGPT", logo: "agent-openai.svg", setup: "chatgpt-and-codex" },
  { name: "Claude Code", logo: "agent-claude.svg", setup: "claude-code" },
  { name: "Codex", logo: "agent-openai.svg", setup: "chatgpt-and-codex" },
  { name: "Cursor", logo: "agent-cursor.svg", setup: "cursor" },
];

/* ---- Questions ---------------------------------------------------------- */

const faqs: Faq[] = [
  {
    q: "Which agents does pipe0 work with?",
    a: "Any agent that speaks MCP: Claude, ChatGPT, Cowork, Claude Code, Codex, Cursor, and agents you build yourself. You connect the same server URL everywhere and sign in once.",
    link: { href: "/docs/sdks/mcp", label: "Setup for every client" },
  },
  {
    q: "Where does the table show up?",
    a: "In clients that support MCP Apps, which include Claude, ChatGPT, Cursor, and VS Code. Terminal agents get the same records as text, and every agent can move them into a sheet.",
  },
  {
    q: "Why is pipe0 faster than other tools for agents?",
    a: "Most tools hand an agent single calls or a workflow stored on a server, so the agent goes back and forth. pipe0 hands it a contract that fits in its context. The agent declares the searches and enrichments it wants, and pipe0 runs them together.",
  },
  {
    q: "How large can a list get?",
    a: "Small lists stay in the conversation. Larger ones move into a pipe0 sheet, which holds up to 2M records. Your agent keeps working on it, and your team can open it.",
  },
  {
    q: "Do I need an API key or provider accounts?",
    a: "No. You sign in with pipe0 in the browser, and all 50+ providers come with your account. Clients that cannot sign in that way can use an MCP token.",
  },
  {
    q: "What does it cost?",
    a: "MCP calls are billed like API calls, with no fee of their own. A waterfall bills the provider that found the answer, and a miss costs nothing. The first 20 credits are free.",
    link: { href: "/pricing", label: "See pricing" },
  },
];

/* ---- Page --------------------------------------------------------------- */

export const Route = createFileRoute("/_landing/mcp")({
  staticData: {
    sky: true,
    close: {
      title: "Ask your agent for a list.",
    },
  },
  head: () => ({
    ...seo({ title: "GTM MCP server for AI agents", description, path }),
    scripts: [
      jsonLd(softwareApplicationJsonLd({ description })),
      jsonLd(faqJsonLd(faqs.map((f) => ({ q: f.q, a: f.a })))),
    ],
  }),
  component: McpPage,
});

function McpPage() {
  return (
    <>
      {/* ===== Hero: the claim, the one thing to copy, and the film, on
              the sky (film-hero.tsx `SkyHero`). ===== */}
      <SkyHero
        title={
          <>
            The fastest way for agents
            <br className="max-sm:hidden" /> to work with GTM data.
          </>
        }
        actions={
          <CopyCommand
            command={MCP_URL}
            prompt={false}
            label="Copy URL"
            className="mt-8 max-w-[430px]"
          />
        }
      >
        <AgentFilm />
      </SkyHero>

      <MarkRow label="Works in every agent that speaks MCP">
        {agents.map((agent) => (
          <li key={agent.name}>
            <Link
              to="/docs/$"
              params={{ _splat: "sdks/mcp" }}
              hash={agent.setup}
              className="flex items-center gap-2.5 whitespace-nowrap rounded-[8px] text-[18px] font-medium tracking-[-0.02em] text-foreground outline-none transition-opacity hover:opacity-70 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4"
            >
              <Image
                src={`${media}/${agent.logo}`}
                alt=""
                width={22}
                height={22}
                className="size-[22px]"
              />
              {agent.name}
            </Link>
          </li>
        ))}
      </MarkRow>

      {/* ===== Why they are slow, and why pipe0 is fast: the homepage's
              point of view (landing-pov.tsx). ===== */}
      <Band>
        <SectionHead title="Why today&#8217;s agentic tools are slow." />
        <LandingPov />
      </Band>

      {/* ===== Larger lists ===== */}
      <Band>
        <SectionHead title="Agentic tools break when lists grow. pipe0 doesn&#8217;t." />
        <Cells className={tiles}>
          <Tile figure={<Overflows />} title="Other tools overflow the context">
            Every row is loaded into the agent&apos;s context. Large lists don&apos;t fit. The agent offloads to files. Eventually things break.
          </Tile>
          <Tile figure={<Models />} title="pipe0 teaches agents how to work with lists">
            The agent works with any list. When things grow massive, move data to the cloud with one command.
          </Tile>
        </Cells>
      </Band>

      {/* ===== The cloud ===== */}
      <Band>
        <SectionHead
          title="Local agents where they shine. The cloud for everything else."
          lede="Data moves between the two effortlessly. It makes sense the moment you try it."
        />
        <Cells className={tiles}>
          <Cell className="lg:col-span-2">
            <Cloud />
          </Cell>
          <Cell className={paperPad}>
            <h3 className={type.heading}>In your agent</h3>
            <p className={cn("mt-3 max-w-[50ch] text-pretty", type.body)}>
              Ask a question, research an account, build a list. The answer is
              right there.
            </p>
          </Cell>
          <Cell className={paperPad}>
            <h3 className={type.heading}>In the cloud</h3>
            <p className={cn("mt-3 max-w-[50ch] text-pretty", type.body)}>
              For work that outgrows the context, or needs webhooks, signals,
              and schedules. Up to 2M records, at no extra cost.
            </p>
          </Cell>
        </Cells>
      </Band>

      {/* ===== The UI: a picture and nothing to read. ===== */}
      <Band>
        <SectionHead title="A beautiful UI, right inside your agent." />
        <div className="px-4 sm:px-10">
          <InlineTable className="mx-auto max-w-[1040px]" />
        </div>
      </Band>

      {/* ===== Which data, as on the homepage ===== */}
      <Band>
        <SectionHead
          title="An entire catalog of GTM data."
          lede="High-quality & curated."
        />
        <LandingData />
      </Band>

      {/* ===== Data quality and cost ===== */}
      <Section className={cn(sectionRoom, "pb-0 sm:pb-0 lg:pb-0")}>
        <LandingValue
          head={<PaperHead title="More numbers found, at a lower price." />}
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
