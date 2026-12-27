import { Cell, Cells, paperPad, type } from "@/components/grid";
import { figureRoom, Tile, tiles } from "@/components/landing/figure-tile";
import {
  ContractKind,
  RouterKind,
  TableKind,
} from "@/components/landing/landing-kinds";
import { cn } from "@/lib/utils";

/**
 * Our point of view: the two kinds of tool an agent is slow with, each
 * drawn, and then what pipe0 does instead. The two kinds are cards;
 * pipe0's answer is one wide card under them, its words beside its
 * drawing. No tool is named. The drawings are landing-kinds.tsx.
 *
 * "Router-based" was "proxy-based" until 2026-12-14. Florian: the tools
 * meant here (Treg, Monid) call themselves a router for agents.
 *
 * /mcp shows it as one group under its head. On the homepage its two parts
 * stand apart, and the sun comes up behind the second (landing-sunrise.tsx).
 */
export function LandingPov() {
  return (
    <>
      <SlowKinds />
      <OurKind />
    </>
  );
}

/** The two kinds of tool an agent is slow with. */
export function SlowKinds() {
  return (
    <Cells className={tiles}>
      <Tile figure={<TableKind className={figureRoom} />} title="Table-based tools">
        The work lives in remote tables, outside the
        agent&apos;s context. The agent reads a table, changes it, and reads it
        again to check. Simple questions turn into complex constructions that confuse agents.
      </Tile>
      <Tile figure={<RouterKind className={figureRoom} />} title="Router-based tools">
        Routers forward single calls and add a managed API key. This is fast
        for one-step answers. Things fall apart once you build &amp; scale
        multi-step workflows.
      </Tile>
    </Cells>
  );
}

/** What pipe0 does instead. */
export function OurKind() {
  return (
    <Cells>
      <Cell className="lg:grid lg:grid-cols-2">
        <div className={cn(paperPad, "flex flex-col justify-center")}>
          <h3 className={cn(type.runIn, "max-w-[20em]")}>
            <span className="text-foreground">
              Why pipe0 is 9–30x faster.
            </span>{" "}
            It never needs to{" "}
            <span className="whitespace-nowrap">look at the data.</span>
          </h3>
          <div
            className={cn("mt-5 max-w-[46ch] space-y-4 text-pretty", type.body)}
          >
            <p>
              Instead of raw data, the agent sees a slim contract that fits into its context.
            </p>
            <p>
              The result is an ultra-fast engine that feels natural to agents, humans, and programs.
            </p>
          </div>
        </div>
        <ContractKind
          className={cn(paperPad, "self-center max-lg:pt-0 sm:max-lg:pt-0")}
        />
      </Cell>
    </Cells>
  );
}
