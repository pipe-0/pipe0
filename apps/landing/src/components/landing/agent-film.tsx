import { Building2, Mail, Sparkles, User } from "lucide-react";
import {
  memo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  BLOB,
  Face,
  LAVENDER,
  MEDIA,
  POSE,
  S,
  Tile,
  abs,
  clamp01,
  glide,
  inOut,
  keystrokes,
  last,
  lerp,
  prog,
  spring,
  useFilmFrame,
  useSceneScale,
  type Pose,
} from "@/components/landing/film-kit";
import { colours, tag, type Colour } from "@/components/landing/landing-well";

/**
 * The film on /mcp: one list, carried through three agents and out into a
 * sheet, moved along by three short prompts.
 *
 * Someone asks Claude for people, and the answer is pipe0's table, in the
 * conversation. Then the window around it becomes ChatGPT, and later Cursor:
 * its size, its colours, its composer and the agent looking over its top
 * edge all change, while the table keeps its place to the pixel. That is
 * the film's point. Whatever the agent is, the list is the same list.
 *
 * In ChatGPT the list gets its work emails: the composer's caret jumps out
 * and lands as the pipe0 helper, which goes down the column. In Cursor it
 * is told to move to a sheet and grow. The card leaves the window, becomes
 * a sheet, and the rows draw back until two million of them are a texture.
 *
 * Skins are the idea of each app, not a copy: a ground, a line, a composer.
 * The inline table is the MCP Apps view (closed/apps/mcp-ui) at a size a
 * landing page can show. The three agents are cut from the plastic scene
 * (assets/illustrations/film_fal.md, "The agents").
 *
 * Same stage as the homepage's film, and the same parts (film-kit.tsx):
 * 1200x500, 30 frames a second, ?film=<frame> holds one.
 */

const DEPTH = 700;

/* ---- The list ---- */

type Person = {
  name: string;
  title: string;
  company: string;
  mark: Colour;
  email: string;
  face: number;
  tries: Colour[];
  why: [string, Colour];
};

const PEOPLE: Person[] = [
  {
    name: "Lucia Ferraro",
    title: "Head of Growth",
    company: "Fernhill",
    mark: "indigo",
    email: "lucia@fernhill.com",
    face: 0,
    tries: ["indigo"],
    why: ["Raised Series B", "indigo"],
  },
  {
    name: "Noah Becker",
    title: "VP Growth",
    company: "Oakridge",
    mark: "coral",
    email: "noah@oakridge.so",
    face: 1,
    tries: ["yellow"],
    why: ["New CRO", "coral"],
  },
  {
    name: "Amara Okafor",
    title: "VP Marketing",
    company: "Vireo",
    mark: "yellow",
    email: "amara@vireo.app",
    face: 2,
    tries: ["indigo"],
    why: ["EU launch", "yellow"],
  },
  {
    name: "Maya Lindqvist",
    title: "Head of Growth",
    company: "Helio Labs",
    mark: "indigo",
    email: "maya@heliolabs.com",
    face: 4,
    tries: ["coral"],
    why: ["Hiring SDRs", "yellow"],
  },
  {
    name: "Ines Duarte",
    title: "Growth Lead",
    company: "Northpass",
    mark: "coral",
    email: "ines@northpass.io",
    face: 6,
    tries: ["indigo"],
    why: ["New pricing", "indigo"],
  },
];

const PROMPTS = [
  "Find growth leaders at Series B SaaS startups.",
  "Add their work emails.",
  "Move this to a sheet and add everyone like them.",
];

/* ---- Geometry ---- */

const TOP = 72;
const STRIP = 44;
/** The table's place. It is the one thing that does not move until it
 *  leaves for the sheet. */
const CARD = { x: 220, y: 176, w: 760, head: 36, row: 60 };
const CARD_ROWS = CARD.y + CARD.head;
/** The line of the question and of what the agent did with it. */
const TALK = 145;
const COMPOSER = { y: 446, h: 54, start: 292 };
/** The sheet the card becomes. */
const SHEET = { x: 80, y: TOP + 14, w: 1040, bar: 56, head: 38, row: 66 };

const CARD_WALLS = [CARD.x + 430, CARD.x + CARD.w];
const CARD_WALLS_3 = [CARD.x + 296, CARD.x + 484];
const SHEET_WALLS = [SHEET.x + 336, SHEET.x + 560, SHEET.x + 830];

/* ---- Skins ---- */

type Skin = {
  name: string;
  logo: string;
  /** The window. */
  x: number;
  w: number;
  r: number;
  /** A side rail's width, if the app has one. */
  rail: number;
  ground: string;
  railGround: string;
  ink: string;
  muted: string;
  line: string;
  card: string;
  head: string;
  skeleton: string;
  bubble: string;
  composer: string;
  composerLine: string;
  composerR: number;
  send: string;
  sendInk: string;
  dark?: boolean;
};

