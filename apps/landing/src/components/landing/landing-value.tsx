import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { frameBox, paperCard, type } from "@/components/grid";
import {
  Age,
  EmailPrice,
  Emails,
  Found,
  MobilePrice,
} from "@/components/landing/landing-value-figures";
import { cn } from "@/lib/utils";

/**
 * Proof: how much comes back, how fresh it is, and what it costs.
 *
 * Large cards that fly in and land on one another. The head stops in
 * the middle of the screen, and the reader's scrolling says when the next
 * card comes, not how far it is: it floats up from below by itself, a
 * little askew, and lands straight, and the one it covers goes back, tilts
 * and stays in sight behind it (Florian, 2026-12-27: "doesn't have to be
 * completely scroll based, but it can be triggered"). Its drawing plays once
 * it has landed. Scrolled fast, the cards still come one after the other.
 * Scrolled back, they leave the way they came, and play again.
 *
 * What a thing's rate is and what it costs follow each other: mobile
 * numbers, then work emails, then how old it all is (Florian, the same day).
 * A rate and its price on one card was weighed and left: it is six pieces
 * and six names side by side, and too high to lie on a phone.
 *
 * A card is one figure in one sentence and one plain shape
 * (landing-value-figures.tsx). Nothing on it needs explaining: a version
 * with a tray of 150 beads, a dial of weeks and piles of what a dollar buys
 * was out the same day (Florian: "much too complex [...] I fail to
 * understand many of the illustrations, like just by scanning").
 *
 * Before, on 2026-12-27: two white cards side by side with a chart of
 * columns in each, then a row of four such charts that moved sideways
 * (Florian: "very monotonous, uninspired"; the stack and its tilt are his
 * idea).
 *
 * They fly in by themselves only for a mouse or a trackpad, on a screen
 * large enough. Under a finger the page's travel is no measure: one flick
 * is worth two or three cards, and they came all at once (Florian, on his
 * phone, 2026-12-27: "pretty hard to scroll them correctly"). There every
 * card is a piece of the page. It comes up with the finger, stops in the
 * middle, and the next one slides over it; the one it covers tilts back as
 * on a desktop. Nothing is held and nothing is counted.
 *
 * Which of the two it is, is decided in CSS alone, so nothing jumps when the
 * script arrives. With less motion asked for, or on a very low screen, the
 * cards simply stand under one another.
 *
 * The numbers are not kept here. They come from landing-proof and
 * landing-economics, which also document their sources, so a figure can
 * only be changed in one place. Cost is pipe0's high-volume price, the one
 * most teams end up on. /pricing shows both.
 */

/* Tailwind reads class names as they are written, so the conditions are
   spelled out in each. */
const stops =
  "motion-safe:[@media(min-width:64rem)_and_(min-height:720px)_and_(scripting:enabled)_and_(pointer:fine)]:sticky top-[max(4.25rem,calc(50svh-19.5rem))]";
/** The page's travel while the cards are dealt. */
const travels =
  "hidden h-[210svh] motion-safe:[@media(min-width:64rem)_and_(min-height:720px)_and_(scripting:enabled)_and_(pointer:fine)]:block";
/** All of them in one place. */
const piled =
  "motion-safe:[@media(min-width:64rem)_and_(min-height:720px)_and_(scripting:enabled)_and_(pointer:fine)]:grid motion-safe:[@media(min-width:64rem)_and_(min-height:720px)_and_(scripting:enabled)_and_(pointer:fine)]:[&>*]:[grid-area:1/1]";
/** Under a finger: far enough apart that one is read before the next one
 *  reaches it, and each stops where the one before it did. */
const apart =
  "motion-safe:[@media((max-width:63.99rem)_or_(pointer:coarse))_and_(min-height:560px)]:gap-[14svh]";
const slides =
  "motion-safe:[@media((max-width:63.99rem)_or_(pointer:coarse))_and_(min-height:560px)]:sticky motion-safe:[@media((max-width:63.99rem)_or_(pointer:coarse))_and_(min-height:560px)]:top-[max(4.75rem,calc(50svh-13.5rem))]";

/** Where along the travel the second card and those after it are sent for.
 *  The first comes when the head has risen to the middle of the screen. */
const CALLS = [0.17, 0.37, 0.57, 0.77];
/** How a card lies once others are on it, in degrees. */
const TILT = [-2.6, 2, -1.3, 1.6, 0];
/** Between two cards that were sent for in one go, in milliseconds. */
const APART = 720;
/** From when a card sets out to when its drawing plays: as it lands. */
const LANDS = 560;

/* Quick at first, long in arriving, and a breath too far before it lies. */
const FLOAT =
  "linear(0,0.09 4%,0.29 10%,0.52 17%,0.71 25%,0.85 34%,0.94 44%,0.99 54%,1.008 64%,1.007 76%,1.002 88%,1)";

const cards: {
  figure: string;
  what: string;
  Drawing: ComponentType<{ on: boolean }>;
}[] = [
  { figure: "94%", what: "of mobile numbers found.", Drawing: Found },
  { figure: "10¢", what: "per mobile number.", Drawing: MobilePrice },
  { figure: "84%", what: "of work emails found.", Drawing: Emails },
  { figure: "3¢", what: "per work email.", Drawing: EmailPrice },
  { figure: "2 weeks", what: "is the average age of our data.", Drawing: Age },
];

