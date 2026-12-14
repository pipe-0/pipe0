import { frameBox, paperCard, type } from "@/components/grid";
import { Image } from "@/components/image";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * What pipe0 is, said early: the three levels go-to-market work happens on.
 *
 * Florian's model. Research (what a rep needs before a call or an email),
 * systems (plays that scale one person), infrastructure (what the whole
 * company runs on).
 *
 * Three white cards on the paper, side by side, and one of them is open.
 * The open card is wide: the level's name with what it is, as one sentence
 * in two tones, pipe0's line about it, and its picture, large. The other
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
 * all open, each with its picture beside its words (on a phone, above
 * them). There the scrolling shows one after the other by itself.
 *
 * Each name has a small mark of three bars before it, one more filled per
 * level. That is the only place the page says "level one, two, three",
 * and it says it without a label above the name.
 *
 * pipe0's line stands at the foot of the open card behind pipe0's mark,
 * which says whose line it is.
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
 * Pictures are stills on purpose. A reader is reading here, and anything
 * that moves beside the words competes with them. Each is one simple
 * object cast in one pale lavender plastic, the clouds' own, as if it had
 * just come out of the mould: no second colour, no face
 * (assets/illustrations/scenes_fal.md, "Pale level pictures"). Until
 * 2026-12-14 they were indigo with yellow and coral accents; Florian: far
 * more saturated than the clouds, which set the page's palette. They are
 * rendered on white, the card's own colour, and all three point the same
 * way, down to the right, so the row reads as a set.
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
  key: string;
  name: string;
  what: string;
  /** What pipe0 does about this level: the one line in its cell. */
  here: string;
  alt: string;
}[] = [
    {
      key: "research",
      name: "Research",
      what: "Questions you have about leads, markets, and accounts.",
      /* Florian's figure, from his own testing (2026-11-13). */
      here: "Get answers to research questions up to 17x faster than competing systems.",
      alt: "A profile card under a magnifying glass",
    },
    {
      key: "systems",
      name: "Systems",
      what: "Turn working plays into automations that reach people on autopilot.",
      /* A non-breaking hyphen: "non-" must not end a line. */
      here: "Technical and non\u2011technical users create any GTM play or automation with pipe0.",
      alt: "A small machine turning out a row of envelopes",
    },
    {
      key: "infrastructure",
      name: "Infrastructure",
      what: "Workflows, signal engines, CRM enrichment, lead routing, and sync.",
      here: "Run in the cloud with 2M-row tables, or from your local agent: signals, webhooks, and a full stateless API.",
      alt: "A pipe with a valve that drops balls into a bin",
    },
  ];

/** The still of a level: the pale set. */
const still = (key: string) => `${key}-pale`;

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
/* A card's two layouts are set at the widths the cards end up at, not at
   the width the card has while it is opening, so no line of text re-wraps
   on the way. The widths come from the row's own (100cqw). */
const row = `(100cqw - ${GAP * 2}px)`;
const wide = `calc(${row} * ${OPEN} / ${OPEN + 2})`;
const narrow = `calc(${row} / ${OPEN + 2})`;

/** The level's place among the three: one bar more filled each time. */
function Rung({ level }: { level: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 18 16"
      className="inline-block h-[0.62em] w-auto shrink-0 -translate-y-[0.04em]"
    >
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 7}
          y={10 - i * 5}
          width="4"
          height={6 + i * 5}
          rx="1.5"
          className={i <= level ? "fill-primary" : "fill-[var(--rule-strong)]"}
        />
      ))}
    </svg>
  );
}

/** pipe0's mark, as it stands in the header: bare, with nothing behind
 *  it. (It stood on an indigo tile until 2026-12-14; Florian: no blue
 *  around the logo.) */
function Mark() {
  return (
    <img
      aria-hidden
      src="/logo-small-light.svg"
      alt=""
      width={50}
      height={50}
      className="-mt-0.5 h-8 w-auto shrink-0"
    />
  );
}

function Name({ level, i }: { level: (typeof levels)[number]; i: number }) {
  return (
    <span className="inline-flex items-baseline gap-[0.4em] text-foreground">
      <Rung level={i} />
      {level.name}
    </span>
  );
}

/** A level, whole: what a phone shows for each, and what the open card
 *  shows from lg. */
function Whole({
  level,
  i,
  className,
}: {
  level: (typeof levels)[number];
  i: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <h3 className={cn("max-w-[26ch]", type.runIn)}>
        <Name level={level} i={i} />. {level.what}
      </h3>
      <p className="mt-auto flex max-w-[30ch] items-start gap-3.5 pt-8">
        <Mark />
        <span
          className={cn("text-pretty", type.subheading, "text-foreground")}
        >
          {level.here}
        </span>
      </p>
    </div>
  );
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
            {levels.map((level, i) => (
              // On a phone the picture is above the words; on a tablet it is
              // beside them, as in the open card on a desktop.
              <li
                key={level.key}
                className={cn(
                  paperCard,
                  "overflow-hidden px-6 pb-8 pt-6 sm:grid sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-10 sm:py-8",
                )}
              >
                <Scene
                  name={still(level.key)}
                  alt={level.alt}
                  className="-ml-[8%] w-[76%] max-w-[340px] sm:order-2 sm:ml-0 sm:w-full sm:max-w-none"
                />
                <Whole
                  level={level}
                  i={i}
                  className="mt-2 sm:order-1 sm:mt-0 sm:h-full sm:py-2"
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
                    "relative min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] motion-reduce:transition-none",
                  )}
                  style={{ flexGrow: on ? OPEN : 1 }}
                >
                  {/* Closed: the name and the picture, and the whole card is
                  the button that opens it. */}
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`level-${level.key}`}
                    tabIndex={on ? -1 : 0}
                    onClick={() => show(i)}
                    className={cn(
                      "group absolute inset-y-0 left-0 flex flex-col text-left outline-none transition-opacity duration-300 motion-reduce:transition-none",
                      on ? "pointer-events-none opacity-0" : "cursor-pointer opacity-100 delay-150",
                    )}
                    style={{ width: narrow }}
                  >
                    <span className="flex w-full items-start justify-between gap-3 px-10 pt-10">
                      <span className={type.runIn}>
                        <Name level={level} i={i} />
                      </span>
                      {/* The questions' own plus, further down the page. */}
                      <Plus
                        aria-hidden
                        strokeWidth={2}
                        className="mt-2 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary"
                      />
                    </span>
                    <span className="mt-auto block w-full px-3 pb-7">
                      <Scene name={still(level.key)} alt="" className="w-full" />
                    </span>
                  </button>

                  {/* Open: the sentence, pipe0's line, and the picture. */}
                  <div
                    id={`level-${level.key}`}
                    inert={!on}
                    className={cn(
                      "absolute inset-y-0 left-0 grid grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] items-center transition-opacity duration-300 motion-reduce:transition-none",
                      on ? "opacity-100 delay-200" : "pointer-events-none opacity-0",
                    )}
                    style={{ width: wide }}
                  >
                    <Whole level={level} i={i} className="h-full py-10 pl-10" />
                    <Scene
                      name={still(level.key)}
                      alt={level.alt}
                      className="w-full pr-4"
                    />
                  </div>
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
