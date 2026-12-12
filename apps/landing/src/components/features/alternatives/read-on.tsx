import { Children, type ReactNode } from "react";
import { QuestionList } from "@/components/features/compare/questions";
import { type } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { cn } from "@/lib/utils";

/**
 * The questions, and beside them where to read on.
 *
 * Two groups with real room between them, centred as one block: the links
 * column is as wide as its longest link, so the room left of the questions
 * and right of the links is the same. The links' heading stands on the
 * same line as the questions' title. Inside a group things stand close
 * together.
 *
 * The links are the children, one `Link` each in `textLink.primary`.
 */
export function ReadOn({
  faqs,
  children,
}: {
  faqs: Faq[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-[66rem] gap-x-28 gap-y-16 px-6 pb-16 pt-12 sm:px-10 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_max-content] lg:items-baseline lg:px-12">
      <div>
        <h2 className={type.title}>Common questions.</h2>
        <div className="mt-8 sm:mt-10">
          <QuestionList items={faqs} />
        </div>
      </div>
      <nav aria-label="Links">
        <h2 className={type.subheading}>Links</h2>
        <ul className={cn("mt-4 grid gap-y-2", type.body)}>
          {Children.map(children, (link) => (
            <li>{link}</li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
