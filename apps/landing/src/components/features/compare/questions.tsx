import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { textLink, type } from "@/components/grid";
import type { Faq } from "@/components/landing/landing-faq";
import { cn } from "@/lib/utils";

/**
 * Questions set the way a blog post sets them: one centred column of
 * questions that open, under the section's centred head. For a page that
 * reads like an article, where the cells of the landing pages' FAQ are too
 * much grid.
 *
 * Built on native `<details>`, so it needs no client code and every answer
 * is in the HTML while it is closed. The page emits the FAQPage structured
 * data from the same items.
 */
export function Questions({ items }: { items: Faq[] }) {
  return (
    <div className="px-6 pb-14 sm:px-10 sm:pb-20">
      <div className="mx-auto max-w-[720px]">
        <QuestionList items={items} />
      </div>
    </div>
  );
}

/**
 * The questions alone, as wide as the column they are put in: for a page
 * that sets something beside them. An answer keeps the centred column's
 * measure however wide the questions run.
 */
export function QuestionList({ items }: { items: Faq[] }) {
  return (
    <div className="border-t border-[var(--rule)]">
      {items.map((item) => (
        <details key={item.q} className="group border-b border-[var(--rule)]">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 [&::-webkit-details-marker]:hidden">
            <h3 className={type.subheading}>{item.q}</h3>
            <Plus
              aria-hidden
              strokeWidth={2}
              className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
            />
          </summary>
          <p className={cn("max-w-[720px] pb-6 pr-10", type.body)}>
            {item.a}
            {item.link && (
              <>
                {" "}
                <Link to={item.link.href} className={textLink.primary}>
                  {item.link.label}
                </Link>
              </>
            )}
          </p>
        </details>
      ))}
    </div>
  );
}
