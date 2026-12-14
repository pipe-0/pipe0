import { Link } from "@tanstack/react-router";
import type { MotionValue } from "motion/react";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Cards,
  Drum,
  Handset,
  Lens,
  Packed,
  People as Team,
  Shield,
  Tiles,
  Watch,
} from "@/components/features/compare/ahead";
import {
  caption,
  H,
  Plate,
  usePlayOnce,
  W,
} from "@/components/features/compare/blueprint";
import {
  Coin,
  Gem,
  OurPaint,
  Plug,
  Switch,
} from "@/components/features/review/art";
import { Band, Cell, Cells, pad, SectionHead, type } from "@/components/grid";
import { inlined } from "@/components/inline";
import { cn } from "@/lib/utils";

/**
 * A section of a review: its title on the left edge, and under it the
 * section's passages and tables. A rule closes the head off from whatever
 * comes first: a table brings its own, the first passage is given one. A
 * chart set beside its text (reviews/list-benchmark-charts.tsx) continues
 * the sheet of the passage before it, so no rule stands between the two.
 */
export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Band>
      <SectionHead align="start" title={inlined(title)} />
      {/* The chapter is one card: its passages, tables and figures stand
          in it, told apart by hairlines. Nothing is ruled along the
          card's own top edge. */}
      <Cells>
        <Cell className="[&>*:first-child]:border-t-0 [&>section+figure[data-chart=side]]:border-t-0">
        {gathered(children)}
        </Cell>
      </Cells>
    </Band>
  );
}

/* ---- Notes ---------------------------------------------------------- */

/** Whether a note stands by itself or in a row of them. */
const Together = createContext<"alone" | "together">("alone");

/**
 * A section's parts, with the notes that follow one another gathered into
 * one row. Three paragraphs under each other, each with half the page
 * empty beside it, read as leftovers; side by side they are a set.
 */
function gathered(children: ReactNode) {
  const parts: ReactNode[] = [];
  let notes: ReactNode[] = [];
  const close = () => {
    if (notes.length === 1) parts.push(notes[0]);
    if (notes.length > 1)
      parts.push(<Notes key={`notes-${parts.length}`}>{notes}</Notes>);
    notes = [];
  };
  for (const part of Children.toArray(children)) {
    if (isValidElement(part) && part.type === Note) notes.push(part);
    else {
      close();
      parts.push(part);
    }
  }
  close();
  return parts;
}

/* How many of the row's six columns each note takes: three to a row, and a
   last row of two shared evenly. Four notes are two rows of two. */
function widths(count: number) {
  const twos = count % 3 === 1 ? 4 : count % 3 === 2 ? 2 : 0;
  return Array.from({ length: count }, (_, i) =>
    i >= count - twos ? "lg:col-span-3" : "lg:col-span-2",
  );
}

/** Notes side by side, as cells that share their walls. */
function Notes({ children }: { children: ReactNode[] }) {
  const span = widths(children.length);
  return (
    <Together.Provider value="together">
      <Cells className="border-t border-[var(--rule)] max-sm:!pt-4 sm:grid-cols-2 lg:grid-cols-6">
        {children.map((note, i) => (
          <Cell
            key={i}
            className={cn(
              pad,
              span[i],
              // Two to a row between phone and desktop: an odd last one
              // takes the whole row.
              i === children.length - 1 &&
                children.length % 2 === 1 &&
                "sm:max-lg:col-span-2",
            )}
          >
            {note}
          </Cell>
        ))}
      </Cells>
    </Together.Provider>
  );
}

/** What a figure is given: the clock of its one run. */
export type Drawn = { progress: MotionValue<number> };

/**
 * A drawing that brings its own sheet and plays itself: the figures of the
 * product pages (charts/drafting.tsx, features/mcp-page). Marked so a
 * passage sets it on its paper instead of drawing a plate for it. `rows`
 * is its sheet's height in cells.
 */
export type OnPaper = (() => ReactNode) & { onPaper: true; rows: number };

/** Marks a drafting figure for use in a passage. */
export function onPaper(Drawing: () => ReactNode, rows: number): OnPaper {
  return Object.assign(() => <Drawing />, { onPaper: true as const, rows });
}

