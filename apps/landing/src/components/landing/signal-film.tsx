import { useRef, type CSSProperties } from "react";
import {
  DARK,
  LIFT,
  OURS,
  S,
  abs,
  clamp01,
  lerp,
  prog,
  spring,
  useFilmFrame,
  useSceneScale,
  useSkyHour,
} from "@/components/landing/film-kit";
import { colours, tag, type Colour } from "@/components/landing/landing-well";

/**
 * The film on /sales-signals: every signal about your accounts as time
 * passes, and the one only you would think to ask for.
 *
 * A list of the accounts a team sells to, full from the first frame, under
 * the agent's bar with the team's standing ask: flag any account that
 * raises a round and then hires in sales. Each row is the last 30 days of
 * one account, a strip that runs into today, and beside today the account
 * (a company: its mark and domain, no face, so the film is not the CRM
 * film's list of people) and the name of its newest signal. The head says
 * what the dots' colours are.
 *
 * The list is close, as the homepage film's sheet is: large rows, the
 * window running on past the frame's foot. Time moves, sideways.
 * Days pass at a steady pace, every signal drifts back into the past, and
 * at 30 days it leaves the strip. New signals drop onto today: job
 * changes in coral, funding rounds in indigo, sales hires in yellow. Where
 * a sales hire lands while a funding round is still inside the 30 days,
 * an indigo arc joins the two, and the row's signal becomes the one
 * nobody sells: "Raised, then hiring sales", the tag re-setting in place
 * from the hire's name to the team's own. It stays for as long as both
 * are in the window and lets go when the round ages out.
 *
 * Florian, 2026-12-21, on the three product films: round 2's camera
 * (zoom, blur, a window running off the screen, the same on every page)
 * was noise; round 3 kept every window still, lost the depth that made
 * the films feel made, and faded to loop. Round 4 turned the list in 3D,
 * which he called the worst yet and not of the brand: the homepage film's
 * depth is size, flat and front-on. So this film is close and flat, and
 * its motion is sideways, with time. The CRM film's records drop in from
 * the top; the workflows film grows a card into a window.
 *
 * It loops without a seam by construction: every account's signals
 * repeat on the film's period of 36 days, so every frame is a function of
 * the day.
 *
 * Same stage as the other films (film-kit.tsx): 1200x500, 30 frames a
 * second, ?film=<frame>. A phone gets `SignalStill`.
 */

const ASK =
  "Watch these accounts. Flag any that raise a round, then hire in sales.";

type Kind = "job" | "funding" | "hiring";
const KINDS: Record<Kind, { name: string; colour: Colour }> = {
  job: { name: "Job change", colour: "coral" },
  funding: { name: "Funding round", colour: "indigo" },
  hiring: { name: "Hiring in sales", colour: "yellow" },
};
/** The signal the team asked for, made of two of the others. */
const JOINED = "Raised, then hiring sales";

/* ---- Time ---- */

/** Frames a day. */
const D = 12;
/** The film's period, in days: every signal repeats on it. */
const PERIOD = 36;
const DURATION = PERIOD * D;
/** How many days the strip holds. */
const WINDOW = 30;
/** Frames from a sales hire landing to the arc being drawn and the two
 *  becoming one signal. */
const BIND = 20;

type Account = {
  company: string;
  domain: string;
  /** The tint of its mark: a company, not a person, so no face. */
  tint: [string, string];
  /** The day of the period each signal lands on. */
  signals: [Kind, number][];
};

/* Northwind and Oakridge each get the joined signal once a period, at
   different times, so it is always somewhere on the list and comes and
   goes. */
