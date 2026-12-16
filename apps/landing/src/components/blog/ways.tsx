import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import {
  motion,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import type { WaysCode } from "@/components/blog/ways-request";
import { ease, span } from "@/components/features/compare/blueprint";
import { DynamicCodeBlock } from "@/components/features/docs/dynamic-code-block";
import { card } from "@/components/grid";
import { BLOB, MEDIA, POSE, type Pose } from "@/components/landing/film-kit";
import { cn } from "@/lib/utils";

/**
 * What a post's `<Ways>` shows behind its three tabs (blog/explainers.tsx):
 * the same rows in a sheet, in a conversation with an agent, and as the
 * request that asks for them.
 *
 * The sheet and the conversation are pictures of the product at a size a
 * post can show, in the manner of the site's films (landing/film-kit.tsx):
 * a white card on the muted ground, the films' helper at work in it. They
 * are drawn from the rows the post gives, so a post about any lookup gets
 * its own. Each plays once, the first time its tab is shown, and then it
 * is still.
 */

export type WaysTable = {
  /** A column with a `field` is sent with the request. One without is
   *  what pipe0 adds. */
  columns: { label: string; field?: string }[];
  rows: string[][];
};

/** What stands in front of a value: a profile's network, say. */
type MarkOf = (value: string) => ReactNode;

/* ---- Time, in seconds ------------------------------------------------------ */

/* The sheet: the new column opens, then the helper goes down it, a row at
   a time, and back up to where it sat. */
const OPENS = 0.5;
const OPEN = 0.6;
const FIRST = OPENS + OPEN + 0.1;
const HOP = 0.32;
const LOOK = 0.34;
const STEP = HOP + LOOK + 0.16;
const sheetSeconds = (rows: number) => FIRST + rows * STEP + HOP + 0.5;

/* The conversation: the answer arrives under the question, then its rows. */
const ANSWERS = 0.5;
const ROW_IN = 0.26;
const agentSeconds = (rows: number) => ANSWERS + 0.6 + rows * ROW_IN + 0.4;

export const waysSeconds = { sheet: sheetSeconds, agent: agentSeconds };

/* ---- The table --------------------------------------------------------------- */

const ROW = 60;
const HEAD = 44;
const cell = "flex h-full min-w-0 items-center gap-2.5 px-4 sm:px-5";
/* A wall drawn as a shadow: a column that is not open yet has no width,
   and a border would still be a line. */
const wall = "shadow-[inset_1px_0_0_var(--rule)]";

/** A value as a sheet shows it: an address without what every address
 *  starts with. */
const shown = (value: string) => value.replace(/^https?:\/\/(www\.)?/, "");

/** The clock of a view's one run, and how long the run is. */
type Run = { progress: MotionValue<number>; seconds: number };

/**
 * The rows, as pipe0's table: the columns the reader brings, then the ones
 * pipe0 adds. `open` is how far the added columns have opened, from 0 to
 * 1, and `foundAt` the second of the run at which a row's answer comes in.
 */
function Table({
  table,
  mark,
  open,
  run,
  foundAt,
}: {
  table: WaysTable;
  mark: MarkOf;
  open?: MotionValue<number>;
  run: Run;
  foundAt: (row: number) => number;
}) {
  const row = "flex border-b border-[var(--rule)] last:border-b-0";
  /* A column pipe0 adds takes its share of the width as it opens. */
  const grown = { flex: "calc(var(--open, 1) * 0.95) 1 0%" };
  const given = { flex: "1 1 0%" };
  return (
    <motion.div
      className="text-[16px] text-foreground"
      style={open && ({ "--open": open } as unknown as CSSProperties)}
    >
      <div
        className={cn(row, "bg-[var(--well)] text-[14px] text-muted-foreground")}
        style={{ height: HEAD }}
      >
        {table.columns.map((column, c) => (
          <div
            key={c}
            className={cn("min-w-0 overflow-hidden", c > 0 && wall)}
            style={column.field ? given : grown}
          >
            <span className={cn(cell, "whitespace-nowrap")}>
              <span className="truncate">{column.label}</span>
            </span>
          </div>
        ))}
      </div>
      {table.rows.map((values, r) => (
        <div key={r} className={row} style={{ height: ROW }}>
          {table.columns.map((column, c) => (
            <div
              key={c}
              className={cn("min-w-0 overflow-hidden", c > 0 && wall)}
              style={column.field ? given : grown}
            >
              {column.field ? (
                <span className={cell}>
                  {mark(values[c])}
                  <span className="truncate">{shown(values[c])}</span>
                </span>
              ) : (
                <Answer run={run} at={foundAt(r)}>
                  {shown(values[c])}
                </Answer>
              )}
            </div>
          ))}
        </div>
      ))}
    </motion.div>
  );
}

/** A cell pipe0 fills in: a bar while it is looked up, then what was
 *  found, from the second `at` of the run. */
function Answer({
  run: { progress, seconds },
  at,
  children,
}: {
  run: Run;
  at: number;
  children: ReactNode;
}) {
  const found = useTransform(progress, (p) =>
    ease(span(p * seconds, at, at + 0.3)),
  );
  const waiting = useTransform(found, (f) => 1 - f);
  const rise = useTransform(found, (f) => (1 - f) * 5);
  return (
    <span className={cn(cell, "relative whitespace-nowrap")}>
      <motion.span
        aria-hidden
        className="absolute h-2.5 w-[46%] max-w-[9rem] rounded-full bg-[var(--rule)]"
        style={{ opacity: waiting }}
      />
      <motion.span className="truncate" style={{ opacity: found, y: rise }}>
        {children}
      </motion.span>
    </span>
  );
}

/* ---- The helper ---------------------------------------------------------------- */

const HELPER = 46;
const HELPER_H = (HELPER * BLOB.h) / BLOB.w;

/* Where the helper stands, by its feet, down from the sheet's top edge:
   on the edge itself, and then in each row. */
const PERCH = 3;
const inRow = (r: number) => HEAD + (r + 1) * ROW - 7;

type Stop = { at: number; y: number };

/** The helper at a moment of the sheet's run: where its feet are, how far
 *  it is off the ground, how it is squashed, and what it does. */
function helperAt(t: number, stops: Stop[]) {
  let k = 0;
  stops.forEach((stop, i) => {
    if (t >= stop.at) k = i;
  });
  const to = stops[k];
  const from = stops[Math.max(0, k - 1)];
  const p = k === 0 ? 1 : Math.min(1, (t - to.at) / HOP);
  const far = Math.abs(to.y - from.y);
  const lift = p < 1 ? (9 + far * 0.12) * 4 * p * (1 - p) : 0;
  const since = t - (to.at + HOP);
  const settle =
    k > 0 && since >= 0 ? Math.exp(-since / 0.09) * Math.cos(since * 31) : 0;
  const air = p < 1 ? Math.sin(Math.PI * p) : 0;
  const sy = 1 + 0.06 * air - 0.1 * settle;
  const working = k > 0 && k < stops.length - 1 && p >= 1 && since < LOOK;
  const pose: Pose = working ? "look" : "idle";
  return {
    y: from.y + (to.y - from.y) * ease(p) - lift,
    sy,
    sx: 1 / Math.sqrt(sy),
    pose,
  };
}

/**
 * The films' helper, on the sheet's top edge. It hops into the new column,
 * looks each row up, and goes back to where it sat. Not on a phone, where
 * a column is too narrow to share.
 */
function Helper({
  progress,
  seconds,
  stops,
}: {
  progress: MotionValue<number>;
  seconds: number;
  stops: Stop[];
}) {
  const at = (p: number) => helperAt(p * seconds, stops);
  const y = useTransform(progress, (p) => at(p).y - HELPER_H);
  const scaleX = useTransform(progress, (p) => at(p).sx);
  const scaleY = useTransform(progress, (p) => at(p).sy);
  const pose = useTransform(
    progress,
    (p) => `${-POSE[at(p).pose] * HELPER}px 0px`,
  );
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute right-5 top-0 max-sm:hidden"
      style={{
        width: HELPER,
        height: HELPER_H,
        backgroundImage: `url(${MEDIA}/blob.webp)`,
        backgroundSize: `${HELPER * 7}px ${HELPER_H}px`,
        backgroundPosition: pose,
        transformOrigin: "50% 100%",
        y,
        scaleX,
        scaleY,
      }}
    />
  );
}

