import { Image } from "@/components/image";
import { useEffect, useRef, useState } from "react";

/* ---- The stack pipe0 collapses ----

   Eight tools in two columns, crossed off when the block scrolls into view.
   It stands in a column on the homepage, beside the data kinds and on their
   rows, so it has no walls and no padding of its own (until 2026-12-14 each
   tool had a cell).
   Logos are recognised before names are read, which is the whole point of a
   "simplify your stack" section. The rule is drawn over the lockup, leaving
   each third-party mark itself intact (no distortion or recolouring of the
   mark beyond the shared greyscale fade).

   One-shot on first view rather than scrubbed by scroll — the statement
   already owns the scroll-linked register. Reduced motion gets the end state
   immediately; the end state, not the motion, carries the meaning.

   Tools an agent-first buyer would compare us with (Deepline, Landbase)
   stay off this list: crossing a direct competitor out reads as an attack,
   and the compare pages make that case properly. */

const tools = [
  { name: "Clay", src: "/media/website/logos/replaced-clay.png" },
  { name: "Zapier", src: "/media/website/logos/replaced-zapier.png" },
  { name: "n8n", src: "/media/website/logos/replaced-n8n.png" },
  { name: "Chili Piper", src: "/media/website/logos/replaced-chilipiper.png" },
  { name: "Hightouch", src: "/media/website/logos/replaced-hightouch.png" },
  { name: "Polytomic", src: "/media/website/logos/replaced-polytomic.png" },
  { name: "Lusha", src: "/media/website/logos/replaced-lusha.png" },
  {
    name: "BetterContact",
    src: "/media/website/logos/replaced-bettercontact.png",
  },
];

/** Per-cell stagger; the whole grid crosses off in about a second. */
const STAGGER_MS = 80;
/** The fade trails its own strike, so the line lands on a still-solid item. */
const FADE_LAG_MS = 220;

export function LandingReplaces() {
  const host = useRef<HTMLDivElement>(null);
  const [struck, setStruck] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Jumping straight to the crossed-off end state IS the reduced-motion
      // behavior, not a derived value; set once on mount, no cascade.
      setStruck(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStruck(true);
          io.disconnect();
        }
      },
      /* Ignore the bottom third of the viewport, so the strikes draw where
         the eye actually is rather than just below it. */
      { threshold: 0.35, rootMargin: "0px 0px -33% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host}>
      <ul
        aria-label="Tools pipe0 replaces"
        className="grid grid-cols-2 gap-x-6 gap-y-7"
      >
        {tools.map((tool, i) => (
          <li key={tool.name} className="flex items-center">
            <span
              className="relative flex items-center gap-2.5 whitespace-nowrap transition-[opacity,filter] duration-500 motion-reduce:transition-none sm:gap-3"
              style={{
                opacity: struck ? 0.5 : 1,
                filter: struck ? "grayscale(1)" : "none",
                transitionDelay: struck
                  ? `${i * STAGGER_MS + FADE_LAG_MS}ms`
                  : "0ms",
              }}
            >
              <Image
                src={tool.src}
                alt=""
                width={32}
                height={32}
                className="size-6 shrink-0 rounded-[4px] object-contain sm:size-7"
              />
              <span className="text-[16px] font-medium tracking-[-0.015em] text-foreground">
                {tool.name}
              </span>
              {/* The strike — over the whole lockup, a little past both
                  ends, so it reads as a stroke of the pen. */}
              <span
                aria-hidden
                className="absolute -left-1.5 -right-1.5 top-1/2 h-[1.5px] origin-left bg-foreground transition-transform duration-[420ms] ease-out motion-reduce:transition-none"
                style={{
                  transform: struck ? "scaleX(1)" : "scaleX(0)",
                  transitionDelay: struck ? `${i * STAGGER_MS}ms` : "0ms",
                }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
