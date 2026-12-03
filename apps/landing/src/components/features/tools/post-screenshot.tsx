import { useEffect, useRef, useState, type ClipboardEvent } from "react";
import { card, dotsStyle, radius, type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  backgrounds,
  paintBackground,
  type Background,
} from "@/lib/social-post/backgrounds";
import { platforms } from "@/lib/social-post/platforms";
import { loadPostImages, renderPost, type Images } from "@/lib/social-post/render";
import type { Platform, SocialPost } from "@/lib/social-post/types";
import { cn } from "@/lib/utils";

function track(event: string, properties: Record<string, unknown>) {
  // posthog-js is loaded on demand (lib/posthog.client.ts).
  void import("posthog-js").then(({ default: posthog }) => {
    if (posthog.__loaded) posthog.capture(event, properties);
  });
}

/** A control's name above it. */
const label = cn(type.small, "font-medium text-foreground");

const errors = {
  invalid: (name: string) => `That is not a link to a post on ${name}.`,
  not_found:
    "We could not load that post. It may be private, deleted or age-restricted.",
  rate_limited: "That was a lot of posts in a minute. Try again shortly.",
  unavailable: "The post did not load. Try again in a moment.",
};

/** A small round sample of a ground, drawn by the same code as the image. */
function Swatch({
  background,
  selected,
  onSelect,
}: {
  background: Background;
  selected: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) paintBackground(ctx, background, 64, 64);
  }, [background]);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={background.label}
      title={background.label}
      onClick={onSelect}
      className={cn(
        "size-8 overflow-hidden rounded-full outline-none ring-offset-2 transition-shadow focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "ring-2 ring-primary" : "ring-1 ring-[var(--rule)]",
      )}
    >
      <canvas ref={ref} width={64} height={64} className="size-full" />
    </button>
  );
}

/**
 * Paste a link to a post, get an image of it. The page opens on an example,
 * so there is always a finished image on screen; pasting a link swaps the
 * post in without a click.
 */
export function PostScreenshot({
  platform: id,
  initialUrl,
}: {
  platform: Platform;
  /** A link to load on arrival, from the page's ?url= parameter. */
  initialUrl?: string;
}) {
  const platform = platforms[id];
  const [input, setInput] = useState("");
  const [post, setPost] = useState<SocialPost>(platform.example);
  const [background, setBackground] = useState(backgrounds[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<Images>(new Map());
  const latest = useRef(0);

  useEffect(() => {
    let live = true;
    void loadPostImages(post, images.current).then(() => {
      if (live && canvas.current) {
        renderPost(canvas.current, post, platform, background, images.current);
      }
    });
    return () => {
      live = false;
    };
  }, [post, background, platform]);

  useEffect(() => {
    if (!initialUrl) return;
    setInput(initialUrl);
    void load(initialUrl);
    // Only on arrival.
  }, []);

  async function load(text: string) {
    const postId = platform.parseUrl(text);
    if (!postId) {
      setError(errors.invalid(platform.name));
      return;
    }
    setError(undefined);
    setLoading(true);
    const request = ++latest.current;
    try {
      const res = await fetch(`/api/posts/${id}/${postId}`);
      if (request !== latest.current) return;
      if (res.ok) {
        const body = (await res.json()) as { post: SocialPost };
        setPost(body.post);
        track("post_screenshot_loaded", { platform: id });
      } else {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(
          body.error === "not_found" || body.error === "rate_limited"
            ? errors[body.error]
            : errors.unavailable,
        );
      }
    } catch {
      if (request === latest.current) setError(errors.unavailable);
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (!platform.parseUrl(text)) return;
    event.preventDefault();
    setInput(text.trim());
    void load(text);
  }

  const png = () =>
    new Promise<Blob>((resolve, reject) =>
      canvas.current?.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("empty canvas"))),
        "image/png",
      ),
    );

  async function download() {
    const url = URL.createObjectURL(await png());
    const link = document.createElement("a");
    link.href = url;
    link.download = `${post.author.handle}-${post.id}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("post_screenshot_downloaded", { platform: id, background: background.id });
  }

  async function copy() {
    try {
      // The promise goes in as is: Safari only allows the write while the
      // click is still being handled.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      track("post_screenshot_copied", { platform: id, background: background.id });
    } catch {
      setError("This browser cannot copy images. Download the PNG instead.");
    }
  }

  return (
    // An editor: the controls in a sidebar, the image on a stage beside it.
    // On a phone the stage sits between the link and the rest, so the image
    // is in view right after pasting.
    <div
      className={cn(
        card,
        "grid overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]",
      )}
    >
      <form
        className="flex flex-col gap-2 border-b border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-1 lg:border-r"
        onSubmit={(event) => {
          event.preventDefault();
          void load(input);
        }}
      >
        <label htmlFor="post-link" className={label}>
          Link to a post on {platform.name}
        </label>
        <Input
          id="post-link"
          placeholder={platform.placeholder}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onPaste={onPaste}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          aria-describedby="post-link-help"
          className="h-10 bg-background text-[16px] md:text-[16px]"
        />
        <p id="post-link-help" className={cn(type.small, "pb-1 text-muted-foreground")}>
          {platform.help}
        </p>
        <Button type="submit" variant="cta" size="lg" disabled={loading}>
          {loading ? "Loading" : "Make image"}
        </Button>
        {error && (
          <p role="alert" className={cn(type.small, "text-destructive")}>
            {error}
          </p>
        )}
      </form>

      <div
        className="flex items-center justify-center p-5 sm:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[560px]"
        style={dotsStyle}
      >
        <canvas
          ref={canvas}
          // The example's size, so the page does not jump when it is drawn.
          width={1456}
          height={718}
          role="img"
          aria-label={`Image of the post by ${post.author.name}`}
          className={cn(
            "h-auto w-full max-w-[728px] transition-opacity",
            radius.card,
            loading && "opacity-60",
          )}
        />
      </div>

      <div className="flex flex-col gap-6 border-t border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-2 lg:border-r lg:border-t-0">
        <div className="flex flex-col gap-3">
          <span id="background-label" className={label}>
            Background
          </span>
          <div
            role="radiogroup"
            aria-labelledby="background-label"
            className="flex flex-wrap gap-2.5"
          >
            {backgrounds.map((b) => (
              <Swatch
                key={b.id}
                background={b}
                selected={b.id === background.id}
                onSelect={() => setBackground(b)}
              />
            ))}
          </div>
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <Button type="button" variant="cta" size="lg" onClick={download}>
            Download PNG
          </Button>
          <Button type="button" variant="ctaOutline" size="lg" onClick={copy}>
            {copied ? "Copied" : "Copy image"}
          </Button>
        </div>
      </div>
    </div>
  );
}
