import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { radius, type } from "@/components/grid";
import {
  Editor,
  LinkInput,
  controlLabel,
  track,
} from "@/components/features/tools/editor";
import { AppScale, cards } from "@/components/features/tools/link-cards";
import { example } from "@/lib/link-preview/example";
import {
  advice,
  cutOf,
  picturesOf,
  surfaces,
  verdict,
  type Finding,
  type Picture,
  type SurfaceId,
} from "@/lib/link-preview/surfaces";
import type { PageTags, ReadError } from "@/lib/link-preview/types";
import { isLocal, pageUrl } from "@/lib/link-preview/url";
import { cn } from "@/lib/utils";

const errors: Record<ReadError, string> = {
  invalid: "That is not a link to a web page.",
  local:
    "That address only works on your own computer or network, so no app can read it. Deploy the page, or open a tunnel to it, and paste that link.",
  not_found: "That page does not exist.",
  not_a_page: "That link leads to a file, not a page.",
  blocked: "The site refused to answer. It may turn tools like this one away.",
  unavailable: "The page did not load. Try again in a moment.",
  rate_limited: "That was a lot of links in a minute. Try again shortly.",
};

/**
 * The board. Posts and work chats are wider than a chat's bubble, in their
 * apps and here: the columns are as wide as the cards in them are in their
 * apps (link-cards.tsx), so every card is at one scale and a thumbnail is
 * as small here as it is there.
 */
const columns: SurfaceId[][] = [
  ["x", "linkedin", "facebook"],
  ["whatsapp", "imessage", "telegram"],
  ["slack", "discord"],
];

const surface = (id: SurfaceId) => surfaces.find((s) => s.id === id)!;

/**
 * The page's pictures as the browser loads them: their real size, or that
 * they do not load. Until then a picture has the size the page claims.
 */
function usePictures(page: PageTags) {
  const [loaded, setLoaded] = useState<Record<string, Picture>>({});

  useEffect(() => {
    let live = true;
    for (const url of picturesOf(page)) {
      const img = new Image();
      // Some hosts refuse pictures asked for from another site.
      img.referrerPolicy = "no-referrer";
      const settle = (picture: Picture) => {
        if (live) setLoaded((all) => ({ ...all, [url]: picture }));
      };
      img.onload = () =>
        settle({ url, size: { width: img.naturalWidth, height: img.naturalHeight } });
      img.onerror = () => settle({ url, failed: true });
      img.src = url;
    }
    return () => {
      live = false;
    };
  }, [page]);

  const main = page.og.image ?? page.twitter.image;
  return (url?: string): Picture | undefined => {
    if (!url) return;
    const claimed =
      url === page.og.image && page.og.imageWidth && page.og.imageHeight
        ? { width: page.og.imageWidth, height: page.og.imageHeight }
        : undefined;
    return {
      size: claimed,
      ...loaded[url],
      url,
      bytes: url === main ? page.image?.bytes : undefined,
    };
  };
}

const weight = (bytes: number) =>
  bytes >= 1_000_000
    ? `${(bytes / 1_000_000).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1000))} KB`;

/** One thing the page says about itself, in the sidebar. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={controlLabel}>{label}</span>
      {children}
    </div>
  );
}

/**
 * Paste a link, see its card in every app at once. The page opens on an
 * example, so there is always a finished board on screen; pasting a link
 * swaps the page in without a click.
 */
