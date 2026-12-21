import type { ReactNode } from "react";
import { frame, panel, skyGap, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * The top of a page that opens on a film: the sky as one rounded card on
 * the paper, and on it, in white, the claim, the way in and the film. The
 * homepage's, and the product pages' (a route that uses it says so in its
 * `staticData.sky`, which puts the header on the sky in white).
 *
 * The card is rounded on all four corners, with a slim strip of paper
 * above it (grid.tsx `skyGap`: 8px, 12px from 2xl). From 2xl its width is
 * the film panel's (`panel`), 95% of the screen; below that the strip
 * beside it is the 8px as well.
 *
 * The header is not inside it. It lies over its first 64px (header.tsx,
 * `onSky`, which sets it down by the same strip).
 *
 * `data-sky` is where a film sets the hour (--night, --dawn; see
 * .hero-night in globals.css).
 */
export function SkyHero({
  title,
  actions,
  children,
  still,
}: {
  title: ReactNode;
  /** The action under the claim. */
  actions: ReactNode;
  /** The film. From tablet width up only: on a phone it cannot be read. */
  children: ReactNode;
  /** What a phone shows in its place: one picture that does not move.
   *  With it the phone's sky is the film's dawn, the warm one, which is
   *  kinder to a white card than the day's blue. Without it a phone has
   *  the claim and the action alone. */
  still?: ReactNode;
}) {
  return (
    <section className={cn("relative", skyGap)}>
      <div data-sky className={cn(panel, "rounded-[20px] sm:rounded-[28px]")}>
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          <div className="hero-sky hero-sky-tall absolute inset-0" />
          {/* The film sets these two skies' strength from tablet width up
              (--night, --dawn). On a phone it is decided here, in the
              style sheet, so the sky is right before any script runs. */}
          <div className="hero-night max-sm:opacity-0!" />
          <div
            className={cn(
              "hero-dawn",
              still ? "max-sm:opacity-100!" : "max-sm:opacity-0!",
            )}
          />
        </div>
        <div className="relative z-10 pt-16">
          <div className="flex flex-col items-center px-6 pb-[clamp(2rem,5svh,3.5rem)] pt-[clamp(2rem,5.5svh,4rem)] text-center sm:px-10 lg:px-12">
            <h1 className="text-balance text-[9.4vw] font-normal leading-[1.06] tracking-[-0.045em] text-white sm:text-[clamp(40px,4.4vw,62px)]">
              {title}
            </h1>
            {actions}
          </div>
          {still && <div className="px-4 pb-12 sm:hidden">{still}</div>}
          <div className="flex items-center pb-[clamp(2.5rem,6svh,5rem)] [--film-max:clamp(1200px,calc((100svh_-_35.5rem)_*_2.4),1400px)] max-sm:hidden sm:px-10 2xl:[--film-max:clamp(1200px,calc((100svh_-_35.75rem)_*_2.4),1400px)]">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

/** One quiet line and a row of marks under the hero, straight on the
 *  paper: who uses it, or where it works. The marks wrap into centred
 *  rows. With `drift`, a phone shows them as one row that moves by on its
 *  own and never ends (the row set twice, end to end; `marks-drift` in
 *  globals.css): for a row too long to wrap on a narrow screen. A visitor
 *  who has asked for less motion gets the wrapped rows there too. */
export function MarkRow({
  label,
  children,
  drift,
  className,
}: {
  label: string;
  /** The marks, each a list item. */
  children: ReactNode;
  drift?: boolean;
  /** For the wrapped rows, where a page sets its marks on columns. */
  className?: string;
}) {
  return (
    <section className="pb-4 pt-10 sm:pb-8 sm:pt-14">
      <p className={cn(type.small, "px-6 text-center")}>{label}</p>
      <ul
        aria-label={label}
        className={cn(
          frame,
          "mt-6 flex flex-wrap items-center justify-center gap-x-9 gap-y-4 px-6 sm:mt-8 sm:gap-x-12",
          drift && "max-sm:motion-safe:hidden",
          className,
        )}
      >
        {children}
      </ul>
      {drift && (
        <div className="mt-6 hidden overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] max-sm:motion-safe:block">
          <div className="flex w-max animate-[marks-drift_50s_linear_infinite]">
            <ul aria-label={label} className={driftRow}>
              {children}
            </ul>
            <ul aria-hidden className={driftRow}>
              {children}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

/** One mark of a `MarkRow` for something that publishes only an icon: the
 *  icon and its name beside it. `tile` is the colour an icon stands on
 *  where it has no ground of its own. */
export function NamedMark({
  src,
  name,
  tile,
}: {
  src: string;
  name: string;
  tile?: string | null;
}) {
  return (
    <li className="flex items-center gap-2.5 whitespace-nowrap text-[18px] font-medium tracking-[-0.02em] text-foreground">
      <img
        src={src}
        alt=""
        width={22}
        height={22}
        loading="lazy"
        className="size-[22px] rounded-[5px] object-contain"
        style={{ backgroundColor: tile ?? undefined }}
      />
      {name}
    </li>
  );
}

/** One copy of the drifting row. Its trailing room is one gap, so the two
 *  copies meet without a seam. */
const driftRow = "flex shrink-0 items-center gap-x-12 pr-12";
