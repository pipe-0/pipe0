import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { ToolBar, ToolLabel } from "@/components/charts/tool-bars";
import { Tick, card, type } from "@/components/grid";
import { TextLink } from "@/components/text-link";
import { Mark } from "@/components/tool-mark";
import { Button } from "@/components/ui/button";
import { facts, kinds, type Answer, type Kind } from "@/lib/compare/alternatives";
import { quotes, type Job, type ToolName } from "@/lib/pricing/alternatives";
import { RECORD_STEPS, fmt, usd } from "@/lib/pricing/clay";
import { cn } from "@/lib/utils";
import { Editor, controlLabel, track } from "./editor";

/**
 * The Clay alternatives calculator: two tools side by side, and what a
 * visitor saves a month by using the second. The prices and how each tool
 * bills are in lib/pricing/alternatives.ts, what a tool is besides its price
 * in lib/compare/alternatives.ts; this is the controls and the two cards.
 *
 * It plays like a small game. The first card opens with a sentence,
 * "Compare Clay to pipe0", whose two names are places a tool can be put,
 * and under it the other tools lie ready: drag one onto a name, or press it
 * and then the name. The names are tinted and dashed, so they read as
 * places to drop before anything is touched, and after the last tool a note
 * with an arrow drawn by hand says "Drag to compare".
 *
 * It should feel like play, not like a form (Florian, 2026-12-10). The tools
 * are round pieces that lie at slight angles and move on springs: one
 * straightens and lifts under the pointer, tilts when held, bounces back
 * when dropped beside a name and pops into one. When they first come into
 * view they wiggle one after the other and the two names bounce in reply;
 * a tool flying the whole way to a name was "a bit lame". The pieces are a
 * size up from the site's small controls and no more: at twice that they
 * "looked dumb".
 *
 * A visitor wants one thing at a glance: what they save. So the saving
 * under the game is the largest number on the stage, with the two bills as
 * two bars. The second card answers
 * "and what else is different" the way everybody reads: a row for each
 * point, a tick or a dash for each tool, so the tool with more ticks is
 * plainly the one that does more. A tick is the same tick for every tool:
 * two tools that both do a thing are level.
 *
 * What is not there, on purpose: text on the dotted stage, the plan a bill
 * buys, a price per contact, a chart of all six tools. How a bill comes
 * about is in the page's questions.
 */

/* Up to 30,000 contacts Clay has a self-serve price for every list here.
   Past that it is priced on request, and there is nothing to save against. */
const STEPS = RECORD_STEPS.filter((n) => n <= 30_000);

type Quoted = ReturnType<typeof quotes>[number];

/** One tool's answer in a row: a tick, or words that can be more or less. */
type Cell = Answer | { said: string; size: number };

/**
 * What the two tools are compared on besides the bill: a row each, in this
 * order. A new row is a line here and a fact in lib/compare/alternatives.ts.
 */
const rows: {
  label: string;
  /** The label in a few plain words, for a visitor who has not met it. */
  says?: string;
  /** The heading on /blog/clay-alternatives that explains the label. */
  explained: string;
  /** Left out when neither tool has it. */
  optional?: boolean;
  cell: (tool: ToolName) => Cell;
}[] = [
  ...(Object.keys(kinds) as Kind[]).map((kind) => ({
    label: kind,
    says: kinds[kind],
    explained: kind.toLowerCase().replace(" ", "-"),
    optional: true,
    cell: (tool: ToolName): Cell => facts[tool].kinds[kind] ?? "no",
  })),
  {
    label: "API without a table",
    says: "send a record, get it back enriched",
    explained: "universal-engine",
    cell: (tool) => facts[tool].api,
  },
  {
    label: "Rows per table",
    explained: "row-limits",
    cell: (tool) => {
      const { rows } = facts[tool];
      return rows === undefined
        ? { said: "No tables", size: 0 }
        : rows === "unlimited"
          ? { said: "Unlimited", size: Infinity }
          : { said: fmt(rows), size: rows };
    },
  },
];

/* Bills are printed in whole dollars and compared as printed, so a saving
   is always the difference of two numbers the card shows. */
const dollars = (quote: Quoted) =>
  quote.total === undefined ? undefined : Math.round(quote.total);