const ACCOUNTS: Account[] = [
  { company: "Northwind", domain: "northwind.io", tint: ["#e4e7fd", "#3b49e0"], signals: [["job", 30], ["funding", 4], ["hiring", 14]] },
  { company: "Fernhill", domain: "fernhill.com", tint: ["#dff3e8", "#1f8a5b"], signals: [["job", 8], ["hiring", 25]] },
  { company: "Oakridge", domain: "oakridge.so", tint: ["#fdeedd", "#b8641c"], signals: [["funding", 20], ["hiring", 31]] },
  { company: "Vireo", domain: "vireo.app", tint: ["#e9e2fb", "#6b45c9"], signals: [["job", 2], ["job", 21]] },
  { company: "Helio Labs", domain: "heliolabs.com", tint: ["#fff4cf", "#a87a00"], signals: [["hiring", 11], ["funding", 13]] },
  { company: "Brightline", domain: "brightline.co", tint: ["#ffe4de", "#c4422b"], signals: [["hiring", 16], ["job", 34]] },
  { company: "Cobalt", domain: "cobalt.io", tint: ["#dfeefc", "#1f6fb8"], signals: [["funding", 9]] },
];

/** A signal as it stands at a frame: when it landed, and its age in
 *  days. */
type Seen = { kind: Kind; landed: number; age: number };

/** Every signal of an account inside the window at `frame`, from every
 *  turn of the period that reaches it. */
function seen(a: Account, frame: number): Seen[] {
  const out: Seen[] = [];
  for (const [kind, day] of a.signals) {
    for (const turn of [-1, 0, 1]) {
      const landed = (day + turn * PERIOD) * D;
      const age = (frame - landed) / D;
      if (age >= 0 && age <= WINDOW + 0.5) out.push({ kind, landed, age });
    }
  }
  return out;
}

/** A funding round and a later sales hire, both inside the window, and
 *  the hire bound to it by now. */
function joinedPair(a: Account, frame: number) {
  const s = seen(a, frame);
  for (const hire of s) {
    if (hire.kind !== "hiring" || frame < hire.landed + BIND) continue;
    const round = s.find(
      (f) => f.kind === "funding" && f.landed <= hire.landed && f.age <= WINDOW,
    );
    if (round) return { round, hire };
  }
  return null;
}

/** What the last column says at `frame`. */
function labelAt(a: Account, frame: number): string {
  if (joinedPair(a, frame)) return JOINED;
  const s = seen(a, frame).filter((m) => m.age <= WINDOW);
  if (!s.length) return "";
  const newest = s.reduce((x, y) => (y.age < x.age ? y : x));
  return KINDS[newest.kind].name;
}

/* ---- Geometry ---- */

/** The list runs on below the scene's 500 and is cut off by the sky's
 *  edge. */
const DEPTH = 700;
const W = { x: 80, y: 30, w: 1040 };
const BAR = 56;
const HEAD = 54;
const LABELS = 40;
const ROW = 76;
const HEADY = W.y + BAR;
const LABELY = HEADY + HEAD;
const ROWS = LABELY + LABELS;
const rowMid = (r: number) => ROWS + r * ROW + ROW / 2;
/** The strip runs from 30 days ago to today; then the account and its
 *  signal. */
const COL = { strip: 112, today: 596, account: 640, signal: 868 };
const DAY = (COL.today - COL.strip) / WINDOW;
const dayX = (age: number) => COL.today - age * DAY;
const DOT = 16;

/* ---- Parts ---- */

/** A signal on the strip: a glossy dot in its kind's colour. It drops onto
 *  today with a ring that widens once, drifts back, and fades as it
 *  leaves the window. */
function Dot({ m, y, frame }: { m: Seen; y: number; frame: number }) {
  const [light, body, edge] = colours[KINDS[m.kind].colour];
  const x = dayX(m.age);
  const t = spring(frame, m.landed, 16, 0.34);
  const ring = prog(frame, m.landed + 3, 18);
  const leaving = clamp01((WINDOW + 0.5 - m.age) / 1.5);
  return (
    <>
      {ring < 1 && (
        <span
          style={abs({
            left: x - DOT / 2 - 11 * ring,
            top: y - DOT / 2 - 11 * ring,
            width: DOT + 22 * ring,
            height: DOT + 22 * ring,
            borderRadius: "50%",
            border: `1.5px solid ${body}`,
            opacity: 0.55 * (1 - ring),
          })}
        />
      )}
      <span
        style={abs({
          left: x - DOT / 2,
          top: y - DOT / 2 - (1 - t) * 18,
          width: DOT,
          height: DOT,
          borderRadius: "50%",
          opacity: clamp01((frame - m.landed) / 4) * leaving,
          background: `radial-gradient(circle at 35% 30%, ${light} 0%, ${body} 62%, ${edge} 100%)`,
          boxShadow: "0 1px 2px rgba(20,26,90,0.25)",
        })}
      />
    </>
  );
}

