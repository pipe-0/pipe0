import { ArrowUp, Mail, Sparkles, User } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Face,
  LAVENDER,
  MONO,
  S,
  abs,
  clamp01,
  ease,
  inOut,
  keystrokes,
  last,
  lerp,
  prog,
  spring,
  useFilmFrame,
  useSceneScale,
} from "@/components/landing/film-kit";
import { tag, type Colour } from "@/components/landing/landing-well";

/**
 * Hero film: one list, in the three places people work on it.
 *
 * It opens in a coding agent's terminal. Someone asks for a list; the agent
 * calls pipe0 over MCP and prints three people. Then they type "Move this
 * data to a sheet.", and the terminal becomes one: its window widens far
 * past what the sky can show, its dark rolls up like a blind into a bar
 * that keeps the prompt, and the three printed lines grow into three large
 * rows, their pixel portraits sharpening into photographs. Two columns
 * fill in, top to bottom: each person's address, and why now is the moment
 * to write.
 *
 * Then a question, typed in the sheet's bar: "Who should I write to
 * first?" The view pulls back. The bar lifts off and becomes the question
 * in a chat with Claude; the sheet shrinks into the table that stands in
 * the answer; the answer names a row. So the agent's bar was in the sheet,
 * and now the sheet is in the agent. The chat's window darkens, its
 * composer becomes the terminal's prompt, and the film is back where it
 * began.
 *
 * Nothing else happens. There is no character in it and no clock: an
 * earlier cut had a helper that hopped from cell to cell and an alarm that
 * rang in the morning, and they were louder than the point (Florian,
 * 2026-12-14; that cut is hero-morph-v2.tsx). What carries the film now is
 * size: a small dark window, a sheet too large for the frame, a small pale
 * window. One thing changes at a time.
 *
 * The sky follows the interface that stands on it, by contrast: day behind
 * the dark terminal, night behind the white sheet, dawn behind the chat.
 * The film sets the hour on the panel it is in (--night, --dawn on the
 * nearest [data-sky]; the skies are in globals.css).
 *
 * Flat things are DOM, so type stays crisp and nothing loads but the
 * portraits. Authored in a fixed 1200x500 space and scaled by
 * `.hero-scene`; every number below is in that space. Frames are 30 a
 * second. To look at one frame, open the page with ?film=<frame>.
 *
 * A phone does not get the film: it is too small to read there, and a film
 * that is cut to fit jumps when the page loads. It gets `HeroStill`, at
 * the foot of this file.
 *
 * Earlier films, all kept: hero-morph-v2.tsx (the helper and the clock),
 * hero-morph-v1.tsx and hero-film.tsx.
 */

/** The scene's box is 500 tall; the sheet runs on below it and is cut off
 *  by the sky's edge. */
const DEPTH = 700;

/* ---- The story's data ---- */

type Person = {
  name: string;
  title: string;
  company: string;
  email: string;
  /** Its square in faces.webp. */
  face: number;
  tags: [string, Colour][];
};

/** Three the agent prints, and one of its "22 more". */
const PEOPLE: Person[] = [
  {
    name: "Lucia Ferraro",
    title: "Head of Growth",
    company: "Fernhill",
    email: "lucia@fernhill.com",
    face: 0,
    tags: [
      ["Raised Series B", "indigo"],
      ["Hiring SDRs", "yellow"],
    ],
  },
  {
    name: "Noah Becker",
    title: "VP Growth",
    company: "Oakridge",
    email: "noah@oakridge.so",
    face: 1,
    tags: [
      ["New CRO", "coral"],
      ["Opened Berlin", "indigo"],
    ],
  },
  {
    name: "Amara Okafor",
    title: "VP Marketing",
    company: "Vireo",
    email: "amara@vireo.app",
    face: 2,
    tags: [
      ["EU launch", "yellow"],
      ["New pricing", "indigo"],
    ],
  },
  {
    name: "Maya Lindqvist",
    title: "Head of Growth",
    company: "Helio Labs",
    email: "maya@heliolabs.com",
    face: 4,
    tags: [],
  },
];

/** The three prompts: in the terminal, in the terminal again, and in the
 *  sheet's own bar. */
const ASK = [
  "Find growth leaders at Series B SaaS startups",
  "with their work emails and why now.",
];
const MOVE = "Move this data to a sheet.";
const WHO = "Who should I write to first?";
/** What the chat answers, a word at a time. The row it names is the second. */
const ANSWER = "Start with Noah. Oakridge just hired a new CRO.".split(" ");
const PICKED = 1;

/* ---- Geometry ---- */

/** The terminal, and the sheet it becomes. */
const A = { x: 216, y: 46, w: 768, h: 378 };
/** The terminal's layout, measured from its top-left corner: the centre
 *  line of each row of text, and where each thing starts across. */
const TERM = {
  pad: 26,
  strip: 36,
  ask: 70,
  lead: 26,
  tool1: 142,
  rule1: 166,
  line: 190,
  pitch: 34,
  rule2: 282,
  tool2: 306,
  box: 326,
  mark: 42,
  text: 60,
  name: 64,
  title: 276,
  company: 510,
};
const B = { x: 80, y: 92, w: 1040, h: 580 };
const BAR = 52;
const HEAD = 40;
const ROW = 88;
/** Where the dark stops, and where the rows start. */
const TOP = B.y + BAR;
const ROWS = TOP + HEAD;
/** The walls after each column (the third number is the sheet's own
 *  edge). */
const W3 = [B.x + 372, B.x + 706, B.x + B.w];
const FACE_X = B.x + 24;
const TEXT_X = B.x + 96;
const slotY = (slot: number) => ROWS + ROW * slot + ROW / 2;

/** The terminal's printed lines. */
const LINE_Y = (i: number) => A.y + TERM.line + TERM.pitch * i;
const CW = 9.6; // Geist Mono at 16px: every glyph is 0.6em wide
/** The prompt in the bar: one line, a touch smaller. */
const BAR_X = B.x + 62;
const BAR_CW = 8.7;
const BAR_Y = B.y + BAR / 2;
/** The cursor's seat at the end of a prompt in the bar. */
const seat = (text: string) => BAR_X + text.length * BAR_CW + 6;

