import { useRef, type CSSProperties, type ReactNode } from "react";
import {
  DARK,
  Face,
  LIFT,
  OURS,
  S,
  abs,
  clamp01,
  ease,
  inOut,
  lerp,
  prog,
  useFilmFrame,
  useSceneScale,
  useSkyHour,
} from "@/components/landing/film-kit";
import { tag } from "@/components/landing/landing-well";

/**
 * The film on /gtm-workflows: a workflow leaves the agent's window as a
 * thin contract and runs in the cloud, at any scale, then comes back.
 *
 * It opens in a chat with Claude, full from the first frame. Someone has
 * asked for a workflow; Claude's answer holds it as a small card: its
 * name, its four steps, and that it is live. Then the card lifts toward
 * the viewer and grows into a window of its own, pipe0's, while the chat
 * steps back behind it. The four steps travel with it and become the
 * window's four columns. Signups stream through, each row filling from
 * left to right until sales is told in Slack. Then the window folds back
 * into the card, the steps back into its row, the card settles in the
 * chat, and the chat comes forward: the first frame again.
 *
 * Florian, 2026-12-21, on the three product films: round 2 moved a
 * camera (zoom, blur, the window running off screen), the same on every
 * page; round 3 took all of that out, and lost the depth and the morphing
 * that make a film feel made, and faded to start again. This one has one
 * spatial idea, the page's own claim: the same steps, small in a chat and
 * large in the cloud, with the two windows changing places in depth. It
 * loops without a seam: nothing is typed, and the film ends in the state
 * it began in. The other films: the CRM's list recedes on a tilted plane
 * as records land; the signals film turns time toward the viewer.
 *
 * Night in the chat; the sky warms while the work runs in the cloud and
 * cools as it comes back, on the film's own period.
 *
 * Same stage as the other films (film-kit.tsx): 1200x500, 30 frames a
 * second, ?film=<frame>. A phone gets `WorkflowStill`.
 */

const ASK =
  "When someone signs up, look them up, check if they fit, and tell sales in Slack.";
const REPLY = "Built it in pipe0. Four steps, checked and live:";

type Step = { says: string; icon: string };
const STEPS: Step[] = [
  { says: "Signs up", icon: "docs/icons/person" },
  { says: "Look them up", icon: "docs/icons/providers" },
  { says: "Check if they fit", icon: "docs/icons/boolean" },
  { says: "Tell sales in Slack", icon: "website/icons/signal" },
];

type Signup = {
  name: string;
  /** Its square in faces.webp; people without one show their initials. */
  face?: number;
  company: string;
  title: string;
  size: number;
};
/** Who signs up while the workflow is out in the cloud, in order. Fewer
 *  than 30 people is not a fit. */
const SIGNUPS: Signup[] = [
  { name: "Grace Mensah", face: 6, company: "Cobalt", title: "VP Sales", size: 320 },
  { name: "Tom Albrecht", face: 7, company: "Kestrel", title: "Founder", size: 12 },
  { name: "Lucia Ferraro", face: 0, company: "Fernhill", title: "Head of Growth", size: 240 },
  { name: "Noah Becker", face: 1, company: "Oakridge", title: "VP Growth", size: 180 },
  { name: "Daniel Reyes", face: 5, company: "Northwind", title: "VP Sales", size: 410 },
];
/** Who it ran on before, newest first: the window opens onto them, so it
 *  is never empty. */
const EARLIER: Signup[] = [
  { name: "Maya Lindqvist", face: 4, company: "Helio Labs", title: "Head of Growth", size: 85 },
  { name: "Jonas Weber", face: 3, company: "Brightline", title: "RevOps Manager", size: 22 },
  { name: "Amara Okafor", face: 2, company: "Vireo", title: "VP Marketing", size: 95 },
  { name: "Priya Shah", company: "Lumen", title: "Head of Sales", size: 150 },
  { name: "Owen Hart", company: "Pinecrest", title: "Founder", size: 9 },
  { name: "Sofia Ruiz", company: "Quarry", title: "VP Marketing", size: 60 },
];
/** How many runs the workflow had today before the film's first signup. */
const TODAY = 1279;
const fits = (s: Signup) => s.size >= 30;

/* ---- Time, in frames ---- */

