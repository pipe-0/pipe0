import type { ReactNode } from "react";
import { Band, panel, type } from "@/components/grid";
import { Image } from "@/components/image";
import { cn } from "@/lib/utils";

/**
 * The top of a product page, after the homepage's: a short hero, the film on
 * the sky, and the row under it where the page's grid begins. Sizes and
 * reasons are written down in routes/_landing/index.tsx.
 */

/** The claim, and the one thing to do about it. No rails and no rule: the
 *  film's own edges are where it ends. */
export function FilmHero({
  title,
  children,
}: {
  title: ReactNode;
  /** The action under it. */
  children: ReactNode;
}) {
  return (
    <Band className="sm:border-b-0" inner="sm:border-x-0" marks={false}>
      <div className="flex flex-col items-center px-6 pb-[clamp(2rem,5svh,3.5rem)] pt-[clamp(2rem,5.5svh,4rem)] text-center sm:px-10 lg:px-12">
        <h1 className="text-balance text-[9.4vw] font-medium leading-[1.06] tracking-[-0.045em] text-foreground sm:text-[clamp(40px,4.4vw,62px)]">
          {title}
        </h1>
        {children}
      </div>
    </Band>
  );
}

/** A still from the scene set, standing in the line of type the way the
 *  knife does on the homepage. */
export function InlineScene({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative -my-[0.2em] inline-block h-[1.4em] w-[1.87em] align-[-0.3em]",
        className,
      )}
    >
      <Image
        src={`/media/website/illustrations/scene-${name}.webp`}
        alt=""
        width={1000}
        height={750}
        sizes="240px"
        priority
        className="absolute inset-0 size-full max-w-none scale-[1.12] mix-blend-multiply"
      />
    </span>
  );
}

/** The sky, and the film on it. Not on phones: a film's type is unreadable
 *  that small. */
export function FilmSky({ children }: { children: ReactNode }) {
  return (
    <section className="relative max-sm:hidden">
      <div className={panel}>
        <div
          className="hero-sky pointer-events-none absolute inset-0 z-0"
          aria-hidden
        />
        <div className="relative z-10 flex items-center px-4 py-[clamp(2.5rem,6svh,5rem)] [--film-max:clamp(1200px,calc((100svh_-_35rem)_*_2.4),1400px)] sm:px-10">
          {children}
        </div>
      </div>
    </section>
  );
}

/** A row of five cells under the film, and the words in front of them. The
 *  page's grid begins here, and fades in from white. */
export function FilmRow({
  label,
  children,
}: {
  label: string;
  /** Five cells. */
  children: ReactNode;
}) {
  return (
    <Band marks={false} inner="sm:pt-3">
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-px top-0 z-10 h-28 bg-gradient-to-b from-background to-transparent max-sm:hidden"
      />
      <div className="grid grid-cols-2 gap-px bg-[var(--rule)] sm:grid-cols-3 lg:grid-cols-[1.1fr_repeat(5,1fr)]">
        <div className="flex items-center bg-background px-6 py-5 max-sm:col-span-2 sm:px-10 lg:px-8">
          <span className={cn(type.small, "relative z-20 leading-snug")}>
            {label}
          </span>
        </div>
        {children}
      </div>
    </Band>
  );
}

/** One of the five. Its content stands above the fade (`relative z-20`). */
export const filmCell =
  "flex h-24 items-center justify-center bg-background px-4 outline-none transition-colors last:max-sm:col-span-2 hover:bg-[var(--well)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";
export const filmCellText =
  "relative z-20 flex items-center gap-2.5 whitespace-nowrap text-[18px] font-medium tracking-[-0.02em] text-foreground";