/** The arc that binds a funding round to the sales hire after it. It
 *  draws once, rides along with the two, and lets go as the round leaves
 *  the window. */
function Arc({
  round,
  hire,
  y,
  frame,
}: {
  round: Seen;
  hire: Seen;
  y: number;
  frame: number;
}) {
  const drawn = prog(frame, hire.landed + 4, BIND - 4);
  if (drawn <= 0) return null;
  const from = dayX(round.age);
  const to = dayX(hire.age);
  const top = y - 10;
  const lift = 24;
  const going = clamp01((WINDOW - round.age) / 1.2);
  return (
    <svg
      width={1200}
      height={DEPTH}
      style={abs({ left: 0, top: 0, overflow: "visible", opacity: going })}
      fill="none"
    >
      <path
        d={`M${from} ${top} C${from} ${top - lift} ${to} ${top - lift} ${to} ${top}`}
        stroke="rgba(59,73,224,0.18)"
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - drawn}
      />
      <path
        d={`M${from} ${top} C${from} ${top - lift} ${to} ${top - lift} ${to} ${top}`}
        stroke={OURS}
        strokeWidth={2.4}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - drawn}
      />
    </svg>
  );
}

/** A tag's face for a signal's name: the team's own is solid indigo. */
function face(name: string): CSSProperties {
  if (name === JOINED)
    return {
      color: "#fff",
      background: `linear-gradient(180deg, #5a66f0 0%, ${OURS} 100%)`,
      border: "1px solid #2a35b0",
      boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 12px -4px rgba(42,53,176,0.6)",
    };
  const kind = (Object.keys(KINDS) as Kind[]).find((k) => KINDS[k].name === name);
  return tag(kind ? KINDS[kind].colour : "indigo");
}

/** Roughly how wide a tag is for a name, at the tag's type size. */
const tagWidth = (name: string) => name.length * 8 + 26;

/**
 * The last column: the newest signal's name, or the team's own. When it
 * changes, the tag re-sets in place, as the homepage film re-sets a word:
 * one box goes from the old name's width to the new one's, and one face
 * gives way to the other inside it.
 */
function Named({ from, to, y, t }: { from: string; to: string; y: number; t: number }) {
  if (!from && !to) return null;
  const w = lerp(from ? tagWidth(from) : tagWidth(to), to ? tagWidth(to) : 0, t);
  const out = clamp01(t / 0.45);
  const cross = clamp01((t - 0.3) / 0.45);
  const box: CSSProperties = {
    height: 32,
    borderRadius: 9,
    fontSize: 15,
    fontWeight: 600,
    lineHeight: "30px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    paddingLeft: 12,
  };
  return (
    <span style={abs({ left: COL.signal, top: y - 16, width: w, height: 32 })}>
      {from && t < 1 && (
        <span style={{ ...abs({ inset: 0 }), ...box, ...face(from), opacity: 1 - out }}>
          {from}
        </span>
      )}
      {to && (
        <span style={{ ...abs({ inset: 0 }), ...box, ...face(to), opacity: cross }}>
          {to}
        </span>
      )}
    </span>
  );
}