/** The chat, at rest. */
const LIFT_AT = 40;
/** The card grows into the cloud window. */
const GROW = 42;
const OPEN = LIFT_AT + GROW;
/** Signups, one every this many frames. */
const EVERY = 26;
const arrival = (j: number) => OPEN + 10 + j * EVERY;
/** How long a row takes to fill, cell by cell. */
const CELL = 7;
/** The window folds back into the card. */
const FOLD_AT = arrival(SIGNUPS.length - 1) + 4 * CELL + 40;
const FOLDED = FOLD_AT + GROW;
const DURATION = FOLDED + LIFT_AT;
/** A reduced-motion visitor sees the run in the cloud, full. */
const STILL = FOLD_AT - 4;

/* ---- Geometry, in the 1200x500 stage ---- */

const DEPTH = 700;
/** The chat. */
const CHAT = { x: 150, y: 30, w: 900 };
const CHAT_HEAD = 52;
/** The card in Claude's answer. */
const CARD = { x: 214, y: 222, w: 772, h: 150, r: 14 };
const CHIP = { w: 176, h: 44, gap: 9, y: 66 };
const chipX = (i: number) => 18 + i * (CHIP.w + CHIP.gap);
/** The cloud window. */
const WIN = { x: 90, y: 96, w: 1020, h: DEPTH - 96, r: 18 };
const WIN_HEAD = 56;
const HEAD_Y = WIN_HEAD + 16;
const COLS = [26, 352, 600, 800];
const ROW = 50;
const rowsTop = HEAD_Y + 44;

/* ---- Parts ---- */

/** A colour between two, for type that changes ground as the card turns
 *  into the window. */
