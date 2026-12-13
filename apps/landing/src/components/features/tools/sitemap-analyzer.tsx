import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ToolBar } from "@/components/charts/tool-bars";
import { card, pill, radius, type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import { isLocal } from "@/lib/link-preview/url";
import {
  Reading,
  csvOf,
  summarize,
  today,
  type Group,
  type Summary,
} from "@/lib/sitemap/analyze";
import { wordsOf } from "@/lib/sitemap/categories";
import { LIMITS, type SitemapError, type SitemapEvent } from "@/lib/sitemap/types";
import { cn } from "@/lib/utils";
import { Editor, LinkInput, controlLabel, figure, track } from "./editor";

/**
 * The sitemap tool: a domain in, and on the stage what its sitemaps say
 * about the site. A visitor, often looking at a competitor, wants one thing
 * first: how big the site is. That is the large number. Then what it is
 * made of, a row per kind of page with its count, each row opening on its
 * pages. Then, when the site has them, the competitors its comparison and
 * alternatives pages name, and the pages it changed last.
 *
 * The reading streams in (/api/sitemaps), so the number counts up and the
 * rows grow and settle while the sitemaps are read. Every page goes into a
 * CSV in the sidebar.
 *
 * What is not there, on purpose: a table of every address (the download
 * has them), status checks of each page, scores.
 */

const errors: Record<SitemapError | "empty", string> = {
  invalid: "That is not a website's address.",
  local:
    "That address only works on your own computer or network. Paste the domain of a live site.",
  none: "This site lists no sitemap, neither in its robots.txt nor at the usual addresses.",
  blocked:
    "This site turns tools like this one away, and no copy of its sitemaps could be read from the Internet Archive just now.",
  unavailable: "The site did not answer. Try again in a moment.",
  rate_limited: "That was a lot of sites in a minute. Try again shortly.",
  empty: "Its sitemaps did not load. The site may turn tools like this one away.",
};

/** The domain a pasted address stands for, as the stage names it. */
function hostOf(text: string) {
  const pasted = text.trim();
  try {
    return new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(pasted) ? pasted : `https://${pasted}`)
      .hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

const number = (n: number) => n.toLocaleString("en-US");
const plural = (n: number, one: string, many = `${one}s`) => `${number(n)} ${n === 1 ? one : many}`;

function ago(day: number) {
  const days = today() - day;
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  if (days < 730) return `${Math.round(days / 30.4)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

const month = (day: number) =>
  new Date(day * 86_400_000).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const languageName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
};

/** A page's address without its site, as a row prints it. */
const pathOf = (url: string) => url.replace(/^https?:\/\/[^/]+/, "") || "/";

/** A page in words, as "Changed last" names it, and the folder it sits in. */
function namedPage(url: string) {
  const parts = pathOf(url).split(/[?#]/)[0].split("/").filter(Boolean);
  return {
    name: parts.length ? wordsOf(parts.at(-1)!) : "Home page",
    folder: `/${parts.slice(0, -1).join("/")}${parts.length > 1 ? "/" : ""}`,
  };
}

/**
 * A number that counts up to where it should be: from 0 when a site
 * arrives, and from where it stands while more pages come in.
 */
function Counted({ value }: { value: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  const at = useRef(0);
  useEffect(() => {
    // A tab in the background draws no frames: its number is set at once.
    if (still || document.hidden) {
      at.current = value;
      return setShown(value);
    }
    const run = animate(at.current, value, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        at.current = v;
        setShown(Math.round(v));
      },
    });
    return () => run.stop();
  }, [value, still]);
  return <>{number(shown)}</>;
}

/** The site's own icon, or nothing when it has none where icons usually are. */
function SiteIcon({ host }: { host: string }) {
  const [missing, setMissing] = useState(false);
  useEffect(() => setMissing(false), [host]);
  if (missing) return null;
  return (
    <img
      src={`https://${host}/favicon.ico`}
      alt=""
      width={20}
      height={20}
      referrerPolicy="no-referrer"
      onError={() => setMissing(true)}
      className={cn("size-5 shrink-0", radius.bar)}
    />
  );
}

/** The kinds of page shown before "Show all". */
const FIRST_GROUPS = 10;
/** Pages listed under an open kind. */
const LISTED = 12;
/** Competitors shown before the rest is counted. */
const FIRST_RIVALS = 18;

/** The large line of the first card and the words under it. */
function headline(summary: Summary, loading: boolean, stopped?: string) {
  const bits = [
    summary.sitemaps > 1 ? `in ${plural(summary.sitemaps, "sitemap")}` : "in one sitemap",
    summary.languages > 1 && `in ${number(summary.languages)} languages`,
    summary.lastChange !== undefined && `last changed ${ago(summary.lastChange)}`,
  ].filter(Boolean);
  const lines = [bits.join(", ")];
  if (summary.copiedOn !== undefined)
    lines.push(
      `The site turns tools away, so some sitemaps are the Internet Archive's copies, the oldest from ${month(summary.copiedOn)}.`,
    );
  if (loading) lines.push(`Reading ${summary.read ? `sitemap ${summary.read + 1}` : "its sitemaps"}…`);
  else if (stopped === "pages") lines.push(`The first ${number(LIMITS.pages)} pages were read.`);
  else if (stopped === "sitemaps" || stopped === "time")
    lines.push(`${number(summary.read)} of its ${number(summary.sitemaps)} sitemaps were read.`);
  return { atLeast: Boolean(stopped), lines };
}

/** A card on the stage, with its title. */
function StageCard({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn(card, "flex flex-col gap-5 px-6 py-7 sm:px-8 sm:py-8", className)}>
      {title && <h2 className={type.heading}>{title}</h2>}
      {children}
    </section>
  );
}

