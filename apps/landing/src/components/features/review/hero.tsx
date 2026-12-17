import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AuthorAvatar } from "@/components/blog/author-avatar";
import { formatDate } from "@/components/blog/blog-utils";
import { SummarizeActions } from "@/components/blog/share-actions";
import { Band, type } from "@/components/grid";
import { authorUrl, type Author } from "@/lib/authors";
import { cn } from "@/lib/utils";

/**
 * The top of a review, centred like the hero of every other page: an
 * illustration, the title, the review in one paragraph, and under it who
 * wrote it and when. Nothing else: the score and everything that backs it
 * follow in the page, and how pipe0 stands to the tool is said at its end
 * (Disclosure).
 */
/**
 * How pipe0 stands to the tool under review, and how we score: one quiet
 * line at the very end of the page, set like the sources line above it.
 */
export function Disclosure({ children }: { children: string }) {
  return (
    <Band>
      <p className="px-6 py-6 text-[14px] leading-relaxed text-muted-foreground sm:px-10 lg:px-12">
        <span className="font-medium text-foreground">Disclosure</span>
        <span aria-hidden> · </span>
        {children}{" "}
        <Link
          to="/reviews"
          hash="methodology"
          className="underline decoration-[var(--rule)] underline-offset-4 transition-colors hover:text-foreground hover:decoration-current"
        >
          How we review
        </Link>
      </p>
    </Band>
  );
}

export function ReviewHero({
  art,
  title,
  summary,
  tool,
  author,
  revised,
  url,
}: {
  /** An illustration above the title. It brings its own white space. */
  art?: ReactNode;
  title: string;
  /** The whole review in two or three sentences. The only summary on the
   *  page. */
  summary: string;
  /** The tool under review. A summary opens with its name, and there the
   *  name is a link to its site. */
  tool?: { name: string; url: string };
  /** Left out for a writer we keep no profile of. */
  author?: Author;
  revised: Date;
  /** The page's own address, for the summarize links. */
  url: string;
}) {
  return (
    <Band>
      <div
        className={cn(
          "flex flex-col items-center px-6 pb-12 text-center sm:px-10 sm:pb-14 lg:px-12",
          art ? "pt-8" : "pt-12 sm:pt-16",
        )}
      >
        {art && <div className="mb-8 flex w-full justify-center">{art}</div>}
        <h1 className="text-balance text-[clamp(26px,2.8vw,40px)] font-medium leading-[1.04] tracking-[-0.045em] text-foreground">
          {title}
        </h1>
        <p className={cn("mx-auto mt-6 max-w-[780px] text-balance", type.lede)}>
          {tool && summary.startsWith(tool.name) ? (
            <>
              {/* A plain link, followed: the review is about this site, and
                  says so by pointing at it. */}
              <a
                href={tool.url}
                target="_blank"
                rel="noopener"
                className="font-medium text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:decoration-current"
              >
                {tool.name}
              </a>
              {summary.slice(tool.name.length)}
            </>
          ) : (
            summary
          )}
        </p>

        {/* One line from tablet width up. On a phone the date takes a
            line of its own, so no separator is left hanging at a line's
            end. */}
        <p className="mt-8 flex flex-col items-center gap-x-2.5 gap-y-1 text-[14px] leading-relaxed text-muted-foreground sm:flex-row sm:justify-center">
          {author && (
            <>
              <span className="flex items-center gap-x-2.5">
                <AuthorAvatar name={author.key} />
                <Link
                  to={authorUrl(author)}
                  rel="author"
                  className="font-medium text-foreground transition-colors hover:text-primary"
                >
                  {author.name}
                </Link>
                <span aria-hidden>·</span>
                <span>{author.jobTitle}, pipe0</span>
              </span>
              <span aria-hidden className="max-sm:hidden">
                ·
              </span>
            </>
          )}
          <span>
            Updated{" "}
            <time dateTime={revised.toISOString()}>{formatDate(revised)}</time>
          </span>
        </p>
        <SummarizeActions
          url={url}
          markdown
          className="mt-2 justify-center"
        />
      </div>
    </Band>
  );
}