/** A bill in a word or a number, as it stands at a bar's end. */
const bill = (quote: Quoted) => {
  const amount = dollars(quote);
  return amount === undefined ? "On request" : amount ? usd(amount) : "Free";
};

/** The large line of the first card, and the few words under it. */
function verdict(
  from: Quoted,
  to: Quoted,
): { figure: string; words: string; bright?: boolean } {
  const unpriced = [from, to].filter((quote) => quote.total === undefined);
  if (unpriced.length)
    return {
      figure: "On request",
      words: `${unpriced.map((quote) => quote.tool).join(" and ")} ${
        unpriced.length > 1 ? "publish" : "publishes"
      } no price for this list`,
    };
  const saved = dollars(from)! - dollars(to)!;
  if (saved > 0)
    return {
      figure: usd(saved),
      words: `saved a month with ${to.tool} instead of ${from.tool}`,
      // Colour is pipe0's on this site: its saving is the bright one.
      bright: to.tool === "pipe0",
    };
  if (saved < 0)
    return {
      figure: usd(-saved),
      words: `more a month with ${to.tool} instead of ${from.tool}`,
    };
  return dollars(to)
    ? { figure: "$0", words: "difference a month" }
    : { figure: "Free", words: "on both for this list" };
}

/* The pieces move on a spring: whatever is put, held or let go overshoots
   a little and settles. */
const spring = { type: "spring", stiffness: 520, damping: 20 } as const;
const pop = { scale: 0.5, opacity: 0 };
const held = { scale: 1.1, rotate: -4, opacity: 1 };
/* A pressed tool waits a little above the others, clear of its neighbours. */
const chosen = { scale: 1.05, rotate: -4, y: -4, opacity: 1 };
/* The tools lie loosely, each at a slight angle of its own. */
const tilts = [-2, 1.5, -1.5, 2, -1, 1.5];