const isOnPaper = (figure: unknown): figure is OnPaper =>
  typeof figure === "function" && "onPaper" in figure;

/* A drafting sheet's stronger lines start two cells in. The passage's
   paper is set to the same lines, and the sheet stands four cells down, on
   one of them, so the two are one paper. */
const SHEET_PHASE = 2;
const SHEET_TOP = 4;

type Figure = ((props: Drawn & { data?: unknown }) => ReactNode) | OnPaper;

/** A length in cells, as a share of a sheet's width. */
const cells = (count: number) => `${(count / W) * 100}%`;

/**
 * A sheet of blueprint paper with one figure on it: the right half of a
 * passage, and of a card set like one (blog/explainers.tsx). It fills the
 * box it is in. The figure plays once, when the reader gets to it, and
 * then it is still.
 *
 * In a passage the figure starts at the top. With `rows`, the paper's
 * height in cells, it stands in the middle of that height instead.
 */
export function Paper({
  figure: Figure,
  data,
  shows,
  seconds = 5,
  rows,
}: {
  figure: Figure;
  data?: unknown;
  shows: string;
  seconds?: number;
  rows?: number;
}) {
  const sheet = useRef<HTMLElement>(null);
  const progress = usePlayOnce(sheet, seconds);

  if (isOnPaper(Figure)) {
    const air = rows ? (rows - Figure.rows) / 2 : undefined;
    return (
      <div className="relative">
        <Plate phase={SHEET_PHASE}>{null}</Plate>
        <div
          className="relative"
          style={{
            paddingTop: cells(air ?? SHEET_TOP),
            paddingBottom: cells(air ?? 2),
          }}
        >
          <Figure />
        </div>
      </div>
    );
  }

  const drawn = (
    <figure ref={sheet} className="relative flex-1">
      <figcaption className={caption}>{shows}</figcaption>
      <div style={{ aspectRatio: `${W} / ${H}` }} />
      <Figure progress={progress} data={data} />
    </figure>
  );
  if (!rows) return drawn;
  // The figure's own paper starts with the figure. The paper above it is a
  // plate of its own, on the same lines.
  return (
    <div className="relative flex flex-col">
      <Plate>{null}</Plate>
      <div style={{ paddingTop: cells((rows - H) / 2) }} />
      {drawn}
    </div>
  );
}

/**
 * One point of a review, set like a page of an article: the words on the
 * left half, and the right half a sheet of blueprint paper with one figure
 * on it. Stacked, the right halves make one long sheet beside the text.
 *
 * The same layout as a limitation on a comparison page
 * (compare/agent-stages.tsx), without the number and the two tools' marks:
 * a review explains one tool, in plain paragraphs. Under the text it can
 * say when its facts were looked up, for anything that may have changed
 * since.
 */
export function Passage({
  title,
  dated,
  seconds,
  figure,
  data,
  shows,
  children,
}: {
  title: string;
  /** When and how the passage's facts were read: "Looked up on December
   *  1, 2026." */
  dated?: string;
  /** How long the figure takes to play. Five seconds unless said. */
  seconds?: number;
  figure: Figure;
  /** The numbers a figure draws, for the ones that draw a measurement. */
  data?: unknown;
  /** What the figure shows and what it stands for, in a sentence or two.
   *  Read by screen readers and crawlers in place of the drawing. */
  shows: string;
  /** Short paragraphs in plain words. The one or two facts the passage
   *  turns on are marked with `Key`. */
  children: ReactNode;
}) {
  return (
    <section className="lg:grid lg:grid-cols-2">
      <div className="px-6 pb-10 pt-12 sm:px-10 lg:px-12 lg:py-16">
        <h3 className={type.heading}>{inlined(title)}</h3>
        <div className={cn("mt-6 max-w-[52ch] space-y-5", type.body)}>
          {children}
        </div>
        {dated && (
          <p className="mt-6 max-w-[52ch] text-[14px] leading-relaxed text-[var(--mark-text)]">
            {dated}
          </p>
        )}
      </div>
      <Paper figure={figure} data={data} shows={shows} seconds={seconds} />
    </section>
  );
}

