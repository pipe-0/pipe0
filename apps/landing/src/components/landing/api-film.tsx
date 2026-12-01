import { useRef, type ReactNode } from "react";
import {
  Face,
  LAVENDER,
  MONO,
  abs,
  clamp01,
  inOut,
  lerp,
  noise,
  prog,
  useFilmFrame,
  useSceneScale,
} from "@/components/landing/film-kit";

/**
 * The film on /enrichment-api: two requests being written, and nothing else.
 *
 * The code is the subject. It is set large, it is nine lines long, and the
 * one thing that happens in it is the editor offering a pipe's ID. Who it is
 * about is only hinted at, and kept out of the code's way: when the search
 * is written, a low row of slim bars comes up along the film's lower edge,
 * like a graph of everybody found. A few of them carry a small face. With
 * every pipe the bars grow a little.
 *
 * Louder versions were dropped: a table beside the code with the helper
 * walking it, cards with everybody's email and number, and tall columns
 * with names that stood around the editor like a frame.
 *
 * The TypeScript is checked against @pipe0/client 1.0.45 (2026-12-01). Same
 * stage and parts as the other films (film-kit.tsx): 1200x500, 30 frames a
 * second, ?film=<frame>.
 */

/* ---- The code ---- */

const SEARCH = "const { results } = await pipe0.searches.search({ search });";
const OPENING = ["await pipe0.pipes.pipe({", "  input: results,", "  pipes: ["];
const PIPES = [
  {
    line: '    { pipe_id: "person:workemail:waterfall@1" },',
    typed: '    { pipe_id: "person:wo',
    offer: ["person:workemail:waterfall@1", "person:workemail:profileurl:waterfall@1"],
  },
  {
    line: '    { pipe_id: "person:mobile:profileurl:waterfall@1" },',
    typed: '    { pipe_id: "person:mo',
    offer: ["person:mobile:profileurl:waterfall@1", "person:mobile:workemail:waterfall@1"],
  },
];
const CLOSING = ["  ],", "});"];
/** The line the second request starts on, and its first pipe's. */
const SECOND = 2;
const FIRST = SECOND + OPENING.length;

/* ---- Geometry ---- */

const CODE = { x: 150, y: 22, w: 900, h: 388, left: 48, top: 40, line: 34, size: 18.5, cw: 11.1 };
/** The editor while it holds one line. It grows into its full size when the
 *  second request is begun. */
const SMALL = { y: 138, h: 114 };
/** Everybody found: slim bars in a row, far past both sides of the scene,
 *  since the sky runs on there. They stand on a line below the band's edge
 *  and stay low, well under the editor. */
const BARS = { first: -44, count: 136, pitch: 26, w: 10, floor: 640, grow: 7 };
/** How high a bar's top stands, as a y: between 444 and 506. */
const barTop = (i: number) => 506 - 62 * noise(i * 3 + 11);
/** Every seventh bar carries one of the eight faces. */
const faceOf = (i: number) =>
  (((i % 7) + 7) % 7 === 3 ? (((i * 3) % 8) + 8) % 8 : null);

/* ---- Time, in frames ---- */

const RATE = 1.7;
const START = 14;
const SEARCHED = START + Math.ceil(SEARCH.length / RATE) + 6;
const OPEN = SEARCHED + 34;
const PIPE_AT = (k: number) =>
  OPEN + Math.ceil(OPENING.join("").length / RATE) + 10 + k * 70;
const OFFER = 14;
const TAKE = 36;
const DONE = PIPE_AT(1) + TAKE + 24;
const CLOSE = DONE + 84;
const DURATION = CLOSE + 24;
const STILL = DONE;

/* ---- Pieces ---- */

const INK = { plain: "#e3e6f6", soft: "#7a83a8", string: "#8fe0b8", key: "#b7b0ff" };
const TOKENS = /("[^"]*"?|\b(?:const|await)\b)/g;

function Line({ i, y, text, children }: { i: number; y: number; text: string; children?: ReactNode }) {
  return (
    <span
      style={abs({
        left: CODE.x + CODE.left,
        top: y + CODE.top + i * CODE.line,
        lineHeight: `${CODE.line}px`,
        fontFamily: MONO,
        fontSize: CODE.size,
        whiteSpace: "pre",
      })}
    >
      {text.split(TOKENS).map((part, n) => (
        <span
          key={n}
          style={{
            color: part.startsWith('"')
              ? INK.string
              : /^(const|await)$/.test(part)
                ? INK.key
                : /^[\s{}[\](),:;]*$/.test(part)
                  ? INK.soft
                  : INK.plain,
          }}
        >
          {part}
        </span>
      ))}
      {children}
    </span>
  );
}

const Caret = () => (
  <span
    style={{
      display: "inline-block",
      width: 2,
      height: 23,
      marginLeft: 1,
      borderRadius: 1,
      verticalAlign: "-5px",
      background: LAVENDER,
    }}
  />
);

/* ---- The film ---- */