/** One kind of page: its name, a bar, its count; pressed, its pages. */
function GroupRow({
  group,
  longest,
  open,
  onToggle,
  datesTell,
  still,
  place,
}: {
  /** Where the row stands: rows arrive one after the other. */
  place: number;
  group: Group;
  longest: number;
  open: boolean;
  onToggle: () => void;
  datesTell: boolean;
  still: boolean | null;
}) {
  const listed = group.pages.slice(0, LISTED);
  return (
    <motion.li
      layout={still ? false : "position"}
      initial={still ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(place, 12) * 0.03, duration: 0.25 }}
      className="flex flex-col"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(type.body, "group grid cursor-pointer grid-cols-[minmax(0,11rem)_minmax(0,1fr)] items-center gap-x-5 py-1.5 text-left sm:grid-cols-[13rem_minmax(0,1fr)]")}
      >
        <span className="flex min-w-0 items-center gap-2">
          <svg
            aria-hidden
            viewBox="0 0 10 10"
            className={cn(
              "size-2.5 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-90",
            )}
          >
            <path d="M3 1.5 6.5 5 3 8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="truncate text-foreground group-hover:text-primary">{group.name}</span>
        </span>
        {/* Tabular figures set a thousands comma as wide as a digit. */}
        <ToolBar
          share={longest ? group.count / longest : 0}
          said={<span className="normal-nums">{number(group.count)}</span>}
          flat
          slim
        />
      </button>
      {open && (
        <ul className="mb-3 ml-[18px] mt-1 flex flex-col gap-1 border-l border-[var(--rule)] pl-4">
          {listed.map((page) => (
            <li key={page.url} className={cn(type.small, "flex min-w-0 items-baseline gap-3")}>
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="min-w-0 truncate text-foreground hover:text-primary hover:underline"
              >
                {pathOf(page.url)}
              </a>
              {datesTell && page.day > 0 && (
                <span className="ml-auto shrink-0 text-muted-foreground">{ago(page.day)}</span>
              )}
            </li>
          ))}
          {group.count > LISTED && (
            <li className={cn(type.small, "text-muted-foreground")}>
              and {plural(group.count - LISTED, "more page")}, all in the download
            </li>
          )}
        </ul>
      )}
    </motion.li>
  );
}