export function LinkPreview({ initialUrl }: { initialUrl?: string }) {
  const [input, setInput] = useState("");
  const [page, setPage] = useState<PageTags>(example);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  /** The apps whose card does not fit the title, measured on the board. */
  const [titleCuts, setTitleCuts] = useState<SurfaceId[]>();
  const board = useRef<HTMLDivElement>(null);
  const latest = useRef(0);
  const look = usePictures(page);

  useEffect(() => {
    if (!initialUrl) return;
    setInput(initialUrl);
    void load(initialUrl);
    // Only on arrival.
  }, []);

  async function load(text: string) {
    const url = pageUrl(text);
    if (!url) {
      setError(isLocal(text) ? errors.local : errors.invalid);
      return;
    }
    setError(undefined);
    setLoading(true);
    const request = ++latest.current;
    try {
      const res = await fetch(`/api/link-preview?url=${encodeURIComponent(url.href)}`);
      if (request !== latest.current) return;
      const body = (await res.json().catch(() => ({}))) as {
        page?: PageTags;
        error?: ReadError;
      };
      if (res.ok && body.page) {
        setPage(body.page);
        track("link_preview_loaded", {});
      } else {
        setError(errors[body.error ?? "unavailable"] ?? errors.unavailable);
      }
    } catch {
      if (request === latest.current) setError(errors.unavailable);
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }

  function onPaste(text: string) {
    // A local address is taken too, so that pasting one says at once why it
    // cannot be read.
    if (!pageUrl(text) && !isLocal(text)) return false;
    setInput(text.trim());
    void load(text);
    return true;
  }

  const findings: Finding[] = surfaces.map((s) => {
    const shown = s.show(page, look);
    return {
      surface: s,
      shown,
      cut: cutOf(s, shown, look(shown.image)),
      titleCut: shown.trimmed || titleCuts?.includes(s.id),
    };
  });
  const finding = (id: SurfaceId) => findings.find((f) => f.surface.id === id)!;

  // A title is cut when it does not fit the lines its card gives it. The
  // cards scale with the board, so this is measured again when it resizes.
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const measure = () => {
      const cut = surfaces
        .filter((s) => {
          const title = root.querySelector<HTMLElement>(
            `[data-surface="${s.id}"] [data-title]`,
          );
          return (
            title !== null &&
            (title.scrollHeight > title.clientHeight + 1 ||
              title.scrollWidth > title.clientWidth + 1)
          );
        })
        .map((s) => s.id);
      setTitleCuts((before) => (before?.join() === cut.join() ? before : cut));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [page, findings.map((f) => f.shown.picture).join()]);

  const pictures = picturesOf(page).map((url) => look(url)!);
  const picture = look(page.og.image ?? page.twitter.image);
  const title = page.og.title ?? page.twitter.title ?? page.html.title;
  const description =
    page.og.description ?? page.twitter.description ?? page.html.description;

  return (
    <Editor
      input={
        <LinkInput
          id="page-link"
          label="Link to a page"
          placeholder="https://example.com/pricing"
          help="Any public page. Its tags are read the way the apps read them, without running its scripts."
          value={input}
          onChange={setInput}
          onPaste={onPaste}
          onSubmit={() => void load(input)}
          loading={loading}
          action="Preview link"
          error={error}
        />
      }
      stage={
        <div
          ref={board}
          className={cn(
            "flex w-full flex-col gap-8 self-start transition-opacity",
            loading && "opacity-60",
          )}
        >
          <div
            aria-live="polite"
            className={cn(
              "flex min-h-7 max-w-[640px] flex-col gap-2 transition-opacity",
              // Said once the titles are measured, so it does not change
              // under the reader.
              titleCuts ? "opacity-100" : "opacity-0",
            )}
          >
            <p className={type.subheading}>{verdict(findings, pictures)}</p>
            {advice(findings, pictures).map((line) => (
              <p key={line} className={type.small}>
                {line}
              </p>
            ))}
          </div>
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-[1.25fr_1fr] xl:grid-cols-[1.25fr_1fr_1.25fr]">
            {columns.map((ids, column) => (
              <div
                key={ids.join()}
                className={cn(
                  "flex flex-col gap-9",
                  // A chat's bubble is narrower than a post, also where it
                  // has a whole row to itself.
                  column === 1 && "max-sm:max-w-[80%] sm:max-xl:row-span-2",
                  // With two columns, the work chats go under the feeds.
                  column === 2 && "sm:max-xl:col-start-1",
                )}
              >
                {ids.map((id) => {
                  const { width, Card } = cards[id];
                  const found = finding(id);
                  return (
                    <figure
                      key={id}
                      data-surface={id}
                      className="flex flex-col gap-2.5"
                    >
                      <figcaption className="flex items-center gap-2">
                        <img
                          src={surface(id).logo}
                          alt=""
                          width={16}
                          height={16}
                          className="size-4"
                        />
                        <span className={cn(type.small, "font-medium leading-none")}>
                          {surface(id).name}
                        </span>
                      </figcaption>
                      <AppScale width={width}>
                        <Card
                          shown={found.shown}
                          page={page}
                          size={look(found.shown.image)?.size}
                        />
                      </AppScale>
                    </figure>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      }
    >
      <Fact label="Picture">
        {picture && !picture.failed ? (
          <>
            <img
              src={picture.url}
              alt=""
              referrerPolicy="no-referrer"
              className={cn(
                "w-full border border-[var(--rule)] bg-[var(--well)]",
                radius.control,
              )}
            />
            <p className={type.small}>
              {[
                picture.size && `${picture.size.width} × ${picture.size.height}`,
                picture.bytes && weight(picture.bytes),
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </>
        ) : (
          <p className={type.small}>
            {picture
              ? "The page names a picture, and it does not load."
              : "The page names none. Add an og:image tag."}
          </p>
        )}
      </Fact>
      <Fact label="Title">
        <p className={type.small}>
          {title ?? "The page has none."}
          {title && !page.og.title && " (No og:title: this is the page's own title.)"}
        </p>
      </Fact>
      <Fact label="Description">
        <p className={cn(type.small, "line-clamp-6")}>
          {description ?? "The page has none. Add an og:description tag."}
        </p>
      </Fact>
    </Editor>
  );
}
