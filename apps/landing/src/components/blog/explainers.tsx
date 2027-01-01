import { ToolBar, ToolRow } from "@/components/charts/tool-bars";
import { Mark, toolOf } from "@/components/tool-mark";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, type MotionValue } from "motion/react";
import {
  Children,
  isValidElement,
  useId,
  useRef,
  useState,
  type RefObject,
  type ReactElement,
  type ReactNode,
} from "react";
import { kindArt, ROWS, SECONDS } from "@/components/blog/kind-art";
import { LinkedInIcon } from "@/components/blog/share-actions";
import { toolArt } from "@/components/blog/tool-art";
import {
  AgentView,
  CodeView,
  SheetView,
  waysSeconds,
  type WaysTable,
} from "@/components/blog/ways";
import { readTable, textOf, type Cells } from "@/components/blog/table-cells";
import { waysCode } from "@/components/blog/ways-request";
import { Terminal, Tiles } from "@/components/features/compare/ahead";
import {
  caption,
  Plate,
  Strip,
  usePlayOnce,
  usePlayOnHover,
  W,
} from "@/components/features/compare/blueprint";
import { OurPaint, Plug } from "@/components/features/review/art";
import { figures } from "@/components/features/review/article";
import { Paper } from "@/components/features/review/passage";
import { barSkin, radius, Tick, type } from "@/components/grid";
import { Image } from "@/components/image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Standard elements for posts that explain how kinds of tool work. They sit
 * in the flow of an ordinary post (/blog/<slug>) and are written in its MDX.
 * They are built from what the site already has: cards with a hairline, the
 * blueprint paper and its line drawings, the tools' small marks, the check
 * and dash of the comparison tables.
 *
 * - `<Contrast>` of `<Side>`s: kinds of tool side by side, one card each. A
 *   card with `href` is a link to the kind's section, which makes the set
 *   the map of the post.
 * - `<Figure art>`: a kind's drawing under the heading that introduces the
 *   kind. The drawing of the kind's card, larger, with no card around it
 *   and no words under it.
 * - `<Figure name title>`: the one point of a kind's section a reader has
 *   to take away, as a card set like a passage of a review: its title, a
 *   few sentences and the agents it is about on the left, a sheet with its
 *   figure on the right. One to a section, under the same title in each.
 * - `<Tool name art>`: one tool as a card. Its name, what it is in a few
 *   plain sentences and the people behind it on the left; on the right a
 *   sheet of the paper with a drawing of what sets it apart.
 *
 * - `<FreeTool href picture action>`: one of our own free tools, as a picture
 *   of its editor with a button under it. The whole card opens the tool.
 *
 * - `<Chapter number>`: the chapter's number over its heading, for an essay
 *   told in chapters.
 *
 * Three parts are written around a markdown table, so the post's text holds
 * every fact once, and the post reads the same as plain markdown
 * (/blog/<slug>.md):
 *
 * - `<Matrix>`: what each tool has, tools across and questions down. Cells
 *   say Yes, Partly or No.
 * - `<ToolTable>`: tools and one sentence on each.
 * - `<Chart>`: one number per tool, as bars.
 * - `<Ways>`: one lookup in pipe0's three places, behind three tabs: in a
 *   sheet, from an agent, and as a request. The table is the example's
 *   rows, and the sheet, the conversation and the code are made from it.
 * - `<Where>` (blog/where.tsx): where the companies behind some tools sit,
 *   their marks pinned on a dotted world map, with a row per tool under
 *   it. `at` places each tool by name, latitude then longitude.
 *
 * Figures come by name from the list the reviews use
 * (features/review/article.tsx) and play once when the reader reaches them.
 *
 * One rule for every card's text: under a title it is grey throughout;
 * without a title it is ink.
 *
 * And one for a section's drawings: only one of them is a card. The
 * drawing a section opens with has no frame, so the card after it stands
 * out.
 */

type FigureName = keyof typeof figures;

const box = cn(radius.card, "border border-[var(--rule)] bg-white");

/* ---- Tools by name ------------------------------------------------------ */

/** Where a tool's card is: its heading's id, made from its name. */
const anchor = (tool: string) =>
  tool
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A link in a card's grey text: underlined, so it reads as one, and ink
 *  under the pointer. */
const linked =
  "[&_a]:underline [&_a]:decoration-[var(--rule-strong)] [&_a]:underline-offset-4 [&_a]:transition-colors hover:[&_a]:text-foreground";

/** A row of tools, each with its mark. On a card that is a link itself they
 *  are names; anywhere else each is a link to the tool's section. */