/* ---- What stands over a note ---------------------------------------- */

/* A note has no figure beside it, so it gets a small object over its
   title instead: the same glossy icons a comparison page stands over
   another tool's features, in our colours. */
const objects = {
  pipe0: <Packed />,
  agent: <Plug />,
  test: <Lens />,
  company: <Team />,
  team: <Team />,
  shield: <Shield />,
  watch: <Watch />,
  phone: <Handset />,
  coin: <Coin />,
  switch: <Switch />,
  tiles: <Tiles />,
  drum: <Drum />,
  cards: <Cards />,
  gem: <Gem />,
} as const;

/* Which object a note gets when its MDX names none, by what its title is
   about. The first that fits wins; a note nothing fits gets the gem. */
const about: [RegExp, keyof typeof objects][] = [
  [/and pipe0$/i, "pipe0"],
  [/\b(developers|agents)\b/i, "agent"],
  [/^(what|how) we tested$/i, "test"],
  [/^the company$/i, "company"],
  [/certif|complian|security/i, "shield"],
  [/signal|live|alert|monitor/i, "watch"],
  [/mobile|phone/i, "phone"],
  [/cent|price|pricing|credit|cost|cheap|meter|sold|bill/i, "coin"],
  [/option|learning|curve|setting/i, "switch"],
  [/which|processor|catalog/i, "tiles"],
  [/database/i, "drum"],
  [/reps|team|people/i, "team"],
];

function Standing({ title, art }: { title: string; art?: string }) {
  const named = art && art in objects ? (art as keyof typeof objects) : null;
  const found = named ?? about.find(([fits]) => fits.test(title))?.[1] ?? "gem";
  return (
    <div className="mb-6 [&>svg]:size-12" aria-hidden>
      <OurPaint>{objects[found]}</OurPaint>
    </div>
  );
}

/**
 * A remark that needs no figure: a small object, a title and a paragraph
 * or two. For what has to be said and cannot be drawn or counted, such as
 * how the tool relates to us or how a test was run. Anything with numbers
 * in it is a passage with a chart instead.
 *
 * Notes that follow one another stand side by side, as cells (`Notes`). A
 * note by itself is set like a row of the tables around it: its object and
 * title in the left column, its text in the right.
 */
export function Note({
  title,
  art,
  children,
}: {
  title: string;
  /** The object over the title, when the title does not say which fits:
   *  one of `objects`. */
  art?: string;
  children: ReactNode;
}) {
  if (useContext(Together) === "together") {
    return (
      <>
        <Standing title={title} art={art} />
        <h3 className={cn("text-balance", type.subheading)}>
          {inlined(title)}
        </h3>
        <div className={cn("mt-4 space-y-4", type.body)}>{children}</div>
      </>
    );
  }
  return (
    <div className="border-t border-[var(--rule)] lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,10fr)]">
      <div className="px-6 pt-10 sm:px-10 lg:px-12 lg:py-12">
        <Standing title={title} art={art} />
        <h3 className={cn("text-balance", type.heading)}>
          {inlined(title)}
        </h3>
      </div>
      <div
        className={cn(
          "max-w-[68ch] space-y-5 px-6 pb-10 pt-5 sm:px-10 lg:py-12 lg:pl-[5%] lg:pr-12",
          type.body,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * The fact a passage turns on, set in the text's own line but darker and a
 * step heavier, for a reader who only scans. Two in a passage at most:
 * more, and none of them stands out. In a review's MDX it is `**bold**`.
 */
export function Key({ children }: { children?: ReactNode }) {
  return <strong className="font-medium text-foreground">{children}</strong>;
}

const link =
  "text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:decoration-current";

/**
 * A link in a review's text. One of ours stays in the page; anything else
 * opens beside it, and is not vouched for.
 */
export function Anchor({ href = "", children }: ComponentProps<"a">) {
  return href.startsWith("/") ? (
    <Link to={href} className={link}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener nofollow" className={link}>
      {children}
    </a>
  );
}