const mix = (a: string, b: string, t: number) => {
  const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(c(a, i), c(b, i), t))).join(",")})`;
};

const mark = (src: string, size: number, style?: CSSProperties): ReactNode => (
  <img
    src={src}
    alt=""
    style={{
      width: size,
      height: size,
      maxWidth: "none",
      objectFit: "contain",
      flexShrink: 0,
      ...style,
    }}
  />
);

function Live({ style }: { style?: CSSProperties }) {
  return (
    <span
      style={{
        height: 24,
        padding: "0 9px",
        borderRadius: 7,
        fontSize: 12.5,
        fontWeight: 600,
        lineHeight: "22px",
        whiteSpace: "nowrap",
        ...tag("indigo"),
        ...style,
      }}
    >
      Live
    </span>
  );
}

/** One signup as a row of the cloud window, its cells filling in turn. */
function Run({
  s,
  y,
  shown,
  frame,
  at,
}: {
  s: Signup;
  y: number;
  shown: number;
  frame: number;
  at: number;
}) {
  const cell = (c: number) => prog(frame, at + 4 + c * CELL, 8);
  const fit = fits(s);
  const text: CSSProperties = {
    fontSize: 15,
    lineHeight: `${ROW}px`,
    whiteSpace: "nowrap",
    color: S.ink,
  };
  return (
    <div style={abs({ left: 0, top: y, width: WIN.w, height: ROW, opacity: shown })}>
      <div
        style={abs({
          left: 18,
          right: 18,
          top: ROW - 1,
          height: 1,
          background: S.line,
        })}
      />
      <span style={abs({ left: COLS[0], top: (ROW - 32) / 2 })}>
        {s.face !== undefined ? (
          <Face index={s.face} x={0} y={0} size={32} radius={16} />
        ) : (
          <span
            style={abs({
              left: 0,
              top: 0,
              width: 32,
              height: 32,
              borderRadius: 16,
              background: "#eef0fb",
              color: "#4b55b8",
              display: "grid",
              placeItems: "center",
              fontSize: 12.5,
              fontWeight: 600,
            })}
          >
            {s.name
              .split(" ")
              .map((w) => w[0])
              .join("")}
          </span>
        )}
      </span>
      <span style={abs({ ...text, left: COLS[0] + 44, top: 0, fontWeight: 600 })}>
        {s.name}
        <span style={{ fontWeight: 400, color: S.muted }}> · {s.company}</span>
      </span>
      <span
        style={abs({
          ...text,
          left: COLS[1],
          top: (1 - ease(cell(1))) * 4,
          opacity: cell(1),
        })}
      >
        {s.title}
        <span style={{ color: S.muted }}> · {s.size} people</span>
      </span>
      <span
        style={{
          ...abs({
            left: COLS[2],
            top: (ROW - 24) / 2,
            height: 24,
            padding: "0 9px",
            borderRadius: 7,
            fontSize: 12.5,
            fontWeight: 600,
            lineHeight: "22px",
            opacity: cell(2),
          }),
          ...(fit
            ? tag("indigo")
            : { color: S.muted, boxShadow: `inset 0 0 0 1px ${S.line}` }),
        }}
      >
        {fit ? "Fits" : "Not a fit"}
      </span>
      <span
        style={abs({
          ...text,
          left: COLS[3],
          top: 0,
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: ROW,
          opacity: cell(3),
          color: fit ? S.ink : S.muted,
        })}
      >
        {fit ? (
          <>
            {mark("/media/website/logos/slack-mark.png", 16)}
            Told #sales
          </>
        ) : (
          "Skipped"
        )}
      </span>
    </div>
  );
}

/* ---- The film ---- */

export function WorkflowFilm() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, STILL);
  useSceneScale(host);

  /* How far the card has grown into the cloud window: 0 in the chat, 1
     in the cloud. Out and back on the same curve, so the film ends where
     it began. */
  const out = inOut(prog(frame, LIFT_AT, GROW));
  const back = inOut(prog(frame, FOLD_AT, GROW));
  const grown = out * (1 - back);
  /* The lift: highest halfway, when the card is between the two windows. */
  const air = Math.sin(Math.PI * clamp01(grown)) * (frame < FOLD_AT ? 1 : 1);

  useSkyHour(host, 1, 0.55 * grown);

  /* The card's box, from its seat in the chat to the cloud window. */
  const box = {
    x: lerp(CARD.x, WIN.x, grown),
    y: lerp(CARD.y, WIN.y, grown),
    w: lerp(CARD.w, WIN.w, grown),
    h: lerp(CARD.h, WIN.h, grown),
    r: lerp(CARD.r, WIN.r, grown),
  };
  /* The chat steps back while the card is out: smaller about its top, so
     it never leaves the frame, and a little under the sky. */
  const away = grown;

  /* The rows that have arrived, newest on top. */
  const arrived = SIGNUPS.filter((_, j) => arrival(j) <= frame).length;
  const settle = arrived ? ease(prog(frame, arrival(arrived - 1), 12)) : 1;
  /* Rows show once the window is most of the way open. */
  const rowsShown = clamp01((grown - 0.5) / 0.4);

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="A chat with Claude. Someone has asked: when someone signs up, look them up, check if they fit, and tell sales in Slack. Claude answers with a small card: the signup workflow, live, in four steps. The card lifts out of the chat and grows into a window in pipe0's cloud while the chat steps back. The four steps become its columns, and signups stream through: each one looked up, checked, and, if it fits, told to sales in Slack. Then the window folds back into the card, and the card settles in the chat."
    >
      <div
        className="hero-scene-inner"
        aria-hidden
        style={{ perspective: 1600, perspectiveOrigin: "50% 0%" }}
      >
        {/* ---- The chat, behind ---- */}
        <div
          style={abs({
            left: 0,
            top: 0,
            width: 1200,
            height: DEPTH,
            transformOrigin: `600px ${CHAT.y}px`,
            transform: `scale(${1 - 0.1 * away})`,
          })}
        >
          <div
            style={abs({
              left: CHAT.x,
              top: CHAT.y,
              width: CHAT.w,
              height: DEPTH - CHAT.y,
              borderRadius: 18,
              background: "#fff",
              boxShadow: LIFT,
            })}
          />
          <div
            style={abs({
              left: CHAT.x + 20,
              top: CHAT.y,
              height: CHAT_HEAD,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 15.5,
              fontWeight: 600,
              color: S.ink,
            })}
          >
            {mark("/media/website/logos/agent-claude.svg", 22)}
            Claude
          </div>
          <div
            style={abs({
              left: CHAT.x,
              top: CHAT.y + CHAT_HEAD - 1,
              width: CHAT.w,
              height: 1,
              background: S.line,
            })}
          />
          {/* The ask, on the right, as a chat shows what you wrote. */}
          <div
            style={abs({
              right: 1200 - (CHAT.x + CHAT.w) + 32,
              top: CHAT.y + CHAT_HEAD + 22,
              maxWidth: 500,
              padding: "12px 16px",
              borderRadius: 16,
              background: "#f1f0ec",
              fontSize: 16,
              lineHeight: 1.5,
              color: S.ink,
            })}
          >
            {ASK}
          </div>
          <div
            style={abs({
              left: CHAT.x + 32,
              top: CARD.y - 42,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 16,
              color: S.ink,
            })}
          >
            {mark("/media/website/logos/agent-claude.svg", 18)}
            {REPLY}
          </div>
          {/* Claude's composer, waiting. */}
          <div
            style={abs({
              left: CHAT.x + 32,
              top: 414,
              width: CHAT.w - 64,
              height: 58,
              borderRadius: 16,
              boxShadow: `inset 0 0 0 1px ${S.line}, 0 2px 8px rgba(18,24,74,0.05)`,
              display: "flex",
              alignItems: "center",
              paddingLeft: 18,
              fontSize: 15.5,
              color: S.muted,
            })}
          >
            Reply to Claude
            <span
              style={abs({
                right: 12,
                top: 13,
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "#d97757",
                opacity: 0.35,
              })}
            />
          </div>
          {/* The card's seat: where it rests, outlined while it is out. */}
          <div
            style={abs({
              left: CARD.x,
              top: CARD.y,
              width: CARD.w,
              height: CARD.h,
              borderRadius: CARD.r,
              boxShadow: `inset 0 0 0 1px ${S.line}`,
              background: S.head,
              opacity: clamp01(grown * 3),
            })}
          />
          {/* Under the sky while it stands back. */}
          <div
            style={abs({
              left: CHAT.x,
              top: CHAT.y,
              width: CHAT.w,
              height: DEPTH - CHAT.y,
              borderRadius: 18,
              background: "rgba(16,20,64,0.32)",
              opacity: away,
            })}
          />
        </div>

        {/* ---- The card, and the cloud window it grows into ---- */}
        <div
          style={abs({
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
            borderRadius: box.r,
            background: "#fff",
            overflow: "hidden",
            transformOrigin: "50% 0%",
            transform: `translateZ(${air * 60}px) rotateX(${air * 7}deg)`,
            boxShadow:
              grown > 0
                ? LIFT
                : `0 0 0 1px ${S.line}, 0 10px 24px -14px rgba(18,24,74,0.3)`,
          })}
        >
          {/* In the cloud its head is pipe0's dark, the ground the
              product's own bars stand on: the window is not the chat. */}
          <div
            style={abs({
              left: 0,
              right: 0,
              top: 0,
              height: lerp(54, WIN_HEAD, grown),
              background: DARK,
              opacity: grown,
            })}
          />
          {/* Its head: the workflow's name, small in the card and the
              window's title in the cloud. */}
          <div
            style={abs({
              left: lerp(18, 22, grown),
              top: 0,
              height: lerp(54, WIN_HEAD, grown),
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: lerp(16, 16.5, grown),
              fontWeight: 650,
              letterSpacing: "-0.01em",
              color: mix(S.ink, "#eceefa", grown),
              whiteSpace: "nowrap",
            })}
          >
            {mark("/media/website/icons/workflow.webp", 24)}
            Signup workflow
            <span
              style={{
                fontWeight: 400,
                color: "#aab0d6",
                opacity: clamp01((grown - 0.6) / 0.4),
              }}
            >
              in pipe0 cloud · runs on every signup
            </span>
          </div>
          {/* How many times it has run today: scale, counted. */}
          <span
            style={abs({
              right: 86,
              top: WIN_HEAD / 2 - 12,
              lineHeight: "24px",
              fontSize: 14,
              color: "#aab0d6",
              opacity: clamp01((grown - 0.6) / 0.4),
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            })}
          >
            {(TODAY + arrived).toLocaleString("en-US")} runs today
          </span>
          <Live
            style={abs({
              right: 18,
              top: lerp(54, WIN_HEAD, grown) / 2 - 12,
            })}
          />
          <div
            style={abs({
              left: 0,
              right: 0,
              top: lerp(54, WIN_HEAD, grown) - 1,
              height: 1,
              background: S.line,
              opacity: grown,
            })}
          />

          {/* The four steps: chips in the card, column heads in the
              cloud. The same four things, moving. */}
          {STEPS.map((step, i) => {
            const x = lerp(chipX(i), COLS[i] - (i === 0 ? 0 : 0), grown);
            const y = lerp(CHIP.y, HEAD_Y, grown);
            const chip = 1 - grown;
            return (
              <div
                key={step.says}
                style={abs({
                  left: x,
                  top: y,
                  width: lerp(CHIP.w, 230, grown),
                  height: CHIP.h,
                  borderRadius: 10,
                  background: `rgba(248,249,253,${chip})`,
                  boxShadow: `inset 0 0 0 1px rgba(230,233,242,${chip})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  paddingLeft: lerp(10, 0, grown),
                  fontSize: lerp(14.5, 14, grown),
                  fontWeight: lerp(600, 500, grown),
                  color: grown > 0.5 ? S.muted : S.ink,
                  whiteSpace: "nowrap",
                })}
              >
                {mark(`/media/${step.icon}.webp`, lerp(24, 20, grown))}
                {step.says}
              </div>
            );
          })}
          <div
            style={abs({
              left: 18,
              right: 18,
              top: HEAD_Y + CHIP.h + 3,
              height: 1,
              background: S.line,
              opacity: clamp01((grown - 0.7) / 0.3),
            })}
          />

          {/* The runs before, under the new ones. */}
          {rowsShown > 0 &&
            EARLIER.map((s, e) => (
              <Run
                key={s.name}
                s={s}
                y={rowsTop + (arrived + e - 1 + settle) * ROW}
                shown={rowsShown}
                frame={frame}
                at={-100}
              />
            ))}
          {/* The signups, newest on top. */}
          {rowsShown > 0 &&
            SIGNUPS.map((s, j) => {
              if (j >= arrived) return null;
              const k = arrived - 1 - j;
              const y = rowsTop + (k - 1 + settle) * ROW;
              const newest = k === 0;
              return (
                <Run
                  key={s.name}
                  s={s}
                  y={newest ? rowsTop : y}
                  shown={rowsShown * (newest ? prog(frame, arrival(j), 10) : 1)}
                  frame={frame}
                  at={arrival(j)}
                />
              );
            })}

          {/* The card's last line, in the chat only. */}
          <div
            style={abs({
              left: 18,
              top: CHIP.y + CHIP.h + 4,
              height: CARD.h - CHIP.y - CHIP.h - 4,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: S.muted,
              opacity: clamp01(1 - grown * 4),
            })}
          >
            Runs in the cloud, on every signup.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- The still ---- */

