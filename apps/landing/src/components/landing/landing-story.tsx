import { frameBox, paperCard, type } from "@/components/grid";
import { Image } from "@/components/image";
import { Liquid, type Level } from "@/components/landing/landing-liquid";
import { useNear } from "@/components/loop-video";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useInView } from "motion/react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * What pipe0 is, said early: the three levels go-to-market work happens on.
 *
 * Florian's model. Research (what a rep needs before a call or an email),
 * systems (plays that scale one person), infrastructure (what the whole
 * company runs on).
 *
 * Three white cards on the paper, side by side, and one of them is open.
 * The open card is wide: one sentence in two tones that opens with the
 * level's name ("Systems that turn working plays into...": Florian,
 * 2026-12-14, "the entire point can start with the buzz word"; before, the
 * name stood alone with a full stop after it), pipe0's line about it, and
 * its picture, large. The other
 * two are narrow: the name and the picture. So the three names and the
 * three pictures are always there, and one level at a time is read.
 *
 * The reader's scrolling opens them, one after the other (Florian,
 * 2026-12-14: "we scroll and then see the different levels"). The head and
 * the row stop in the middle of the screen, and while they stand there the
 * page's travel goes through the three levels; then the row leaves with
 * the third open. Scrolling back closes them in turn. A click on a card
 * still opens it, by taking the page to that card's place. Hovering opens
 * nothing. See "Stopping" below for when the row does not stop.
 *
 * Below xl there is no room for a narrow card, so the three are stacked,
 * all open, each with its picture beside its words (on a phone, under
 * them). There the scrolling shows one after the other by itself.
 *
 * Nothing stands before a name. Until 2026-12-27 a small mark of three
 * bars did, one more filled per level; it read as a phone's signal
 * strength, and the order of the cards already says it.
 *
 * pipe0's line stands at the foot of the open card, short and bare. It
 * stood behind pipe0's mark until 2026-12-14; Florian: "I actually don't
 * like that we repeat the logo."
 *
 * Before 2026-12-14 this was a sheet of six cells, with pipe0's row as one
 * glossy indigo bar under the three. The words are the same; Florian liked
 * them and not the cells. Earlier versions of that bar: a 2px primary
 * outline around a pale row (too loud), a thin pale outline (too weak), a
 * pale row with only the tab in indigo (the tab looked stranded).
 *
 * The lines are sentences on purpose. A version with one large figure per
 * cell ("~17x", "1 prompt", "2M") was tried and dropped: the figures took
 * the attention from the sentences, and the sentences are what explain the
 * product.
 *
 * Something flows into every picture from outside its card (Florian,
 * 2026-12-26: "it should seem like it is created outside of the bounds of
 * the cards and then just flows into the illustration itself"): one pearl
 * liquid for all three. It lights the magnifying glass, feeds the machine
 * that turns out envelopes, and fills the pipe. A closed card is dry, so
 * the best of it is kept for the card one opens (the same day: "we're giving
 * away our best effect before the card is even opened").
 *
 * The liquid is a still that the page moves by itself: landing-liquid.tsx.
 *
 * What makes it come from the card's edge, open or closed: a card has one
 * picture, not one for each state, and it hangs in the card's lower right
 * corner and is scaled from there. The liquid leaves the picture by its
 * bottom or its right side only, so it always meets the card's own edge.
 * Never move a picture off that corner, or give it room around it. How they
 * were made: assets/illustrations/scenes_fal.md, "Level pictures".
 */

const media = "/media/website/illustrations";

/** A still from the scene set: lazy, and with no box around it. */
export function Scene({
  name,
  alt,
  className,
  width = 1000,
  height = 750,
}: {
  name: string;
  alt: string;
  className?: string;
  /** The still's own size; all but the tall one are 1000 by 750. */
  width?: number;
  height?: number;
}) {
  return (
    <Image
      src={`${media}/scene-${name}.webp`}
      alt={alt}
      width={width}
      height={height}
      sizes="(min-width: 1024px) 420px, 80vw"
      // Until it has loaded there is nothing to see: no alt text set in
      // the card in its place.
      className={cn("h-auto text-transparent mix-blend-multiply", className)}
    />
  );
}

const levels: {
  key: Level;
  name: string;
  /** The rest of the sentence the name opens. */
  what: string;
  /** What pipe0 does about this level: the one line in its cell. */
  here: string;
  alt: string;
  /** How much larger the picture is in the open card. */
  grows: number;
}[] = [
    {
      key: "research",
      name: "Research",
      what: "questions about leads, markets, and accounts.",
      /* Florian's figure, from his own testing (2026-11-13). */
      here: "Get answers to research questions up to 17x faster.",
      alt: "A profile card under a magnifying glass whose ring is lit by the liquid that flows into its handle",
      grows: 1.3,
    },
    {
      key: "systems",
      name: "Systems",
      what: "that turn working plays into automations that reach people on autopilot.",
      /* A non-breaking space: "or" goes to the next line, off the machine. */
      here: "Create any GTM play manually or\u00a0with AI in minutes.",
      alt: "A small machine that takes in a stream of liquid and turns out a row of envelopes",
      grows: 1.17,
    },
    {
      key: "infrastructure",
      name: "Infrastructure",
      what: "built on workflows, signal engines, CRM enrichment, lead routing, and sync.",
      /* Non-breaking hyphens: "no-" and "code-" must not end a line. */
      here: "Primitives to run any no\u2011code and code\u2011based GTM infrastructure.",
      alt: "A pipe with a valve that takes in a stream of liquid and fills a bucket",
      grows: 1.2,
    },
  ];

/** A level's picture: the object, dry, and the liquid over it. */
function Picture({
  level,
  on,
  className,
}: {
  level: (typeof levels)[number];
  /** Whether the card is open. */
  on: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box, "50% 0px");
  const reached = useInView(box, { amount: 0.5 });
  // On a phone every card is open: each fills as the page reaches it, and
  // is dry again only once it is off the screen.
  const seen = useInView(box);
  const [flows, setFlows] = useState(false);
  useEffect(() => {
    if (on && reached) setFlows(true);
    else if (!on || !seen) setFlows(false);
  }, [on, reached, seen]);

  return (
    <div
      ref={box}
      role="img"
      aria-label={level.alt}
      className={cn("relative aspect-[3/4]", className)}
    >
      <img
        src={`${media}/level-${level.key}.webp`}
        alt=""
        width={900}
        height={1200}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full"
      />
      <Liquid level={level.key} on={flows} near={near} />
    </div>
  );
}

/* ---- Stopping ----------------------------------------------------------

   The row stops only where it fits and where motion is welcome: from xl,
   on a screen at least 700px high, for a reader who has not asked for less
   motion. That is decided in CSS alone (the classes below), so the server
   prints the right page and nothing jumps when the script arrives. The
   script only measures: if there is room to travel, the scrolling picks
   the open card; if there is none, a click does.

   Tailwind reads class names as they are written, so the condition is
   spelled out in each. */
const stops =
  "xl:motion-safe:[@media(min-height:700px)]:sticky xl:motion-safe:[@media(min-height:700px)]:top-[max(1.5rem,calc(50svh-17.75rem))]";
/** The page's travel while the row stands still. */
const travels =
  "hidden h-[80svh] xl:motion-safe:[@media(min-height:700px)]:block";
/** Where along that travel the second and the third level open. The first
 *  is already open when the row arrives, so it needs the least of it. */
const TURN = [0.2, 0.58] as const;

/** How far the page has travelled past the standing row, 0 to 1, or null
 *  where the row does not stop. */
function along(track: HTMLElement, stage: HTMLElement) {
  const travel = track.offsetHeight - stage.offsetHeight;
  if (travel <= 1) return null;
  const top = parseFloat(getComputedStyle(stage).top) || 0;
  const gone = top - track.getBoundingClientRect().top;
  return { travel, top, at: Math.min(1, Math.max(0, gone / travel)) };
}

/** How much wider the open card is than a closed one. */
const OPEN = 2.2;
const GAP = 12;
/* The words and the picture are set at the widths the cards end up at, not at
   the width the card has while it is opening, so no line of text re-wraps
   on the way. The widths come from the row's own (100cqw). */
const row = `(100cqw - ${GAP * 2}px)`;
const wide = `calc(${row} * ${OPEN} / ${OPEN + 2})`;
const narrow = `calc(${row} / ${OPEN + 2})`;

/* One movement for all that changes size: the open card, the cards beside it
   and the pictures. A spring that settles without swinging past. */
const SPRING =
  "linear(0,0.012 2.4%,0.05 5.4%,0.12 9%,0.33 17.6%,0.5 25%,0.655 33%,0.775 41.5%,0.865 51%,0.93 62%,0.972 75%,0.993 88%,1)";
const moves = "duration-[820ms] motion-reduce:transition-none";

/** A sentence that arrives a word after the other while its card opens, and
 *  goes at once when it closes. */
function Arriving({
  text,
  on,
  after = 0,
}: {
  text: string;
  on: boolean;
  /** How many words came before it. */
  after?: number;
}) {
  return text.split(" ").map((word, n) => (
    <Fragment key={n}>
      {n > 0 && " "}
      <span
        className={cn(
          "inline-block transition-[opacity,translate] motion-reduce:transition-none",
          on ? "opacity-100 duration-[420ms]" : "translate-y-1 opacity-0 duration-[140ms]",
        )}
        style={{ transitionDelay: on ? `${190 + (after + n) * 22}ms` : "0ms" }}
      >
        {word}
      </span>
    </Fragment>
  ));
}

export function LandingLevels({ head }: { head: ReactNode }) {
  const [open, setOpen] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const row = stage.current;
    if (!el || !row) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const now = along(el, row);
      if (now) setOpen(now.at < TURN[0] ? 0 : now.at < TURN[1] ? 1 : 2);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    // Only while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", wake, { passive: true });
        wake();
      } else {
        window.removeEventListener("scroll", wake);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  /** Opens a level: where the row stops, by going to its place in the
   *  page's travel, so the scrolling and the row never disagree. */
  const show = (i: number) => {
    const now =
      track.current && stage.current
        ? along(track.current, stage.current)
        : null;
    if (!now || !track.current) return setOpen(i);
    const place = [TURN[0] / 2, (TURN[0] + TURN[1]) / 2, (TURN[1] + 1) / 2][i];
    window.scrollTo({
      top:
        window.scrollY +
        track.current.getBoundingClientRect().top -
        now.top +
        place * now.travel,
      behavior: "smooth",
    });
  };

  return (
    <div ref={track}>
      <div ref={stage} className={stops}>
        {head}
        <div className={cn(frameBox, "mt-10 sm:mt-14")}>
          {/* ---- Below xl: three cards, stacked, all open ---- */}
          <ul className="grid gap-3 xl:hidden">
            {levels.map((level) => (
              // The picture ends the card on a phone and stands beside the
              // words on a tablet: in the card's corner in both.
              <li
                key={level.key}
                className={cn(
                  paperCard,
                  "flex flex-col overflow-hidden sm:grid sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]",
                )}
              >
                <div className="relative z-10 flex flex-col px-6 pt-7 sm:py-10 sm:pl-10 sm:pr-0">
                  <h3 className={cn("max-w-[26ch]", type.runIn)}>
                    <span className="text-foreground">{level.name}</span>{" "}
                    {level.what}
                  </h3>
                  <p
                    className={cn(
                      "mt-3.5 max-w-[30ch] text-pretty sm:mt-auto sm:pt-8",
                      type.subheading,
                    )}
                  >
                    {level.here}
                  </p>
                </div>
                {/* The top of the picture is empty: the words may reach in. */}
                <Picture
                  level={level}
                  on
                  className="-mt-[14%] ml-auto w-full max-w-[440px] self-end sm:mt-0"
                />
              </li>
            ))}
          </ul>

          {/* ---- From xl: one row, one card open ---- */}
          <div
            className="hidden h-[460px] xl:flex [container-type:inline-size]"
            style={{ gap: GAP }}
          >
            {levels.map((level, i) => {
              const on = i === open;
              return (
                <section
                  key={level.key}
                  aria-label={level.name}
                  className={cn(
                    paperCard,
                    "group relative min-w-0 basis-0 overflow-hidden transition-[flex-grow]",
                    moves,
                  )}
                  style={{
                    flexGrow: on ? OPEN : 1,
                    transitionTimingFunction: SPRING,
                  }}
                >
                  <div
                    className={cn(
                      "absolute bottom-0 right-0 origin-bottom-right transition-transform",
                      moves,
                    )}
                    style={{
                      width: narrow,
                      transform: `scale(${on ? level.grows : 1})`,
                      transitionTimingFunction: SPRING,
                    }}
                  >
                    <Picture level={level} on={on} className="w-full" />
                  </div>

                  {/* The name stays where it is; the rest of its sentence and
                  pipe0's line are there in the open card. */}
                  <div
                    id={`level-${level.key}`}
                    className="absolute inset-y-0 left-0 flex flex-col py-10 pl-10"
                    style={{ width: `calc(${wide} * 0.53)` }}
                  >
                    <h3 className={cn("max-w-[26ch]", type.runIn)}>
                      <span className="text-foreground">{level.name}</span>{" "}
                      <Arriving text={level.what} on={on} />
                    </h3>
                    <p
                      className={cn(
                        "mt-auto max-w-[27ch] text-pretty",
                        type.subheading,
                      )}
                    >
                      <Arriving text={level.here} on={on} after={6} />
                    </p>
                  </div>

                  {/* The questions' own plus, further down the page. */}
                  <Plus
                    aria-hidden
                    strokeWidth={2}
                    className={cn(
                      "absolute right-10 top-12 size-4 text-muted-foreground transition-[opacity,rotate,color] duration-300 group-hover:text-primary motion-reduce:transition-none",
                      on && "rotate-90 opacity-0",
                    )}
                  />
                  {/* A closed card is all button. */}
                  <button
                    type="button"
                    aria-label={`Open ${level.name}`}
                    aria-expanded={on}
                    aria-controls={`level-${level.key}`}
                    tabIndex={on ? -1 : 0}
                    onClick={() => show(i)}
                    className={cn(
                      "absolute inset-0 rounded-[inherit] outline-none ring-inset ring-primary focus-visible:ring-2",
                      on ? "pointer-events-none" : "cursor-pointer",
                    )}
                  />
                </section>
              );
            })}
          </div>
        </div>
      </div>
      {/* The room the page travels while the row stands. */}
      <div aria-hidden className={travels} />
    </div>
  );
}