function Row({ a, r, frame }: { a: Account; r: number; frame: number }) {
  const y = rowMid(r);
  const marks = seen(a, frame);
  const pair = joinedPair(a, frame);
  const name = labelAt(a, frame);
  /* When the name last changed, and what it was: the tag re-sets from
     that to this. */
  let since = 0;
  while (since < 24 && labelAt(a, frame - since - 1) === name) since++;
  const was = since >= 24 ? name : labelAt(a, frame - since - 1);
  const t = since >= 24 ? 1 : spring(since, 0, 18, 0.12);
  /* The row is lit while it holds the team's own signal. */
  const lit = pair ? prog(frame, pair.hire.landed + BIND, 12) : 0;
  return (
    <>
      {lit > 0 && (
        <span
          style={abs({
            left: W.x,
            top: ROWS + r * ROW,
            width: W.w,
            height: ROW - 1,
            background: `rgba(59,73,224,${0.06 * lit})`,
          })}
        />
      )}
      <span
        style={abs({
          left: W.x,
          top: ROWS + (r + 1) * ROW - 1,
          width: W.w,
          height: 1,
          background: S.soft,
        })}
      />
      {/* The strip: a hairline from 30 days ago to today. */}
      <span
        style={abs({
          left: COL.strip,
          top: y - 0.5,
          width: COL.today - COL.strip,
          height: 1,
          background: S.line,
        })}
      />
      {marks.map((m) => (
        <Dot key={m.landed} m={m} y={y} frame={frame} />
      ))}
      {pair && <Arc round={pair.round} hire={pair.hire} y={y} frame={frame} />}

      {/* The account, near. */}
      <Monogram a={a} x={COL.account} y={y - 21} size={42} />
      <span
        style={abs({
          left: COL.account + 56,
          top: y - 23,
          lineHeight: "24px",
          fontSize: 18,
          letterSpacing: "-0.01em",
          fontWeight: 600,
          color: S.ink,
          whiteSpace: "nowrap",
        })}
      >
        {a.company}
      </span>
      <span
        style={abs({
          left: COL.account + 56,
          top: y + 1,
          lineHeight: "22px",
          fontSize: 14.5,
          color: S.muted,
          whiteSpace: "nowrap",
        })}
      >
        {a.domain}
      </span>
      <Named from={was} to={name} y={y} t={t} />
    </>
  );
}

/** A company's mark: its first letter on a tinted tile. */
function Monogram({ a, x, y, size }: { a: Account; x: number; y: number; size: number }) {
  return (
    <span
      style={abs({
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: a.tint[0],
        color: a.tint[1],
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.48,
        fontWeight: 700,
        boxShadow: "inset 0 0 0 1px rgba(20,26,90,0.06)",
      })}
    >
      {a.company[0]}
    </span>
  );
}

/** A column's name in the list's head. */
const label = (x: number, extra?: CSSProperties): CSSProperties =>
  abs({
    left: x,
    top: LABELY,
    lineHeight: `${LABELS}px`,
    fontSize: 13,
    fontWeight: 500,
    color: S.muted,
    whiteSpace: "nowrap",
    ...extra,
  });

/* ---- The film ---- */