function ToolList({ tools, plain }: { tools: string[]; plain?: boolean }) {
  const named = "flex items-center gap-1.5 text-[14px] text-foreground";
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {tools.map((tool) => (
        <li key={tool}>
          {plain ? (
            <span className={named}>
              <Mark tool={tool} size={14} />
              {tool}
            </span>
          ) : (
            <a
              href={`#${anchor(tool)}`}
              className={cn(named, "transition-colors hover:text-primary")}
            >
              <Mark tool={tool} size={14} />
              {tool}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---- Kinds of tool -------------------------------------------------------- */

type Art = keyof typeof kindArt;

/* A drawing is made around the middle of a kind's paper. This moves it to
   the middle of paper that has more rows, or fewer. */
const onRows = (rows: number) => `translate(0 ${(rows - ROWS) / 2})`;

/**
 * A kind's small drawing on the paper at the top of its card
 * (blog/kind-art.tsx). With a mouse it plays when the pointer comes onto
 * the card; on a touch screen once, when the card is read.
 */
function KindArt({
  art,
  card,
}: {
  art: Art;
  card: RefObject<HTMLElement | null>;
}) {
  const progress = usePlayOnHover(card, SECONDS);
  const { Drawing, shows } = kindArt[art];
  return (
    <Strip cells={W} rows={ROWS} caption={shows}>
      <Drawing progress={progress} />
    </Strip>
  );
}

/* ---- A figure ------------------------------------------------------------ */

/* The paper a section opens on, in rows: the drawing and two rows of air
   above and below it, in which the paper fades out. */
const OPENING = 10;

/** A kind's drawing where its section opens: the one on the kind's card,
 *  twice the size, on paper that fades out around it. The text after it
 *  says what it shows. It plays once, when the reader gets to it. */
function Opening({ art }: { art: Art }) {
  const paper = useRef<HTMLElement>(null);
  const progress = usePlayOnce(paper, SECONDS);
  const { Drawing, shows } = kindArt[art];
  return (
    <Strip
      ref={paper}
      faded
      cells={W}
      rows={OPENING}
      caption={shows}
      className="not-prose mb-4"
    >
      <g transform={onRows(OPENING)}>
        <Drawing progress={progress} />
      </g>
    </Strip>
  );
}

/** The number over a chapter's heading, for an essay told in chapters: a
 *  picture of the lettering, cast in the landing page's pale plastic, that
 *  comes out of a blur once. There are seven. */
export function Chapter({ number }: { number: string }) {
  const reduced = useReducedMotion();
  return (
    <p className="not-prose !mb-0 !mt-24 [&+h2]:!mt-5">
      <span className="sr-only">Chapter {number}</span>
      <motion.span
        className="block w-fit"
        initial={{ opacity: 0, filter: "blur(16px)" }}
        whileInView={{ opacity: 1, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ duration: reduced ? 0 : 0.9, ease: "easeOut" }}
      >
        <Image
          src={`/media/blog/chapters/${number}.webp`}
          sizes="280px"
          width={986}
          height={284}
          className="!m-0 !h-[68px] !w-auto !max-w-none sm:!h-20"
        />
      </motion.span>
    </p>
  );
}

/* The paper beside a point, in rows: as high as it is wide. A sheet of
   any of the figures' heights stands in its middle on whole cells. */
const BESIDE = W;

/**
 * One point, as a card set like a passage of a review (review/passage.tsx).
 * On the left its title, a few sentences, grey as under every title, and
 * at the foot the agents or tools it is about. On the right a square sheet
 * with its figure. On a phone the sheet is on top, as on every card.
 */
function Beside({
  name,
  title,
  id,
  tools,
  data,
  seconds,
  shows,
  children,
}: {
  name: FigureName;
  title: string;
  id?: string;
  tools?: string[];
  data?: unknown;
  seconds?: number;
  shows: string;
  children: ReactNode;
}) {
  const figure = figures[name];
  if (!figure) throw new Error(`A post asks for an unknown figure: ${name}`);
  return (
    <figure
      className={cn(
        "not-prose my-12 flex flex-col-reverse overflow-hidden lg:grid lg:grid-cols-2",
        box,
      )}
    >
      <div className="flex flex-col px-8 pb-10 pt-9 lg:p-10">
        {/* The post's prose sizes every heading; this one keeps its margin. */}
        <h3
          id={id}
          className="!m-0 scroll-mt-28 font-medium leading-tight text-foreground"
        >
          {title}
        </h3>
        <div
          className={cn(type.body, "mt-7 flex flex-col gap-3 [&>p]:!m-0", linked)}
        >
          {children}
        </div>
        {tools && (
          <div className="mt-auto pt-12">
            <ToolList tools={tools} plain />
          </div>
        )}
      </div>
      {/* A square, set by padding: a ratio would widen the column when the
          text beside it is the taller of the two. */}
      <div className="grid border-b border-[var(--rule)] lg:border-b-0 lg:border-l [&>*]:[grid-area:1/1]">
        <div style={{ paddingBottom: "100%" }} />
        <Paper
          figure={figure}
          data={data}
          shows={shows}
          seconds={seconds}
          rows={BESIDE}
        />
      </div>
    </figure>
  );
}

/**
 * A figure of a kind's section. With `art` it is the kind's drawing, for
 * the top of the section, without a card. With `name` and `title` it is
 * the section's one point as a card, with its figure beside it.
 */
export function Figure({
  art,
  name,
  title = "",
  id,
  tools,
  data,
  seconds,
  shows = "",
  children,
}: {
  art?: Art;
  name?: FigureName;
  title?: string;
  /** The title's id, to link to the card. */
  id?: string;
  /** The agents or tools the point is about, by name, with their marks. */
  tools?: string[];
  data?: unknown;
  seconds?: number;
  /** What a named figure shows, for readers who do not see it. */
  shows?: string;
  children?: ReactNode;
}) {
  if (art) return <Opening art={art} />;
  if (!name) throw new Error("A figure needs an art or a name.");
  return (
    <Beside
      name={name}
      title={title}
      id={id}
      tools={tools}
      data={data}
      seconds={seconds}
      shows={shows}
    >
      {children}
    </Beside>
  );
}

/* ---- Kinds side by side ---------------------------------------------------- */

/** Kinds of tool, or ways of doing one thing, side by side: two to four
 *  `<Side>`s, two to a row. */
export function Contrast({ children }: { children: ReactNode }) {
  return (
    <figure className="not-prose my-12">
      {/* An odd card out stands in the middle of its row, not under the
          first column with a hole beside it. */}
      <div className="grid gap-6 md:grid-cols-4 md:[&>*]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-start-2">
        {children}
      </div>
    </figure>
  );
}

/**
 * One kind: blueprint paper on top with the kind's small line drawing,
 * which plays under the pointer, then its name, what it is, and its tools.
 * With `href` the whole card is a link to the kind's section.
 */
export function Side({
  title,
  href,
  art,
  tools,
  children,
}: {
  title: string;
  /** The kind's section, when the card leads there: "#table-first". */
  href?: string;
  art?: Art;
  tools?: string[];
  /** What the kind is and its trade-off, as one short paragraph. */
  children: ReactNode;
}) {
  const card = useRef<HTMLElement>(null);
  const hold = (element: HTMLElement | null) => {
    card.current = element;
  };
  const inside = (
    <>
      {art && <KindArt art={art} card={card} />}
      {/* The paper is as high on every card, so the rule under it is at one
          height across a row; the tools stand at the foot, also level. */}
      <div className="flex flex-1 flex-col border-t border-[var(--rule)] px-8 pb-9 pt-8">
        <p className={cn("!m-0", type.subheading)}>{title}</p>
        {/* A div: MDX hands the text over as a paragraph. */}
        <div className={cn("mt-2.5 flex flex-col gap-2 [&>p]:!m-0", type.body)}>
          {children}
        </div>
        {tools && (
          <div className="mt-auto pt-8">
            <ToolList tools={tools} plain={!!href} />
          </div>
        )}
      </div>
    </>
  );
  const shape = cn(box, "flex flex-col overflow-hidden");
  return href ? (
    <a
      ref={hold}
      href={href}
      className={cn(
        shape,
        "transition-colors hover:border-[var(--rule-strong)]",
      )}
    >
      {inside}
    </a>
  ) : (
    <div ref={hold} className={shape}>
      {inside}
    </div>
  );
}

/* ---- A tool ---------------------------------------------------------------- */

type Person = {
  name: string;
  role?: string;
  photo?: string;
  /** The person's own LinkedIn profile. */
  linkedin?: string;
};

const quiet =
  "underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:text-foreground";

/** The people behind a tool, one under the other: round portraits that
 *  rise into place when the reader gets to them, each with a name, a role
 *  and a way to the person. */
function People({ people, credit }: { people: Person[]; credit?: string }) {
  return (
    <ul className="flex flex-col gap-4">
      {people.map((person, i) => (
        <motion.li
          key={person.name}
          className="flex items-center gap-3.5"
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, delay: i * 0.12, ease: "easeOut" }}
        >
          {person.photo ? (
            <img
              src={person.photo}
              alt=""
              title={credit}
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="!m-0 !size-10 shrink-0 !rounded-full object-cover grayscale ring-1 ring-[var(--rule)]"
            />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--well)] text-[13px] font-medium text-muted-foreground ring-1 ring-[var(--rule)]">
              {person.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </span>
          )}
          <span className="leading-tight">
            <span className="flex items-center gap-2 text-[14px] font-medium text-foreground">
              {person.name}
              {person.linkedin && (
                <a
                  href={person.linkedin}
                  target="_blank"
                  rel="noopener nofollow"
                  aria-label={`${person.name} on LinkedIn`}
                  className="text-[var(--mark-text)] transition-colors hover:text-foreground"
                >
                  <LinkedInIcon />
                </a>
              )}
            </span>
            {person.role && (
              <span className="mt-1 block text-[14px] text-muted-foreground">
                {person.role}
              </span>
            )}
          </span>
        </motion.li>
      ))}
      {credit && <li className="sr-only">{credit}</li>}
    </ul>
  );
}

/* How much of the paper a tool's card shows, in cells: a drawing and two
   and a half cells of air on each side, from one stronger line to another. */
const CLOSE = 20;

/**
 * One tool of a kind, as a card in two halves.
 *
 * On the left its mark and name, which is the section's heading, so a tool
 * can be linked to by its id, and beside the name its site. Under them a
 * few plain sentences on what the tool is, grey as under every title, and
 * at the foot the people behind it.
 *
 * On the right a sheet of the paper, as high as the card, with a drawing
 * of what sets the tool apart (blog/tool-art.tsx). It plays under the
 * pointer. Every card has it in the same place, whatever else it has.
 *
 * On a phone the paper is on top, as on every card.
 */
export function Tool({
  name,
  id,
  href,
  art,
  founders,
  credit,
  children,
}: {
  name: string;
  /** The heading's id, when it is not to be made from the name. */
  id?: string;
  /** The tool's own site. */
  href?: string;
  /** What sets the tool apart, as one of the tools' drawings. */
  art: keyof typeof toolArt;
  founders?: Person[];
  /** Where the photos are from: "Photos: Bitscale". */
  credit?: string;
  /** What the tool is, in a few plain sentences. */
  children: ReactNode;
}) {
  const card = useRef<HTMLElement>(null);
  const progress = usePlayOnHover(card, SECONDS);
  const logo = toolOf(name);
  const { Drawing, shows } = toolArt[art];
  return (
    // Cards of one kind stand together; the first keeps the distance a
    // figure has from the text before it.
    <figure
      ref={card}
      className={cn(
        "not-prose my-8 flex flex-col-reverse overflow-hidden lg:grid lg:min-h-[28rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] [:is(p,ul)+&]:mt-12",
        box,
      )}
    >
      <div className="flex flex-col px-8 pb-10 pt-9 lg:p-10">
        <div className="flex items-center justify-between gap-6">
          {/* The post's prose sizes every heading; this one keeps its margin. */}
          <h3
            id={id ?? anchor(name)}
            className="!m-0 flex scroll-mt-28 items-center gap-3 font-medium leading-none text-foreground"
          >
            {logo && <Mark tool={logo} size={24} />}
            {name}
          </h3>
          {href && (
            <a
              href={href}
              target="_blank"
              rel="noopener"
              className={cn(type.small, quiet)}
            >
              {new URL(href).hostname.replace(/^www\./, "")}
            </a>
          )}
        </div>
        <div
          className={cn(
            type.body,
            "mt-7 flex flex-col gap-3 [&>p]:!m-0",
            linked,
          )}
        >
          {children}
        </div>
        {founders && (
          <div className="mt-auto pt-12">
            <People people={founders} credit={credit} />
          </div>
        )}
      </div>
      <div className="relative aspect-[20/11] border-b border-[var(--rule)] lg:aspect-auto lg:border-b-0 lg:border-l">
        <figcaption className={caption}>{shows}</figcaption>
        <Plate cells={CLOSE} middle={ROWS / 2}>
          <Drawing progress={progress} />
        </Plate>
      </div>
    </figure>
  );
}

/**
 * One of pipe0's free tools: its editor with a finished result in it, and a
 * button under it. The card is one link, so a click anywhere on the picture
 * opens the tool. On a phone the picture is cut to the editor's stage, on
 * its right, where the result is large enough to see.
 */
export function FreeTool({
  href,
  picture,
  shows,
  note,
  action,
}: {
  /** The tool's page: "/tools/tweet-screenshot-generator". */
  href: string;
  /** The editor without its frame, 1832 by 1122. */
  picture: string;
  /** What the picture shows, for readers who do not see it. */
  shows: string;
  /** A few words beside the button. */
  note: string;
  /** The button's words. */
  action: string;
}) {
  return (
    <figure className="not-prose my-8">
      <a
        href={href}
        className={cn(
          "group block overflow-hidden outline-none transition-colors hover:border-[var(--rule-strong)] focus-visible:ring-[3px] focus-visible:ring-ring/50",
          box,
        )}
      >
        <Image
          src={picture}
          alt={shows}
          width={1832}
          height={1122}
          sizes="(min-width: 960px) 916px, 150vw"
          className="!m-0 aspect-[1190/1122] !w-full !rounded-none object-cover object-right sm:aspect-[1832/1122]"
        />
        <span className="flex flex-col gap-4 border-t border-[var(--rule)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span className={type.small}>{note}</span>
          <span className={buttonVariants({ variant: "cta", size: "lg" })}>
            {action}
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </a>
    </figure>
  );
}

/* ---- Parts written around a markdown table --------------------------------- */

/* Links in a table are the names of tools: ink, underlined on hover. */
const named =
  "inline-flex items-center gap-2.5 text-[16px] font-medium text-foreground [&_a]:underline [&_a]:decoration-transparent [&_a]:underline-offset-4 [&_a]:transition-colors hover:[&_a]:decoration-[var(--rule-strong)]";

/**
 * Tools and one sentence on each, as wide as the post's figures: each tool
 * with its mark, the sentence beside it. For the tools a post leaves out and
 * why, or which tool to pick when. Written as a markdown table of two
 * columns, the tool (a link, if it has a page) and the sentence.
 *
 * With more columns it is a ranking: a figure in each, the first one (what
 * the tools are ranked by) in ink. A row with only its first cell filled is
 * a line through the ranking, and the tools under it are set back.
 */
export function ToolTable({ children }: { children: ReactNode }) {
  const { head, rows } = readTable(children);
  if (head.length > 2) return <Ranking head={head} rows={rows} />;
  return (
    <figure className={cn("not-prose my-12 overflow-hidden", box)}>
      <table className="w-full border-collapse text-left">
        <thead className="sr-only">
          <tr>
            {head.map((name, i) => (
              <th key={i} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([tool, text], i) => (
            <tr
              key={i}
              className="block border-t border-[var(--rule)] px-7 py-5 first:border-t-0 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:items-baseline md:gap-x-8 md:py-6"
            >
              <th scope="row" className="block font-normal">
                <span className={named}>
                  <Mark tool={textOf(tool)} size={18} />
                  {tool}
                </span>
              </th>
              <td className={cn("mt-1.5 block md:mt-0", type.body)}>{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Ranking({ head, rows }: Cells) {
  const isLine = (row: ReactNode[]) =>
    row.slice(1).every((cell) => !textOf(cell).trim());
  const line = rows.findIndex(isLine);
  const name = "sticky left-0 z-10 bg-white pl-5 pr-4 text-left sm:pl-7";
  const value = "px-3 text-right tabular-nums last:pr-5 sm:last:pr-7";
  return (
    <figure className={cn("not-prose my-12 overflow-hidden", box)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0">
          <thead>
            <tr>
              {head.map((title, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    "pb-3 pt-6 align-bottom font-normal",
                    type.small,
                    i === 0 ? name : value,
                    i === 1 && "font-medium text-foreground",
                  )}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              if (r === line)
                return (
                  <tr key={r}>
                    <th
                      scope="rowgroup"
                      colSpan={head.length}
                      className={cn(
                        "border-t border-[var(--rule-strong)] bg-[var(--well)] px-5 py-3 text-left font-normal sm:px-7 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
                        type.small,
                      )}
                    >
                      {/* Stays in view while the figures scroll sideways. */}
                      <span className="sticky left-5 inline-block max-w-[calc(100vw-5rem)] sm:left-7">
                        {row[0]}
                      </span>
                    </th>
                  </tr>
                );
              const below = line >= 0 && r > line;
              const [tool, ...values] = row;
              return (
                <tr key={r}>
                  <th
                    scope="row"
                    className={cn(
                      name,
                      "border-t border-[var(--rule)] py-3.5 font-normal",
                    )}
                  >
                    <span
                      className={cn(
                        named,
                        "flex whitespace-nowrap",
                        below &&
                          "font-normal text-muted-foreground [&_img]:opacity-50 [&_img]:grayscale",
                      )}
                    >
                      <Mark tool={textOf(tool)} size={18} />
                      {tool}
                    </span>
                  </th>
                  {values.map((cell, i) => (
                    <td
                      key={i}
                      className={cn(
                        value,
                        "whitespace-nowrap border-t border-[var(--rule)] py-3.5 text-[16px] text-muted-foreground",
                        i === 0 && !below && "font-medium text-foreground",
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/* ---- What each tool has ------------------------------------------------------ */

const stands = { yes: "yes", partly: "partly", no: "no" } as const;
type Stand = keyof typeof stands;
const isStand = (text: string): text is Stand => text in stands;

/** A cell of the matrix: an answer ("Yes"), an answer and a note after a
 *  comma ("Yes, about 8¢"), or a value alone ("0.4¢", "Billed"). */
function readCell(text: string): { stand?: Stand; note?: string } {
  const said = text.trim();
  const answer = said.match(/^(yes|partly|no)(?:,\s*(.+))?$/i);
  if (answer)
    return { stand: answer[1].toLowerCase() as Stand, note: answer[2] };
  return said ? { note: said } : {};
}

/** How much a price weighs on a bar when a cell says it in a word. */
const levels: Record<string, number> = { cheap: 30, expensive: 100 };

/** A price that is the whole of a cell, in cents: "0.4¢" or "$1.50", or a
 *  word for one ("Cheap", "Expensive"), as a weight on the row's bars. */
function centsOf(text: string) {
  const said = text.trim();
  const level = levels[said.toLowerCase()];
  if (level) return level;
  const cents = said.match(/^(\d+(?:\.\d+)?)¢$/);
  if (cents) return Number(cents[1]);
  const dollars = said.match(/^\$(\d+(?:\.\d+)?)$/);
  return dollars ? Number(dollars[1]) * 100 : undefined;
}

/** A price beside the others in its row: a short bar on its track, as long
 *  as the price against the row's highest. pipe0's bar is indigo. */
function Meter({ share, ours }: { share: number; ours: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-2 block h-[7px] w-full max-w-[7.5rem] overflow-hidden rounded-[3px] border border-[var(--rule)]",
        ours ? "bg-white" : "bg-[var(--well)]",
      )}
    >
      <span
        className="block h-full rounded-[2px]"
        style={{
          width: `${Math.max(share * 100, 6)}%`,
          ...(ours ? barSkin.win : barSkin.lose),
          border: "none",
        }}
      />
    </span>
  );
}

/** Runs of the same word in a row, as spans: a kind and how many tools. */
function runs(cells: string[]) {
  const out: { name: string; from: number; span: number }[] = [];
  cells.forEach((name, i) => {
    const last = out.at(-1);
    if (last && last.name === name) last.span += 1;
    else out.push({ name, from: i, span: 1 });
  });
  return out;
}

/**
 * What each tool has: tools across, questions down, and in each cell a
 * check, a wave or a dash. Written as a markdown table:
 *
 * - the head row names the tools, ours first;
 * - a row called "Kind" sorts them into kinds, which are set over the tools;
 * - a row with only its first cell filled is a label over the rows after it;
 * - every other cell says Yes, Partly or No, or holds a value: a price, a
 *   word. An answer can carry a short note after a comma ("Yes, about 8¢").
 *   "Cheap" and "Expensive" are prices said in a word, and get bars too.
 *
 * With values in it and four tools or fewer, the tools stand across the
 * top with their marks, each with a column of room, and every price that is
 * the whole of its cell gets a bar against the others in its row. Otherwise
 * the tools' names stand upright over narrow columns, so many tools fit.
 *
 * The table is as wide as the article. Below that width it scrolls sideways
 * under the questions, which stay where they are.
 */
export function Matrix({ children }: { children: ReactNode }) {
  const { head, rows } = readTable(children);
  const tools = head.slice(1).map(textOf);
  const kindRow = rows.find(([label]) => textOf(label) === "Kind");
  const groups = kindRow ? runs(kindRow.slice(1).map(textOf)) : [];
  /* The first tool of a kind stands a little apart from the kind before. */
  const opens = new Set(groups.map((group) => group.from));
  const gap = (i: number) => (opens.has(i) && i > 0 ? "pl-5" : undefined);
  const ours = (i: number) => (i === 0 ? "bg-[var(--well)]" : undefined);
  const label = "sticky left-0 z-10 bg-white pl-5 pr-4 text-left sm:pl-7";
  const answered = rows
    .filter((row) => row !== kindRow)
    .flatMap(([, ...cells]) => cells.map((cell) => readCell(textOf(cell))));
  /* Values among the answers: up to four tools get room to say them. More
     keep their upright names, which is what lets them fit. */
  const valued = tools.length <= 4 && answered.some((cell) => cell.note);
  const answers = answered.some((cell) => cell.stand);
  /* Room at the right edge, as a cell, so the hairlines run to the card. */
  const edge = "w-3 sm:w-5";

  return (
    <figure className={cn("not-prose my-12 overflow-hidden", box)}>
      <div className="overflow-x-auto">
        <table
          className={cn(
            "w-full border-separate border-spacing-0",
            valued
              ? "min-w-[680px] table-fixed"
              : "min-w-[760px] sm:min-w-[820px]",
          )}
        >
          <thead>
            {groups.length > 0 && (
              <tr>
                <td className={label} />
                {groups.map((group) => (
                  <th
                    key={group.from}
                    scope="colgroup"
                    colSpan={group.span}
                    className={cn(
                      "whitespace-nowrap pt-7 text-left align-bottom font-normal",
                      type.small,
                      gap(group.from),
                      ours(group.from),
                      /* A kind of one tool has no room for its name over
                         its column: it is said in the post and in the
                         markdown, not here. */
                      group.span === 1 && "text-[0px]",
                    )}
                  >
                    <span className="pl-3.5">{group.name}</span>
                  </th>
                ))}
                <td className={edge} />
              </tr>
            )}
            <tr>
              <td className={label} />
              {tools.map((tool, i) =>
                valued ? (
                  <th
                    key={tool}
                    scope="col"
                    style={{ width: `${Math.min(17, 70 / tools.length)}%` }}
                    className={cn(
                      "px-4 pb-4 pt-6 text-left align-bottom font-normal",
                      gap(i),
                      ours(i),
                    )}
                  >
                    <span className="flex items-center gap-2.5 text-[15px] font-medium text-foreground">
                      <Mark tool={tool} size={20} />
                      {tool}
                    </span>
                  </th>
                ) : (
                  <th
                    key={tool}
                    scope="col"
                    className={cn(
                      "w-[52px] px-0 pb-4 pt-5 align-bottom font-normal",
                      gap(i),
                      ours(i),
                    )}
                  >
                    <span className="flex flex-col items-center gap-2.5">
                      <span className="rotate-180 whitespace-nowrap text-[14px] font-medium text-foreground [writing-mode:vertical-rl]">
                        {tool}
                      </span>
                      <Mark tool={tool} size={20} />
                    </span>
                  </th>
                ),
              )}
              <td className={edge} />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              if (row === kindRow) return null;
              const [name, ...cells] = row;
              const filled = cells.some((cell) => textOf(cell).trim());
              if (!filled)
                return (
                  <tr key={r}>
                    <th
                      scope="rowgroup"
                      className={cn(label, "pb-2.5 pt-9 font-normal", type.small)}
                    >
                      {textOf(name)}
                    </th>
                    {tools.map((tool, i) => (
                      <td key={tool} className={cn(gap(i), ours(i))} />
                    ))}
                    <td className={edge} />
                  </tr>
                );
              return (
                <tr key={r}>
                  <th
                    scope="row"
                    className={cn(
                      label,
                      "border-t border-[var(--rule)] py-3 text-[16px] font-normal leading-snug text-foreground max-sm:w-[10.5rem] max-sm:min-w-[10.5rem] sm:whitespace-nowrap",
                    )}
                  >
                    {name}
                  </th>
                  {valued && <ValueCells cells={cells} gap={gap} ours={ours} />}
                  {!valued && cells.map((cell, i) => {
                    const said = textOf(cell).trim().toLowerCase();
                    return (
                      <td
                        key={i}
                        className={cn(
                          "border-t border-[var(--rule)] py-3",
                          gap(i),
                          ours(i),
                        )}
                      >
                        <span className="flex h-6 items-center justify-center">
                          {isStand(said) ? (
                            <Tick state={said} ours={i === 0} small />
                          ) : (
                            <span className={type.small}>{cell}</span>
                          )}
                        </span>
                      </td>
                    );
                  })}
                  <td className={cn(edge, "border-t border-[var(--rule)]")} />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {answers && (
        <p
          className={cn(
            "!m-0 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--rule)] px-5 py-5 sm:px-7",
            type.small,
          )}
        >
          {(["yes", "partly", "no"] as const).map((state) => (
            <span key={state} className="flex items-center gap-2">
              <span aria-hidden className="flex w-5 justify-center">
                <Tick state={state} small />
              </span>
              {{ yes: "Yes", partly: "In part", no: "No" }[state]}
            </span>
          ))}
        </p>
      )}
    </figure>
  );
}

/** A row of a matrix with values: each cell's answer and note, left to
 *  right, and a bar under every price when the row holds more than one. */
function ValueCells({
  cells,
  gap,
  ours,
}: {
  cells: ReactNode[];
  gap: (i: number) => string | undefined;
  ours: (i: number) => string | undefined;
}) {
  const read = cells.map((cell) => readCell(textOf(cell)));
  const prices = read.map((cell) =>
    cell.stand ? undefined : centsOf(cell.note ?? ""),
  );
  const priced = prices.filter((price) => price !== undefined);
  const top = priced.length > 1 ? Math.max(...priced) : 0;
  return read.map((cell, i) => (
    <td
      key={i}
      className={cn(
        "border-t border-[var(--rule)] px-4 py-3.5 align-middle",
        gap(i),
        ours(i),
      )}
    >
      <span className="flex min-h-6 items-center gap-2">
        {cell.stand && <Tick state={cell.stand} ours={i === 0} small />}
        {cell.note && (
          <span
            className={cn(
              "text-[15px] leading-snug tabular-nums",
              cell.stand || prices[i] !== undefined
                ? "text-foreground"
                : "text-muted-foreground",
            )}
          >
            {cell.note}
          </span>
        )}
      </span>
      {top > 0 && prices[i] !== undefined && (
        <Meter share={prices[i] / top} ours={i === 0} />
      )}
    </td>
  ));
}

/* ---- A number per tool ------------------------------------------------------ */

/**
 * Bars, one per tool, as wide as the figures: the tool's mark and name, a
 * bar, the number. pipe0's bar is indigo, the others are hatched, as in the
 * site's other charts. Written as a markdown table: the tool, then its
 * number. With one number column, that column's name is the chart's title.
 * With more, each column is a series (work and personal emails, say): every
 * tool gets a bar per series, the later ones lighter, named in a legend, and
 * the title comes from `title`.
 */
export function Chart({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const { head, rows } = readTable(children);
  const series = head.slice(1).map(textOf);
  const bars = rows.map(([tool, ...values]) => ({
    tool: textOf(tool),
    values: values.map((value) => ({
      said: textOf(value),
      value: Number(textOf(value).replace(/[^\d.]/g, "")),
    })),
  }));
  const max = Math.max(...bars.flatMap((bar) => bar.values.map((v) => v.value)));
  const heading = title ?? series[0];
  const several = series.length > 1;
  /* The first series full strength, the later ones lighter. */
  const shade = (i: number) => (i === 0 ? 1 : 0.4);
  return (
    <figure
      className={cn("not-prose my-12 overflow-hidden", box)}
      aria-label={`${heading}: ${bars
        .map(
          (bar) =>
            `${bar.tool} ${bar.values
              .map((v, i) => (several ? `${series[i]} ${v.said}` : v.said))
              .join(", ")}`,
        )
        .join("; ")}.`}
    >
      <div className="px-8 py-9 md:px-10">
        <p className="!m-0 text-[16px] font-medium text-foreground">{heading}</p>
        {several ? (
          <p
            className={cn(
              "!m-0 mt-3 flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground",
              type.small,
            )}
          >
            {series.map((name, i) => (
              <span key={name} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn("h-3 w-5", radius.bar)}
                  style={{ ...barSkin.lose, opacity: shade(i) }}
                />
                {name}
              </span>
            ))}
          </p>
        ) : null}
        <div className={cn("mt-7", several ? "space-y-5" : "space-y-6")}>
          {bars.map((bar) => (
            <ToolRow key={bar.tool} tool={bar.tool}>
              {bar.values.map((v, i) => (
                <ToolBar
                  key={series[i]}
                  share={v.value / max}
                  said={v.said}
                  ours={toolOf(bar.tool) === "pipe0"}
                  slim={several}
                  shade={shade(i)}
                />
              ))}
            </ToolRow>
          ))}
        </div>
      </div>
    </figure>
  );
}

/* ---- One lookup, three ways ---------------------------------------------------- */

/* The agents the conversation names at its foot, as on /mcp. */
const agents = ["Claude", "Codex", "Grok"];

/** What stands in front of a value a reader brings: a profile's network. */
const markOf = (value: string) =>
  /\blinkedin\.com\//.test(value) ? <Mark tool="LinkedIn" size={16} /> : null;

/** A column as a post heads it: its name, and for a column the request
 *  sends, the API's name of the field after it, as code. */
function columnOf(heading: ReactNode) {
  const parts = Children.toArray(heading);
  const field = parts.find(isValidElement);
  return {
    label: textOf(parts.filter((part) => part !== field)).trim(),
    field: field && textOf(field),
  };
}

/** A view behind a tab. It plays once, the first time its tab is shown. */
function Played({
  on,
  seconds,
  children,
}: {
  on: boolean;
  seconds: number;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const view = useRef<HTMLDivElement>(null);
  const progress = usePlayOnce(view, seconds, on);
  return (
    <div ref={view} className="grid min-w-0 [&>*]:min-w-0">
      {children(progress)}
    </div>
  );
}

/**
 * One lookup in the three places pipe0 runs it, behind three tabs: in a
 * sheet, from an AI agent through the MCP server, and as a request from
 * code. For the place in a post that says "here is how you do this in
 * pipe0", so that it does not read as an API only.
 *
 * Written around a markdown table of the example's rows:
 *
 *     <Ways pipe="person:workemail:profileurl:waterfall@1"
 *           ask="Find the work emails for these LinkedIn profiles.">
 *
 *     | LinkedIn profile `profile_url` | Work email |
 *     | --- | --- |
 *     | https://www.linkedin.com/in/lucia-ferraro | lucia@fernhill.com |
 *
 *     </Ways>
 *
 * A column headed with a field's name in backticks is one the reader
 * brings, and the request sends it under that name. A column without one
 * is what pipe0 adds. The sheet, the conversation and the code in three
 * languages are made from the table, so a post about another lookup needs
 * its pipe, its question and its rows, and nothing else.
 *
 * `pipe` takes several ids, separated by commas; `config` is the settings
 * of a single pipe, as JSON; `environment` is production unless given.
 *
 * A search in place of a pipe: `<Ways search="jobs:crustdata@1" config='…'>`
 * around a table of what the search found. No column has a field's name,
 * because the reader brings no rows: the sheet fills a row at a time.
 */
export function Ways({
  pipe,
  search,
  config,
  environment,
  ask,
  children,
}: {
  pipe?: string;
  /** A search's id, in place of `pipe`. */
  search?: string;
  config?: string;
  environment?: string;
  /** What the reader asks the agent, as they would type it. */
  ask: string;
  children: ReactNode;
}) {
  const id = useId();
  const [shown, setShown] = useState(0);
  const { head, rows } = readTable(children);
  const table: WaysTable = {
    columns: head.map(columnOf),
    rows: rows.map((row) => row.map(textOf)),
  };
  const sent = table.columns.flatMap((column, c) => (column.field ? [c] : []));
  const code = waysCode({
    pipe,
    search,
    config,
    environment,
    fields: sent.map((c) => table.columns[c].field!),
    rows: table.rows.map((row) => sent.map((c) => row[c])),
  });
  // "Business, Website and Rating": commas before the last "and".
  const names = (columns: WaysTable["columns"]) => {
    const labels = columns.map((column) => column.label);
    return [labels.slice(0, -1).join(", "), ...labels.slice(-1)]
      .filter(Boolean)
      .join(" and ");
  };
  const brought = names(table.columns.filter((column) => column.field));
  const added = names(table.columns.filter((column) => !column.field));
  const [first] = (search ?? pipe ?? "").split(",");

  const ways = [
    {
      name: "Sheet",
      icon: <Tiles />,
      link: { href: "/docs/sheets", name: "Sheets docs" },
      shows: search
        ? `A pipe0 sheet with the columns ${added}. The search fills it in, one row for every result.`
        : `A pipe0 sheet with a column ${brought}. pipe0 adds the column ${added} and fills it in for every row.`,
      seconds: waysSeconds.sheet(table.rows.length),
      view: (progress: MotionValue<number>) => (
        <SheetView table={table} mark={markOf} progress={progress} />
      ),
    },
    {
      name: "MCP",
      icon: <Plug />,
      link: { href: "/mcp", name: "MCP server" },
      shows: search
        ? `A conversation with an AI agent that has pipe0's MCP server. Asked "${ask}", it answers with a table: ${added}.`
        : `A conversation with an AI agent that has pipe0's MCP server. Asked "${ask}", it answers with a table: ${brought}, and ${added} beside it.`,
      seconds: waysSeconds.agent(table.rows.length),
      view: (progress: MotionValue<number>) => (
        <AgentView
          ask={ask}
          table={table}
          mark={markOf}
          answers={<Mark tool="pipe0" size={22} />}
          agents={<ToolList tools={agents} plain />}
          progress={progress}
        />
      ),
    },
    {
      name: "API",
      icon: <Terminal />,
      link: {
        href: `/docs/${search ? "search" : "pipe"}-catalog/${first.trim().replace("@", "/")}`,
        name: "API reference",
      },
      shows: search
        ? "The same search as one request to the pipe0 API."
        : "The same lookup as one request to the pipe0 API.",
      seconds: 0,
      view: () => <CodeView code={code} />,
    },
  ];

  return (
    <figure className={cn("not-prose my-12 overflow-hidden", box)}>
      <div className="flex items-stretch border-b border-[var(--rule)]">
        <div role="tablist" aria-label="Where to run it" className="flex">
          {ways.map((way, i) => {
            const on = i === shown;
            return (
              <button
                key={way.name}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${id}-view-${i}`}
                onClick={() => setShown(i)}
                className={cn(
                  // The tab that is shown is of one piece with its view:
                  // it has the view's ground and no line under it.
                  "-mb-px flex h-14 items-center gap-2.5 border-b border-r border-[var(--rule)] pl-4 pr-5 text-[16px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:pl-5 sm:pr-6",
                  on
                    ? "border-b-[var(--well)] bg-[var(--well)] text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "transition-[filter,opacity] [&_svg]:size-7",
                    !on && "opacity-60 grayscale",
                  )}
                >
                  <OurPaint>{way.icon}</OurPaint>
                </span>
                {way.name}
              </button>
            );
          })}
        </div>
        <a
          href={ways[shown].link.href}
          className={cn(type.small, quiet, "ml-auto self-center px-6 max-sm:hidden")}
        >
          {ways[shown].link.name}
        </a>
      </div>
      {/* Every view stays in the page. From tablet width up they stand one
          on top of another, so the card keeps its height from tab to tab;
          on a phone, where that height would be mostly empty ground, each
          has its own. */}
      <div className="grid bg-[var(--well)] [&>*]:min-w-0 [&>*]:[grid-area:1/1]">
        {ways.map((way, i) => (
          <div
            key={way.name}
            role="tabpanel"
            id={`${id}-view-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            inert={i !== shown}
            className={cn("grid", i !== shown && "invisible max-sm:hidden")}
          >
            <p className={caption}>{way.shows}</p>
            <Played on={i === shown} seconds={way.seconds}>
              {way.view}
            </Played>
          </div>
        ))}
      </div>
    </figure>
  );
}

export { Where } from "@/components/blog/where";
