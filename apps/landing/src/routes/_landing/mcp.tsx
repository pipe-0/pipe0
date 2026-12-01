import { createFileRoute, Link } from "@tanstack/react-router";
import { Questions } from "@/components/features/compare/questions";
import {
  Cloud,
  Contract,
  Models,
  Overflows,
  ProxyTool,
  TableTool,
} from "@/components/features/mcp-page/figures";
import { InlineTable } from "@/components/features/mcp-page/inline-table";
import { CopyCommand } from "@/components/copy-command";
import {
  Band,
  Break,
  breakFrame,
  BreakHead,
  Cell,
  Cells,
  SectionHead,
  type,
} from "@/components/grid";
import { Image } from "@/components/image";
import { AgentFilm } from "@/components/landing/agent-film";
import { Tile, tiles } from "@/components/landing/figure-tile";
import {
  filmCell,
  filmCellText,
  FilmHero,
  FilmRow,
  FilmSky,
  InlineScene,
} from "@/components/landing/film-hero";
import { LandingData } from "@/components/landing/landing-data";
import type { Faq } from "@/components/landing/landing-faq";
import { LandingValue } from "@/components/landing/landing-value";
import { CloseBand } from "@/components/landing-shell";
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
      {/* ===== Hero: the claim, and the one thing to copy. The agents, all
              plugged into one hub, stand in the line of type. ===== */}
      <FilmHero
        title={
          <>
            The fastest way for{" "}
            <span className="whitespace-nowrap">
              agents <InlineScene name="mcp" />
            </span>
            <br className="max-sm:hidden" /> to work with GTM data.
          </>
        }
      >
        <CopyCommand
          command={MCP_URL}
          prompt={false}
          label="Copy URL"
          className="mt-8 max-w-[430px]"
        />
      </FilmHero>

      <FilmSky>
        <AgentFilm />
      </FilmSky>

      <FilmRow label="Works in every agent that speaks MCP">
        {agents.map((agent) => (
          <Link
            key={agent.name}
            to="/docs/$"
            params={{ _splat: "sdks/mcp" }}
            hash={agent.setup}
            className={filmCell}
          >
            <span className={filmCellText}>
              <Image
                src={`${media}/${agent.logo}`}
                alt=""
                width={22}
                height={22}
                className="size-[22px]"
              />
              {agent.name}
            </span>
          </Link>
        ))}
      </FilmRow>

      {/* ===== Why they are slow ===== */}
      <Band>
        <SectionHead boxed title="Why today's agentic tools are slow." />
        <Cells className={tiles}>
          <Tile figure={<TableTool />} title="Table-based tools">
            The work lives in a table or a workflow on a server, outside the
            agent&apos;s context. The agent reads it, changes it, and reads it
            again to check.
          </Tile>
          <Tile figure={<ProxyTool />} title="Proxy-based tools">
            A proxy forwards single calls. The agent reads every answer and
            works out how it fits the next one. It invents the workflow from
            scratch, every time.
          </Tile>
        </Cells>
      </Band>

      {/* ===== Why pipe0 is fast ===== */}
      <Band>
        <div className="lg:grid lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-12">
            <h2 className={type.title}>Why pipe0 is 9–30x faster.</h2>
            <div
              className={cn("mt-5 max-w-[44ch] space-y-4 text-pretty", type.lede)}
            >
              <p>
                pipe0 never needs to look at the data. It works off a
                definition, and the server guranees the shape of the data.
              </p>
              <p>
                So the agent works with a slim contract and applies its changes
                there. The platform does the rest.
              </p>
            </div>
          </div>
          <Contract className="max-lg:border-t lg:border-l border-[var(--rule)]" />
        </div>
      </Band>

      {/* ===== Larger lists ===== */}
      <Band>
        <SectionHead
          boxed
          title="Agentic tools break when lists grow. pipe0 doesn't."
        />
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
          boxed
          title="Local agents where they shine. The cloud for everything else."
          lede="Data moves between the two effortlessly. It makes sense the moment you try it."
        />
        <div className="border-t border-[var(--rule)] max-sm:mb-4">
          <Cloud />
        </div>
        <Cells className={tiles}>
          <Cell className="px-6 pb-10 pt-8 sm:px-10 lg:px-12 lg:pb-12 lg:pt-9">
            <h3 className={type.heading}>In your agent</h3>
            <p className={cn("mt-3 max-w-[50ch] text-pretty", type.body)}>
              Ask a question, research an account, build a list. The answer is
              right there.
            </p>
          </Cell>
          <Cell className="px-6 pb-10 pt-8 sm:px-10 lg:px-12 lg:pb-12 lg:pt-9">
            <h3 className={type.heading}>In the cloud</h3>
            <p className={cn("mt-3 max-w-[50ch] text-pretty", type.body)}>
              For work that outgrows the context, or needs webhooks, signals,
              and schedules. Up to 2M records, at no extra cost.
            </p>
          </Cell>
        </Cells>
      </Band>

      {/* ===== The UI: a picture and nothing to read. The page's one break
              from the grid: a card on the muted ground. ===== */}
      <Break>
        <BreakHead title="A beautiful UI, right inside your agent." />
        <div className={breakFrame}>
          <InlineTable className="mx-auto max-w-[1040px]" />
        </div>
        {/* Room for the ground to settle under the card. */}
        <div aria-hidden className="h-24 sm:h-44" />
      </Break>

      {/* ===== Which data, as on the homepage ===== */}
      <Band>
        <SectionHead
          title="Far more than contact data."
          lede="People, companies, the web, and your own systems. All in one account."
        />
        <LandingData />
      </Band>

      {/* ===== Data quality and cost ===== */}
      <Band tone="muted">
        <SectionHead title="More numbers found, at a lower price." />
        <LandingValue />
      </Band>

      {/* ===== Questions ===== */}
      <Band>
        <SectionHead title="Common questions." />
        <Questions items={faqs} />
      </Band>

      <CloseBand title="Ask your agent for a list." />
    </>
  );
}
