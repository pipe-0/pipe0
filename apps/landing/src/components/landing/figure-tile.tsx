import type { ReactNode } from "react";
import { Cell, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/** The cells two tiles stand in, under a section's head. */
export const tiles = "border-t border-[var(--rule)] lg:grid-cols-2";

/** A figure, and under it what it shows. */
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
      <div className="border-t border-[var(--rule)] px-6 pb-10 pt-8 sm:px-10 lg:px-12 lg:pb-12 lg:pt-9">
        <h3 className={type.heading}>{title}</h3>
        <div
          className={cn("mt-3 max-w-[50ch] text-pretty", type.body)}
        >
          {children}
        </div>
      </div>
    </Cell>
  );
}