/** The chat's window, and what stands in it. */
const C = { x: 170, y: 20, w: 860, h: 460 };
const CHAT = { pad: 40, strip: 34 };
/** How much smaller the sheet is in the chat, and the box it is shown in:
 *  all three columns, the head and the three rows. */
const SMALL = (C.w - CHAT.pad * 2) / B.w;
const WIDGET = {
  x: C.x + CHAT.pad,
  y: C.y + 94,
  w: B.w * SMALL,
  h: (HEAD + 3 * ROW) * SMALL,
};
/** The question, as a message. Its width is set once the type is measured. */
const BUBBLE = { right: C.x + C.w - CHAT.pad, y: C.y + 44, h: 38, pad: 16 };
const REPLY_Y = WIDGET.y + WIDGET.h + 24;
const COMPOSER = {
  x: C.x + CHAT.pad,
  y: C.y + C.h - 68,
  w: C.w - CHAT.pad * 2,
  h: 48,
};
/** The terminal's first prompt box, which the composer turns back into. */
const BOX = { x: A.x + TERM.pad, y: A.y + 50, w: A.w - TERM.pad * 2, h: 40 };

/* ---- Time, in frames ---- */

/* One: the question, and the agent's answer. */
const KEYS = [keystrokes(ASK[0], 12, 1)];
KEYS.push(keystrokes(ASK[1], last(KEYS[0]) + 1.5, 2));
const ENTER = last(KEYS[1]) + 6;
const TOOL1 = ENTER + 8;
const FOUND = TOOL1 + 16;
const LINE = [FOUND + 3, FOUND + 10, FOUND + 17];
/* Two: "Move this data to a sheet.", and the terminal becomes one. */
const TYPE2 = LINE[2] + 22;
const KEYS2 = keystrokes(MOVE, TYPE2, 5, 0.12);
const ENTER2 = last(KEYS2) + 6;
const TOOL2 = ENTER2 + 2;
const MADE = TOOL2 + 13;
const M = MADE + 8;
/** The columns fill, one after the other, each from the top. */
const STEP = 7;
const MAIL = M + 58;
const WHY = MAIL + 3 * STEP + 16;
const FILLED = WHY + 3 * STEP + 18;
/* Three: "Who should I write to first?", typed in the bar. */
const TYPE3 = FILLED + 14;
const KEYS3 = keystrokes(WHO, TYPE3, 9, 0.12);
const ENTER3 = last(KEYS3) + 8;
/** The view pulls back: the sheet is in a chat. */
const PULL = ENTER3 + 4;
const REPLY = PULL + 46;
const PICK = REPLY + 4;
/** The chat's window becomes the terminal's again. */
const CLOSE = REPLY + ANSWER.length * 3 + 70;
const DURATION = CLOSE + 48;
/** The frame a reduced-motion visitor sees: the sheet, full. */
const STILL = FILLED + 4;

/* ---- Measuring ---- */

/** How wide each measured string is in the sheet's type. Read from hidden
 *  copies once the fonts are in, so a word can re-set from mono to exactly
 *  the width it will have. */
function useWidths(host: RefObject<HTMLDivElement | null>) {
  const [widths, setWidths] = useState<Record<string, number>>({});
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => {
      const out: Record<string, number> = {};
      el.querySelectorAll<HTMLElement>("[data-measure]").forEach((node) => {
        out[node.dataset.measure ?? ""] = node.offsetWidth;
      });
      setWidths(out);
    };
    read();
    document.fonts?.ready.then(read).catch(() => {});
  }, [host]);
  return widths;
}

/* ---- Colours ---- */

/** The terminal. */
const N = {
  ink: "#eceefa",
  soft: "#aab1cd",
  dim: "#737b9b",
  line: "rgba(255,255,255,0.1)",
  green: "#5fd6a0",
  orange: "#f2924f",
};
/** The chat. */
const P = {
  page: "#faf9f5",
  ink: "#29261b",
  soft: "#73726c",
  line: "#e8e4d8",
  bubble: "#efebe0",
  clay: "#d97757",
};
/** The dark the terminal's window is made of. */
const DARK =
  "radial-gradient(130% 120% at 18% 0%, #1c2148 0%, #11142e 46%, #0c0e22 100%)";

/* ---- Pieces ---- */

/** The coding agent's mark: a pixel crab, as on the hero's knife. */
const CRAB = [
  "1.1.....1.1",
  "111.....111",
  ".1.......1.",
  ".111111111.",
  "..1211121..",
  "..1111111..",
  ".1.1...1.1.",
  "1..1...1..1",
];
function Crab({ x, y, unit }: { x: number; y: number; unit: number }) {
  return (
    <svg
      width={11 * unit}
      height={8 * unit}
      viewBox="0 0 11 8"
      shapeRendering="crispEdges"
      style={abs({ left: x, top: y })}
    >
      {CRAB.flatMap((row, r) =>
        [...row].map((cell, col) =>
          cell === "." ? null : (
            <rect
              key={`${r}-${col}`}
              x={col}
              y={r}
              width="1"
              height="1"
              fill={cell === "2" ? "#3a1a0a" : N.orange}
            />
          ),
        ),
      )}
    </svg>
  );
}

/** A word that re-sets from the terminal's mono into the sheet's type. The
 *  two settings share one box that goes from the mono word's size to the
 *  new one's, and one dissolves into the other inside it. */