/** `here` is whether the card has been sent for. Where the cards are not
 *  dealt it is null, and the drawing plays when the reader reaches it. */
function Card({
  card,
  here,
}: {
  card: (typeof cards)[number];
  here: boolean | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  // The server prints the finished drawing; the script clears it while it
  // is still off the screen.
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (here !== null) {
      const wait = window.setTimeout(() => setOn(here), LANDS);
      return () => window.clearTimeout(wait);
    }
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setOn(true);
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        const seen = entry.intersectionRatio >= 0.5;
        if (first && !seen) setOn(false);
        first = false;
        if (!seen) return;
        setOn(true);
        io.disconnect();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [here]);

  return (
    <div
      ref={box}
      className="grid h-full grid-rows-[auto_1fr] gap-x-16 gap-y-8 px-6 py-8 max-lg:min-h-[28rem] sm:max-lg:min-h-[30rem] sm:p-10 lg:min-h-[440px] lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:grid-rows-1"
    >
      <h3 className={cn(type.title, "text-muted-foreground")}>
        <span className="text-foreground">{card.figure}</span> {card.what}
      </h3>
      <div className="min-w-0 self-center">
        <card.Drawing on={on} />
      </div>
    </div>
  );
}

/** How a card lies: on its way, on top, or under `under` others. */
function lies(i: number, last: number): CSSProperties {
  const under = last - i;
  if (under < 0)
    return {
      opacity: 0,
      transform: `translate3d(0,85svh,0) rotate(${i % 2 ? -9 : 9}deg) scale(.94)`,
      transition: "transform 620ms cubic-bezier(.5,0,.8,.4), opacity 200ms 380ms",
    };
  return {
    transform: `translate3d(0,calc(var(--lift) * ${-(under ** 0.7).toFixed(2)}),0) rotate(${under ? TILT[i] : 0}deg) scale(${1 - under * 0.022})`,
    transition: `transform 1150ms ${FLOAT}, opacity 260ms`,
  };
}

export function LandingValue({ head }: { head: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pile = useRef<HTMLUListElement>(null);
  /** The card on top, from -1; null where the cards do not lie on one
   *  another. */
  const [last, setLast] = useState<number | null>(null);
  /** Whether they fly in by themselves, or come with the page. */
  const [dealt, setDealt] = useState(false);

  useEffect(() => {
    const [t, s, p] = [track.current, stage.current, pile.current];
    if (!t || !s || !p) return;
    let raf = 0;
    let wait = 0;
    let now: number | null = null;
    let want = -1;
    let seen = false;
    const go = (to: number | null) => {
      now = to;
      setLast(to);
    };
    /** One card at a time, until as many lie there as the page asks for. */
    const deal = () => {
      wait = 0;
      if (now === null || now === want) return;
      const more = now < want;
      go(now + (more ? 1 : -1));
      wait = window.setTimeout(deal, more ? APART : 240);
    };
    const read = () => {
      raf = 0;
      const travel = t.offsetHeight - s.offsetHeight;
      setDealt(travel > 1);
      if (travel <= 1) {
        window.clearTimeout(wait);
        wait = 0;
        const lying = [...p.children] as HTMLElement[];
        const { position, top } = getComputedStyle(lying[0]);
        // A card is on top once most of the one before it is covered.
        const line = parseFloat(top) + lying[0].offsetHeight * 0.4;
        const to =
          position === "sticky"
            ? Math.max(
                0,
                lying.filter((el) => el.getBoundingClientRect().top <= line)
                  .length - 1,
              )
            : null;
        if (now !== to) go(to);
        return;
      }
      const from = t.getBoundingClientRect().top;
      const at = ((parseFloat(getComputedStyle(s).top) || 0) - from) / travel;
      want =
        from > window.innerHeight * 0.55
          ? -1
          : CALLS.filter((call) => at >= call).length;
      // Off the screen there is nobody to deal to.
      if (now === null || !seen) {
        window.clearTimeout(wait);
        wait = 0;
        if (now !== want) go(want);
      } else if (!wait) deal();
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    // Only while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) window.addEventListener("scroll", wake, { passive: true });
      else window.removeEventListener("scroll", wake);
      wake();
    });
    io.observe(t);
    window.addEventListener("resize", wake);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      window.clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={track}>
      <div ref={stage} className={stops}>
        {head}
        <ul
          ref={pile}
          className={cn(
            frameBox,
            "mt-9 flex flex-col gap-3 [--lift:9px] sm:mt-14 sm:[--lift:15px]",
            apart,
            piled,
          )}
        >
          {cards.map((card, i) => (
            <li key={card.figure} className={slides}>
              <div
                className={cn(
                  paperCard,
                  "relative h-full overflow-hidden shadow-[0_-1px_0_rgba(82,90,138,0.05),0_18px_50px_-24px_rgba(50,56,110,0.28)]",
                )}
                style={
                  last === null
                    ? undefined
                    : lies(i, dealt ? last : Math.max(i, last))
                }
              >
                <Card card={card} here={dealt && last !== null ? i <= last : null} />
                {/* A card that others lie on turns to the pictures' lavender,
                    so it is told from the paper behind it. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[#d8d2f8] transition-opacity duration-700"
                  style={{ opacity: last !== null && i < last ? 0.82 : 0 }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
      {/* The room the page travels while they are dealt. */}
      <div aria-hidden className={travels} />
    </div>
  );
}