const SKINS: Skin[] = [
  {
    name: "Claude",
    logo: "agent-claude.svg",
    x: 184,
    w: 832,
    r: 20,
    rail: 0,
    ground: "#faf9f5",
    railGround: "#f4f2ea",
    ink: "#23221f",
    muted: "#75726a",
    line: "#e9e6dc",
    card: "#ffffff",
    head: "#fbfaf7",
    skeleton: "#efede5",
    bubble: "#f0ede3",
    composer: "#ffffff",
    composerLine: "#dedacd",
    composerR: 18,
    send: "#d97757",
    sendInk: "#fff",
  },
  {
    name: "ChatGPT",
    logo: "agent-openai.svg",
    x: 128,
    w: 944,
    r: 16,
    rail: 72,
    ground: "#ffffff",
    railGround: "#f7f7f8",
    ink: "#15171c",
    muted: "#6b7080",
    line: "#e8eaf0",
    card: "#ffffff",
    head: "#f9fafc",
    skeleton: "#eef0f5",
    bubble: "#f1f2f5",
    composer: "#ffffff",
    composerLine: "#dfe2ea",
    composerR: 27,
    send: "#15171c",
    sendInk: "#fff",
  },
  {
    name: "Cursor",
    logo: "agent-cursor.svg",
    x: 60,
    w: 1080,
    r: 12,
    rail: 138,
    ground: "#14172d",
    railGround: "#10122a",
    ink: "#eceefa",
    muted: "#9aa1c0",
    line: "rgba(255,255,255,0.1)",
    card: "#1a1e3a",
    head: "#1f2344",
    skeleton: "rgba(255,255,255,0.09)",
    bubble: "rgba(255,255,255,0.09)",
    composer: "#1d2140",
    composerLine: "rgba(255,255,255,0.2)",
    composerR: 10,
    send: "#eceefa",
    sendInk: "#14172d",
    dark: true,
  },
];

/* ---- Time, in frames ---- */

const TYPE: number[] = [14];
const KEYS: number[][] = [keystrokes(PROMPTS[0], TYPE[0], 3)];
const ENTER: number[] = [last(KEYS[0]) + 6];
/** The table arrives. */
const OPEN = ENTER[0] + 18;
const ROW_IN = (i: number) => OPEN + 9 + i * 4;
/** The window becomes the second agent. */
const SWITCH: number[] = [OPEN + 58];
const WIPE = 26;
TYPE.push(SWITCH[0] + WIPE + 2);
KEYS.push(keystrokes(PROMPTS[1], TYPE[1], 5, 0.1));
ENTER.push(last(KEYS[1]) + 6);
const COLUMN = ENTER[1] + 4;
/** The caret jumps, and the frame it lands as the helper. */
const TIP = ENTER[1] + 6;
const BORN = TIP + 15;
const STEP = 19;
const JOB = [0, 1, 2].map((i) => BORN + 2 + i * STEP);
const found = (i: number) => (i < 3 ? JOB[i] + 8 : JOB[2] + 12);
const PERCH = JOB[2] + 18;
/** And the third. */
SWITCH.push(PERCH + 36);
TYPE.push(SWITCH[1] + WIPE + 2);
KEYS.push(keystrokes(PROMPTS[2], TYPE[2], 8));
ENTER.push(last(KEYS[2]) + 6);
/** The card leaves the window and becomes a sheet. */
const LEAVE = ENTER[2] + 14;
/** The rows draw back, and the count runs. */
const ZOOM = LEAVE + 40;
const ZOOMED = ZOOM + 74;
const CLOSE = ZOOMED + 64;
const DURATION = CLOSE + 34;
/** What a reduced-motion visitor sees: the emails found, in the second
 *  agent, the helper on the composer. */
const STILL = PERCH + 24;

/* ---- The helper ---- */

const HELP_X = CARD.x + CARD.w - 46;
const feet = (i: number) => CARD_ROWS + CARD.row * (i + 1) - 3;
const STOPS = [
  { go: BORN, hop: 0, x: HELP_X, y: feet(0) },
  { go: JOB[1] - 10, hop: 10, x: HELP_X, y: feet(1) },
  { go: JOB[2] - 10, hop: 10, x: HELP_X, y: feet(2) },
  { go: PERCH, hop: 12, x: CARD.x + CARD.w - 58, y: COMPOSER.y + 3 },
  { go: LEAVE + 14, hop: 20, x: SHEET.x + SHEET.w - 96, y: SHEET.y + 3 },
  { go: CLOSE, hop: 14, x: SHEET.x + SHEET.w - 96, y: SHEET.y + 140 },
];

function helperAt(frame: number) {
  let k = 0;
  for (let i = 0; i < STOPS.length; i++) if (frame >= STOPS[i].go) k = i;
  const to = STOPS[k];
  const from = STOPS[Math.max(0, k - 1)];
  const p = to.hop ? clamp01((frame - to.go) / to.hop) : 1;
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  const lift =
    p < 1 && frame < CLOSE ? (14 + far * 0.1) * 4 * p * (1 - p) : 0;
  const next = STOPS[k + 1];
  const crouch = next ? clamp01((frame - (next.go - 3)) / 3) : 0;
  const since = frame - (to.go + to.hop);
  const settle =
    since >= 0 ? Math.exp(-since / 2.6) * Math.cos(since * 1.05) : 0;
  const air = p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0;
  const sy = 1 + 0.06 * air - 0.11 * settle - 0.07 * crouch;
  return {
    x: lerp(from.x, to.x, glide(p)),
    y: lerp(from.y, to.y, p),
    lift,
    sy,
    sx: 1 / Math.sqrt(Math.max(0.5, sy)),
    flying: p < 1,
  };
}

