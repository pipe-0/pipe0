import CalButton from "@/components/cal-button";
import { LogoRawSmall } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { appInfo } from "@/lib/const";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Database,
  Infinity as InfinityIcon,
  Plus,
  Search,
  Type,
} from "lucide-react";

/** Closing CTA — headline, a miniature of the real sheet, one CTA. */
export function BlogCta() {
  return (
    <section className="mt-20 border-t border-fd-border">
      {/* Same container as the HomeLayout header: --fd-layout-width + px-4 */}
      <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-12 md:py-14">
        <ProductAd />
      </div>
    </section>
  );
}

/**
 * The one ad for pipe0 on pages that give something away: the end of every
 * blog post, and under the free tools. It says what pipe0 is and offers one
 * way in. A page places it; the ad brings no spacing of its own.
 *
 * `quiet` sits on the muted ground and suits the end of an article. `sky`
 * puts the sheet on the hero's dusk sky, with the pipe0 helper on top of it,
 * for pages where the ad is the only thing besides a tool.
 */
export function ProductAd({ variant = "quiet" }: { variant?: "quiet" | "sky" }) {
  const sky = variant === "sky";
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-2xl px-5 pt-12 pb-8 text-center sm:px-10 sm:pt-14",
        sky ? "pt-14 sm:pt-20" : "bg-fd-muted",
      )}
    >
      {sky && (
        <div aria-hidden className="hero-sky pointer-events-none absolute inset-0 -z-10" />
      )}
      <h2
        className={cn(
          "font-blog font-bold text-pretty",
          sky
            ? "text-[30px] leading-[1.1] tracking-[-0.02em] text-white sm:text-[44px]"
            : "text-[24px] leading-[1.2] tracking-[-0.005em] text-fd-foreground sm:text-[30px]",
        )}
      >
        {sky ? "Run your GTM on pipe0." : "Next-gen enrichment & search."}
      </h2>
      <p
        className={cn(
          "mx-auto mt-3 max-w-[560px] text-pretty",
          sky ? "text-[16px] text-white/80" : "text-[14.5px] text-fd-muted-foreground",
        )}
      >
        {sky
          ? "Next-gen enrichment and search for humans, agents, and apps. Build revenue systems that replace Clay, n8n, and Hightouch."
          : "Build revenue systems that scale. For humans, agents, and apps. Replace tools like Clay, n8n, Hightouch, etc."}
      </p>

      <div className={cn("relative mx-auto max-w-[780px]", sky && "mt-14 sm:mt-16")}>
        {sky && <Helper />}
        <MiniSheet
          className={cn(
            sky &&
              "mt-0 shadow-[0_30px_60px_-20px_rgb(28_36_120_/_0.45),0_12px_24px_-12px_rgb(28_36_120_/_0.3)] ring-white/60",
          )}
        />
      </div>

      <div className="mt-8 flex justify-center">
        <a
          href={appInfo.links.signupUrl}
          rel="nofollow"
          className={cn(buttonVariants({ variant: "cta", size: "xl" }), "gap-2.5")}
        >
          <LogoRawSmall className="w-5" />
          Try pipe0
          <ArrowRight className="size-4" />
        </a>
      </div>

      <div
        className={cn(
          "mt-10 border-t pt-4 text-[13px] text-fd-muted-foreground",
          sky ? "border-fd-foreground/10" : "border-fd-border",
        )}
      >
        Using pipe0 at work?{" "}
        <CalButton
          variant="link"
          className="h-auto p-0 text-[13px] font-normal text-fd-muted-foreground underline underline-offset-[3px] transition-colors hover:text-fd-foreground"
        >
          Book a demo
        </CalButton>
      </div>
    </div>
  );
}

/** The pipe0 helper from the hero film, waving from the sheet's top edge.
 *  One pose of the film's sprite (seven poses side by side). */
function Helper() {
  return (
    <span
      aria-hidden
      className="absolute -top-[78px] right-6 z-10 h-[88px] w-[78px] bg-no-repeat drop-shadow-[0_6px_8px_rgb(28_36_120_/_0.3)] sm:right-12"
      style={{
        backgroundImage: "url(/media/website/film/blob.webp)",
        backgroundSize: "546px 88px",
        backgroundPosition: "-78px 0",
      }}
    />
  );
}

/* Grid templates shared by every sheet row — checkbox · Name · Company · pipe
   column. Company drops out below sm. */
const sheetCols =
  "grid grid-cols-[34px_100px_minmax(0,1fr)] sm:grid-cols-[38px_140px_160px_minmax(0,1fr)]";

function SheetCheckbox() {
  return (
    <span className="grid place-items-center border-r border-fd-border">
      <span className="size-3.5 rounded-[3px] border border-fd-border bg-fd-background" />
    </span>
  );
}

