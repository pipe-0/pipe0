import { Link } from "@tanstack/react-router";
import { named } from "@/components/features/alternatives/lineup";
import { column } from "@/components/features/alternatives/story";
import { textLink, type } from "@/components/grid";
import { Mark } from "@/components/tool-mark";
import { cn } from "@/lib/utils";

/** A tool the page does not go into: its name, its site and one factual
 *  sentence. `review` is the slug of our own review, where we have one. */
export type NotableTool = {
  name: string;
  site: string;
  what: string;
  review?: string;
};

/**
 * The rest of the field, stacked in one column like the comparisons of a
 * chapter: the mark and the name, the sentence under them, and at its end
 * a quiet link to our review where we have one.
 */
export function Notable({ tools }: { tools: NotableTool[] }) {
  return (
    <ul
      className={cn(
        "mx-auto grid gap-y-8 px-6 pb-14 sm:px-10 lg:pb-20",
        column,
        type.body,
      )}
    >
      {tools.map((tool) => (
        <li key={tool.name}>
          <h3 className={cn("flex items-center gap-3", type.subheading)}>
            <Mark tool={tool.name} size={28} />
            <a href={tool.site} className={named}>
              {tool.name}
            </a>
          </h3>
          <p className="mt-2">
            {tool.what}
            {tool.review && (
              <>
                {" "}
                <Link
                  to="/reviews/$slug"
                  params={{ slug: tool.review }}
                  className={textLink.quiet}
                >
                  Read the review
                </Link>
                .
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