function Reset({
  text,
  set: setText = text,
  t,
  from,
  to,
  width,
  ink,
  weight,
}: {
  text: string;
  /** What it reads in the sheet's type, if not the same. */
  set?: string;
  t: number;
  from: { x: number; y: number; size: number };
  to: { x: number; y: number; size: number };
  /** The word's width in the sheet's type, once measured. */
  width?: number;
  ink: string;
  weight: number;
}) {
  const line: CSSProperties = {
    lineHeight: "24px",
    whiteSpace: "pre",
    color: ink,
    transformOrigin: "0 50%",
  };
  const mono = text.length * from.size * 0.6;
  const set = width || setText.length * to.size * 0.52;
  const w = lerp(mono, set, t);
  /* One goes out before the other comes in, so two settings of a word are
     never read on top of each other. */
  const out = clamp01((t - 0.24) / 0.2);
  const cross = clamp01((t - 0.42) / 0.2);
  /* Up or down first, along second: the name and the line under it part
     before either moves sideways, so they never cross. */
  const rise = ease(clamp01(t / 0.45));
  const along = inOut(clamp01((t - 0.2) / 0.8));
  const at = {
    left: lerp(from.x, to.x, along),
    top: lerp(from.y, to.y, rise) - 12,
  };
  return (
    <>
      {t < 1 && (
        <span
          style={abs({
            ...line,
            ...at,
            fontFamily: MONO,
            fontSize: from.size,
            opacity: 1 - out,
            transform: `scale(${w / mono}, ${lerp(1, to.size / from.size, t)})`,
          })}
        >
          {text}
        </span>
      )}
      {t > 0 && (
        <span
          style={abs({
            ...line,
            ...at,
            fontSize: to.size,
            fontWeight: weight,
            opacity: cross,
            transform: `scale(${w / set}, ${lerp(from.size / to.size, 1, t)})`,
          })}
        >
          {setText}
        </span>
      )}
    </>
  );
}

/** A hidden copy of a string in the sheet's type, for useWidths. */
function Measure({
  id,
  text,
  size,
  weight,
}: {
  id: string;
  text: string;
  size: number;
  weight: number;
}) {
  return (
    <span
      data-measure={id}
      style={abs({
        left: 0,
        top: 0,
        visibility: "hidden",
        whiteSpace: "pre",
        fontSize: size,
        fontWeight: weight,
      })}
    >
      {text}
    </span>
  );
}

/* ---- The film ---- */