export function ApiFilm() {
  const host = useRef<HTMLDivElement>(null);
  const frame = useFilmFrame(host, DURATION, STILL);
  useSceneScale(host);

  const keep = 1 - prog(frame, CLOSE, 16);
  const grown =
    inOut(clamp01((frame - OPEN + 22) / 30)) *
    (1 - inOut(clamp01((frame - CLOSE - 2) / 20)));
  const top = lerp(SMALL.y, CODE.y, grown);
  const height = lerp(SMALL.h, CODE.h, grown);
  const lineY = (i: number) => top + CODE.top + i * CODE.line;
  const search = SEARCH.slice(0, Math.max(0, Math.floor((frame - START) * RATE)));
  let open = Math.max(0, Math.floor((frame - OPEN) * RATE));
  const opening = OPENING.map((line) => {
    const text = line.slice(0, open);
    open = Math.max(0, open - line.length);
    return text;
  });
  const pipes = PIPES.map((pipe, k) => {
    const t = frame - PIPE_AT(k);
    const taken = t >= TAKE;
    return {
      text:
        t < 0
          ? ""
          : taken
            ? pipe.line
            : pipe.typed.slice(0, 4 + Math.floor(t * 1.5)),
      offer: taken ? 0 : prog(frame, PIPE_AT(k) + OFFER, 6),
    };
  });
  const written = pipes.filter((pipe) => pipe.text).length;
  const closers = opening[2] === OPENING[2];

  /* Where the caret is: at the end of whatever was typed last. */
  const at =
    written > 0
      ? FIRST + written - 1
      : opening[2]
        ? SECOND + 2
        : opening[1]
          ? SECOND + 1
          : opening[0]
            ? SECOND
            : 0;
  const caret = (i: number) =>
    i === at && frame < DONE && (Math.floor(frame / 9) % 2 === 0 || frame % 70 > 12) ? (
      <Caret />
    ) : null;

  return (
    <div
      ref={host}
      className="hero-scene mx-auto w-full min-w-0 max-w-[var(--film-max,1200px)]"
      role="img"
      aria-label="In an editor, a search is written with the pipe0 client, and a low row of slim bars comes up along the lower edge, a few of them with a face, like a graph of everybody found. Then two pipes are written, with the editor offering their IDs, and the bars grow."
    >
      <div className="hero-scene-inner" aria-hidden>
        {/* ---- Everybody found: a quiet row, under everything ---- */}
        {Array.from({ length: BARS.count }, (_, n) => {
          const i = BARS.first + n;
          const x = 600 + i * BARS.pitch;
          // They come up from the middle outwards.
          const late = Math.abs(i) * 0.5;
          const up = inOut(clamp01((frame - SEARCHED - late) / 30));
          if (up <= 0) return null;
          const more =
            prog(frame, PIPE_AT(0) + TAKE + 2 + late * 0.4, 20) +
            prog(frame, PIPE_AT(1) + TAKE + 2 + late * 0.4, 20);
          const y = lerp(BARS.floor, barTop(i) - more * BARS.grow, up);
          const face = faceOf(i);
          return (
            <div key={i} style={abs({ left: 0, top: 0, opacity: up * keep })}>
              <span
                style={abs({
                  left: x - BARS.w / 2,
                  top: y,
                  width: BARS.w,
                  height: BARS.floor - y,
                  borderRadius: BARS.w / 2,
                  background: "rgba(255,255,255,0.62)",
                })}
              />
              {face !== null && (
                <Face index={face} x={x - 12} y={y - 14} size={24} radius={12} ring={0.9} />
              )}
            </div>
          );
        })}

        {/* ---- The editor ---- */}
        <div
          style={abs({
            left: CODE.x,
            top,
            width: CODE.w,
            height,
            borderRadius: 18,
            background:
              "radial-gradient(130% 120% at 18% 0%, #1c2148 0%, #11142e 46%, #0c0e22 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.06), 0 30px 70px rgba(18,24,74,0.3)",
          })}
        />
        <div style={abs({ inset: 0, opacity: keep })}>
          <Line i={0} y={top} text={search}>
            {caret(0)}
          </Line>
          {opening.map((text, i) => (
            <Line key={i} i={SECOND + i} y={top} text={text}>
              {caret(SECOND + i)}
            </Line>
          ))}
          {pipes.map(({ text }, k) => (
            <Line key={k} i={FIRST + k} y={top} text={text}>
              {caret(FIRST + k)}
            </Line>
          ))}
          {closers &&
            CLOSING.map((text, i) => (
              <Line key={i} i={FIRST + Math.max(1, written) + i} y={top} text={text} />
            ))}
          {/* The editor offers the ID, because the client is typed. */}
          {pipes.map(({ offer }, k) =>
            offer > 0 ? (
              <div
                key={k}
                style={abs({
                  left: CODE.x + CODE.left + 15 * CODE.cw - 14,
                  top: lineY(FIRST + k) + CODE.line + 4,
                  width: 490,
                  padding: 6,
                  borderRadius: 12,
                  background: "#252b55",
                  boxShadow:
                    "0 0 0 1px rgba(255,255,255,0.12), 0 18px 40px rgba(4,6,24,0.5)",
                  opacity: offer,
                })}
              >
                {PIPES[k].offer.map((id, i) => (
                  <div
                    key={id}
                    style={{
                      padding: "0 12px",
                      borderRadius: 8,
                      lineHeight: "36px",
                      fontFamily: MONO,
                      fontSize: 17,
                      color: i ? "#9aa2c8" : "#fff",
                      background: i ? "transparent" : "#4a57e6",
                      whiteSpace: "pre",
                    }}
                  >
                    {id}
                  </div>
                ))}
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
