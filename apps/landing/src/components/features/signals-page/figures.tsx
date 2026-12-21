import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import {
  ease,
  span,
  usePlayOnce,
} from "@/components/features/compare/blueprint";
import {
  PlasticIcon,
  type SignalIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { Tick, type } from "@/components/grid";
import {
  INDIGO,
  INK,
  LINE,
  Stage,
  Tile,
  TOUCHED,
  type Drawn,
  type Pt,
} from "@/components/landing/landing-kinds";
import { Face } from "@/components/landing/film-kit";
import { tag } from "@/components/landing/landing-well";
import { cn } from "@/lib/utils";

/**
 * The lists and drawings on /sales-signals.
 *
 * `Catalog` is every ready-made signal, by what is watched. It is an index
 * straight on the paper, as the homepage's kinds of data are: small
 * objects and names, nothing moving.
 *
 * `FixedMenu` and `OwnMenu` are the same menu of signals twice: a fixed
 * list leaves out the one a team wants, pipe0 switches it on.
 *
 * `Engine` is what a team builds around simple signals: columns from its
 * CRM, its database and its own question, every morning, and a priority.
 *
 * `Outreach` is the top account going out: its owner told in Slack, the
 * signal as the message's first line, the contact enrolled in a sequence.
 *
 * The tags are the hero film's (landing-well.tsx `tag`): a signal's kind
 * looks the same wherever the page shows one.
 */

/* ---- Ready-made signals -------------------------------------------------- */

/* Every one is a signal the catalog has ready-made (@pipe0/base 1.0.53,
   read 2026-12-21), under the thing you give pipe0 to watch. */
const groups: { label: string; items: [SignalIcon, string][] }[] = [
  {
    label: "People on your list",
    items: [
      ["job", "Job change"],
      ["title", "New title"],
      ["move", "Relocation"],
    ],
  },
  {
    label: "Companies on your list",
    items: [
      ["funding", "Funding round"],
      ["acquisition", "Acquisition"],
      ["news", "News mention"],
      ["headcount", "Headcount change"],
      ["hiring", "Hiring activity"],
    ],
  },
  {
    label: "Your own tools",
    items: [
      ["meeting", "Meeting booked"],
      ["reply", "Email reply"],
      ["inbox", "Incoming email"],
      ["webhook", "Any webhook"],
    ],
  },
  {
    label: "The open web",
    items: [
      ["mention", "Hacker News mention"],
      ["feed", "New post in any feed"],
    ],
  },
];

export function Catalog({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-8 gap-y-14 lg:grid-cols-4 lg:gap-x-12",
        className,
      )}
    >
      {groups.map((group) => (
        <section key={group.label}>
          <h3 className={type.small}>{group.label}</h3>
          <ul className="mt-6 space-y-6">
            {group.items.map(([icon, name]) => (
              <li key={name} className="flex items-center gap-3">
                <PlasticIcon name={icon} className="size-8" />
                <span className={cn(type.body, "font-medium text-foreground")}>
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---- Shared -------------------------------------------------------------- */

/** A thing that is there from `at` of the run on. */
function Shown({
  progress,
  at,
  children,
  className,
}: {
  progress: MotionValue<number>;
  at: number;
  children: ReactNode;
  className?: string;
}) {
  const opacity = useTransform(progress, (p) => ease(span(p, at, at + 0.12)));
  const y = useTransform(opacity, (v) => (1 - v) * 6);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/** A signal's kind, as the hero film's rows show it. */
function Kind({
  colour,
  children,
}: {
  colour: Parameters<typeof tag>[0];
  children: string;
}) {
  return (
    <span
      style={tag(colour)}
      className="inline-block whitespace-nowrap rounded-[7px] px-2.5 text-[13px] font-semibold leading-6"
    >
      {children}
    </span>
  );
}

/* ---- Why most signal tools fall short ------------------------------------ */

/* Two drawings that are the same menu, so the one difference reads at a
   glance: four ready-made signals switched on, and a fifth row with the
   signal a team actually wants, in plain words. On a fixed list that row
   stays dashed and the drawing says "Not on the list". In pipe0 the same
   row turns solid and its switch turns on in indigo: one change, once,
   so it does not repeat the hero's landing marks. */

const MENU_W = 480;
const MENU_H = 220;
const MENU_ROW = 46;
const MENU_ROWS = [
  "Job change",
  "Funding round",
  "Hiring",
  "News mention",
  "Hired a sales rep after a funding round",
];
const OWN = MENU_ROWS.length - 1;
const SWITCH = { w: 30, h: 17 };
const rowTop = (i: number) => i * MENU_ROW;
/** When the switches turn on, and when the fifth row is decided. */
const ON = (i: number) => 0.08 + i * 0.08;
const DECIDE = 0.58;

function Switch({
  progress,
  i,
  own,
}: Drawn & { i: number; own?: boolean }) {
  const at = i === OWN ? DECIDE : ON(i);
  const on = useTransform(progress, (p) => ease(span(p, at, at + 0.08)));
  const knob = useTransform(on, (t) => t * (SWITCH.w - SWITCH.h));
  const x = MENU_W - SWITCH.w;
  const y = rowTop(i) + (MENU_ROW - 10 - SWITCH.h) / 2;
  return (
    <g>
      <rect x={x} y={y} width={SWITCH.w} height={SWITCH.h} rx={SWITCH.h / 2} fill={TOUCHED} />
      <motion.rect
        x={x}
        y={y}
        width={SWITCH.w}
        height={SWITCH.h}
        rx={SWITCH.h / 2}
        fill={own ? INDIGO : INK}
        style={{ opacity: on }}
      />
      <motion.circle
        cx={x + SWITCH.h / 2}
        cy={y + SWITCH.h / 2}
        r={SWITCH.h / 2 - 2.5}
        fill="#fff"
        style={{ x: knob }}
      />
    </g>
  );
}

function MenuRows({ progress, own }: Drawn & { own: boolean }) {
  /* The fifth row: dashed while it is only wanted, solid once pipe0 has
     it. */
  const solid = useTransform(progress, (p) =>
    own ? ease(span(p, DECIDE - 0.06, DECIDE + 0.04)) : 0,
  );
  const y = rowTop(OWN);
  return (
    <>
      {MENU_ROWS.slice(0, OWN).map((_, i) => (
        <Tile key={i} x={0} y={rowTop(i)} w={MENU_W} h={MENU_ROW - 10} r={10} />
      ))}
      <rect
        x={0.75}
        y={y + 0.75}
        width={MENU_W - 1.5}
        height={MENU_ROW - 11.5}
        rx={10}
        fill="#fff"
        stroke={LINE}
        strokeWidth={1.4}
        strokeDasharray="3 5"
      />
      <motion.g style={{ opacity: solid }}>
        <Tile x={0} y={y} w={MENU_W} h={MENU_ROW - 10} r={10} />
      </motion.g>
      {MENU_ROWS.slice(0, OWN).map((_, i) => (
        <Switch key={i} progress={progress} i={i} />
      ))}
      {own && <Switch progress={progress} i={OWN} own />}
    </>
  );
}

function Menu({ className, own }: { className?: string; own: boolean }) {
  const words: [string, number, number, ([number, number] | null)?, boolean?][] =
    MENU_ROWS.map((name, i) => [name, 14, rowTop(i) + 12]);
  if (!own) words.push(["Not on the list", MENU_W - 14, rowTop(OWN) + 12, [DECIDE, 2], true]);
  return (
    <Stage
      w={MENU_W}
      h={MENU_H}
      seconds={3.4}
      className={className}
      words={words}
      shows={
        own
          ? "A menu of signals. Job change, funding round, hiring and news mention switch on. The fifth row, hired a sales rep after a funding round, turns solid and switches on in indigo."
          : "A menu of signals. Job change, funding round, hiring and news mention switch on. The fifth row, hired a sales rep after a funding round, stays dashed, and the drawing says: not on the list."
      }
    >
      {(progress) => <MenuRows progress={progress} own={own} />}
    </Stage>
  );
}

/** What a tool with a fixed list of signals offers. */
export function FixedMenu({ className }: { className?: string }) {
  return <Menu className={className} own={false} />;
}

/** What pipe0 offers: the same list, and the signal nobody sells. */
export function OwnMenu({ className }: { className?: string }) {
  return <Menu className={className} own />;
}

/* ---- A signal engine ----------------------------------------------------- */

/* Simple signals stay simple; a signal engine is what a team builds
   around them. Four accounts that each had a signal this week, and three
   columns the team added from its own systems: its CRM, its database,
   and a question it wrote. Every morning. The columns fill one after
   another, and the list puts the account worth a call today on top.

   Plays once in the middle of the screen, then rests. On a phone the
   added columns wrap under each account. */

type EngineRow = {
  company: string;
  face: number;
  signal: [string, Parameters<typeof tag>[0]];
  deal: string;
  seats: string;
  hiring: boolean;
  rank: number;
};
const engineRows: EngineRow[] = [
  { company: "Oakridge", face: 1, signal: ["Funding round", "indigo"], deal: "None", seats: "0", hiring: false, rank: 3 },
  { company: "Vireo", face: 2, signal: ["Job change", "coral"], deal: "Open, $18k", seats: "8", hiring: false, rank: 2 },
  { company: "Northwind", face: 5, signal: ["Funding round", "indigo"], deal: "Open, $40k", seats: "120", hiring: true, rank: 0 },
  { company: "Brightline", face: 3, signal: ["Hiring in sales", "yellow"], deal: "None", seats: "12", hiring: true, rank: 1 },
];
const RANKS = ["Call today", "This week", "Watch", "Watch"];
const added = [
  { label: "Open deal", logo: "/media/reviews/logos/salesforce.svg" },
  { label: "Paid seats", icon: "records" as const },
  { label: "Hiring in sales?", icon: "boolean" as const },
];

export function Engine({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = usePlayOnce(ref, 4.2);
  const [p, setP] = useState(0);
  useMotionValueEvent(progress, "change", setP);
  /* Each added column fills in turn, then the list sorts. */
  const fill = (c: number, r: number) => ease(span(p, 0.08 + c * 0.17 + r * 0.03, 0.2 + c * 0.17 + r * 0.03));
  const sorted = ease(span(p, 0.72, 0.92));
  const rowH = 84;
  return (
    <figure ref={ref} className={cn("relative", className)}>
      <figcaption className="sr-only">
        Four accounts that each had a signal this week, with three columns
        the team added: an open deal from Salesforce, paid seats from its own
        database, and whether the account is hiring in sales. They fill in
        every morning, and the list puts Northwind on top: a funding round,
        an open deal, 120 paid seats and hiring in sales. Call today.
      </figcaption>
      <div aria-hidden>
        <div className={cn(type.small, "mb-5 flex items-center gap-2")}>
          <PlasticIcon name="time" className="size-6" />
          Every morning
        </div>
        <div className="hidden grid-cols-[1.3fr_1.2fr_1fr_0.8fr_1fr_0.9fr] gap-4 border-b border-[var(--rule)] pb-3 sm:grid">
          <span className={type.small}>Account</span>
          <span className={type.small}>Signal</span>
          {added.map((col, c) => (
            <span
              key={col.label}
              className={cn(type.small, "flex items-center gap-1.5 text-primary")}
              style={{ opacity: ease(span(p, 0.04 + c * 0.17, 0.12 + c * 0.17)) }}
            >
              {col.logo ? (
                <img src={col.logo} alt="" className="h-3.5 w-auto" />
              ) : (
                <PlasticIcon name={col.icon!} className="size-5" />
              )}
              {col.label}
            </span>
          ))}
          <span className={type.small}>Priority</span>
        </div>
        <ol className="relative" style={{ height: rowH * engineRows.length }}>
          {engineRows.map((row, r) => {
            const top = (r + (row.rank - r) * sorted) * rowH;
            const done = fill(2, r);
            const rank = ease(span(p, 0.66 + r * 0.02, 0.74 + r * 0.02));
            return (
              <li
                key={row.company}
                className="absolute inset-x-0 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-[var(--rule)] sm:grid-cols-[1.3fr_1.2fr_1fr_0.8fr_1fr_0.9fr]"
                style={{
                  top,
                  height: rowH,
                  background:
                    row.rank === 0 ? `rgba(59,73,224,${0.05 * sorted})` : undefined,
                }}
              >
                <span className="flex items-center gap-3 pl-2">
                  <span className="relative size-8 shrink-0">
                    <Face index={row.face} x={0} y={0} size={32} radius={16} />
                  </span>
                  <span>
                    <span className={cn(type.body, "block font-semibold text-foreground")}>
                      {row.company}
                    </span>
                    {/* On a phone the signal and what the team added stand
                        under the name. */}
                    <span className="mt-0.5 block sm:hidden">
                      <Kind colour={row.signal[1]}>{row.signal[0]}</Kind>
                    </span>
                    <span
                      className="block text-[13px] text-primary sm:hidden"
                      style={{ opacity: fill(2, r) }}
                    >
                      {row.deal === "None"
                        ? "No deal"
                        : `Deal ${row.deal.replace("Open, ", "")}`}
                      {`, ${row.seats} seats`}
                      {row.hiring ? ", hiring" : ""}
                    </span>
                  </span>
                </span>
                <span className="max-sm:hidden">
                  <Kind colour={row.signal[1]}>{row.signal[0]}</Kind>
                </span>
                {[row.deal, row.seats, row.hiring ? "Yes" : "No"].map((v, c) => (
                  <span
                    key={c}
                    className={cn(type.body, "max-sm:hidden", v === "None" || v === "No" || v === "0" ? "text-muted-foreground" : "font-medium text-primary")}
                    style={{ opacity: fill(c, r) }}
                  >
                    {v}
                  </span>
                ))}
                <span
                  className={cn(type.body, row.rank === 0 ? "font-semibold text-foreground" : "text-muted-foreground")}
                  style={{ opacity: Math.min(done, rank) }}
                >
                  {RANKS[row.rank]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}

/* ---- From signal to outreach --------------------------------------------- */

/* The account the engine put on top, and what happens to it: its owner is
   told in Slack, the signal becomes the first line of the message, and
   the contact goes into a sequence in the team's sequencer. Only the
   first line is shown: it is the part the signal writes. Plays once. */

const FIRST_LINE =
  "Congrats on the Series B, Daniel. Saw you're hiring two account executives, so I thought this might be timely.";
const sequencers = [
  { name: "lemlist", logo: "/media/reviews/logos/lemlist.png" },
  { name: "Instantly", logo: "/media/reviews/logos/instantly.png" },
  { name: "Amplemarket", logo: "/media/reviews/logos/amplemarket.png" },
];

export function Outreach({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = usePlayOnce(ref, 4.4);
  const [p, setP] = useState(0);
  useMotionValueEvent(progress, "change", setP);
  const owner = ease(span(p, 0.06, 0.18));
  const typed = Math.round(FIRST_LINE.length * span(p, 0.24, 0.7));
  const enrolled = ease(span(p, 0.76, 0.88));
  return (
    <figure ref={ref} className={cn("relative", className)}>
      <figcaption className="sr-only">
        Northwind, with its signal: raised, then hiring sales. Its owner,
        Tom Albrecht, hears about it in Slack. The signal becomes the first line
        of the message to Daniel Reyes: congrats on the Series B, saw you
        are hiring two account executives. He is enrolled in a sequence in
        lemlist, Instantly or Amplemarket.
      </figcaption>
      <div aria-hidden className="space-y-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-[var(--rule)] pb-6">
          <span className="flex items-center gap-3">
            <span className="relative size-10 shrink-0">
              <Face index={5} x={0} y={0} size={40} radius={20} />
            </span>
            <span>
              <span className={cn(type.body, "block font-semibold text-foreground")}>
                Daniel Reyes
              </span>
              <span className={cn(type.small, "block")}>Northwind</span>
            </span>
          </span>
          <span
            className="rounded-[7px] bg-primary px-2.5 text-[13px] font-semibold leading-6 text-primary-foreground"
          >
            Raised, then hiring sales
          </span>
          <span
            className="flex items-center gap-2.5 sm:ml-auto"
            style={{ opacity: owner, transform: `translateY(${(1 - owner) * 6}px)` }}
          >
            <span className="relative size-8 shrink-0">
              <Face index={7} x={0} y={0} size={32} radius={16} />
            </span>
            <img src="/media/website/logos/slack-mark.png" alt="" className="size-4" />
            <span className={type.small}>
              <span className="font-medium text-foreground">Tom Albrecht</span>
              , its owner, hears about it in Slack
            </span>
          </span>
        </div>
        <div>
          <p className={type.small}>First line</p>
          <p
            className={cn(type.lede, "mt-3 min-h-[3.2em] text-pretty text-foreground")}
          >
            {FIRST_LINE.slice(0, typed)}
            {typed < FIRST_LINE.length && p > 0.2 && (
              <span className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] bg-primary" />
            )}
          </p>
        </div>
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-3"
          style={{ opacity: enrolled }}
        >
          <span className="flex items-center gap-2">
            <Tick state="yes" ours />
            <span className={cn(type.body, "font-semibold text-foreground")}>
              Enrolled in a sequence
            </span>
          </span>
          <span className="flex items-center gap-4">
            {sequencers.map((s) => (
              <span key={s.name} className={cn(type.small, "flex items-center gap-1.5")}>
                <img src={s.logo} alt="" className="size-5 rounded-[5px]" />
                {s.name}
              </span>
            ))}
          </span>
        </div>
      </div>
    </figure>
  );
}