function poseAt(frame: number, flying: boolean): Pose {
  if (frame < BORN + 3) return "blink";
  if (flying) return "idle";
  for (const at of JOB)
    if (frame >= at && frame < at + 8) return "look";
  if (frame >= PERCH + 13 && frame < PERCH + 30) return "mail";
  // It watches the third prompt being typed beside it, then the rows.
  if (frame >= TYPE[2] && frame < ENTER[2]) return "glance";
  if (frame >= ZOOMED && frame < ZOOMED + 34) return "mail";
  return frame % 67 < 3 ? "blink" : "idle";
}

/* ---- Pieces ---- */

/** An agent looking over the edge: `up` is how far it has come out. */
function Peek({
  index,
  x,
  edge,
  up,
  size = 1,
  lean = 0,
}: {
  index: number;
  x: number;
  edge: number;
  up: number;
  size?: number;
  lean?: number;
}) {
  if (up <= 0.01) return null;
  const w = 138 * size;
  const h = (w * 300) / 440;
  return (
    <span
      style={abs({
        left: x - w / 2,
        top: edge - h * 0.97 * up,
        width: w,
        height: h,
        backgroundImage: `url(${MEDIA}/agents.webp)`,
        backgroundSize: `${w * 3}px ${h}px`,
        backgroundPosition: `${-index * w}px 0`,
        transformOrigin: "50% 100%",
        transform: `rotate(${lean}deg)`,
      })}
    />
  );
}

/** The far view of the sheet: every row as a few bars, drawn once at the
 *  full row height and squashed from there. */
const FAR_ROWS = 64;
const FarRows = memo(function FarRows() {
  const bar = (x: number, y: number, w: number, fill: string, k: string) => (
    <rect key={k} x={x} y={y} width={w} height={26} rx={7} fill={fill} />
  );
  const face = ["#cbc5f7", "#ffe3a0", "#ffc9bf", "#c9ead9", "#cfe2fb"];
  const why = ["#dfe3fd", "#ffecae", "#ffdcd4"];
  return (
    <svg
      width={SHEET.w}
      height={FAR_ROWS * SHEET.row}
      viewBox={`0 0 ${SHEET.w} ${FAR_ROWS * SHEET.row}`}
      preserveAspectRatio="none"
    >
      {Array.from({ length: FAR_ROWS }, (_, i) => {
        const y = i * SHEET.row + 20;
        const n = (k: number) => {
          const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
          return v - Math.floor(v);
        };
        return (
          <g key={i}>
            {bar(24, y, 40, face[i % 5], "f")}
            {bar(80, y, 90 + n(1) * 130, "#c6cde3", "n")}
            {bar(360, y, 70 + n(2) * 90, "#d9dfef", "c")}
            {n(5) < 0.9 && bar(584, y, 110 + n(3) * 110, "#aab3f6", "m")}
            {bar(854, y, 80 + n(4) * 70, why[Math.floor(n(6) * 3)], "w")}
          </g>
        );
      })}
    </svg>
  );
});

/** One person's row, in a skin's colours, on the given walls. */
function Row({
  p,
  i,
  y,
  x,
  walls,
  ink,
  muted,
  frame,
  light,
  email,
  why = 0,
}: {
  p: Person;
  i: number;
  /** The row's centre line. */
  y: number;
  x: number;
  walls: number[];
  ink: string;
  muted: string;
  frame: number;
  light: boolean;
  /** How far the email column has come in. */
  email: number;
  why?: number;
}) {
  const [a, , c] = colours[p.mark];
  const body = colours[p.mark][1];
  const done = found(i);
  return (
    <>
      <Face index={p.face} x={x + 20} y={y - 21} size={42} radius={21} />
      <span
        style={abs({
          left: x + 76,
          top: y - 21,
          lineHeight: "22px",
          fontSize: 17.5,
          fontWeight: 600,
          letterSpacing: "-0.015em",
          color: ink,
          whiteSpace: "pre",
        })}
      >
        {p.name}
      </span>
      <span
        style={abs({
          left: x + 76,
          top: y + 1,
          lineHeight: "20px",
          fontSize: 14,
          color: muted,
          whiteSpace: "pre",
        })}
      >
        {p.title}
      </span>
      <span
        style={abs({
          left: walls[0] + 20,
          top: y - 14,
          height: 28,
          display: "flex",
          alignItems: "center",
          gap: 9,
          fontSize: 16,
          color: ink,
          whiteSpace: "pre",
        })}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: 7,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 700,
            color: p.mark === "yellow" ? "#5b3f00" : "#fff",
            background: `linear-gradient(180deg, ${a} 0%, ${body} 70%)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1.5px 0 ${c}`,
          }}
        >
          {p.company[0]}
        </span>
        {p.company}
      </span>
      {email > 0.02 && (
        <div style={abs({ left: 0, top: 0, opacity: clamp01(email) })}>
          {frame < done && (
            <span
              style={abs({
                left: walls[1] + 20,
                top: y - 5,
                width: 120,
                height: 10,
                borderRadius: 5,
                background: light ? S.soft : "rgba(255,255,255,0.09)",
              })}
            />
          )}
          {p.tries.map((colour) => (
            <Tile
              key={colour}
              frame={frame}
              at={done - 6}
              colour={colour}
              hit
              x={walls[1] + 20}
              y={y}
            />
          ))}
          {frame >= done && (
            <span
              style={abs({
                left: walls[1] + 52,
                top: y - 12,
                lineHeight: "24px",
                fontSize: 16,
                color: ink,
                whiteSpace: "pre",
              })}
            >
              {p.email.slice(0, Math.ceil((frame - done + 1) * 2.6))}
            </span>
          )}
        </div>
      )}
      {why > 0.02 && walls[2] && (
        <span
          style={{
            ...tag(p.why[1]),
            position: "absolute",
            left: walls[2] + 20,
            top: y - 14,
            height: 28,
            lineHeight: "26px",
            padding: "0 11px",
            borderRadius: 8,
            fontSize: 13.5,
            fontWeight: 600,
            whiteSpace: "pre",
            opacity: clamp01(why),
            transformOrigin: "0 50%",
            transform: `scale(${0.7 + 0.3 * why})`,
          }}
        >
          {p.why[0]}
        </span>
      )}
    </>
  );
}

