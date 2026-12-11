import { createFileRoute, Link } from "@tanstack/react-router";

import { SummarizeActions } from "@/components/blog/share-actions";
import { ToolLogo } from "@/components/reviews/review-parts";
import {
  breadcrumbJsonLd,
  collectionPageJsonLd,
  jsonLd,
} from "@/components/seo/json-ld";
import { Mark } from "@/components/tool-mark";
import { alternatives } from "@/lib/alternatives/pages";
import { seo } from "@/lib/seo";
import { getBaseUrl } from "@/lib/utils";

const TITLE = "GTM tool alternatives";
const DESCRIPTION =
  "What to use in place of a GTM or agent data tool. Each page shows where the alternatives are the same and where they differ, with numbers from our own tests.";

/**
 * /alternatives: every page we have on the alternatives to a tool, as a
 * directory in the manner of the reviews index. The pages themselves are
 * listed in lib/alternatives/pages.ts.
 */
export const Route = createFileRoute("/_article/alternatives/")({
  head: () => ({
    ...seo({
      title: TITLE,
      documentTitle: "GTM tool alternatives (2026) | pipe0",
      description: DESCRIPTION,
      path: "/alternatives",
    }),
    scripts: [
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Alternatives", url: "/alternatives" },
        ]),
      ),
      jsonLd(
        collectionPageJsonLd({
          url: "/alternatives",
          name: TITLE,
          description: DESCRIPTION,
          items: alternatives.map((page) => ({
            name: `${page.tool} alternatives`,
            url: page.href,
          })),
        }),
      ),
    ],
  }),
  component: AlternativesIndex,
});

function AlternativesIndex() {
  return (
    <main className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-10 md:py-12">
      <header className="border-b border-fd-border pb-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] text-fd-muted-foreground"
        >
          <Link to="/" className="transition-colors hover:text-fd-foreground">
            pipe0
          </Link>
          <span aria-hidden>/</span>
          <span className="text-fd-foreground">Alternatives</span>
        </nav>

        <h1 className="font-blog mt-4 text-[38px] font-bold leading-[1.05] tracking-[-0.02em] text-fd-foreground md:text-[48px]">
          {TITLE}
        </h1>
        <p className="mt-4 max-w-[680px] text-[16px] leading-relaxed text-fd-muted-foreground text-pretty md:text-[17px]">
          {DESCRIPTION}
        </p>

        <SummarizeActions
          url={`${getBaseUrl()}/alternatives`}
          className="mt-6"
        />
      </header>

      <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {alternatives.map((page) => {
          // Some of these are routes of their own and some are blog posts.
          const href: string = page.href;
          return (
            <li key={page.href}>
              <Link
                to={href}
                className="group flex h-full flex-col rounded-xl bg-fd-card p-4 ring-1 ring-fd-border transition-colors hover:bg-fd-accent/60 hover:ring-fd-foreground/20"
              >
                <div className="flex items-center gap-3">
                  <ToolLogo name={page.tool} logo={page.logo} size={36} />
                  <h2 className="font-blog text-[16px] font-semibold leading-tight text-fd-foreground group-hover:text-fd-primary">
                    {page.tool} alternatives
                  </h2>
                </div>
                <p className="mt-3 text-[13.5px] leading-snug text-fd-muted-foreground">
                  {page.summary}
                </p>
                {/* The tools the page covers, as marks; their names are
                    read out, and most are in the sentence above. */}
                <p className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                  <span className="sr-only">
                    Covers {page.covers.join(", ")}
                  </span>
                  {page.covers.map((tool) => (
                    <Mark key={tool} tool={tool} size={20} />
                  ))}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
