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
}: {
  figure: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Cell>
      {figure}
      <div className={paperPad}>
        <h3 className={type.heading}>{title}</h3>
        <p className={cn("mt-3 max-w-[52ch] text-pretty", type.body)}>
          {children}
        </p>
      </div>
    </Cell>
  );
}
