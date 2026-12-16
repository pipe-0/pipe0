import { ProviderTile } from "@/components/features/pipe-catalog/provider-tile";
import { LLMCopyButton } from "@/components/page-actions";
import { TextLink } from "@/components/text-link";
import { Button } from "@/components/ui/button";
import { cn, copyToClipboard } from "@/lib/utils";
import { useLocation } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import { type ComponentProps, Fragment, type ReactNode } from "react";
import { toast } from "sonner";

/**
 * The head of every catalog detail page, pipes and searches alike, so the two
 * catalogs read as one product. It says what the entry is, on one edge beside
 * the provider tile: the title (struck through when deprecated), one line of
 * description, then one line with the kind of entry, the id to copy and its
 * versions. The page is a playground, which reads poorly as text, so the head
 * also hands over the page as Markdown: a button to copy it, and a link an
 * agent reading the HTML can follow.
 */
export function EntryHeader({
  id,
  label,
  description,
  provider,
  providerCount,
  kind,
  deprecated,
  versions,
  idLabel,
}: {
  id: string;
  label: string;
  description: string;
  provider: ComponentProps<typeof ProviderTile>["provider"];
  providerCount: number;
  /** What kind of entry it is, e.g. its category. */
  kind?: ReactNode;
  deprecated?: boolean;
  versions: { displayValue: string; link: string; isDeprecated: boolean }[];
  idLabel: string;
}) {
  const markdownUrl = useLocation({
    select: (location) => `${location.pathname.replace(/\/$/, "")}.mdx`,
  });

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4">
        <ProviderTile provider={provider} count={providerCount} />
        <div className="flex min-w-0 items-start justify-between gap-4">
          <h1
            className={cn(
              "min-w-0 text-[30px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground",
              deprecated && "line-through",
            )}
          >
            {label}
          </h1>
          {/* A phone has no room for it beside the title. */}
          <div className="max-sm:hidden">
            <LLMCopyButton markdownUrl={markdownUrl} />
          </div>
        </div>
        {/* Beside the tile from sm. On a phone that indent costs a fifth of
            the width, so the rest runs under the tile. */}
        <div className="col-span-2 mt-3 sm:col-span-1 sm:col-start-2 sm:mt-1.5">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {description}
          </p>
          <p className="sr-only">
            This page as Markdown, with every config option and how to call
            the API: <a href={markdownUrl}>{markdownUrl}</a>
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[13px] text-muted-foreground">
            {kind}
            {kind && <Rule />}
            <div className="flex min-w-0 items-center gap-1">
              <code className="truncate font-mono text-[12.5px]">{id}</code>
              <Button
                size="icon"
                variant="ghost"
                aria-label={idLabel}
                className="size-5 shrink-0 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                onClick={() => {
                  copyToClipboard(id);
                  toast("Copied");
                }}
              >
                <Copy className="size-3" />
              </Button>
            </div>
            {versions.length > 1 && (
              <>
                <Rule />
                <div>
                  Versions{" "}
                  {versions.map((e, index) => (
                    <Fragment key={e.link + index}>
                      {id.endsWith(e.displayValue) ? (
                        <span className="text-foreground">{e.displayValue}</span>
                      ) : (
                        <TextLink
                          className={cn(e.isDeprecated && "line-through")}
                          to={e.link}
                        >
                          {e.displayValue}
                        </TextLink>
                      )}
                      {index < versions.length - 1 && ", "}
                    </Fragment>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
  );
}

/** Stands between two facts on one line. A phone wraps the line, so not there. */
const Rule = () => (
  <span aria-hidden className="h-3.5 w-px bg-[var(--rule-strong)] max-sm:hidden" />
);