/* ---- The three views ------------------------------------------------------------ */

/* The ground a view stands on, and the widest its card gets. */
const stage = "flex items-center px-5 py-10 sm:min-h-[21rem] sm:px-12 sm:py-14";
const sheet = "relative mx-auto w-full min-w-0 max-w-[42rem]";

/** The rows in a sheet: the column pipe0 adds opens beside the ones the
 *  reader brought, and the helper fills it in. A search brings no rows of
 *  the reader's: its columns stand from the start and fill a row at a time. */
export function SheetView({
  table,
  mark,
  progress,
}: {
  table: WaysTable;
  mark: MarkOf;
  progress: MotionValue<number>;
}) {
  const seconds = sheetSeconds(table.rows.length);
  const open = useTransform(progress, (p) =>
    ease(span(p * seconds, OPENS, OPENS + OPEN)),
  );
  const stops: Stop[] = [
    { at: 0, y: PERCH },
    ...table.rows.map((_, r) => ({ at: FIRST + r * STEP, y: inRow(r) })),
    { at: FIRST + table.rows.length * STEP, y: PERCH },
  ];
  return (
    <div className={stage}>
      <div className={sheet}>
        <div className={cn(card, "overflow-hidden")}>
          <Table
            table={table}
            mark={mark}
            open={
              table.columns.some((column) => column.field) ? open : undefined
            }
            run={{ progress, seconds }}
            foundAt={(r) => FIRST + r * STEP + HOP + LOOK * 0.5}
          />
        </div>
        <Helper progress={progress} seconds={seconds} stops={stops} />
      </div>
    </div>
  );
}

