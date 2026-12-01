import { cn } from "@/lib/utils";

/** One of the eight generated portraits (the films' faces.webp), as a circle
 *  of whatever size it is given. In a film use `Face` (film-kit.tsx). */
export function Portrait({
  face,
  className,
}: {
  face: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("block aspect-square rounded-full", className)}
      style={{
        backgroundImage: "url(/media/website/film/faces.webp)",
        backgroundSize: "800% 100%",
        backgroundPosition: `${(face / 7) * 100}% 0`,
      }}
    />
  );
}