function Head({
  x,
  y,
  h,
  icon,
  label,
  colour,
  on = 1,
}: {
  x: number;
  y: number;
  h: number;
  icon: ReactNode;
  label: string;
  colour: string;
  on?: number;
}) {
  return (
    <span
      style={abs({
        left: x,
        top: y,
        height: h,
        display: "flex",
        alignItems: "center",
        gap: 7,
        fontSize: 13.5,
        fontWeight: 500,
        color: colour,
        whiteSpace: "nowrap",
        opacity: on,
      })}
    >
      {icon}
      {label}
    </span>
  );
}

const count = (at: number[], frame: number) =>
  at.filter((k) => k <= frame).length;

/** 25, then up to two million: the same factor every frame, so the first
 *  thousand can be read and the last million still runs. */
function rowsAt(frame: number) {
  const t = inOut(clamp01((frame - ZOOM - 4) / (ZOOMED - ZOOM - 8)));
  const n = 25 * 80000 ** t;
  if (t >= 1) return "2,000,000";
  const digits = n < 100 ? 0 : Math.max(0, Math.floor(Math.log10(n)) - 2);
  const round = 10 ** digits;
  // The low digits are noise at this speed; keep them moving.
  const value =
    digits > 0
      ? Math.floor(n / round) * round + ((frame * 7919) % round)
      : Math.round(n);
  return value.toLocaleString("en-US");
}

/* ---- The film ---- */