export function SignalFilm() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, 32 * D);
  useSceneScale(host);

  /* The sky turns slowly on the film's period. */
  useSkyHour(host, 1, 0.14 + 0.12 * Math.sin((Math.PI * 2 * frame) / DURATION));

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="A list of target accounts under an agent's bar that says: watch these accounts, flag any that raise a round, then hire in sales. Each row is the last 30 days of one account, running into today, then the account and its newest signal. The list is turned so the past recedes. Days pass: signals land at today, job changes, funding rounds and sales hires, and drift back until they leave the 30 days. At Northwind a sales hire lands ten days after a funding round, an arc joins the two, and its signal becomes: raised, then hiring sales. Later the same happens at Oakridge."
    >
      <div
        className="hero-scene-inner"
        aria-hidden
      >
        <div style={abs({ left: 0, top: 0, width: 1200, height: DEPTH })}>
          {/* ---- The window ---- */}
          <div
            style={abs({
              left: W.x,
              top: W.y,
              width: W.w,
              height: DEPTH - W.y,
              borderRadius: 18,
              background: "#fff",
              boxShadow: LIFT,
            })}
          />

          {/* ---- The agent's bar ---- */}
          <div
            style={abs({
              left: W.x,
              top: W.y,
              width: W.w,
              height: BAR,
              borderRadius: "18px 18px 0 0",
              background: DARK,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)",
            })}
          />
          <img
            src="/media/website/icons/agent.webp"
            alt=""
            style={abs({
              left: W.x + 18,
              top: W.y + BAR / 2 - 15,
              width: 30,
              height: 30,
              maxWidth: "none",
            })}
          />
          <span
            style={abs({
              left: W.x + 60,
              top: W.y + BAR / 2 - 12,
              lineHeight: "24px",
              fontSize: 16.5,
              color: "#eceefa",
              whiteSpace: "nowrap",
            })}
          >
            {ASK}
          </span>

          {/* ---- The list's own head ---- */}
          <img
            src="/media/website/icons/signal.webp"
            alt=""
            style={abs({
              left: W.x + 22,
              top: HEADY + HEAD / 2 - 14,
              width: 28,
              height: 28,
              maxWidth: "none",
            })}
          />
          <span
            style={abs({
              left: W.x + 62,
              top: HEADY + HEAD / 2 - 12,
              lineHeight: "24px",
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              color: S.ink,
            })}
          >
            Target accounts
          </span>
          {/* What the dots are, in the head, once. */}
          <span
            style={abs({
              right: 1200 - (W.x + W.w) + 24,
              top: HEADY + HEAD / 2 - 12,
              lineHeight: "24px",
              display: "flex",
              gap: 18,
              fontSize: 13.5,
              color: S.muted,
            })}
          >
            {(Object.keys(KINDS) as Kind[]).map((k) => {
              const [light, body, edge] = colours[KINDS[k].colour];
              return (
                <span key={k} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      background: `radial-gradient(circle at 35% 30%, ${light} 0%, ${body} 62%, ${edge} 100%)`,
                    }}
                  />
                  {KINDS[k].name}
                </span>
              );
            })}
          </span>
          <span
            style={abs({
              left: W.x,
              top: LABELY,
              width: W.w,
              height: LABELS,
              background: S.head,
              boxShadow: `0 -1px 0 ${S.line}, 0 1px 0 ${S.line}`,
            })}
          />
          <span style={label(COL.strip)}>30 days ago</span>
          <span style={label(COL.today - 40)}>Today</span>
          <span style={label(COL.account)}>Account</span>
          <span style={label(COL.signal)}>Newest signal</span>
          {/* Today, as a faint line down the strips. */}
          <span
            style={abs({
              left: COL.today - 0.5,
              top: ROWS,
              width: 1,
              height: DEPTH - ROWS,
              background: "rgba(59,73,224,0.18)",
            })}
          />

          {/* ---- The accounts ---- */}
          {ACCOUNTS.map((a, r) => (
            <Row key={a.company} a={a} r={r} frame={frame} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- The still ---- */

/**
 * What a phone shows in place of the film: three accounts with their
 * newest signal, the joined one first. Plain markup that the server
 * prints as it stands (see `HeroStill`).
 */
export function SignalStill() {
  const rows: { a: Account; name: string; colour: Colour; own?: boolean }[] = [
    { a: ACCOUNTS[0], name: JOINED, colour: "indigo", own: true },
    { a: ACCOUNTS[2], name: KINDS.funding.name, colour: "indigo" },
    { a: ACCOUNTS[3], name: KINDS.job.name, colour: "coral" },
  ];
  return (
    <div
      role="img"
      aria-label="A list of accounts with their newest signal. Northwind: raised, then hiring sales. Oakridge: a funding round. Vireo: a job change."
      className="overflow-hidden rounded-[16px] bg-white text-left shadow-[0_1px_2px_rgba(20,26,90,0.12),0_18px_40px_-18px_rgba(20,26,90,0.45)]"
    >
      <ul aria-hidden>
        {rows.map(({ a, name, colour, own }, i) => (
          <li
            key={a.company}
            className={
              i
                ? "flex items-center gap-3 border-t px-4 py-3.5"
                : "flex items-center gap-3 px-4 py-3.5"
            }
            style={{ borderColor: S.line }}
          >
            <span className="relative size-8 shrink-0">
              <Monogram a={a} x={0} y={0} size={32} />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="block text-[14.5px] font-semibold"
                style={{ color: S.ink }}
              >
                {a.company}
              </span>
              <span className="block text-[13px]" style={{ color: S.muted }}>
                {a.domain}
              </span>
            </span>
            <span
              className="shrink-0 rounded-[7px] px-2.5 py-0.5 text-[12.5px] font-semibold"
              style={own ? { color: "#fff", background: OURS } : tag(colour)}
            >
              {name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
