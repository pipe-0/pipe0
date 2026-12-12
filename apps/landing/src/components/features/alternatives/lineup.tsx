import { Link } from "@tanstack/react-router";
import { Children, type CSSProperties, type ReactNode } from "react";
import { colourOf } from "@/components/features/compare/ahead";
import { Mark, type Tool } from "@/components/features/compare/blueprint";
import { pill, textLink, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * The alternatives themselves, once each, in the hero's own band under its
 * words: the title already says what they are, so they have no heading and
 * no walls. What belongs to one tool stands close together, and the space
 * between the columns keeps the tools apart. pipe0 comes first. Two or
 * three alternatives stand in a row; four stand two by two up to a
 * desktop's width, then in a row on the wider band.
 */
export function Lineup({ children }: { children: ReactNode }) {
  const count = Children.count(children);
  return (
    <ul
      className={cn(
        "mx-auto grid gap-y-12 px-6 pb-14 pt-2 sm:px-10 sm:pb-20 sm:pt-6 lg:px-12",
        count === 4
          ? "max-w-[80rem] gap-x-12 sm:grid-cols-2 lg:grid-cols-4"
          : count === 2
            ? "max-w-[46rem] gap-x-16 sm:grid-cols-2"
            : "max-w-[66rem] gap-x-16 sm:grid-cols-3",
      )}
    >
      {children}
    </ul>
  );
}

/** A link in running text to a tool's own site: the page's tool, in the
 *  hero's sentence. */
export function Site({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={textLink.quiet}>
      {children}
    </a>
  );
}

/** A tool's name as a link: underlined only under the pointer. */
export const named =
  "underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current";

/** One of the alternatives, introduced once: its mark, its name, what it
 *  is to somebody who uses the page's tool, and a sentence or two. */
export function Alternative({
  tool,
  site,
  tag,
  children,
}: {
  tool: Tool;
  /** The tool's own site. pipe0 has none here: its name leads home. */
  site?: string;
  /** What the tool is to a user of the page's tool, in a few words, on a
   *  glossy pill in the tool's own colour. pipe0 has none: it is ours, and
   *  the page does not grade it. */
  tag?: string;
  children: ReactNode;
}) {
  return (
    <li>
      {/* On a phone the mark stands on the name's line; from tablet width
          up it stands above it. */}
      <div className="flex items-center gap-3 sm:block">
        <Mark tool={tool} className="size-8 shrink-0 sm:size-10" />
        <h2
          className={cn(
            "flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-5",
            type.heading,
          )}
        >
          {site ? (
            <a href={site} className={named}>
              {tool}
            </a>
          ) : (
            <Link to="/" className={named}>
              {tool}
            </Link>
          )}
          {tag && tool !== "pipe0" && (
            <span
              className={cn(pill.tint, "tracking-normal")}
              style={{ "--pill": colourOf(tool) } as CSSProperties}
            >
              {tag}
            </span>
          )}
        </h2>
      </div>
      <p className={cn("mt-2.5 text-pretty", type.body)}>{children}</p>
    </li>
  );
}
