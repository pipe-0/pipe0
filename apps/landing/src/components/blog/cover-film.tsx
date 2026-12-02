import { useReducedMotion } from "motion/react";
import { Image } from "@/components/image";

/**
 * A post's cover as a short film: it plays once when the page opens,
 * muted, and stops on its last frame, which is the post's cover image.
 * With reduced motion the cover image stands in its place.
 */
export function CoverFilm({
  film,
  still,
}: {
  film: { src: string; poster: string };
  /** The cover: the film's last frame. */
  still: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <Image
        src={still}
        alt=""
        sizes="(max-width: 980px) 100vw, 900px"
        priority
        className="w-full object-cover"
      />
    );
  }
  return (
    <video
      src={film.src}
      poster={film.poster}
      autoPlay
      muted
      playsInline
      preload="auto"
      aria-hidden
      className="aspect-video w-full object-cover"
    />
  );
}