/** The rows in a conversation: the question, and under it pipe0's table as
 *  the agent shows it, with the agents it runs in at the foot. */
export function AgentView({
  ask,
  table,
  mark,
  answers,
  agents,
  progress,
}: {
  ask: string;
  table: WaysTable;
  mark: MarkOf;
  /** Whose answer the table is: pipe0's mark. */
  answers: ReactNode;
  /** The agents pipe0 runs in, as a row of their marks. */
  agents: ReactNode;
  progress: MotionValue<number>;
}) {
  const seconds = agentSeconds(table.rows.length);
  const answer = useTransform(progress, (p) =>
    ease(span(p * seconds, ANSWERS, ANSWERS + 0.4)),
  );
  const rise = useTransform(answer, (a) => (1 - a) * 8);
  return (
    <div className={stage}>
      <div className={cn(sheet, "flex flex-col gap-5")}>
        <p className="!m-0 max-w-[85%] self-end rounded-[18px] border border-[var(--rule)] bg-white px-4 py-2.5 text-[16px] leading-snug text-foreground">
          {ask}
        </p>
        <motion.div
          className="flex flex-col gap-3"
          style={{ opacity: answer, y: rise }}
        >
          {answers}
          <div className={cn(card, "overflow-hidden")}>
          <Table
            table={table}
            mark={mark}
            run={{ progress, seconds }}
            foundAt={(r) => ANSWERS + 0.6 + r * ROW_IN}
          />
          </div>
        </motion.div>
        <div className="pt-1">{agents}</div>
      </div>
    </div>
  );
}

/** The request, in the languages the posts show. Code is text: it keeps
 *  the measure code has everywhere in a post. */
export function CodeView({ code }: { code: WaysCode[] }) {
  return (
    <div className={stage}>
      {/* The card is the views' own; the tabs inside it bring no second
          frame. */}
      <div className={cn(sheet, card, "overflow-hidden")}>
        <Tabs
          items={code.map(({ name }) => name)}
          defaultIndex={code.length - 1}
          className="!my-0 !rounded-none !border-0 bg-white"
        >
          {code.map(({ name, lang, code }) => (
            <Tab key={name} value={name}>
              <DynamicCodeBlock code={code} lang={lang} />
            </Tab>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