/** One thing the sitemaps say besides the pages, in the sidebar. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={controlLabel}>{label}</span>
      {children}
    </div>
  );
}

export function SitemapAnalyzer({ initialSite }: { initialSite?: string }) {
  const [input, setInput] = useState("");
  const [host, setHost] = useState("pipe0.com");
  const [summary, setSummary] = useState<Summary>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [open, setOpen] = useState<string>();
  const [all, setAll] = useState(false);
  const reading = useRef<Reading>(undefined);
  const latest = useRef(0);
  const frame = useRef(0);
  const still = useReducedMotion();

  useEffect(() => {
    setInput(initialSite ?? "");
    void load(initialSite || "pipe0.com", Boolean(initialSite));
    // Only on arrival: the page opens on pipe0.com, or on ?site=.
  }, []);

  async function load(text: string, asked = true) {
    const name = hostOf(text);
    if (!name || isLocal(text)) {
      setError(isLocal(text) ? errors.local : errors.invalid);
      return;
    }
    const request = ++latest.current;
    const current = new Reading();
    setError(undefined);
    setLoading(true);
    setOpen(undefined);
    setAll(false);

    // A new site takes the stage once its first pages arrive: a site
    // whose sitemaps cannot be read leaves the last one there.
    let shown = false;
    const show = () => {
      frame.current = 0;
      if (request !== latest.current || !current.pages.length) return;
      if (!shown) {
        shown = true;
        reading.current = current;
        setHost(name);
      }
      setSummary(summarize(current, name));
    };
    const soon = () => {
      if (!frame.current) frame.current = requestAnimationFrame(show);
    };

    try {
      const res = await fetch(`/api/sitemaps?site=${encodeURIComponent(text.trim())}`);
      if (request !== latest.current) return;
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => ({}))) as { error?: SitemapError };
        if (asked) setError(errors[body.error ?? "unavailable"] ?? errors.unavailable);
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      let failure: SitemapError | undefined;
      for (;;) {
        const { done, value } = await reader.read();
        if (request !== latest.current) return void reader.cancel();
        if (done) break;
        const lines = (rest + value).split("\n");
        rest = lines.pop()!;
        for (const line of lines) {
          if (!line) continue;
          const event = JSON.parse(line) as SitemapEvent;
          if (event.t === "error") failure = event.error;
          else current.take(event);
        }
        soon();
      }
      cancelAnimationFrame(frame.current);
      show();
      // The example the page opens on says nothing when it fails: no one
      // asked for it.
      if (!asked) return;
      if (failure) setError(errors[failure]);
      else if (!current.pages.length) setError(errors.empty);
      else track("sitemap_read", { pages: current.pages.length });
    } catch {
      if (request === latest.current && asked) setError(errors.unavailable);
    } finally {
      current.done = true;
      if (request === latest.current) setLoading(false);
    }
  }

  function onPaste(text: string) {
    if (!hostOf(text) || /\s/.test(text.trim())) return false;
    setInput(text.trim());
    void load(text);
    return true;
  }

  function download() {
    const current = reading.current;
    if (!current) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csvOf(current)], { type: "text/csv" }));
    link.download = `${host}-sitemap-pages.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    track("sitemap_downloaded", { pages: current.pages.length });
  }

  const stopped = reading.current?.done ? reading.current.stopped : undefined;
  const head = summary && headline(summary, !reading.current?.done, stopped);
  const groups = summary?.groups ?? [];
  const shown = all ? groups : groups.slice(0, FIRST_GROUPS);
  const longest = Math.max(0, ...groups.map((g) => g.count));
  const files = reading.current ? [...reading.current.sitemaps.values()] : [];

  return (
    <Editor
      input={
        <LinkInput
          id="site"
          label="Company domain"
          placeholder="example.com"
          help="A domain, or the link to one sitemap. Its sitemaps are found through robots.txt and read as they are; no page is crawled."
          value={input}
          onChange={setInput}
          onPaste={onPaste}
          onSubmit={() => void load(input)}
          loading={loading}
          action="Read sitemaps"
          error={error}
        />
      }
      stage={
        <div className="@container w-full max-w-[880px] self-start">
          <div className="grid gap-4">
            <StageCard>
              <p aria-live="polite" className="flex flex-col gap-2.5">
                <span className={cn(type.lede, "flex items-center gap-2.5")}>
                  <SiteIcon host={host} />
                  {host} lists
                </span>
                <span className={cn(figure, "text-foreground")}>
                  {summary ? (
                    <>
                      {head?.atLeast && "At least "}
                      <Counted key={host} value={summary.total} />{" "}
                      {summary.total === 1 ? "page" : "pages"}
                    </>
                  ) : (
                    "…"
                  )}
                </span>
                {head?.lines.map((line) => (
                  <span key={line} className={type.lede}>
                    {line}
                  </span>
                ))}
              </p>
            </StageCard>

            {groups.length > 0 && (
              <StageCard title="What the pages are">
                <ul className="flex flex-col">
                  {shown.map((group, place) => (
                    <GroupRow
                      key={`${host} ${group.id}`}
                      place={place}
                      group={group}
                      longest={longest}
                      open={open === group.id}
                      onToggle={() => setOpen(open === group.id ? undefined : group.id)}
                      datesTell={Boolean(summary?.datesTell)}
                      still={still}
                    />
                  ))}
                </ul>
                {groups.length > FIRST_GROUPS && (
                  // Its words line up with the names of the rows above it.
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-mt-2 ml-[6px] self-start text-muted-foreground"
                    onClick={() => setAll(!all)}
                  >
                    {all ? "Show fewer" : `Show all ${groups.length} kinds`}
                  </Button>
                )}
                {(summary?.languages ?? 0) > 1 && (
                  <p className={cn(type.small, "text-muted-foreground")}>
                    A page and its translations count once.
                  </p>
                )}
              </StageCard>
            )}

            {(summary?.rivals.length || summary?.latest.length) ? (
              <div className="grid gap-4 @2xl:grid-cols-2">
                {summary.rivals.length > 0 && (
                  <StageCard title="Competitors it names">
                    <ul className="flex flex-wrap gap-2">
                      {summary.rivals.slice(0, FIRST_RIVALS).map((rival) => (
                        <li key={rival.name}>
                          {/* Opens the page that names it. */}
                          <a
                            href={rival.url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            title={pathOf(rival.url)}
                            className={cn(pill.plain, "transition-colors hover:bg-foreground/10")}
                          >
                            {rival.name}
                            {rival.count > 1 && (
                              <span className="text-muted-foreground">{rival.count}</span>
                            )}
                          </a>
                        </li>
                      ))}
                      {summary.rivals.length > FIRST_RIVALS && (
                        <li className={pill.off}>
                          {number(summary.rivals.length - FIRST_RIVALS)} more
                        </li>
                      )}
                    </ul>
                  </StageCard>
                )}
                {summary.latest.length > 0 && (
                  <StageCard title="Changed last">
                    <ul className="flex flex-col gap-3.5">
                      {summary.latest.map((page) => {
                        const { name, folder } = namedPage(page.url);
                        return (
                          <li key={page.url} className="min-w-0">
                            <a
                              href={page.url}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              title={pathOf(page.url)}
                              className="group flex min-w-0 flex-col gap-0.5"
                            >
                              <span className={cn(type.body, "truncate leading-snug text-foreground group-hover:text-primary")}>
                                {name}
                              </span>
                              <span className={cn(type.small, "truncate text-muted-foreground")}>
                                {folder === "/" ? "" : `${folder} · `}
                                {ago(page.day)}
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </StageCard>
                )}
              </div>
            ) : null}
          </div>
        </div>
      }
    >
      <Button variant="ctaOutline" size="lg" disabled={loading || !summary?.total} onClick={download}>
        Download all pages as CSV
      </Button>

      {files.length > 0 && (
        <Fact label={files.length === 1 ? "Sitemap" : `Sitemaps (${number(files.length)})`}>
          <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
            {files.slice(0, 200).map((file) => (
              <li key={file.url} className={cn(type.small, "flex min-w-0 items-baseline gap-3")}>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="min-w-0 truncate hover:text-primary hover:underline"
                >
                  {pathOf(file.url)}
                </a>
                <span className="ml-auto shrink-0 text-muted-foreground">
                  {file.failed
                    ? "did not load"
                    : file.kind === "index"
                      ? plural(file.count ?? 0, "sitemap")
                      : file.kind
                        ? `${number(file.count ?? 0)}${file.partial ? "+" : ""}${
                            file.copied ? `, archive copy` : ""
                          }`
                        : "not read"}
                </span>
              </li>
            ))}
          </ul>
        </Fact>
      )}

      {summary && summary.translations.length > 0 && (
        <Fact label="Translations">
          <p className={type.small}>{summary.translations.map(languageName).join(", ")}</p>
        </Fact>
      )}

      {summary?.platform && (
        <Fact label="Built with">
          <p className={type.small}>{summary.platform}</p>
        </Fact>
      )}
    </Editor>
  );
}