export function AgentFilm() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, STILL);
  useSceneScale(host);

  /* ---- The window ---- */
  /* At the very end the sheet fades and the first window is under it
     again, as it was at the start. */
  const at = frame >= CLOSE ? 0 : frame;
  const s0 = spring(at, SWITCH[0], 20, 0.12);
  const s1 = spring(at, SWITCH[1], 20, 0.12);
  const geo = (key: "x" | "w" | "r") =>
    lerp(lerp(SKINS[0][key], SKINS[1][key], s0), SKINS[2][key], s1);
  const win = { x: geo("x"), w: geo("w"), r: geo("r") };
  const wipe = (k: number) =>
    inOut(clamp01((at - SWITCH[k] - 2) / (WIPE - 4)));
  const bottom = DEPTH - 20;
  const edge = [
    TOP + (bottom - TOP) * wipe(0),
    TOP + (bottom - TOP) * wipe(1),
  ];

  /* ---- The sheet leaving ---- */
  const out = spring(frame, LEAVE, 24, 0.1);
  const gone =
    frame >= CLOSE ? (frame < CLOSE + 7 ? 1 : 0) : prog(frame, LEAVE + 2, 16);
  const closing = prog(frame, CLOSE, 26);
  const z = inOut(clamp01((frame - ZOOM) / (ZOOMED - ZOOM)));
  const sheet = {
    x: lerp(lerp(CARD.x, SHEET.x, out), SKINS[0].x, closing),
    y: lerp(lerp(CARD.y, SHEET.y, out), TOP, closing),
    w: lerp(lerp(CARD.w, SHEET.w, out), SKINS[0].w, closing),
    r: lerp(lerp(14, 18, out), SKINS[0].r, closing),
  };
  const fade = prog(frame, CLOSE + 9, 16);
  const onSheet = frame >= LEAVE;

  /* ---- The table in the conversation ---- */
  const open = spring(at, OPEN, 22, 0.08);
  const col = spring(at, COLUMN, 18, 0.12);
  const walls = [
    lerp(CARD_WALLS[0], CARD_WALLS_3[0], col),
    lerp(CARD_WALLS[1], CARD_WALLS_3[1], col),
  ];
  const cardBottom = CARD.y + (DEPTH - CARD.y) * open;

  /* The composer waits in the middle of an empty conversation, under a
     greeting, and goes to the end of it with the first question. */
  const down =
    spring(at, ENTER[0] + 1, 20, 0.08);
  const composerY = lerp(COMPOSER.start, COMPOSER.y, down);

  const turn =
    at >= SWITCH[1] + WIPE / 2 ? 2 : at >= SWITCH[0] + WIPE / 2 ? 1 : 0;

  /* ---- One agent's window, in its own colours ---- */
  const shell = (k: number) => {
    const skin = SKINS[k];
    const { ink, muted, line } = skin;
    const typed = count(KEYS[turn], at);
    const typing = at >= TYPE[turn] - 4 && at < ENTER[turn];
    /* The question, from the composer up to its bubble. */
    const talk = (t: number) => {
      const fly = inOut(clamp01((at - ENTER[t]) / 13));
      const next = ENTER[t + 1];
      const off = next ? prog(at, next, 8) : 0;
      if (at < ENTER[t] || off >= 1) return null;
      const width = PROMPTS[t].length * 7.75 + 34;
      const fromX = CARD.x + 22 - 17;
      const toX = CARD.x + CARD.w - width;
      return (
        <span
          key={t}
          style={abs({
            right: 1200 - (lerp(fromX, toX, fly) + width),
            top: lerp((t ? COMPOSER.y : COMPOSER.start) + COMPOSER.h / 2, TALK, fly) - 19 - 14 * off,
            height: 38,
            padding: "0 17px",
            borderRadius: 19,
            lineHeight: "38px",
            fontSize: 16,
            color: ink,
            whiteSpace: "pre",
            opacity: 1 - off,
            zIndex: 2,
          })}
        >
          <span
            style={abs({
              inset: 0,
              borderRadius: skin.dark ? 10 : 19,
              background: skin.bubble,
              opacity: fly,
            })}
          />
          <span style={{ position: "relative" }}>{PROMPTS[t]}</span>
        </span>
      );
    };
    const toolAt = ENTER[turn] + 9;
    const doneAt = [OPEN + 4, found(2) + 6, LEAVE + 4][turn];
    const busy = prog(at, toolAt, 5) * (1 - prog(at, doneAt, 8));

    return (
      <>
        <div
          style={abs({
            left: win.x,
            top: TOP,
            width: win.w,
            height: DEPTH,
            background: skin.ground,
          })}
        />
        {/* The side rail: a few lines of somebody's other work. */}
        {skin.rail > 0 && (
          <div
            style={abs({
              left: win.x,
              top: TOP + STRIP,
              width: skin.rail,
              height: DEPTH,
              background: skin.railGround,
              borderRight: `1px solid ${line}`,
            })}
          >
            {[0.62, 0.8, 0.5, 0.72, 0.58, 0.86, 0.46, 0.68, 0.76, 0.54].map(
              (w, i) => (
                <span
                  key={i}
                  style={abs({
                    left:
                      16 +
                      (skin.dark ? [0, 12, 12, 24, 24, 12, 0, 12, 24, 12][i] : 0),
                    top: 22 + i * 32,
                    width: (skin.rail - (skin.dark ? 58 : 32)) * w,
                    height: 8,
                    borderRadius: 4,
                    background: skin.skeleton,
                  })}
                />
              ),
            )}
          </div>
        )}
        {/* The strip. */}
        <div
          style={abs({
            left: win.x,
            top: TOP,
            width: win.w,
            height: STRIP,
            borderBottom: `1px solid ${line}`,
            background: skin.ground,
          })}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((light, i) => (
            <span
              key={light}
              style={abs({
                left: 18 + i * 19,
                top: 16,
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: light,
              })}
            />
          ))}
          <span
            style={abs({
              left: 0,
              right: 0,
              top: 0,
              height: STRIP,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              color: ink,
            })}
          >
            <img
              src={`/media/website/logos/${skin.logo}`}
              alt=""
              width={17}
              height={17}
              style={{
                width: 17,
                height: 17,
                filter: skin.dark ? "invert(1)" : undefined,
              }}
            />
            {skin.name}
          </span>
        </div>

        {/* While it works, pipe0's mark, and no words. */}
        {busy > 0.01 && (
          <img
            src="/icon.png"
            alt=""
            width={24}
            height={24}
            style={abs({
              left: CARD.x + 2,
              top: TALK - 12,
              width: 24,
              height: 24,
              borderRadius: 6,
              opacity: busy,
              transform: `scale(${1 + 0.07 * Math.sin(at / 2.6)})`,
            })}
          />
        )}
        {[0, 1, 2].map((t) => (t <= turn ? talk(t) : null))}

        {/* The table. */}
        {open > 0.01 && (
          <div
            style={abs({
              left: 0,
              top: 0,
              width: 1200,
              height: DEPTH,
              clipPath: `inset(${CARD.y}px ${1200 - CARD.x - CARD.w}px ${Math.max(0, DEPTH - cardBottom)}px ${CARD.x}px round 14px 14px 0 0)`,
            })}
          >
            <div
              style={abs({
                left: CARD.x,
                top: CARD.y,
                width: CARD.w,
                height: DEPTH,
                background: skin.card,
              })}
            />
            <div
              style={abs({
                left: CARD.x,
                top: CARD.y,
                width: CARD.w,
                height: CARD.head,
                background: skin.head,
                borderBottom: `1px solid ${line}`,
                boxSizing: "border-box",
              })}
            />
            <Head x={CARD.x + 20} y={CARD.y} h={CARD.head} icon={<User size={14} />} label="Person" colour={muted} />
            <Head x={walls[0] + 20} y={CARD.y} h={CARD.head} icon={<Building2 size={14} />} label="Company" colour={muted} />
            <Head x={walls[1] + 20} y={CARD.y} h={CARD.head} icon={<Mail size={14} />} label="Work email" colour={muted} on={clamp01(col)} />
            {walls.map((x, i) => (
              <span
                key={i}
                style={abs({
                  left: x,
                  top: CARD.y,
                  width: 1,
                  height: DEPTH,
                  background: line,
                  opacity: i ? clamp01(col) : 1,
                })}
              />
            ))}
            {PEOPLE.map((p, i) => {
              const y = CARD_ROWS + CARD.row * (i + 0.5);
              const inn = prog(at, ROW_IN(i), 9);
              return (
                <div
                  key={p.name}
                  style={abs({
                    left: 0,
                    top: 0,
                    opacity: inn,
                    transform: `translateY(${(1 - inn) * 12}px)`,
                  })}
                >
                  <Row
                    p={p}
                    i={i}
                    y={y}
                    x={CARD.x}
                    walls={walls}
                    ink={ink}
                    muted={muted}
                    frame={at}
                    light={!skin.dark}
                    email={col}
                  />
                  <span
                    style={abs({
                      left: CARD.x,
                      top: y + CARD.row / 2 - 1,
                      width: CARD.w,
                      height: 1,
                      background: line,
                    })}
                  />
                </div>
              );
            })}
          </div>
        )}
        {open > 0.01 && (
          <div
            style={abs({
              left: CARD.x - 1,
              top: CARD.y - 1,
              width: CARD.w + 2,
              height: Math.max(20, cardBottom - CARD.y + 1),
              boxSizing: "border-box",
              borderRadius: "15px 15px 0 0",
              border: `1px solid ${line}`,
              opacity: clamp01(open * 2),
            })}
          />
        )}

        {/* The table goes out of view under the composer. */}
        {open > 0.01 && (
          <div
            style={abs({
              left: win.x + skin.rail + 1,
              top: COMPOSER.y - 44,
              width: win.w - skin.rail,
              height: DEPTH,
              background: `linear-gradient(180deg, ${skin.ground}00 0, ${skin.ground} 62px)`,
              opacity: clamp01(open * 2),
            })}
          />
        )}
        {k === 0 && down < 0.98 && (
          <span
            style={abs({
              left: win.x,
              width: win.w,
              top: COMPOSER.start - 76,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              lineHeight: "44px",
              fontSize: 31,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              color: ink,
              opacity: 1 - prog(at, ENTER[0], 7),
            })}
          >
            <img
              src={`/media/website/logos/${skin.logo}`}
              alt=""
              width={30}
              height={30}
              style={{ width: 30, height: 30 }}
            />
            Who are we looking for?
          </span>
        )}

        {/* The composer, floating over the end of the table. */}
        <div
          style={abs({
            left: CARD.x,
            top: composerY,
            width: CARD.w,
            height: COMPOSER.h,
            boxSizing: "border-box",
            borderRadius: skin.composerR,
            border: `1px solid ${skin.composerLine}`,
            background: skin.composer,
            boxShadow: skin.dark
              ? "0 12px 34px rgba(4,6,24,0.5)"
              : "0 12px 34px rgba(28,35,80,0.14), 0 2px 6px rgba(28,35,80,0.06)",
          })}
        >
          <span
            style={abs({
              left: 22,
              top: 0,
              lineHeight: `${COMPOSER.h - 2}px`,
              fontSize: 16,
              color: typing && typed ? ink : muted,
              whiteSpace: "pre",
            })}
          >
            {typing && typed
              ? PROMPTS[turn].slice(0, typed)
              : at >= ENTER[turn] && at < ENTER[turn] + 8
                ? ""
                : `Message ${skin.name}`}
            {typing && typed > 0 && (
              <span
                style={{
                  display: "inline-block",
                  width: 2,
                  height: 19,
                  marginLeft: 1,
                  borderRadius: 1,
                  verticalAlign: "-3px",
                  background: skin.dark ? LAVENDER : "#7d74e8",
                }}
              />
            )}
          </span>
          <span
            style={abs({
              right: 10,
              top: 10,
              width: 32,
              height: 32,
              borderRadius: Math.min(16, skin.composerR),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: skin.send,
              opacity: typing && typed > 2 ? 1 : 0.32,
              transform:
                at >= ENTER[turn] - 2 && at < ENTER[turn] + 2
                  ? "scale(0.9)"
                  : undefined,
            })}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
                stroke={skin.sendInk}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </>
    );
  };

  const layer = (from: number, to: number): CSSProperties =>
    abs({
      inset: 0,
      clipPath: `inset(${from}px 0 ${Math.max(0, DEPTH - to)}px 0)`,
    });

  /* ---- The agents over the edge ---- */
  const peek = [
    spring(frame, 2, 16, 0.3) * (1 - prog(frame, SWITCH[0], 8)),
    spring(frame, SWITCH[0] + 12, 18, 0.35) * (1 - prog(frame, SWITCH[1], 8)),
    spring(frame, SWITCH[1] + 12, 18, 0.35) * (1 - prog(frame, LEAVE, 8)),
  ];
  // In the pictures' order: crab, star, ball.
  const order = [0, 2, 1];
  const nod = (t: number) => {
    const since = frame - [OPEN, found(2), LEAVE][t];
    return since > 0 && since < 22
      ? 7 * Math.exp(-since / 8) * Math.sin(since * 0.9)
      : 1.6 * Math.sin(frame / 14);
  };

  /* ---- The helper ---- */
  const helper = helperAt(frame);
  const pose = poseAt(frame, helper.flying);
  const birth = spring(frame, BORN - 1, 12, 0.4);
  const on =
    clamp01((frame - BORN + 1) / 2) * (1 - clamp01((frame - CLOSE - 4) / 8));
  const jump =
    JOB.reduce((sum, at) => {
      const t = frame - (at + 8);
      return sum + (t > 0 && t < 8 ? 5 * Math.sin((Math.PI * t) / 8) : 0);
    }, 0) +
    (frame >= ZOOMED && frame < ZOOMED + 10
      ? 12 * Math.sin((Math.PI * (frame - ZOOMED)) / 10)
      : 0);
  /* The caret on its way to being the helper. */
  const tip = clamp01((frame - TIP) / 14);
  const caret =
    frame >= ENTER[1] - 1 && frame < BORN
      ? {
          x: lerp(CARD.x + 24 + PROMPTS[1].length * 7.75, HELP_X - 13, glide(tip)),
          y:
            lerp(COMPOSER.y + COMPOSER.h / 2, feet(0) - 14, tip) -
            70 * Math.sin(Math.PI * tip),
          w: lerp(2, 26, tip * tip),
          h: lerp(19, 26, tip * tip),
        }
      : null;

  /* ---- The sheet ---- */
  const row = lerp(lerp(CARD.row, SHEET.row, out), 8.2, z);
  const rowsTop = lerp(CARD_ROWS, SHEET.y + SHEET.bar + SHEET.head, out);
  const near = 1 - clamp01((z - 0.1) / 0.28);
  const sheetWalls = [
    lerp(CARD_WALLS_3[0], SHEET_WALLS[0], out),
    lerp(CARD_WALLS_3[1], SHEET_WALLS[1], out),
    lerp(CARD.x + CARD.w, SHEET_WALLS[2], out),
  ];
  const ink = 1 - clamp01(closing * 3.2);

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="In Claude, someone asks for growth leaders and pipe0's table appears in the conversation. The window around it becomes ChatGPT, where a small helper fills in everyone's work email, then Cursor, while the table stays where it is. Asked to move it to a sheet and add everyone like them, the table leaves the window and grows to two million rows, with three agents looking over its edge."
    >
      <div className="hero-scene-inner" aria-hidden>
        {/* ---- The agents: behind the window, so its edge covers them ---- */}
        {frame < LEAVE + 12 &&
          peek.map((up, t) => (
            <Peek
              key={t}
              index={order[t]}
              x={lerp(780, 840, t / 2)}
              edge={TOP + 3}
              up={up}
              lean={nod(t)}
            />
          ))}
        {onSheet &&
          [0, 1, 2].map((k) => (
            <Peek
              key={`end-${k}`}
              index={order[k]}
              x={SHEET.x + 190 + k * 150}
              edge={sheet.y + 3}
              up={
                spring(frame, ZOOM + 14 + k * 7, 18, 0.3) *
                (1 - prog(frame, CLOSE - 6 + k * 2, 9))
              }
              lean={1.6 * Math.sin(frame / 13 + k)}
            />
          ))}

        {/* ---- The window ---- */}
        {gone < 1 && (
          <div
            style={abs({
              inset: 0,
              height: DEPTH,
              opacity: 1 - gone,
              transform: `translateY(${gone * 60}px)`,
            })}
          >
            <div
              style={abs({
                left: win.x,
                top: TOP,
                width: win.w,
                height: DEPTH,
                borderRadius: `${win.r}px ${win.r}px 0 0`,
                boxShadow:
                  "0 0 0 1px rgba(20,26,90,0.1), 0 36px 80px rgba(18,24,74,0.32), 0 6px 18px rgba(18,24,74,0.12)",
              })}
            />
            <div
              style={abs({
                left: 0,
                top: 0,
                width: 1200,
                height: DEPTH,
                clipPath: `inset(${TOP}px ${1200 - win.x - win.w}px 0 ${win.x}px round ${win.r}px ${win.r}px 0 0)`,
              })}
            >
              {/* Each agent is drawn below the edge of the one after it. */}
              {wipe(0) < 1 && <div style={layer(edge[0], DEPTH)}>{shell(0)}</div>}
              {wipe(0) > 0 && wipe(1) < 1 && (
                <div
                  style={layer(
                    wipe(1) > 0 ? edge[1] : 0,
                    wipe(0) < 1 ? edge[0] : DEPTH,
                  )}
                >
                  {shell(1)}
                </div>
              )}
              {wipe(1) > 0 && (
                <div style={layer(0, wipe(1) < 1 ? edge[1] : DEPTH)}>
                  {shell(2)}
                </div>
              )}
              {/* A line of light on the edge while it moves. */}
              {[0, 1].map((k) =>
                wipe(k) > 0 && wipe(k) < 1 ? (
                  <span
                    key={k}
                    style={abs({
                      left: win.x,
                      top: edge[k] - 3,
                      width: win.w,
                      height: 5,
                      background:
                        "linear-gradient(180deg, rgba(203,197,247,0) 0%, rgba(160,152,250,0.9) 55%, rgba(255,255,255,0.7) 100%)",
                    })}
                  />
                ) : null,
              )}
            </div>
          </div>
        )}

        {/* ---- The sheet ---- */}
        {onSheet && (
          <>
            <div
              style={abs({
                left: sheet.x,
                top: sheet.y,
                width: sheet.w,
                height: DEPTH,
                borderRadius: `${sheet.r}px ${sheet.r}px 0 0`,
                boxShadow:
                  "0 0 0 1px rgba(20,26,90,0.1), 0 36px 80px rgba(18,24,74,0.32), 0 6px 18px rgba(18,24,74,0.12)",
                opacity: clamp01(out * 2) * (1 - fade),
              })}
            />
            <div
              style={abs({
                left: 0,
                top: 0,
                width: 1200,
                height: DEPTH,
                clipPath: `inset(${sheet.y}px ${1200 - sheet.x - sheet.w}px 0 ${sheet.x}px round ${sheet.r}px ${sheet.r}px 0 0)`,
                opacity: prog(frame, LEAVE, 8) * (1 - fade),
              })}
            >
              <div
                style={abs({
                  inset: 0,
                  background: "#fff",
                })}
              />
              <div style={abs({ inset: 0, opacity: ink })}>
                {/* The far view, behind the near one. */}
                <div
                  style={abs({
                    left: SHEET.x,
                    top: rowsTop,
                    transformOrigin: "0 0",
                    transform: `scaleY(${row / SHEET.row})`,
                    opacity: (1 - near) * clamp01(out * 3 - 1),
                  })}
                >
                  <FarRows />
                </div>
                {near > 0.01 && (
                  <div style={abs({ inset: 0, opacity: near })}>
                    {PEOPLE.map((p, i) => {
                      const y = rowsTop + row * (i + 0.5);
                      return (
                        <div
                          key={p.name}
                          style={abs({
                            left: 0,
                            top: 0,
                            width: 1200,
                            height: 0,
                            transform: `scale(1, ${lerp(1, 0.6, z)})`,
                            transformOrigin: `0 ${y}px`,
                          })}
                        >
                          <Row
                            p={p}
                            i={i}
                            y={y}
                            x={lerp(CARD.x, SHEET.x + 4, out)}
                            walls={sheetWalls}
                            ink={S.ink}
                            muted={S.muted}
                            frame={frame}
                            light
                            email={1}
                            why={spring(frame, LEAVE + 18 + i * 4, 12, 0.25)}
                          />
                          <span
                            style={abs({
                              left: 0,
                              top: y + row / 2 - 1,
                              width: 1200,
                              height: 1,
                              background: S.line,
                            })}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
                {/* The bar and the head stay put over the rows. */}
                <div
                  style={abs({
                    left: 0,
                    top: sheet.y,
                    width: 1200,
                    height: rowsTop - sheet.y,
                    background: "#fff",
                  })}
                />
                <div
                  style={abs({
                    left: 0,
                    top: rowsTop - SHEET.head,
                    width: 1200,
                    height: SHEET.head,
                    background: S.head,
                    borderTop: `1px solid ${S.line}`,
                    borderBottom: `1px solid ${S.line}`,
                    boxSizing: "border-box",
                  })}
                />
                {sheetWalls.map((x, k) => (
                  <span
                    key={k}
                    style={abs({
                      left: x,
                      top: rowsTop - SHEET.head,
                      width: 1,
                      height: DEPTH,
                      background: S.soft,
                    })}
                  />
                ))}
                <Head x={lerp(CARD.x, SHEET.x + 4, out) + 20} y={rowsTop - SHEET.head} h={SHEET.head} icon={<User size={14} />} label="Person" colour={S.muted} />
                <Head x={sheetWalls[0] + 20} y={rowsTop - SHEET.head} h={SHEET.head} icon={<Building2 size={14} />} label="Company" colour={S.muted} />
                <Head x={sheetWalls[1] + 20} y={rowsTop - SHEET.head} h={SHEET.head} icon={<Mail size={14} />} label="Work email" colour={S.muted} />
                <Head x={sheetWalls[2] + 20} y={rowsTop - SHEET.head} h={SHEET.head} icon={<Sparkles size={14} />} label="Why now" colour={S.muted} on={clamp01(out)} />
                <span
                  style={abs({
                    left: sheet.x + 24,
                    right: 1200 - sheet.x - sheet.w + 24,
                    top: sheet.y,
                    height: rowsTop - SHEET.head - sheet.y,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 18,
                    fontWeight: 600,
                    letterSpacing: "-0.015em",
                    color: S.ink,
                    whiteSpace: "pre",
                  })}
                >
                  Growth leaders
                  <span
                    style={{
                      fontWeight: 500,
                      color: z > 0 ? "#3b49e0" : S.muted,
                    }}
                  >
                    {rowsAt(frame)} rows
                  </span>
                </span>
              </div>
            </div>
          </>
        )}

        {/* ---- The helper, and before it the caret ---- */}
        <div
          style={abs({
            left: helper.x - 24,
            top: helper.y - 5,
            width: 48,
            height: 10,
            borderRadius: "50%",
            background:
              "radial-gradient(closest-side, rgba(32,38,120,0.3), rgba(32,38,120,0))",
            opacity: on * clamp01(1 - helper.lift / 70),
          })}
        />
        <div
          style={abs({
            left: helper.x - BLOB.w / 2,
            top: helper.y - helper.lift - jump - BLOB.h + 3,
            width: BLOB.w,
            height: BLOB.h,
            backgroundImage: `url(${MEDIA}/blob.webp)`,
            backgroundSize: `${BLOB.w * 7}px ${BLOB.h}px`,
            backgroundPosition: `${-POSE[pose] * BLOB.w}px 0`,
            transformOrigin: "50% 100%",
            transform: `scale(${0.82 * helper.sx * lerp(1.35, 1, birth)}, ${0.82 * helper.sy * lerp(0.4, 1, birth)})`,
            opacity: on,
          })}
        />
        {caret && (
          <span
            style={abs({
              left: caret.x,
              top: caret.y - caret.h / 2,
              width: caret.w,
              height: caret.h,
              borderRadius: lerp(1, 12, tip),
              background: tip > 0 ? LAVENDER : "#7d74e8",
              transform: `rotate(${-360 * glide(tip)}deg)`,
            })}
          />
        )}
      </div>
    </div>
  );
}
