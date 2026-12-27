import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createContext, useContext, useId, useRef, type ReactNode } from "react";
import {
  caption,
  clamp01,
  BEAT,
  ease,
  span,
  takeTurns,
  usePlayOnce,
} from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * The three drawings of the homepage's point of view: why an agent is slow
 * with a table-based tool, why it is slow with a router, and what pipe0 does
 * instead.
 *
 * They say what the figures on /mcp say (features/mcp-page/figures.tsx),
 * in the homepage's own things instead of on blueprint paper. Florian,
 * 2026-12-14: those were noisy here, and not of a piece with the rest of
 * the page. So there is no paper, no grid, no hatching and no face. A
 * drawing is a few moulded pieces on the white of its card, like parts of
 * one toy: a tray the agent lives in, keys that stand up and can be pressed
 * (`Tray`, `Key`), and one marble, the agent, going its way along a
 * hairline.
 *
 * What the pieces carry is the reader's own work: people, and their email,
 * phone number and website. They are few and large. For a day (2026-12-27)
 * there were six rows with names, checks and highlights, a crowd in the
 * agent's tray and a face on the ball; Florian: "you're trying to fix issues
 * here by designing more, which leads to a worse result".
 *
 * There is no word on them. "Agent", "Table", "Contract" and "Data" stood
 * beside the pieces until 2026-12-27 (Florian: "unnecessary bloat"); the
 * card's text says what is what.
 *
 * The way is the argument. To a table it is a fan: one trip for every row.
 * To a router it is a star: one errand for every tool, and what comes back
 * fits nothing. With pipe0 it is one short straight line to the contract,
 * and the same table fills without the agent going there. That shape is
 * still on the card when the drawing has stopped, with the agent at home
 * in every one of them, so the three can be compared as pictures.
 *
 * Grey is what the others are made of and lavender what pipe0 is made of,
 * the plastic of the pictures above. (For a few hours on 2026-12-26 pipe0's
 * parts were filled with the pictures' liquid; Florian: the "multicolored
 * thing doesn't lend itself super well in these illustrations".) Each plays
 * once, when it reaches the middle of
 * the screen, and then stands still (`usePlayOnce`); the two slow ones
 * take their time on purpose, and pipe0's is over in a third of it.
 *
 * Where the cards stand side by side the three reach the middle of the
 * screen together. There they start a beat apart, in reading order, and
 * then run at the same time (`turn`). Florian, 2026-12-14, of all three
 * starting in one moment: "it's a lot happening at once for the user."
 * And of one playing after the other had ended, which was tried the same
 * day: "very, very sequential, and the user's probably done reading
 * before any of them run [...] They can run at the same time". Stacked,
 * on a phone, each plays when the page reaches it: "On mobile it's fine."
 */

/** From `lg`, where figure-tile.tsx puts two cards in a row. A beat apart:
 *  the first marble is at the far end of its first trip when the next one
 *  leaves home. */
const turn = takeTurns<object>({ media: "(min-width: 64rem)", hold: BEAT });

/* The kit below (the colours, the ways, `Tile`, `Stage`) is also
   what the product pages' drawings are made of (features/signals-page,
   crm-page and workflows-page), so every drawing on a white card is of one
   piece with these three. */

export type Pt = [x: number, y: number];
export type Drawn = { progress: MotionValue<number> };

export const INK = "#1c2333";
/** A tile: something that is there, in the page's paper on a white card. */
export const TILE = "var(--paper)";
/** Something a tool has touched, and the others' lines. */
export const TOUCHED = "var(--rule-strong)";
export const LINE = "var(--mark-text-large)";
export const INDIGO = "var(--primary)";
/** When the marble sets out, and when it is back or has arrived. */
export const FROM = 0.05;
export const TO = 0.95;

/* ---- Ways ---------------------------------------------------------------- */

/** A way from `a` to `b` that leaves level and arrives level, like a cable
 *  from one socket to another. */
export function sway(a: Pt, b: Pt) {
  const mid = (a[0] + b[0]) / 2;
  const c1: Pt = [mid, a[1]];
  const c2: Pt = [mid, b[1]];
  return {
    d: `M${a[0]} ${a[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`,
    at(t: number): Pt {
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [
        k[0] * a[0] + k[1] * c1[0] + k[2] * c2[0] + k[3] * b[0],
        k[0] * a[1] + k[1] * c1[1] + k[2] * c2[1] + k[3] * b[1],
      ];
    },
  };
}
export type Way = ReturnType<typeof sway>;

/* A trip: out, a moment there, and home again. */
const OUT = 0.4;
const BACK = 0.6;

/** Which trip the run is on at `p`, of `count`, and how far through it. */
function trip(p: number, count: number) {
  const run = span(p, FROM, TO) * count;
  const index = Math.min(count - 1, Math.floor(run));
  return { index, u: clamp01(run - index) };
}
/** How far along its way the marble is, `u` of the way through a trip. */
const reach = (u: number) =>
  u < OUT ? ease(u / OUT) : u < BACK ? 1 : 1 - ease((u - BACK) / (1 - BACK));
/** When trip `i` of `count` gets there, and when it is home, as points of
 *  the run. */
export const there = (i: number, count: number) =>
  FROM + ((i + OUT) / count) * (TO - FROM);
export const home = (i: number, count: number) =>
  FROM + ((i + 1) / count) * (TO - FROM);

/** The marble on its rounds: out along one way after another and home.
 *  Where it is at `p`. */
const rounds = (ways: Way[]) => (p: number) => {
  const { index, u } = trip(p, ways.length);
  return ways[index].at(reach(u));
};

/** A way, drawn as the marble first goes along it. It stays. */
export function Trace({
  progress,
  way,
  i,
  count,
}: Drawn & { way: Way; i: number; count: number }) {
  const drawn = useTransform(progress, (p) => {
    const { index, u } = trip(p, count);
    return index > i ? 1 : index < i ? 0 : Math.min(1, reach(Math.min(u, OUT)));
  });
  return <Drawing d={way.d} drawn={drawn} stroke={LINE} />;
}

/** A hairline that is drawn as far as `drawn`. Its weight is in the
 *  picture's units, not fixed on screen: a path that keeps its weight
 *  (non-scaling-stroke) has its dashes measured on screen too, and then a
 *  line drawn "to the end" stops a tenth short of it on a desktop. */
export function Drawing({
  d,
  drawn,
  stroke,
}: {
  d: string;
  drawn: MotionValue<number>;
  stroke: string;
}) {
  // A path of no length still shows its round cap as a dot.
  const seen = useTransform(drawn, (v) => (v > 0.002 ? 1 : 0));
  return (
    <motion.path
      d={d}
      stroke={stroke}
      strokeWidth={1.15}
      strokeLinecap="round"
      style={{ pathLength: drawn, opacity: seen }}
    />
  );
}

/* ---- Parts --------------------------------------------------------------- */

/** The agent, as a drawing's `Stage` is told about it: where it sits, how
 *  large it is, and where it is at each point of the run. */
export type Ball = { seat: Pt; size?: number; at?: (p: number) => Pt };

/**
 * One ball of the pale plastic the page's pictures are cast in (a render,
 * assets/illustrations/scenes_fal.md, "The ball"). It was a coral marble
 * until 2026-12-14; Florian: not red.
 *
 * It is not part of the <svg>. It lies over it as an element of its own,
 * which the graphics chip moves: inside, every step redrew the whole
 * drawing, and a picture in an <svg> steps from pixel to pixel instead of
 * gliding (Florian, 2026-12-27: it "looks very laggy"). It moves only when
 * it goes somewhere, and never bobs in place. It is placed by CSS and moved
 * from there, so the server's page has it in the right spot.
 */
function Marble({
  progress,
  w,
  h,
  seat,
  size = 22,
  at,
}: Drawn & Ball & { w: number; h: number }) {
  const gone = (p: number, axis: 0 | 1) =>
    `${at ? ((at(p)[axis] - seat[axis]) / size) * 100 : 0}%`;
  const x = useTransform(progress, (p) => gone(p, 0));
  const y = useTransform(progress, (p) => gone(p, 1));
  return (
    <motion.div
      className="absolute aspect-square will-change-transform"
      style={{
        left: `${((seat[0] - size / 2) / w) * 100}%`,
        top: `${((seat[1] - size / 2) / h) * 100}%`,
        width: `${(size / w) * 100}%`,
        x,
        y,
      }}
    >
      <svg viewBox="-11 -11 22 22" className="block size-full overflow-visible">
        <ellipse cx="2.5" cy="11" rx="10" ry="3.2" fill="#1c2466" opacity="0.12" />
        <image
          href="/media/website/illustrations/ball-pale.webp"
          x={-11}
          y={-11}
          width={22}
          height={22}
        />
      </svg>
    </motion.div>
  );
}

export function Tile({
  x,
  y,
  w,
  h = w,
  r = 18,
  fill = TILE,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  r?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
}

/** The three plastics a piece can be of: its face, lit from above, the side
 *  it stands on, and the light along its upper edge. */
const plastics = {
  grey: { face: ["#fbfcfe", "#e4e7f0"], side: "#c9cedd" },
  worn: { face: ["#e6e8f0", "#d0d4e1"], side: "#aeb4c7" },
  lavender: { face: ["#f1eeff", "#c9c0f8"], side: "#9d8fe2" },
} as const;
type Plastic = keyof typeof plastics;

const Kit = createContext("");
const usePlastic = (of: Plastic | "tray") => `url(#${useContext(Kit)}-${of})`;

function Plastics({ id }: { id: string }) {
  return (
    <defs>
      {(Object.keys(plastics) as Plastic[]).map((of) => (
        <linearGradient key={of} id={`${id}-${of}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={plastics[of].face[0]} />
          <stop offset="1" stopColor={plastics[of].face[1]} />
        </linearGradient>
      ))}
      <linearGradient id={`${id}-tray`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e3e6f0" />
        <stop offset="0.22" stopColor="#eff1f7" />
        <stop offset="1" stopColor="#f5f6fa" />
      </linearGradient>
    </defs>
  );
}

/** How far a key stands up from the card. */
const TALL = 3.5;

/** A piece that stands up. `down` is how far it is pressed, 0 to 1. */
function Key({
  x,
  y,
  w,
  h = w,
  r = 7,
  of = "grey",
  down,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  r?: number;
  of?: Plastic;
  down?: MotionValue<number>;
  /** What is moulded into its face, and goes down with it. */
  children?: ReactNode;
}) {
  const up = useMotionValue(0);
  const sink = useTransform(down ?? up, (t) => t * (TALL - 0.8));
  const face = usePlastic(of);
  return (
    <>
      <rect x={x} y={y + TALL} width={w} height={h} rx={r} fill={plastics[of].side} />
      <motion.g style={{ y: sink }}>
        <rect x={x} y={y} width={w} height={h} rx={r} fill={face} />
        {/* The light: a line along the upper edge. */}
        <path
          d={`M${x + r} ${y + 1}H${x + w - r}`}
          stroke="#fff"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {children}
      </motion.g>
    </>
  );
}

/** A hollow: where the agent is at home, and what a tool's piece lies in. */
function Tray({
  x,
  y,
  w,
  r = 18,
}: {
  x: number;
  y: number;
  w: number;
  r?: number;
}) {
  return (
    <rect
      x={x + 0.5}
      y={y + 0.5}
      width={w - 1}
      height={w - 1}
      rx={r}
      fill={usePlastic("tray")}
      stroke="#dfe2ec"
      strokeWidth="1"
    />
  );
}

/** The pieces of the strip, in its order: the four people, then what is
 *  known about them. */
const pieces = ["quiff", "curls", "bun", "beanie", "email", "phone", "globe"] as const;
type Piece = (typeof pieces)[number];
const people = pieces.slice(0, 4);

/** A person or an icon, cast in one piece from the plastic of the page's
 *  pictures (assets/illustrations/cast): one colour, and a face that is
 *  only pressed into it. Florian, 2026-12-27, of people with dark hair and
 *  painted eyes: "you now came up with your own new full illustration
 *  style"; avatars and icons are "cast from the same material". `x` is its
 *  middle and `y` its foot. */
function Cast({
  of,
  x,
  y,
  size,
  grey,
}: {
  of: Piece;
  x: number;
  y: number;
  size: number;
  grey?: boolean;
}) {
  return (
    <svg x={x - size / 2} y={y - size} width={size} height={size} viewBox="0 0 192 192">
      <image
        href={`/media/website/illustrations/cast${grey ? "-grey" : ""}.webp`}
        x={-192 * pieces.indexOf(of)}
        width={192 * pieces.length}
        height={192}
      />
    </svg>
  );
}

/** What a row holds: a person, and a line for what is known about them. No
 *  two lines are as long as each other. */
const known = [92, 64, 108, 78];
function Line({ i, row, fill }: { i: number; row: Row; fill: string }) {
  return (
    <rect
      x={row.x + 67}
      y={row.y + row.h / 2 - 3.5}
      width={known[i]}
      height="7"
      rx="3.5"
      fill={fill}
    />
  );
}

/** A drawing on its card: the picture, the few words on it in the page's
 *  own type, and what it shows for readers who do not see it. The picture
 *  has no margin of its own: its left edge is the left edge of the card's
 *  text, at every width, and the card gives it its room (`className`). */
export function Stage({
  w,
  h,
  seconds,
  shows,
  words = [],
  ball,
  className,
  children,
}: {
  w: number;
  h: number;
  seconds: number;
  shows: string;
  /** Each word and where its top left corner is, in the picture's units.
   *  A word that is said only for a part of the run names that part: when
   *  it comes and when it goes, as points of the run. A word that `ends`
   *  at x is set from its right edge, so it stays on a narrow card, where
   *  the words keep their size and the picture does not. */
  words?: [
    text: string,
    x: number,
    y: number,
    said?: [number, number] | null,
    ends?: boolean,
  ][];
  /** The agent, on its way over the drawing. */
  ball?: Ball;
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const progress = usePlayOnce(ref, seconds, true, turn);
  const id = useId();
  return (
    <figure ref={ref} className={className}>
      <figcaption className={caption}>{shows}</figcaption>
      <div aria-hidden className="relative">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          fill="none"
          className="block w-full overflow-visible"
        >
          <Plastics id={id} />
          <Kit.Provider value={id}>{children(progress)}</Kit.Provider>
        </svg>
        {ball && <Marble progress={progress} w={w} h={h} {...ball} />}
        {words.map(([text, x, y, said, ends]) => (
          <Word
            key={text}
            progress={progress}
            said={said ?? undefined}
            left={ends ? undefined : `${(x / w) * 100}%`}
            right={ends ? `${100 - (x / w) * 100}%` : undefined}
            top={`${(y / h) * 100}%`}
          >
            {text}
          </Word>
        ))}
      </div>
    </figure>
  );
}

/** A word on a drawing. One that is `said` for a part of the run is in
 *  ink while it is there: it is what the drawing says at that moment. */
function Word({
  progress,
  said,
  left,
  right,
  top,
  children,
}: Drawn & {
  said?: [number, number];
  left?: string;
  right?: string;
  top: string;
  children: string;
}) {
  const opacity = useTransform(progress, (p) =>
    said
      ? ease(span(p, said[0], said[0] + 0.03)) *
        (1 - ease(span(p, said[1], said[1] + 0.03)))
      : 1,
  );
  return (
    <motion.span
      className={cn(
        "absolute whitespace-nowrap text-[13px] font-medium leading-none",
        said ? "text-foreground" : "text-muted-foreground",
      )}
      style={{ left, right, top, opacity }}
    >
      {children}
    </motion.span>
  );
}

/* ---- Table-based tools --------------------------------------------------- */

/* The table stands apart from the agent. The agent goes over for a row and
   comes back, and goes over for the next. */

const SEAT: Pt = [42, 120];
/** How large the agent is in these three. */
const AGENT = 30;
/** The table: where its rows start, how large one is, and how many. */
const TABLE = { x: 236, w: 244, h: 42 };
type Row = typeof TABLE & { y: number };
const table = (top: number): Row[] =>
  Array.from({ length: 4 }, (_, i) => ({ ...TABLE, y: top + i * 53 }));
const rows = table(18);
const trips = rows.map((row) =>
  sway(SEAT, [row.x, row.y + row.h / 2]),
);

/** A row the agent goes to: pressed in when it gets there, and worn after. */
function Read({ progress, i, row }: Drawn & { i: number; row: Row }) {
  const from = there(i, rows.length);
  const down = useTransform(progress, (p) => {
    const t = span(p, from - 0.008, from + 0.05);
    return t < 0.3 ? ease(t / 0.3) : 1 - 0.55 * ease((t - 0.3) / 0.7);
  });
  const worn = useTransform(progress, (p) => ease(span(p, from, from + 0.025)));
  return (
    <>
      <Key {...row} r={11} down={down}>
        <Line i={i} row={row} fill="#d3d7e4" />
      </Key>
      <motion.g style={{ opacity: worn }}>
        <Key {...row} r={11} of="worn" down={down}>
          <Line i={i} row={row} fill="#a8aec4" />
        </Key>
      </motion.g>
      <Cast of={people[i]} x={row.x + 38} y={row.y + row.h - 2.5} size={37} grey />
    </>
  );
}

export function TableKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={240}
      seconds={7.5}
      className={className}
      ball={{ seat: SEAT, size: AGENT, at: rounds(trips) }}
      shows="A table stands apart from the agent. The agent goes over to it for one row and comes back, then goes over for the next, four trips for four people."
    >
      {(progress) => (
        <>
          {trips.map((way, i) => (
            <Trace key={i} progress={progress} way={way} i={i} count={trips.length} />
          ))}
          <Tray x={0} y={SEAT[1] - 42} w={84} />
          {rows.map((row, i) => (
            <Read key={i} progress={progress} i={i} row={row} />
          ))}
        </>
      )}
    </Stage>
  );
}

/* ---- Router-based tools (proxy-based until 2026-12-14) ------------------- */

/* Four tools around the agent, each with an answer of its own shape. The
   agent fetches them one at a time, and they lie in its context side by
   side, fitting nothing. */

const CENTRE: Pt = [240, 120];
/** A tool: where its tile is, and where the marble stops at it, which is
 *  the tile's own edge, so every way joins two things. */
const tools: { x: number; y: number; stop: Pt }[] = [
  { x: 0, y: 0, stop: [56, 28] },
  { x: 424, y: 0, stop: [424, 28] },
  { x: 424, y: 184, stop: [424, 212] },
  { x: 0, y: 184, stop: [56, 212] },
];
const errands = tools.map((tool) => sway(CENTRE, tool.stop));
/** Where each answer is dropped, around the agent, and how it lies. */
const put: [x: number, y: number, turn: number][] = [
  [-40, -34, -14],
  [38, -40, 17],
  [41, 32, -20],
  [-34, 41, 12],
];
/** What each tool is asked for: the four things a list needs. */
const asked = ["quiff", "email", "phone", "globe"] as const;

/** A tool's answer. The agent carries it home from the tool's tray, and it
 *  stays where it is dropped, crooked beside the others. */
function Answer({ progress, i }: Drawn & { i: number }) {
  const tool = tools[i];
  const away: Pt = [tool.x + 28, tool.y + 28];
  const [px, py, lies] = put[i];
  /** How far home it is. */
  const t = useTransform(progress, (p) => {
    const now = trip(p, tools.length);
    if (now.index !== i) return now.index > i ? 1 : 0;
    return 1 - (now.u < BACK ? 1 : reach(now.u));
  });
  const where = (k: number): Pt => {
    const [x, y] = errands[i].at(1 - k);
    return [
      x + (away[0] - tool.stop[0]) * (1 - k) + px * k,
      y + (away[1] - tool.stop[1]) * (1 - k) + py * k,
    ];
  };
  const x = useTransform(t, (k) => where(k)[0] - away[0]);
  const y = useTransform(t, (k) => where(k)[1] - away[1]);
  const rotate = useTransform(t, (k) => k * lies);
  return (
    <g transform={`translate(${away[0]} ${away[1]})`}>
      <motion.g style={{ x, y }}>
        {/* Round its own middle. By default it would be the middle of all
            that is drawn, and that is the whole strip the piece is cut from. */}
        <motion.g style={{ rotate, originX: "0px", originY: "0px", transformBox: "view-box" }}>
          <Cast of={asked[i]} x={0} y={i ? 16 : 18} size={i ? 32 : 37} grey />
        </motion.g>
      </motion.g>
    </g>
  );
}

export function RouterKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={240}
      seconds={7.5}
      className={className}
      ball={{ seat: CENTRE, size: AGENT, at: rounds(errands) }}
      shows="Four tools stand around the agent: one for the person, one for the email, one for the phone number and one for the website. The agent fetches the answers one at a time, and they lie about in its context without fitting together."
    >
      {(progress) => <Errands progress={progress} />}
    </Stage>
  );
}

function Errands({ progress }: Drawn) {
  return (
    <>
      {errands.map((way, i) => (
        <Trace
          key={i}
          progress={progress}
          way={way}
          i={i}
          count={errands.length}
        />
      ))}
      <Tray x={CENTRE[0] - 68} y={CENTRE[1] - 68} w={136} r={24} />
      {tools.map((tool, i) => (
        <Tray key={i} x={tool.x} y={tool.y} w={56} r={14} />
      ))}
      {tools.map((_, i) => (
        <Answer key={i} progress={progress} i={i} />
      ))}
    </>
  );
}

/* ---- pipe0 --------------------------------------------------------------- */

/* The same agent, the same table and the same people as in the first
   drawing, so the two can be told apart at a glance: there a fan of ways,
   here one. Over the table lies the contract, a short strip of keys, one
   for each thing to find. The agent goes to the strip once and comes home.
   The rows fill under it without the agent. */

const HOME: Pt = [42, 42];
const strip = asked.map((holds, c) => ({
  holds,
  x: TABLE.x + c * 63,
  y: 21,
  w: 55,
  h: 42,
}));
const data = table(86);
const once = sway(HOME, [TABLE.x, 42]);
/* The run: out, the cells are set, home, and the rows fill meanwhile. */
const GONE = 0.28;
const TURNS = 0.36;
const BACK_HOME = 0.6;
const FILLS = 0.46;
const errand = (p: number) =>
  once.at(p < TURNS ? ease(span(p, FROM, GONE)) : 1 - ease(span(p, TURNS, BACK_HOME)));

/** A key of the contract: grey and flat until it is set, then it comes up in
 *  lavender with what it asks for on it. */
function Set({ progress, c }: Drawn & { c: number }) {
  const at = GONE + c * 0.035;
  const { holds, ...cell } = strip[c];
  const set = useTransform(progress, (p) => ease(span(p, at, at + 0.05)));
  const down = useTransform(progress, (p) => 1 - ease(span(p, at, at + 0.08)));
  return (
    <>
      <Key {...cell} r={11} down={down} />
      <motion.g style={{ opacity: set }}>
        <Key {...cell} r={11} of="lavender" down={down}>
          <Cast
            of={holds}
            x={cell.x + cell.w / 2}
            y={cell.y + (c ? 36 : 38.5)}
            size={c ? 30 : 36}
          />
        </Key>
      </motion.g>
    </>
  );
}

/** A row of the data: empty, then the person and what is known about them
 *  are there. The same table, filled, with one trip instead of four. The
 *  row itself stays grey, so the contract is the one lavender piece. */
function Filled({ progress, i }: Drawn & { i: number }) {
  const row = data[i];
  const at = FILLS + i * 0.09;
  const seen = useTransform(progress, (p) => ease(span(p, at, at + 0.14)));
  return (
    <>
      <Key {...row} r={11}>
        <Line i={i} row={row} fill="#d9dce8" />
        <motion.g style={{ opacity: seen }}>
          <Line i={i} row={row} fill="#a99cf0" />
          <Cast of={people[i]} x={row.x + 38} y={row.y + row.h - 2.5} size={37} />
        </motion.g>
      </Key>
    </>
  );
}

export function ContractKind({ className }: { className?: string }) {
  return (
    <Stage
      w={480}
      h={291}
      seconds={3}
      className={className}
      ball={{ seat: HOME, size: AGENT, at: errand }}
      shows="The same agent and the same table of four people. Over the table lies a short strip of four keys, the contract: person, email, phone and website. The agent goes to the strip once and comes home, and the four rows fill by themselves. The agent never goes to the data."
    >
      {(progress) => <Once progress={progress} />}
    </Stage>
  );
}

function Once({ progress }: Drawn) {
  const drawn = useTransform(progress, (p) => ease(span(p, FROM, GONE)));
  return (
    <>
      <Drawing d={once.d} drawn={drawn} stroke={INDIGO} />
      <Tray x={0} y={HOME[1] - 42} w={84} />
      {strip.map((_, c) => (
        <Set key={c} progress={progress} c={c} />
      ))}
      {data.map((_, i) => (
        <Filled key={i} progress={progress} i={i} />
      ))}
    </>
  );
}