export function ClayAlternatives() {
  const [pair, setPair] = useState<[ToolName, ToolName]>(["Clay", "pipe0"]);
  const [step, setStep] = useState(STEPS.indexOf(2_000));
  const [email, setEmail] = useState(true);
  const [mobile, setMobile] = useState(true);
  /* A tool that was pressed and waits for a name to be pressed. */
  const [picked, setPicked] = useState<ToolName>();
  /* While a tool is dragged: the name it is over, if any. */
  const [drag, setDrag] = useState<{ over?: number }>();
  /* Whether a tool has been put yet: from then on tools arrive with a pop. */
  const [played, setPlayed] = useState(false);
  /* With motion turned down a tool is put and held without the flourish. */
  const still = useReducedMotion();
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const bench = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const sliderId = useId();
  const needsId = useId();
  const used = useRef(false);

  const job: Job = { contacts: STEPS[step], email, mobile, crm: false };
  const all = quotes(job);
  const [from, to] = pair.map(
    (tool) => all.find((quote) => quote.tool === tool)!,
  );
  const tools = all.map((quote) => quote.tool);
  const waiting = tools.filter((tool) => !pair.includes(tool));
  /** A tool where it lies: at its own slight angle. */
  const lying = (tool: ToolName) => ({
    scale: 1,
    y: 0,
    opacity: 1,
    rotate: tilts[tools.indexOf(tool)],
  });
  const { figure, words, bright } = verdict(from, to);
  const longest = Math.max(dollars(from) ?? 0, dollars(to) ?? 0);
  const shown = rows.filter(
    (row) => !row.optional || pair.some((tool) => row.cell(tool) !== "no"),
  );

  /* Once, when the tools first stand in view, they wiggle one after the
     other, and the two names answer with a small bounce: these go there. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tray = bench.current;
    if (!tray) return;
    let timer: number | undefined;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        timer = window.setTimeout(() => {
          const tools = [...tray.querySelectorAll("button")];
          tools.forEach((tool, nth) =>
            tool.animate(
              [
                { transform: "none" },
                { transform: "translateY(-6px) rotate(-9deg)", offset: 0.25 },
                { transform: "translateY(0) rotate(7deg)", offset: 0.5 },
                { transform: "rotate(-3deg)", offset: 0.75 },
                { transform: "none" },
              ],
              {
                duration: 650,
                delay: nth * 90,
                easing: "ease-in-out",
                // On top of the angle the tool lies at.
                composite: "add",
              },
            ),
          );
          names.current.forEach((name, side) =>
            name?.animate(
              [
                { transform: "none" },
                { transform: "scale(1.08)" },
                { transform: "none" },
              ],
              {
                duration: 420,
                delay: tools.length * 90 + 380 + side * 130,
                easing: "ease-in-out",
              },
            ),
          );
        }, 500);
      },
      { threshold: 1 },
    );
    seen.observe(tray);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, []);

  /* Said once a visit: that the calculator was used, and for what. */
  function change(next: Record<string, unknown>) {
    if (used.current) return;
    used.current = true;
    track("clay_alternatives_used", {
      contacts: job.contacts,
      email,
      mobile,
      from: pair[0],
      to: pair[1],
      ...next,
    });
  }

  function put(side: number, tool: ToolName) {
    const next: [ToolName, ToolName] = side ? [pair[0], tool] : [tool, pair[1]];
    setPair(next);
    setPicked(undefined);
    setPlayed(true);
    change({ from: next[0], to: next[1] });
  }

  /** The name under the pointer, with some room around it. */
  function nameAt(event: MouseEvent | TouchEvent | PointerEvent) {
    const at = "clientX" in event ? event : event.changedTouches[0];
    if (!at) return undefined;
    const reach = 14;
    const side = names.current.findIndex((name) => {
      const box = name?.getBoundingClientRect();
      return (
        box &&
        at.clientX >= box.left - reach &&
        at.clientX <= box.right + reach &&
        at.clientY >= box.top - reach &&
        at.clientY <= box.bottom + reach
      );
    });
    return side < 0 ? undefined : side;
  }

  return (
    <Editor
      input={
        <>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={sliderId} className={controlLabel}>
              Contacts a month
            </label>
            <output htmlFor={sliderId} className={type.heading}>
              {fmt(job.contacts)}
            </output>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={STEPS.length - 1}
            step={1}
            value={step}
            onChange={(event) => {
              const next = Number(event.target.value);
              setStep(next);
              change({ contacts: STEPS[next] });
            }}
            aria-valuetext={`${fmt(job.contacts)} contacts`}
            className="w-full accent-[var(--primary)]"
          />
        </>
      }
      stage={
        <div className="@container w-full max-w-[880px]">
          <div className="grid gap-4">
            <div className={cn(card, "px-6 py-8 sm:px-10 sm:py-10")}>
              {/* The sentence. Its two names are where a tool is put. */}
              <p
                className={cn(
                  type.title,
                  "flex flex-wrap items-center gap-x-[0.3em] gap-y-2",
                )}
              >
                Compare
                {pair.map((tool, side) => (
                  <span key={side} className="contents">
                    {side === 1 && "to"}
                    <Button
                      ref={(name) => {
                        names.current[side] = name;
                      }}
                      variant="ghost"
                      onClick={() => picked && put(side, picked)}
                      aria-label={
                        picked
                          ? `Put ${picked} in place of ${tool}`
                          : `${tool}. Drag a tool here to replace it.`
                      }
                      className={cn(
                        "h-auto rounded-full border border-dashed px-[0.55em] py-[0.14em] text-[length:inherit] text-foreground transition-[color,background-color,border-color,scale] duration-200",
                        // A name is a place to drop a tool, and looks it
                        // before anything is touched: the accent, faintly.
                        // It opens a little for a tool held over it.
                        drag?.over === side
                          ? "scale-105 border-primary bg-primary/15 hover:bg-primary/15"
                          : drag || picked
                            ? "border-primary bg-primary/5 hover:bg-primary/10"
                            : "cursor-default border-primary/40 bg-primary/5 hover:bg-primary/5",
                      )}
                    >
                      <motion.span
                        key={tool}
                        initial={
                          played && !still ? { ...pop, rotate: -8 } : false
                        }
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        transition={spring}
                        className="flex items-center gap-[0.3em]"
                      >
                        <Mark tool={tool} size="0.8em" />
                        {tool}
                      </motion.span>
                    </Button>
                  </span>
                ))}
              </p>

              {/* The tools that lie ready, and after the last one how to
                  play. */}
              <div
                ref={bench}
                role="group"
                aria-label="Tools to compare"
                className="mt-5 flex flex-wrap items-center gap-2.5"
              >
                {waiting.map((tool) => (
                  <Button
                    key={tool}
                    asChild
                    variant="ctaOutline"
                    size="lg"
                    className={cn(
                      // Opaque, where the outline button is see-through: a
                      // tool held over a name must not show it through.
                      "relative cursor-grab gap-2 rounded-full bg-white! px-4 text-[16px] active:cursor-grabbing",
                      // The button's own shadow stands where a ring would.
                      picked === tool &&
                        "z-10 outline-2 outline-offset-2 outline-primary outline-solid",
                    )}
                  >
                    <motion.button
                      type="button"
                      drag
                      dragSnapToOrigin
                      dragMomentum={false}
                      // Let go beside a name, it bounces back to its place.
                      dragTransition={{ bounceStiffness: 480, bounceDamping: 18 }}
                      whileHover={
                        still ? undefined : { rotate: 0, y: -2, scale: 1.05 }
                      }
                      // Always given: with it motion makes the button
                      // focusable, and the server cannot know `still`.
                      whileTap={still ? {} : { scale: 0.97 }}
                      whileDrag={still ? { zIndex: 20 } : { ...held, zIndex: 20 }}
                      initial={played && !still ? pop : false}
                      animate={picked === tool && !still ? chosen : lying(tool)}
                      transition={spring}
                      onPointerDown={() => {
                        dragged.current = false;
                      }}
                      onDragStart={() => {
                        dragged.current = true;
                        setPicked(undefined);
                        setDrag({});
                      }}
                      onDrag={(event) => {
                        const over = nameAt(event);
                        setDrag((was) => (was?.over === over ? was : { over }));
                      }}
                      onDragEnd={(event) => {
                        const side = nameAt(event);
                        setDrag(undefined);
                        if (side !== undefined) put(side, tool);
                        // The click that ends a drag comes before this.
                        setTimeout(() => {
                          dragged.current = false;
                        });
                      }}
                      onClick={() => {
                        // The click that ends a drag picks nothing.
                        if (dragged.current) return;
                        setPicked(picked === tool ? undefined : tool);
                      }}
                      aria-pressed={picked === tool}
                      // A finger that starts on a tool drags it, not the page.
                      style={{ touchAction: "none" }}
                    >
                      <Mark tool={tool} size={20} />
                      {tool}
                    </motion.button>
                  </Button>
                ))}
                <p
                  className={cn(
                    type.small,
                    "flex -rotate-2 items-end gap-1 pl-1.5 font-medium whitespace-nowrap text-foreground",
                  )}
                >
                  <Arrow />
                  <span aria-live="polite" className="self-center">
                    {picked
                      ? `Now press ${pair[0]} or ${pair[1]}`
                      : "Drag to compare"}
                  </span>
                </p>
              </div>

              <p
                aria-live="polite"
                aria-atomic
                className="mt-12 flex flex-col gap-2.5"
              >
                {/* A new pair brings its number up from below. */}
                <motion.span
                  key={pair.join()}
                  initial={played && !still ? { y: 12, opacity: 0 } : false}
                  animate={{ y: 0, opacity: 1 }}
                  transition={spring}
                  className={cn(
                    "text-[40px] font-medium leading-none tracking-[-0.04em] sm:text-[56px]",
                    bright ? "text-primary" : "text-foreground",
                  )}
                >
                  {figure}
                </motion.span>
                <span className={type.lede}>{words}</span>
              </p>

              {/* A tool's name and its bill as a bar: side by side, and on
                  a narrow stage the bar under the name, at full width. */}
              <div className="mt-8 flex flex-col gap-4 @md:gap-3.5">
                {[from, to].map((quote, side) => (
                  <div
                    key={side}
                    className="grid items-center gap-x-5 gap-y-2 text-[16px] @md:grid-cols-[7rem_minmax(0,1fr)]"
                  >
                    <ToolLabel tool={quote.tool} />
                    <span className="min-w-0">
                      {quote.total === undefined ? (
                        // No bill: no bar, and the words in its place.
                        <span className="text-muted-foreground">
                          {bill(quote)}
                        </span>
                      ) : (
                        <ToolBar
                          share={longest ? dollars(quote)! / longest : 0}
                          // Tabular figures set a thousands comma as wide
                          // as a digit; a number that stands alone needs
                          // none.
                          said={
                            <span className="normal-nums">{bill(quote)}</span>
                          }
                          ours={quote.tool === "pipe0"}
                          flat
                        />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* What else is different: a row for each point, a tick or a
                dash for each tool. On a narrow stage the two answers stand
                under the point, each behind its tool's mark, and on the
                narrowest one under the other. */}
            <div
              role="table"
              aria-label={`${pair[0]} and ${pair[1]}, point by point`}
              className={cn(card, "px-6 py-3 sm:px-10 sm:py-4")}
            >
              <div
                role="row"
                className="hidden grid-cols-[minmax(0,1fr)_7.5rem_7.5rem] items-center gap-x-4 border-b border-[var(--rule)] py-4 text-[16px] @md:grid"
              >
                <span role="columnheader" aria-label="Compared on" />
                {pair.map((tool, side) => (
                  <span
                    key={side}
                    role="columnheader"
                    className="flex justify-center"
                  >
                    <ToolLabel tool={tool} />
                  </span>
                ))}
              </div>
              <div role="rowgroup" className="divide-y divide-[var(--rule)]">
                {shown.map((row) => (
                  <div
                    key={row.label}
                    role="row"
                    className="grid grid-cols-2 items-center gap-x-4 gap-y-2.5 py-5 text-[16px] @max-[17rem]:grid-cols-1 @md:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem]"
                  >
                    <span
                      role="rowheader"
                      className="col-span-2 flex flex-wrap items-baseline gap-x-2.5 @max-[17rem]:col-span-1 @md:col-span-1"
                    >
                      <TextLink
                        to="/blog/$slug"
                        params={{ slug: "clay-alternatives" }}
                        hash={row.explained}
                        className="font-medium text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-current"
                      >
                        {row.label}
                      </TextLink>
                      {row.says && (
                        <span className={type.small}>{row.says}</span>
                      )}
                    </span>
                    {pair.map((tool, side) => {
                      const cell = row.cell(tool);
                      const other = row.cell(pair[1 - side]);
                      return (
                        <span
                          key={side}
                          role="cell"
                          className="flex min-h-7 items-center gap-2.5 @md:justify-center"
                        >
                          <span className="shrink-0 @md:hidden">
                            <Mark tool={tool} size={18} />
                          </span>
                          <span className="sr-only">{tool}: </span>
                          {typeof cell === "string" ? (
                            <Tick state={cell} />
                          ) : (
                            <span
                              className={cn(
                                "whitespace-nowrap",
                                // The smaller of two is the grey one.
                                typeof other !== "string" &&
                                  cell.size < other.size
                                  ? "text-muted-foreground"
                                  : "font-medium text-foreground",
                              )}
                            >
                              {cell.said}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <span id={needsId} className={controlLabel}>
          Your list needs
        </span>
        <div
          role="group"
          aria-labelledby={needsId}
          className="flex flex-col gap-2.5"
        >
          <Check
            checked={email}
            onChange={(on) => {
              setEmail(on);
              // A list with nothing to find has no bill: one stays on.
              if (!on) setMobile(true);
              change({ email: on });
            }}
          >
            Work emails
          </Check>
          <Check
            checked={mobile}
            onChange={(on) => {
              setMobile(on);
              if (!on) setEmail(true);
              change({ mobile: on });
            }}
          >
            Mobile numbers
          </Check>
        </div>
      </div>
    </Editor>
  );
}

/** The arrow of the note, drawn by hand: from its words up to the names. */
function Arrow() {
  return (
    <svg
      viewBox="0 0 34 34"
      aria-hidden
      className="size-8.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M32 21c-8 9-22 7-24-16" />
      <path d="M4.400 12.400 8 5l4.800 5.800" />
    </svg>
  );
}

function Check({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  children: string;
}) {
  return (
    <label
      className={cn(
        type.small,
        "flex cursor-pointer items-center gap-2.5 text-foreground",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-[var(--primary)]"
      />
      {children}
    </label>
  );
}
