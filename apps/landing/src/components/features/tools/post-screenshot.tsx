import { useEffect, useRef, useState, type ClipboardEvent } from "react";
import { type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ScreenshotEditor,
  controlLabel,
  track,
} from "@/components/features/tools/screenshot-editor";
import { backgrounds } from "@/lib/screenshot/backgrounds";
import { platforms } from "@/lib/social-post/platforms";
import { loadPostImages, renderPost, type Images } from "@/lib/social-post/render";
import type { Platform, SocialPost } from "@/lib/social-post/types";
import { cn } from "@/lib/utils";

const errors = {
  invalid: (name: string) => `That is not a link to a post on ${name}.`,
  not_found:
    "We could not load that post. It may be private, deleted or age-restricted.",
  rate_limited: "That was a lot of posts in a minute. Try again shortly.",
  unavailable: "The post did not load. Try again in a moment.",
};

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

  return (
    <ScreenshotEditor
      canvas={canvas}
      // The example's size.
      width={1456}
      height={718}
      alt={`Image of the post by ${post.author.name}`}
      busy={loading}
      background={background}
      onBackground={setBackground}
      fileName={`${post.author.handle}-${post.id}`}
      onExport={(how) =>
        track(`post_screenshot_${how}`, { platform: id, background: background.id })
      }
      onError={setError}
      input={
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            void load(input);
          }}
        >
          <label htmlFor="post-link" className={controlLabel}>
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
      }
    />
  );
}