/**
 * What a phone shows in place of the film: the ask, the workflow as its
 * four steps, live, and two signups it has run. Plain markup that the
 * server prints as it stands (see `HeroStill`).
 */
export function WorkflowStill() {
  const shown = [SIGNUPS[0], SIGNUPS[2]];
  return (
    <div
      role="img"
      aria-label="An ask to Claude: when someone signs up, look them up, check if they fit, and tell sales in Slack. Under it the signup workflow in pipe0, live, in four steps: signs up, look them up, check if they fit, tell sales in Slack. Then two signups it has run: Grace Mensah, VP Sales at Cobalt, fits, told #sales; Lucia Ferraro, Head of Growth at Fernhill, fits, told #sales."
      className="overflow-hidden rounded-[16px] bg-white text-left shadow-[0_1px_2px_rgba(20,26,90,0.12),0_18px_40px_-18px_rgba(20,26,90,0.45)]"
    >
      <div aria-hidden>
        <p
          className="flex items-start gap-2.5 px-4 py-3.5 text-[13.5px] leading-[1.5]"
          style={{ background: "#f1f0ec", color: S.ink }}
        >
          <img
            src="/media/website/logos/agent-claude.svg"
            alt=""
            className="mt-0.5 size-4 max-w-none shrink-0"
          />
          <span className="text-pretty">{ASK}</span>
        </p>
        <div
          className="flex items-center justify-between border-t px-4 py-3"
          style={{ borderColor: S.line }}
        >
          <span
            className="flex items-center gap-2 text-[14.5px] font-semibold"
            style={{ color: S.ink }}
          >
            <img
              src="/media/website/icons/workflow.webp"
              alt=""
              className="size-5 max-w-none"
            />
            Signup workflow
          </span>
          <Live />
        </div>
        <ol className="grid grid-cols-2 gap-2 px-4 pb-3">
          {STEPS.map((step) => (
            <li
              key={step.says}
              className="flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[13px] font-semibold"
              style={{ background: S.head, color: S.ink }}
            >
              <img
                src={`/media/${step.icon}.webp`}
                alt=""
                className="size-5 max-w-none shrink-0 object-contain"
              />
              {step.says}
            </li>
          ))}
        </ol>
        {shown.map((s) => (
          <p
            key={s.name}
            className="flex items-center gap-2.5 border-t px-4 py-2.5 text-[13px] leading-[1.45]"
            style={{ borderColor: S.line, color: S.ink }}
          >
            <img
              src="/media/website/logos/slack-mark.png"
              alt=""
              className="size-4 max-w-none shrink-0"
            />
            <span>
              <span className="font-semibold">{s.name}</span>, {s.title} at{" "}
              {s.company} · Fits · Told #sales
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}