/** Overlapping provider tiles — the waterfall widget from the real app. */
const PROVIDER_TILES = {
  H: "bg-orange-500",
  D: "bg-sky-600",
} as const;

function ProviderTiles({ only }: { only?: keyof typeof PROVIDER_TILES }) {
  const shown = only ? [only] : (["H", "D"] as const);
  return (
    <span className="flex shrink-0 -space-x-1">
      {shown.map((p) => (
        <span
          key={p}
          className={cn(
            "grid size-4 place-items-center rounded-[4px] text-[8px] font-bold text-white ring-2 ring-fd-background",
            PROVIDER_TILES[p],
          )}
        >
          {p}
        </span>
      ))}
    </span>
  );
}

/**
 * A faithful miniature of the dashboard's sheet: selection column,
 * two-tier headers (flat "Input" group, rounded tab for the pipe with its
 * provider tiles), field-type icons, inline statuses, "New empty row".
 */
function MiniSheet({ className }: { className?: string }) {
  const leafHeader =
    "flex items-center gap-1 border-r border-fd-border px-2 text-xs text-fd-muted-foreground";

  return (
    <div
      className={cn(
        "relative mx-auto mt-9 max-w-[780px] overflow-hidden rounded-xl bg-fd-background text-left ring-1 ring-fd-foreground/10",
        className,
      )}
    >
      {/* Toolbar — selection scope pill, catalog buttons, Run */}
      <div className="flex items-center gap-2 px-2.5 py-1.5">
        <span className="flex h-7 items-center gap-1 rounded-md border border-fd-border bg-fd-muted px-2 text-xs text-fd-muted-foreground">
          <InfinityIcon className="size-3.5" />
          selected
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="hidden h-7 items-center gap-1.5 rounded-md bg-fd-secondary px-2.5 text-xs font-medium text-fd-secondary-foreground sm:flex">
            <Database className="size-3" />
            Pipes
          </span>
          <span className="hidden h-7 items-center gap-1.5 rounded-md bg-fd-secondary px-2.5 text-xs font-medium text-fd-secondary-foreground sm:flex">
            <Search className="size-3" />
            Search
          </span>
          <span className="flex h-7 min-w-14 items-center justify-center rounded-md border border-fd-primary bg-fd-primary px-3 text-xs font-medium text-fd-primary-foreground">
            Run
          </span>
        </span>
      </div>

      {/* Tier 0 — column groups: flat "Input", rounded tab for the pipe */}
      <div className={cn(sheetCols, "h-8 items-stretch border-t bg-fd-muted")}>
        <span />
        <span className="flex items-center px-2 text-xs text-fd-muted-foreground sm:col-span-2">
          Input
        </span>
        <span className="-mb-px flex min-w-0 items-center gap-1.5 rounded-t-lg border-x border-t border-fd-border bg-fd-background px-2">
          <ProviderTiles />
          <span className="truncate text-xs text-fd-foreground">
            Find work email
          </span>
        </span>
      </div>

      {/* Tier 1 — field columns with type icons */}
      <div className={cn(sheetCols, "h-8 border-y border-fd-border")}>
        <SheetCheckbox />
        <span className={leafHeader}>
          <Type className="size-3" />
          Name
        </span>
        <span className={cn(leafHeader, "hidden sm:flex")}>
          <Type className="size-3" />
          Company
        </span>
        <span className="flex items-center gap-1 px-2 text-xs text-fd-muted-foreground">
          <Type className="size-3" />
          Work email
        </span>
      </div>

      {/* Rows — completed cells carry the resolving provider's tile */}
      {(
        [
          ["Ada Byrne", "acme.io", "a.byrne@acme.io", "H"],
          ["Leo Costa", "northbeam.co", "l.costa@northbeam.co", "D"],
          ["Mia Chen", "parlor.dev", null, null],
        ] as const
      ).map(([name, company, email, provider]) => (
        <div
          key={name}
          className={cn(
            sheetCols,
            "h-9 items-stretch border-b border-fd-border text-[13px] text-fd-foreground",
          )}
        >
          <SheetCheckbox />
          <span className="flex items-center truncate border-r border-fd-border px-2">
            {name}
          </span>
          <span className="hidden items-center truncate border-r border-fd-border px-2 sm:flex">
            {company}
          </span>
          {email ? (
            <span className="flex min-w-0 items-center gap-1.5 px-2">
              <ProviderTiles only={provider!} />
              <span className="truncate">{email}</span>
            </span>
          ) : (
            <span className="flex items-center px-2 text-fd-muted-foreground">
              Running...
            </span>
          )}
        </div>
      ))}

      {/* Footer — the add-row affordance */}
      <span className="flex items-center gap-1 px-2.5 py-2 text-xs text-fd-muted-foreground">
        <Plus className="size-3.5" />
        New empty row
      </span>
    </div>
  );
}