export function HeroMorph() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, STILL);
  useSceneScale(host);
  const widths = useWidths(host);

  /* Where the film is: frames into the morph, the pull back, the close. */
  const mf = Math.max(0, frame - M);
  const pf = frame - PULL;
  const c = frame - CLOSE;
  const pulled = pf >= 0;
  const closing = c >= 0;

  /* ---- The hour ---- */
  const night = prog(mf, 12, 40) * (1 - prog(frame, PULL, 44));
  const dawn = prog(frame, PULL + 6, 44) * (1 - prog(frame, CLOSE + 6, 36));
  useEffect(() => {
    const sky = host.current?.closest<HTMLElement>("[data-sky]");
    if (!sky) return;
    sky.style.setProperty("--night", night.toFixed(3));
    sky.style.setProperty("--dawn", dawn.toFixed(3));
  }, [night, dawn]);

  /* ---- The window ---- */
  /* Terminal to sheet. Its lines lead and it follows: wider first, then
     deeper. */
  const wide = spring(mf, 2, 20, 0.2);
  const tall = spring(mf, 6, 22, 0.12);
  /* Sheet to chat, and chat back to terminal. */
  const out = pulled ? spring(pf, 2, 26, 0.1) : 0;
  /* The close is the blind again, the other way: the dark comes down over
     the chat, and then the window settles to the terminal's size. */
  const down = closing ? inOut(clamp01((c - 2) / 20)) : 0;
  const back = closing ? spring(c, 16, 24, 0.08) : 0;
  const win = closing
    ? {
        x: lerp(C.x, A.x, back),
        y: lerp(C.y, A.y, back),
        w: lerp(C.w, A.w, back),
        h: lerp(C.h, A.h, back),
      }
    : pulled
      ? {
          x: lerp(B.x, C.x, out),
          y: lerp(B.y, C.y, out),
          w: lerp(B.w, C.w, out),
          h: lerp(B.h, C.h, out),
        }
      : {
          x: lerp(A.x, B.x, wide),
          y: lerp(A.y, B.y, tall),
          w: lerp(A.w, B.w, wide),
          h: lerp(A.h, B.h, tall),
        };
  const radius = closing ? lerp(16, 14, back) : pulled ? lerp(18, 16, out) : lerp(14, 18, wide);
  /* The blind: the dark rolls up into the bar, and the sheet is under it. */
  const blind = inOut(clamp01((mf - 18) / 24));
  const edge = lerp(win.y + win.h, win.y + BAR, blind);
  /* How far the terminal's things have gone to their places in the bar. */
  const pm = spring(mf, 0, 22, 0.1);
  /* The terminal's own furniture: title strip, tool lines, input boxes.
     There at the start, gone in the sheet, and back as the film closes. */
  const chrome = closing ? prog(c, 30, 10) : 1 - prog(mf, 0, 8);
  const inTerminal = frame < M + 10;

  /* The rows growing out of the lines: the lowest first, so each makes
     room for the one above it, and the blind meets them in that order. */
  const spread = (i: number) => spring(mf, 6 + 3 * (2 - i), 18, 0.3);
  const reset = (i: number) => inOut(clamp01((mf - 8 - 3 * (2 - i)) / 14));
  const sharpen = (i: number) => clamp01((mf - 14 - 3 * (2 - i)) / 22);
  /* The portraits keep one left edge on the way. */
  const faceAlong = spring(mf, 8, 18, 0.25);

  /* The two rules of the printed list. They shoot sideways past the window
     before it widens; they end as the head's rule and the third row's. */
  const shoot = ease(clamp01(mf / 8));
  const rule = {
    left: lerp(A.x + TERM.pad, B.x, shoot),
    right: lerp(A.x + A.w - TERM.pad, B.x + B.w, shoot),
    y: [
      lerp(A.y + TERM.rule1, ROWS, spread(0)),
      lerp(A.y + TERM.rule2, ROWS + 3 * ROW, spread(2)),
    ],
  };

  /* ---- Typing ---- */
  const count = (at: number[]) => at.filter((k) => k <= frame).length;
  const typed = KEYS.map(count);
  const moved = count(KEYS2);
  const asked = count(KEYS3);
  const boxTall = spring(frame, KEYS[1][0] - 1, 9, 0.2);
  /* The bar's line: the second prompt once the blind is up, then the third
     typed in its place. */
  const barInk = prog(mf, 12, 8);
  const moveInk = 1 - prog(frame, TYPE3 - 10, 7);

  /* ---- A person, on either side of the blind ---- */
  const person = (
    p: Person,
    side: "dark" | "light",
    yc: number,
    /** Row index for the three that morph; undefined for the others. */
    i?: number,
    opacity = 1,
  ) => {
    const grow = i === undefined ? 1 : spread(i);
    const re = i === undefined ? 1 : reset(i);
    const sharp = i === undefined ? 1 : sharpen(i);
    const size = lerp(26, 56, grow);
    const dark = side === "dark";
    const titleW =
      i === undefined ? 0 : widths[`t${i}`] || p.title.length * 7.4;
    return (
      <div key={`${side}-${p.name}`} style={abs({ left: 0, top: 0, opacity })}>
        <Face
          index={p.face}
          x={lerp(A.x + TERM.pad, FACE_X, i === undefined ? 1 : faceAlong)}
          y={yc - size / 2}
          size={size}
          radius={lerp(5, 28, grow)}
          res={sharp < 0.2 ? 8 : sharp < 0.45 ? 16 : sharp < 0.7 ? 32 : 0}
          ring={dark ? 0 : grow}
        />
        {i === undefined ? (
          <>
            <span
              style={abs({
                left: TEXT_X,
                top: yc - 23,
                lineHeight: "24px",
                fontSize: 20,
                fontWeight: 600,
                color: S.ink,
                whiteSpace: "pre",
              })}
            >
              {p.name}
            </span>
            <span
              style={abs({
                left: TEXT_X,
                top: yc + 1,
                lineHeight: "24px",
                fontSize: 14.5,
                color: S.muted,
                whiteSpace: "pre",
              })}
            >
              {p.title} · {p.company}
            </span>
          </>
        ) : (
          <>
            <Reset
              text={p.name}
              t={re}
              from={{ x: A.x + TERM.name, y: yc, size: 16 }}
              to={{ x: TEXT_X, y: yc - 11, size: 20 }}
              width={widths[`n${i}`]}
              ink={dark ? N.ink : S.ink}
              weight={600}
            />
            <Reset
              text={p.title}
              t={re}
              from={{ x: A.x + TERM.title, y: yc, size: 16 }}
              to={{ x: TEXT_X, y: yc + 13, size: 14.5 }}
              width={widths[`t${i}`]}
              ink={dark ? N.soft : S.muted}
              weight={400}
            />
            {/* The company brings its dot with it, so the two words are
                never read as one on the way. */}
            <Reset
              text={p.company}
              set={`· ${p.company}`}
              t={re}
              from={{ x: A.x + TERM.company, y: yc, size: 16 }}
              to={{ x: TEXT_X + titleW + 5, y: yc + 13, size: 14.5 }}
              width={widths[`c${i}`]}
              ink={dark ? N.soft : S.muted}
              weight={400}
            />
          </>
        )}
      </div>
    );
  };

  /* ---- A row's two cells ---- */
  const waiting = (x: number, yc: number, on: number, width = 118) => (
    <span
      style={abs({
        left: x,
        top: yc - 5,
        width,
        height: 10,
        borderRadius: 5,
        background: S.soft,
        opacity: on,
      })}
    />
  );
  const cells = (p: Person, i: number, yc: number) => {
    const mx = W3[0] + 24;
    const wx = W3[1] + 24;
    /* The fourth row is one of the many still to come. */
    const mailAt = i < 3 ? MAIL + STEP * i : Infinity;
    const whyAt = i < 3 ? WHY + STEP * i : Infinity;
    const mail = prog(frame, mailAt + 2, 9);
    return (
      <div key={`cells-${p.name}`} style={abs({ left: 0, top: 0 })}>
        {waiting(mx, yc, 1 - prog(frame, mailAt, 5))}
        {mail > 0 && (
          <span
            style={abs({
              left: mx,
              top: yc - 12 + (1 - mail) * 5,
              lineHeight: "24px",
              fontSize: 17,
              color: S.ink,
              whiteSpace: "nowrap",
              opacity: mail,
            })}
          >
            {p.email}
          </span>
        )}
        {/* Why now: what has just happened there, as tags. */}
        {waiting(wx, yc, 1 - prog(frame, whyAt, 5), 96)}
        {frame >= whyAt && (
          <span style={abs({ left: wx, top: yc - 15, display: "flex", gap: 8 })}>
            {p.tags.map(([name, colour], j) => {
              const on = prog(frame, whyAt + 2 + 4 * j, 9);
              return (
                <span
                  key={name}
                  style={{
                    ...tag(colour),
                    height: 30,
                    padding: "0 11px",
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: 600,
                    lineHeight: "28px",
                    whiteSpace: "nowrap",
                    opacity: on,
                    transform: `translateY(${(1 - on) * 5}px)`,
                  }}
                >
                  {name}
                </span>
              );
            })}
          </span>
        )}
      </div>
    );
  };

  /* ---- The sheet, drawn in the scene's own coordinates ---- */
  const picked = pulled ? prog(frame, PICK, 14) : 0;
  const sheet = (
    <>
      {/* The row the chat names. */}
      {picked > 0 && (
        <span
          style={abs({
            left: B.x,
            top: ROWS + ROW * PICKED,
            width: B.w,
            height: ROW,
            background: "#3b49e0",
            opacity: 0.075 * picked,
          })}
        />
      )}
      {PEOPLE.map((p, i) => {
        const yc = i < 3 ? lerp(LINE_Y(i), slotY(i), spread(i)) : slotY(i);
        return (
          <div key={p.name}>
            {person(p, "light", yc, i < 3 ? i : undefined)}
            {cells(p, i, yc)}
          </div>
        );
      })}
      {/* Row lines. The third is the printed list's lower rule. */}
      {[1, 2, 4, 5].map((k) => (
        <span
          key={k}
          style={abs({
            left: B.x,
            top: ROWS + ROW * k,
            width: B.w,
            height: 1,
            background: S.line,
          })}
        />
      ))}
      <span
        style={abs({
          left: rule.left,
          top: rule.y[1],
          width: rule.right - rule.left,
          height: 1,
          background: S.line,
        })}
      />
      {/* The head. */}
      <div
        style={abs({
          left: B.x,
          top: TOP,
          width: B.w,
          height: HEAD,
          background: S.head,
        })}
      />
      <span
        style={abs({
          left: rule.left,
          top: rule.y[0],
          width: rule.right - rule.left,
          height: 1,
          background: S.line,
        })}
      />
      {W3.slice(0, 2).map((x) => (
        <span
          key={x}
          style={abs({
            left: x,
            top: TOP,
            width: 1,
            height: DEPTH,
            background: S.soft,
          })}
        />
      ))}
      {[
        { x: B.x + 24, icon: <User size={15} />, label: "Person" },
        { x: W3[0] + 24, icon: <Mail size={15} />, label: "Work email" },
        { x: W3[1] + 24, icon: <Sparkles size={15} />, label: "Why now" },
      ].map((col) => (
        <span
          key={col.label}
          style={abs({
            left: col.x,
            top: TOP,
            height: HEAD,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13.5,
            fontWeight: 500,
            color: S.muted,
            whiteSpace: "nowrap",
          })}
        >
          {col.icon}
          {col.label}
        </span>
      ))}
    </>
  );

  /* ---- The sheet's box ----
     Until the pull back it is the window under the blind's edge. Then it
     shrinks into the chat: smaller, and cut to its first two columns. */
  const shrink = pulled ? spring(pf, 0, 28, 0.08) : 0;
  const k = lerp(1, SMALL, shrink);
  const sheetBox = pulled
    ? {
        x: lerp(B.x, WIDGET.x, shrink),
        y: lerp(TOP, WIDGET.y, shrink),
        w: lerp(B.w, WIDGET.w, shrink),
        h: lerp(B.y + B.h - TOP, WIDGET.h, shrink),
        /* What of the scene stands in its corner. */
        ox: B.x,
        oy: TOP,
        round: `${lerp(0, 12, shrink)}px ${lerp(0, 12, shrink)}px ${lerp(18, 12, shrink)}px ${lerp(18, 12, shrink)}px`,
      }
    : {
        x: win.x,
        y: edge,
        w: win.w,
        h: Math.max(0, win.y + win.h - edge),
        ox: win.x,
        oy: edge,
        round: `0 0 ${radius}px ${radius}px`,
      };
  /* What the chat holds stays until the dark has come down over it. */
  const held = closing && c > 24 ? 0 : 1;

  /* ---- The question, on its way from the bar to a message ---- */
  const fly = pulled ? spring(pf, 0, 24, 0.12) : 0;
  const askW = (widths.q || WHO.length * 7.6) + BUBBLE.pad * 2;
  const bubble = {
    x: lerp(B.x, BUBBLE.right - askW, fly),
    y: lerp(B.y, BUBBLE.y, fly),
    w: lerp(B.w, askW, fly),
    h: lerp(BAR, BUBBLE.h, fly),
  };

  /* ---- The cursor: a block of lavender, wherever the typing is ---- */
  const cursor = (() => {
    const blinkOn = Math.floor(frame / 9) % 2 === 0;
    const block = { w: CW, h: 20, on: 1 };
    /* In the terminal's lower box, after whatever has been typed there. */
    const lower = {
      x: A.x + TERM.text + moved * CW,
      y: A.y + TERM.box + 19,
    };
    if (closing) {
      // Back on the first line, once the terminal is.
      return c < 34
        ? null
        : { ...block, x: A.x + TERM.text, y: A.y + TERM.ask, on: prog(c, 34, 6) };
    }
    if (pulled) return null;
    if (frame >= TYPE3 - 10) {
      // In the bar, after whatever of the question has been typed.
      const typing = frame >= TYPE3 && frame < ENTER3 - 5;
      return {
        x: lerp(seat(MOVE), BAR_X + asked * BAR_CW, prog(frame, TYPE3 - 10, 8)),
        y: BAR_Y,
        w: BAR_CW,
        h: 18,
        on: typing || blinkOn ? 1 : 0,
      };
    }
    if (frame >= M) {
      // It rides up into the bar, to the end of the line it just typed.
      return {
        x: lerp(lower.x, seat(MOVE), pm),
        y: lerp(lower.y, BAR_Y, pm) - 22 * Math.sin(Math.PI * clamp01(pm)),
        w: lerp(CW, BAR_CW, pm),
        h: lerp(20, 18, pm),
        on: mf < 26 || blinkOn ? 1 : 0,
      };
    }
    if (frame >= ENTER) {
      const typing = frame >= TYPE2 && frame < ENTER2 - 4;
      return { ...block, ...lower, on: typing || blinkOn ? 1 : 0 };
    }
    const line = typed[1] > 0 ? 1 : 0;
    const typing = frame >= 12 && frame < ENTER - 4;
    return {
      ...block,
      x: A.x + TERM.text + typed[line] * CW,
      y: A.y + TERM.ask + TERM.lead * line,
      on: typing || blinkOn ? 1 : 0,
    };
  })();

  const tool = (
    y: number,
    from: number,
    until: number,
    label: string,
    busy: string,
    result: ReactNode,
  ) => {
    if (frame < from) return null;
    const done = frame >= until;
    return (
      <div
        style={abs({
          left: A.x + TERM.pad,
          top: y - 12,
          width: A.w - TERM.pad * 2,
          display: "flex",
          alignItems: "center",
          gap: 11,
          lineHeight: "24px",
          whiteSpace: "nowrap",
          opacity: prog(frame, from, 4) * chrome,
        })}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: done ? N.green : N.orange,
            opacity: done || Math.floor(frame / 6) % 2 ? 1 : 0.4,
          }}
        />
        <span>
          <span style={{ fontWeight: 600 }}>pipe0</span>
          <span style={{ color: N.soft }}> - {label}</span>
          <span style={{ color: N.dim }}> (MCP)</span>
        </span>
        <span style={{ marginLeft: "auto", color: done ? N.green : N.dim }}>
          {done ? result : busy}
        </span>
      </div>
    );
  };
  const box: CSSProperties = {
    borderRadius: 9,
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255,255,255,0.03)",
  };

  /* The window's three lights, the one thing every window keeps. */
  const lights = (on: number) =>
    ["#ff5f57", "#febc2e", "#28c840"].map((light, n) => (
      <span
        key={light}
        style={abs({
          left: win.x + 17 + n * 19,
          top: win.y + 12.5,
          width: 11,
          height: 11,
          borderRadius: "50%",
          background: light,
          opacity: on,
        })}
      />
    ));
  /* The terminal's title, and the rule under its strip. */
  const title = (on: number) => (
    <>
      <span
        style={abs({
          left: win.x + win.w / 2 - 34,
          top: win.y + 6,
          lineHeight: "24px",
          fontFamily: MONO,
          fontSize: 13,
          color: N.soft,
          whiteSpace: "nowrap",
          opacity: on,
        })}
      >
        claude · ~/gtm
      </span>
      <span
        style={abs({
          left: win.x,
          top: win.y + TERM.strip - 1,
          width: win.w,
          height: 1,
          background: N.line,
          opacity: on,
        })}
      />
    </>
  );

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="In a terminal, an agent finds a list of people through pipe0. Asked to move it to a sheet, the terminal becomes one, far larger than the frame, and each person's work email and the reason to write now fill in. Asked who to write to first, the sheet shrinks into a chat with Claude, where the same table stands above the answer."
    >
      <div className="hero-scene-inner" aria-hidden>
        {/* Hidden copies, to measure how wide the sheet's type sets each
            word. */}
        {PEOPLE.slice(0, 3).map((p, i) => (
          <span key={p.name}>
            <Measure id={`n${i}`} text={p.name} size={20} weight={600} />
            <Measure id={`t${i}`} text={p.title} size={14.5} weight={400} />
            <Measure id={`c${i}`} text={`· ${p.company}`} size={14.5} weight={400} />
          </span>
        ))}
        <Measure id="q" text={WHO} size={15.5} weight={500} />

        {/* The printed list's rules, where they run past the window. */}
        {mf > 0 &&
          mf < 34 &&
          rule.y.map((y, n) => (
            <span
              key={n}
              style={abs({
                left: rule.left,
                top: y,
                width: rule.right - rule.left,
                height: 1,
                background: "rgba(255,255,255,0.6)",
                opacity: 1 - prog(mf, 20, 12),
              })}
            />
          ))}

        {/* The window's shadow and edge. */}
        <div
          style={abs({
            left: win.x,
            top: win.y,
            width: win.w,
            height: win.h,
            borderRadius: radius,
            boxShadow:
              "0 0 0 1px rgba(20,26,90,0.1), 0 36px 80px rgba(18,24,74,0.34), 0 6px 18px rgba(18,24,74,0.14)",
          })}
        />

        {/* The chat's page: there from the moment the view pulls back,
            behind the sheet, so it is what the sheet turns out to lie on. */}
        {pulled && (
          <div
            style={abs({
              left: win.x,
              top: win.y,
              width: win.w,
              height: win.h,
              borderRadius: radius,
              background: P.page,
              boxShadow: "inset 0 1px 0 #fff",
              opacity: prog(pf, 0, 5),
            })}
          />
        )}

        {/* The sheet. */}
        <div
          style={abs({
            left: sheetBox.x,
            top: sheetBox.y,
            width: sheetBox.w,
            height: sheetBox.h,
            borderRadius: sheetBox.round,
            overflow: "hidden",
            background: "#fff",
            color: S.ink,
            boxShadow: pulled
              ? `0 0 0 1px rgba(232,228,216,${shrink}), 0 1px 3px rgba(60,50,30,${0.06 * shrink})`
              : undefined,
            opacity: held,
          })}
        >
          <div
            style={abs({
              left: 0,
              top: 0,
              width: 1200,
              height: DEPTH,
              transformOrigin: "0 0",
              transform: `scale(${k}) translate(${-sheetBox.ox}px, ${-sheetBox.oy}px)`,
            })}
          >
            {sheet}
          </div>
        </div>

        {/* ---- The dark: the whole terminal, then the sheet's bar ---- */}
        {!pulled && (
          <div
            style={abs({
              left: 0,
              top: 0,
              width: 1200,
              height: DEPTH,
              clipPath: `inset(${win.y}px ${1200 - win.x - win.w}px ${DEPTH - edge}px ${win.x}px round ${radius}px ${radius}px ${blind > 0 ? 0 : radius}px ${blind > 0 ? 0 : radius}px)`,
              color: N.ink,
              fontFamily: MONO,
              fontSize: 16,
            })}
          >
            <div
              style={abs({
                left: win.x,
                top: win.y,
                width: win.w,
                height: win.h,
                borderRadius: `${radius}px ${radius}px 0 0`,
                background: DARK,
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.06)",
              })}
            />
            {lights(chrome)}
            {title(chrome)}
            <Crab
              x={lerp(win.x + win.w / 2 - 60, win.x + 20, pm)}
              y={lerp(win.y + 11.5, win.y + BAR / 2 - 6.5, pm)}
              unit={lerp(1.6, 1.7, pm)}
            />

            {/* The first prompt: typed into a box at the top. */}
            <div
              style={abs({
                ...box,
                left: BOX.x,
                top: BOX.y,
                width: BOX.w,
                height: lerp(BOX.h, 66, boxTall),
                opacity: 1 - prog(frame, ENTER, 5),
              })}
            />
            {inTerminal && (
              <span
                style={abs({
                  left: A.x + TERM.mark,
                  top: A.y + TERM.ask - 12,
                  lineHeight: "24px",
                  color: LAVENDER,
                  opacity: chrome,
                })}
              >
                &gt;
              </span>
            )}
            {inTerminal &&
              [0, 1].map((idx) => (
                <span
                  key={idx}
                  style={abs({
                    left: A.x + TERM.text,
                    top: A.y + TERM.ask + TERM.lead * idx - 12,
                    lineHeight: "24px",
                    color: frame < ENTER ? N.ink : "#d5d9ee",
                    whiteSpace: "pre",
                    opacity: chrome,
                  })}
                >
                  {ASK[idx].slice(0, typed[idx])}
                </span>
              ))}

            {/* What the agent does with it, and the second prompt. */}
            {inTerminal && (
              <>
                {frame >= ENTER + 1 && frame < TOOL1 && (
                  <div
                    style={abs({
                      left: A.x + TERM.pad,
                      top: A.y + TERM.tool1 - 12,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      lineHeight: "24px",
                      color: N.orange,
                    })}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="-7 -7 14 14"
                      style={{ transform: `rotate(${frame * 14}deg)` }}
                    >
                      {[0, 60, 120].map((deg) => (
                        <line
                          key={deg}
                          x1="-6"
                          y1="0"
                          x2="6"
                          y2="0"
                          stroke={N.orange}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          transform={`rotate(${deg})`}
                        />
                      ))}
                    </svg>
                    Thinking…
                  </div>
                )}
                {tool(
                  A.y + TERM.tool1,
                  TOOL1,
                  FOUND,
                  "search people",
                  "searching…",
                  "25 found",
                )}
                {tool(
                  A.y + TERM.tool2,
                  TOOL2,
                  MADE,
                  "create sheet",
                  "creating…",
                  <span
                    style={{
                      color: LAVENDER,
                      textDecoration: "underline",
                      textUnderlineOffset: 3,
                    }}
                  >
                    growth-leaders ↗
                  </span>,
                )}
                <div
                  style={abs({
                    ...box,
                    left: A.x + TERM.pad,
                    top: A.y + TERM.box,
                    width: A.w - TERM.pad * 2,
                    height: 38,
                    opacity: prog(frame, ENTER, 5) * chrome,
                  })}
                >
                  <span
                    style={abs({
                      left: 15,
                      top: 6,
                      lineHeight: "24px",
                      color: LAVENDER,
                    })}
                  >
                    &gt;
                  </span>
                  <span
                    style={abs({
                      left: TERM.text - TERM.pad - 1,
                      top: 6,
                      lineHeight: "24px",
                      whiteSpace: "pre",
                      color: frame < ENTER2 ? N.ink : "#d5d9ee",
                    })}
                  >
                    {MOVE.slice(0, moved)}
                  </span>
                </div>
              </>
            )}

            {/* The bar's line: "Move this data to a sheet.", and later the
                question typed in its place. */}
            {frame >= M && barInk > 0 && (
              <>
                <span
                  style={abs({
                    left: B.x + 44,
                    top: win.y + BAR / 2 - 12,
                    lineHeight: "24px",
                    fontSize: 14.5,
                    color: LAVENDER,
                    opacity: barInk,
                  })}
                >
                  &gt;
                </span>
                <span
                  style={abs({
                    left: BAR_X,
                    top: win.y + BAR / 2 - 12,
                    lineHeight: "24px",
                    fontSize: 14.5,
                    whiteSpace: "pre",
                    opacity: barInk,
                  })}
                >
                  {frame < TYPE3 ? (
                    <span style={{ opacity: moveInk }}>{MOVE}</span>
                  ) : (
                    WHO.slice(0, asked)
                  )}
                </span>
              </>
            )}

            {/* The printed list: two rules and three people. */}
            {frame < M + 64 && (
              <>
                {rule.y.map((y, n) => (
                  <span
                    key={n}
                    style={abs({
                      left: rule.left,
                      top: y,
                      width:
                        (rule.right - rule.left) *
                        prog(frame, n ? LINE[2] + 4 : FOUND, 6),
                      height: 1,
                      background: "rgba(255,255,255,0.2)",
                    })}
                  />
                ))}
                {PEOPLE.slice(0, 3).map((p, i) =>
                  frame < LINE[i]
                    ? null
                    : person(
                        p,
                        "dark",
                        lerp(LINE_Y(i), slotY(i), spread(i)),
                        i,
                        prog(frame, LINE[i], 5),
                      ),
                )}
              </>
            )}
          </div>
        )}

        {/* The blind's roll: a line of light along the edge while it
            moves. */}
        {!pulled && blind > 0.02 && blind < 0.98 && (
          <span
            style={abs({
              left: win.x,
              top: edge - 3,
              width: win.w,
              height: 4,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(203,197,247,0.9) 60%, rgba(255,255,255,0.6) 100%)",
            })}
          />
        )}

        {/* ---- The chat ---- */}
        {pulled && (
          <>
            {/* The question: the sheet's bar, lifted off and set as a
                message. Its dark gives way to the chat's own paper. */}
            <div
              style={abs({
                left: bubble.x,
                top: bubble.y,
                width: bubble.w,
                height: bubble.h,
                borderRadius: `${lerp(18, 20, fly)}px ${lerp(18, 20, fly)}px ${lerp(0, 20, fly)}px ${lerp(0, 20, fly)}px`,
                background: P.bubble,
                opacity: held,
                overflow: "hidden",
              })}
            >
              <div
                style={abs({
                  inset: 0,
                  background: DARK,
                  opacity: 1 - prog(pf, 3, 12),
                })}
              />
            </div>
            <div style={abs({ left: 0, top: 0, opacity: held })}>
              {(() => {
                /* The words ride in the bar: always the same place in it. */
                const at = {
                  x: bubble.x + lerp(BAR_X - B.x, BUBBLE.pad, fly),
                  y: bubble.y + bubble.h / 2,
                };
                return (
                  <Reset
                    text={WHO}
                    t={inOut(clamp01((pf - 2) / 16))}
                    from={{ ...at, size: 14.5 }}
                    to={{ ...at, size: 15.5 }}
                    width={widths.q}
                    ink={pf < 9 ? N.ink : P.ink}
                    weight={500}
                  />
                );
              })()}
            </div>

            {/* The chat's strip: the lights, and whose chat it is. */}
            {lights(prog(pf, 14, 12))}
            <span
              style={abs({
                left: win.x + win.w / 2 - 34,
                top: win.y + 5,
                display: "flex",
                alignItems: "center",
                gap: 7,
                lineHeight: "24px",
                fontSize: 13.5,
                fontWeight: 500,
                color: P.soft,
                whiteSpace: "nowrap",
                opacity: prog(pf, 16, 12) * (closing ? 1 - prog(c, 2, 8) : 1),
              })}
            >
              <img
                src="/media/website/logos/agent-claude.svg"
                alt=""
                width={14}
                height={14}
              />
              Claude
            </span>

            {/* The answer, a word at a time, under the table. */}
            <span
              style={abs({
                left: WIDGET.x,
                top: REPLY_Y - 12,
                lineHeight: "24px",
                fontSize: 17,
                color: P.ink,
                whiteSpace: "pre",
                opacity: held,
              })}
            >
              {ANSWER.map((w, i) => (
                <span key={i} style={{ opacity: prog(frame, REPLY + 3 * i, 6) }}>
                  {w}{" "}
                </span>
              ))}
            </span>

            {/* The composer. */}
            {(() => {
              const on = prog(pf, 20, 14) * held;
              return (
                <div
                  style={abs({
                    left: COMPOSER.x,
                    top: COMPOSER.y + (1 - prog(pf, 20, 14)) * 10,
                    width: COMPOSER.w,
                    height: COMPOSER.h,
                    borderRadius: 16,
                    border: `1px solid ${P.line}`,
                    background: "#fff",
                    boxShadow: "0 2px 10px rgba(60,50,30,0.06)",
                    opacity: on,
                  })}
                >
                  <span
                    style={abs({
                      left: 18,
                      top: 12,
                      lineHeight: "24px",
                      fontSize: 15.5,
                      color: "#9d9a90",
                      whiteSpace: "nowrap",
                    })}
                  >
                    Reply to Claude
                  </span>
                  <span
                    style={abs({
                      right: 8,
                      top: 8,
                      width: 30,
                      height: 30,
                      borderRadius: 9,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: P.clay,
                      color: "#fff",
                    })}
                  >
                    <ArrowUp size={17} strokeWidth={2.4} />
                  </span>
                </div>
              );
            })()}

            {/* Closing: the dark comes down, and the window under it is the
                terminal the film began in. */}
            {closing && (
              <>
                <div
                  style={abs({
                    left: win.x,
                    top: win.y,
                    width: win.w,
                    height: win.h * down,
                    borderRadius:
                      down > 0.97
                        ? radius
                        : `${radius}px ${radius}px 0 0`,
                    background: DARK,
                    backgroundSize: `${win.w}px ${win.h}px`,
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.06)",
                  })}
                />
                {down > 0.02 && down < 0.98 && (
                  <span
                    style={abs({
                      left: win.x,
                      top: win.y + win.h * down - 1,
                      width: win.w,
                      height: 4,
                      background:
                        "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(203,197,247,0.9) 40%, rgba(255,255,255,0) 100%)",
                    })}
                  />
                )}
                {lights(1)}
                {title(chrome)}
                <div style={abs({ left: 0, top: 0, opacity: chrome })}>
                  <Crab x={win.x + win.w / 2 - 60} y={win.y + 11.5} unit={1.6} />
                </div>
                <div
                  style={abs({
                    ...box,
                    left: BOX.x,
                    top: BOX.y,
                    width: BOX.w,
                    height: BOX.h,
                    opacity: chrome,
                  })}
                />
                <span
                  style={abs({
                    left: A.x + TERM.mark,
                    top: A.y + TERM.ask - 12,
                    lineHeight: "24px",
                    fontFamily: MONO,
                    fontSize: 16,
                    color: LAVENDER,
                    opacity: chrome,
                  })}
                >
                  &gt;
                </span>
              </>
            )}
          </>
        )}

        {/* The cursor. */}
        {cursor && (
          <span
            style={abs({
              left: cursor.x,
              top: cursor.y - cursor.h / 2,
              width: cursor.w,
              height: cursor.h,
              borderRadius: 1.5,
              background: LAVENDER,
              opacity: cursor.on,
            })}
          />
        )}
      </div>
    </div>
  );
}

