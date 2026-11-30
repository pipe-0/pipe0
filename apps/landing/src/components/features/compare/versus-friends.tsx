import { useEffect, useRef } from "react";
import { Image } from "@/components/image";
import type { Competitor } from "@/lib/compare/pages";

/**
 * pipe0 and Clay holding hands, above the title of /compare/pipe0-vs-clay.
 * A fal.ai clip rendered on pure white and multiplied onto the page, so it
 * sits there with no box around it (the same trick as knife-loop.tsx).
 *
 * It plays once when it comes into view: buddy gives Clay a hip bump, they
 * laugh, and the clip rests on its last frame, which matches the poster.
 * The poster is all a reduced-motion visitor sees, and what everyone sees
 * until the clip has loaded; the width and height hold its place in the
 * layout from the first paint.
 *
 * Files: public/media/website/illustrations/pipe0-clay.mp4 (152 KB) and
 * pipe0-clay.webp (15 KB). Multiply only works on a white or very light
 * ground; on a coloured band use the cutout with real alpha instead
 * (pipe0-clay-cutout.webp, in the video pipeline's out/versus).
 */
export function VersusFriends({ className }: { className?: string }) {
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

  return (
    <video
      ref={ref}
      src="/media/website/illustrations/pipe0-clay.mp4"
      poster="/media/website/illustrations/pipe0-clay.webp"
      muted
      playsInline
      preload="auto"
      width={780}
      height={400}
      aria-hidden
      className={`h-auto w-[340px] max-w-full mix-blend-multiply ${className ?? ""}`}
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
