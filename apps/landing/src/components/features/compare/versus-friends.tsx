import { useEffect, useRef } from "react";
import { Image } from "@/components/image";
import type { Competitor } from "@/lib/compare/pages";
import { cn } from "@/lib/utils";

/**
 * A short fal.ai clip above a page's title, rendered on pure white and
 * multiplied onto the page, so it sits there with no box around it (the
 * same trick as knife-loop.tsx).
 *
 * It plays once when it comes into view and rests on its last frame, which
 * matches the poster. The poster is all a reduced-motion visitor sees, and
 * what everyone sees until the clip has loaded; the width and height hold
 * its place in the layout from the first paint.
 *
 * A page whose clip is not made yet leaves `src` out and shows the still
 * alone.
 *
 * Multiply only works on a white or very light ground; on a coloured band
 * use a cutout with real alpha instead. How a clip is encoded so that its
 * backdrop is pure white on every frame: film/versus/encode.sh in the
 * video pipeline.
 */
export function HeroClip({
  src,
  poster,
  width,
  height,
  className,
}: {
  src?: string;
  /** The frame the clip begins and ends on, as a still. */
  poster: string;
  /** The files' size in pixels, twice the size they are shown at. */
  width: number;
  height: number;
  /** How wide it is shown. */
  className: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // React doesn't render the `muted` attribute, and iOS Safari refuses to
    // play an unmuted video without a gesture — set it before play().
    v.muted = true;
    v.defaultMuted = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        v.play().catch(() => {});
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  if (!src)
    return (
      <Image
        src={poster}
        alt=""
        width={width}
        height={height}
        priority
        className={cn("h-auto max-w-full mix-blend-multiply", className)}
      />
    );

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      playsInline
      preload="auto"
      width={width}
      height={height}
      aria-hidden
      className={cn("h-auto max-w-full mix-blend-multiply", className)}
    />
  );
}

/**
 * pipe0 and Clay holding hands, above the title of /compare/pipe0-vs-clay:
 * buddy gives Clay a hip bump, they laugh, and the clip rests where it
 * began.
 *
 * Files: public/media/website/illustrations/pipe0-clay.mp4 (152 KB) and
 * pipe0-clay.webp (15 KB); a cutout with real alpha is in the video
 * pipeline's out/versus (pipe0-clay-cutout.webp).
 */
export function VersusFriends({ className }: { className?: string }) {
  return (
    <HeroClip
      src="/media/website/illustrations/pipe0-clay.mp4"
      poster="/media/website/illustrations/pipe0-clay.webp"
      width={780}
      height={400}
      className={cn("w-[340px]", className)}
    />
  );
}

/**
 * pipe0 and another tool holding hands, as a still: the art above the
 * title of the other comparison pages. Like the clip above, it is rendered
 * on white and multiplied onto the page, so it needs a white or very light
 * ground.
 *
 * Files: public/media/website/illustrations/pipe0-<tool>.webp, 780 by 400.
 */
export function Friends({ them }: { them: Exclude<Competitor, "Clay"> }) {
  return (
    <Image
      src={`/media/website/illustrations/pipe0-${them.toLowerCase()}.webp`}
      alt=""
      width={780}
      height={400}
      priority
      className="h-auto w-[340px] max-w-full mix-blend-multiply"
    />
  );
}
