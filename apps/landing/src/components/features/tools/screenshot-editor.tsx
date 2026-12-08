import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { card, dotsStyle, radius, type } from "@/components/grid";
import { Button } from "@/components/ui/button";
import {
  backgrounds,
  paintBackground,
  type Background,
} from "@/lib/screenshot/backgrounds";
import { VideoUnsupported } from "@/lib/screenshot/video";
import { cn } from "@/lib/utils";

export function track(event: string, properties: Record<string, unknown>) {
  // posthog-js is loaded on demand (lib/posthog.client.ts).
  void import("posthog-js").then(({ default: posthog }) => {
    if (posthog.__loaded) posthog.capture(event, properties);
  });
}

/** A control's name above it. */
export const controlLabel = cn(type.small, "font-medium text-foreground");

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
 * The editor every screenshot tool is: what the image is made from and how
 * it looks in a sidebar, the image on a stage beside it. A tool brings its
 * own input (a link, a file) and draws into `canvas`; the ground, the
 * download and the copy are the same for all of them. A tool whose image
 * can move also gets a button for its video.
 *
 * On a phone the stage sits between the input and the rest, so the image is
 * in view right after the input is given.
 */
export function ScreenshotEditor({
  canvas,
  width,
  height,
  alt,
  busy,
  input,
  options,
  background,
  onBackground,
  fileName,
  onExport,
  onError,
  onFiles,
  onSettle,
  onVideo,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  /** The image's size in pixels before it is first drawn, twice its size on
   *  screen, so the page does not jump when it is. */
  width: number;
  height: number;
  alt: string;
  /** Dims the image while its content is on the way. */
  busy?: boolean;
  /** The tool's input, at the top of the sidebar. */
  input: ReactNode;
  /** Controls of the tool's own, above the ground. */
  options?: ReactNode;
  background: Background;
  onBackground: (background: Background) => void;
  /** The download's name, without its extension. */
  fileName: string;
  onExport: (how: "downloaded" | "copied" | "video_downloaded") => void;
  onError: (message: string) => void;
  /** Makes the whole editor take dropped files. */
  onFiles?: (data: DataTransfer) => void;
  /** For a tool whose image moves: brings the canvas to the finished image
   *  before it is read. */
  onSettle?: () => void;
  /** Makes the image's video, an MP4, telling how much of it is made. With
   *  it the editor has a third button. */
  onVideo?: (progress: (share: number) => void) => Promise<Blob>;
}) {
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  /** How much of the video is made, while one is being made. */
  const [making, setMaking] = useState<number>();

  const png = () => {
    onSettle?.();
    return new Promise<Blob>((resolve, reject) =>
      canvas.current?.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("empty canvas"))),
        "image/png",
      ),
    );
  };

  function save(blob: Blob, extension: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName}.${extension}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function download() {
    save(await png(), "png");
    onExport("downloaded");
  }

  async function video() {
    if (!onVideo) return;
    setMaking(0);
    try {
      // In whole per cent, so the button is drawn a hundred times, not once
      // a frame.
      save(await onVideo((share) => setMaking(Math.round(share * 100) / 100)), "mp4");
      onExport("video_downloaded");
    } catch (error) {
      onError(
        error instanceof VideoUnsupported
          ? "This browser cannot make videos. Try a current Chrome or Firefox."
          : "The video could not be made. Try again.",
      );
    } finally {
      setMaking(undefined);
    }
  }

  async function copy() {
    try {
      // The promise goes in as is: Safari only allows the write while the
      // click is still being handled.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      onExport("copied");
    } catch {
      onError("This browser cannot copy images. Download the PNG instead.");
    }
  }

  const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");
  const drop = onFiles && {
    onDragOver: (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setDragging(false);
      }
    },
    onDrop: (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      setDragging(false);
      onFiles(event.dataTransfer);
    },
  };

  return (
    <div
      {...drop}
      className={cn(
        card,
        "grid overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]",
        dragging && "ring-2 ring-primary",
      )}
    >
      <div className="flex flex-col gap-2 border-b border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-1 lg:border-r">
        {input}
      </div>

      <div
        className="flex items-center justify-center p-5 sm:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[560px]"
        style={dotsStyle}
      >
        <canvas
          ref={canvas}
          width={width}
          height={height}
          role="img"
          aria-label={alt}
          style={{ maxWidth: width / 2 }}
          className={cn(
            "h-auto w-full transition-opacity",
            radius.card,
            busy && "opacity-60",
          )}
        />
      </div>

      <div className="flex flex-col gap-6 border-t border-[var(--rule)] p-5 sm:p-6 lg:col-start-1 lg:row-start-2 lg:border-r lg:border-t-0">
        {options}
        <div className="flex flex-col gap-3">
          <span id="background-label" className={controlLabel}>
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
                onSelect={() => onBackground(b)}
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
          {onVideo && (
            <Button
              type="button"
              variant="ctaOutline"
              size="lg"
              disabled={making !== undefined}
              onClick={video}
            >
              {making === undefined
                ? "Download video"
                : `Making video ${Math.round(making * 100)}%`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
