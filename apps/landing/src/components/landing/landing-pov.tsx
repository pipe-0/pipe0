import { Cell, Cells, paperPad, type } from "@/components/grid";
import { figureRoom, Tile, tiles } from "@/components/landing/figure-tile";
import {
  ContractKind,
  ProxyKind,
  TableKind,
} from "@/components/landing/landing-kinds";
import { cn } from "@/lib/utils";

/**
 * Our point of view: the two kinds of tool an agent is slow with, each
 * drawn, and then what pipe0 does instead. The two kinds are cards;
 * pipe0's answer is one wide card under them, its words beside its
 * drawing. No tool is named. The drawings are landing-kinds.tsx.
 *
 * The homepage's and /mcp's, under each page's own head.
 */
export function LandingPov() {
  return (
    <Cells className={tiles}>
      <Tile figure={<TableKind className={figureRoom} />} title="Table-based tools">
            The work lives in remote tables, outside the
            agent&apos;s context. The agent reads a table, changes it, and reads it
            again to check. Simple questions turn into complex constructions that confuse agents.
          </Tile>
      <Tile figure={<ProxyKind className={figureRoom} />} title="Proxy-based tools">
            A proxy forwards single calls. The agent reads every answer and
            works out how it fits the next one. It invents the workflow from
            scratch, every time.
          </Tile>
      <Cell className="lg:col-span-2 lg:grid lg:grid-cols-2">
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
              pipe0 works off a definition, and the server guarantees the
              shape of the data.
            </p>
            <p>
              So the agent works with a slim contract and applies its
              changes there. The platform applies the changes to the data, not the agent.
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
