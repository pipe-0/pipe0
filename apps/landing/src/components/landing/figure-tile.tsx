import type { ReactNode } from "react";
import { Cell, paperPad, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/** The columns two tiles stand in, under a section's head. */
export const tiles = "lg:grid-cols-2";

/** The room a drawing has at the top of its card: the card's own at the
 *  sides and above, and none below, where its words begin. */
export const figureRoom = "px-6 pt-8 sm:px-10 sm:pt-10";

/** A figure across the top of a card, and under it what it shows. */
export function Tile({
  figure,
  title,
  children,
  before,
}: {
  figure: ReactNode;
  title: string;
  children: ReactNode;
  /** The way things were, beside pipe0's card: its drawing pale and
   *  without colour, its title in the grey of its words, so the card that
   *  stays in colour reads as the answer at a glance. */
  before?: boolean;
}) {
  return (
    <Cell>
      <div className={cn(before && "opacity-55 grayscale")}>{figure}</div>
      <div className={paperPad}>
        <h3
          className={cn(type.heading, before && "text-muted-foreground")}
        >
          {title}
        </h3>
        <p className={cn("mt-3 max-w-[52ch] text-pretty", type.body)}>
          {children}
        </p>
      </div>
    </Cell>
  );
}