/* ---- The still ---- */

/**
 * What a phone shows in place of the film: one card, whole, with room
 * around it. The ask in the terminal's dark bar, and under it the three
 * people it found, each with their company and the reason to write now
 * (no job titles: with them the line is cut short on most phones). The
 * same people, portraits, words and colours as the film.
 *
 * It is plain markup that the server prints as it stands, so nothing is
 * measured or moved after the page has loaded. (Until 2026-12-14 a phone
 * got one frame of the film, enlarged and cut off by the sky's edges; it
 * was set by script, so the page opened on another frame and jumped.)
 * The sky behind it is the film's dawn (film-hero.tsx, `SkyHero`).
 */
export function HeroStill() {
  return (
    <div
      role="img"
      aria-label="An agent is asked to find growth leaders at Series B SaaS startups. Under the ask, three people it found through pipe0, each with what has just happened at their company."
      className="overflow-hidden rounded-[16px] bg-white text-left shadow-[0_1px_2px_rgba(20,26,90,0.12),0_18px_40px_-18px_rgba(20,26,90,0.45)]"
    >
      <div aria-hidden>
        <p
          className="flex gap-2.5 px-4 py-3.5 text-[12.5px] leading-[1.5]"
          style={{ background: DARK, color: N.ink, fontFamily: MONO }}
        >
          <span className="relative mt-[5px] h-2 w-[11px] shrink-0">
            <Crab x={0} y={0} unit={1} />
          </span>
          <span style={{ color: N.dim }}>&gt;</span>
          <span className="text-pretty">{ASK[0]}</span>
        </p>
        <ul>
          {PEOPLE.slice(0, 3).map((p) => {
            const [why, colour] = p.tags[0];
            return (
              <li
                key={p.name}
                className="flex items-center gap-3 border-t px-4 py-3.5"
                style={{ borderColor: S.line }}
              >
                <span className="relative size-10 shrink-0">
                  <Face index={p.face} x={0} y={0} size={40} radius={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className="block truncate text-[15px] font-semibold leading-[1.3] tracking-[-0.01em]"
                    style={{ color: S.ink }}
                  >
                    {p.name}
                  </span>
                  <span
                    className="block truncate text-[12.5px] leading-[1.4]"
                    style={{ color: S.muted }}
                  >
                    {p.company}
                  </span>
                </span>
                <span
                  className="shrink-0 whitespace-nowrap rounded-[7px] px-2.5 text-[12px] font-semibold leading-[24px]"
                  style={tag(colour)}
                >
                  {why}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
