import {
  useEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { colours, type Colour } from "@/components/landing/landing-well";

/**
 * What the landing films share: the clock, the easings, the typist's
 * rhythm, the helper, the portraits and the provider tiles. A film is
 * authored in a fixed 1200x500 space at 30 frames a second and scaled by
 * `.hero-scene`. Used by hero-morph.tsx (homepage), agent-film.tsx (/mcp),
 * api-film.tsx and the product pages' films.
 */

export const FPS = 30;
export const MEDIA = "/media/website/film";
export const MONO = "var(--font-geist-mono), ui-monospace, monospace";
/* ---- Motion ---- */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => 1 - (1 - t) ** 3;
export const inOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const glide = (t: number) => t * t * (3 - 2 * t);
export const prog = (frame: number, start: number, dur: number) =>
  ease(clamp01((frame - start) / dur));
/** A spring's travel from 0 to 1. `period` is roughly how many frames it
 *  takes to arrive; `bounce` 0 does not overshoot, 0.5 clearly does. */
export function spring(frame: number, start: number, period: number, bounce = 0.2) {
  const t = (frame - start) / period;
  if (t <= 0) return 0;
  if (t > 3) return 1;
  const z = 1 - bounce;
  const w = Math.PI * 2;
  const wd = w * Math.sqrt(1 - z * z) || 1e-6;
  return (
    1 -
    Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))
  );
}
/** The same number every time for the same n: a typist's uneven rhythm. */
export const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** When each letter of a prompt is typed. `slow` adds to every gap. */
export function keystrokes(text: string, start: number, seed: number, slow = 0) {
  const at: number[] = [];
  let t = start;
  for (let k = 0; k < text.length; k++) {
    t +=
      0.34 +
      slow +
      noise(seed + k) * 0.56 +
      (text[k - 1] === " " ? noise(seed * 3 + k) * 0.5 : 0);
    at.push(t);
  }
  return at;
}
export const last = (at: number[]) => Math.ceil(at[at.length - 1]);

/* ---- The helper ---- */

/** The helper's poses, in the order they stand in blob.webp. */
export const POSE = {
  idle: 0,
  blink: 1,
  glance: 2,
  look: 3,
  look2: 4,
  mail: 5,
  sleep: 6,
} as const;
export type Pose = keyof typeof POSE;
export const BLOB = { w: 78, h: 87.75 };

/* ---- The clock ---- */

/** The frame a film of `duration` frames is on. `still` is the one a
 *  reduced-motion visitor sees. */
export function useFilmFrame(
  host: RefObject<HTMLDivElement | null>,
  duration: number,
  still: number,
) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    // Read after mount: the server cannot know, and a first render that
    // disagreed with it would break hydration.
    const held = new URLSearchParams(window.location.search).get("film");
    if (held !== null) {
      setFrame((((Number(held) || 0) % duration) + duration) % duration);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(still);
      return;
    }
    const el = host.current;
    if (!el) return;
    let raf = 0;
    let start = 0;
    let last = -1;
    let kept = 0;
    const tick = (now: number) => {
      if (!start) start = now - (kept / FPS) * 1000;
      // Whole frames only: the film is 30 a second, so most display frames
      // would re-render the scene for a difference nobody can see.
      const f = Math.floor(((now - start) / 1000) * FPS) % duration;
      if (f !== last) {
        last = f;
        kept = f;
        setFrame(f);
      }
      raf = requestAnimationFrame(tick);
    };
    // Only while on screen, and it picks up where it left off.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      start = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [host, duration, still]);
  return frame;
}

/** Set the hour of the sky a film stands on: how much of the night and of
 *  the dawn shows over the day (--night, --dawn on the nearest [data-sky];
 *  the skies are in globals.css). By contrast: night behind a white sheet,
 *  day behind a dark window. */
export function useSkyHour(
  host: RefObject<HTMLDivElement | null>,
  night: number,
  dawn: number,
) {
  useEffect(() => {
    const sky = host.current?.closest<HTMLElement>("[data-sky]");
    if (!sky) return;
    sky.style.setProperty("--night", night.toFixed(3));
    sky.style.setProperty("--dawn", dawn.toFixed(3));
  }, [host, night, dawn]);
}

/** Keep --hero-scale equal to renderedWidth / `width` (see
 *  .hero-scene-inner): 1200 for a film, a figure's own width for one
 *  drawn in fixed units. */
export function useSceneScale(
  host: RefObject<HTMLDivElement | null>,
  width = 1200,
) {
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const apply = () =>
      el.style.setProperty("--hero-scale", String(el.clientWidth / width));
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [host, width]);
}

/* ---- A change, shown where it happens ---- */

/** Roughly how wide a line of the films' sans is, for marks laid over
 *  it: Schibsted runs about half an em a letter. */
export const textWidth = (text: string, size: number) => text.length * size * 0.5;

/**
 * A hand-drawn wavy strike through a value that is out of date, drawn from
 * left to right as `drawn` goes from 0 to 1. Its middle is at `y`.
 */
export function Squiggle({
  x,
  y,
  w,
  drawn,
  colour = "#3b49e0",
  weight = 2.2,
}: {
  x: number;
  y: number;
  w: number;
  drawn: number;
  colour?: string;
  weight?: number;
}) {
  if (drawn <= 0) return null;
  const n = Math.max(3, Math.round(w / 10));
  const step = (w + 8) / n;
  let d = "M0 6";
  for (let i = 0; i < n; i++) {
    const rise = (i % 2 ? 1 : -1) * (5 + noise(i * 5 + w) * 2.5);
    d += ` q${(step / 2).toFixed(2)} ${rise.toFixed(2)} ${step.toFixed(2)} 0`;
  }
  return (
    <svg
      viewBox={`-2 -4 ${w + 12} 20`}
      style={abs({
        left: x - 6,
        top: y - 10,
        width: w + 12,
        height: 20,
        overflow: "visible",
      })}
    >
      <path
        d={d}
        fill="none"
        stroke={colour}
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - clamp01(drawn)}
      />
    </svg>
  );
}

/** A value's grey once it is out of date. */
export const FADED = "#9aa1b3";

/** A line of a film's sheet, its middle at `y`. */
export const line = (
  x: number,
  y: number,
  size: number,
  extra?: CSSProperties,
): CSSProperties =>
  abs({
    left: x,
    top: y - size * 0.7,
    lineHeight: `${size * 1.4}px`,
    fontSize: size,
    whiteSpace: "nowrap",
    ...extra,
  });

/**
 * One value replaced by another, in place: the old one is struck through
 * with a squiggle in `mark`, slides off to the left, and the new one comes
 * in from the right in `ink` (indigo: pipe0 wrote it). Without `strike` the
 * old one only slides away. `pace` above 1 is quicker. `was` is the old
 * value's colour: faded where it is already out of date at rest.
 */
export function Swap({
  frame,
  at,
  x,
  y,
  size,
  from,
  to,
  strike,
  pace = 1,
  mark = "#3b49e0",
  ink = "#3b49e0",
  was = FADED,
}: {
  frame: number;
  at: number;
  x: number;
  y: number;
  size: number;
  from: string;
  to: string;
  strike?: boolean;
  pace?: number;
  mark?: string;
  ink?: string;
  was?: string;
}) {
  const t = (frame - at) * pace;
  const drawn = strike ? clamp01(t / 12) : 0;
  const gone = prog(t, strike ? 16 : 0, 9);
  const come = prog(t, strike ? 20 : 4, 11);
  return (
    <>
      {gone < 1 && (
        <span style={line(x - gone * 14, y, size, { color: was, opacity: 1 - gone })}>
          {from}
        </span>
      )}
      {gone < 1 && (
        <Squiggle
          x={x - gone * 14}
          y={y}
          w={textWidth(from, size)}
          drawn={drawn}
          colour={mark}
        />
      )}
      {come > 0 && (
        <span
          style={line(x + (1 - come) * 16, y, size, {
            color: ink,
            fontWeight: 500,
            opacity: come,
          })}
        >
          {to}
        </span>
      )}
    </>
  );
}

/* ---- Colours ---- */

/** The sheet. */
export const S = {
  ink: "#1c2333",
  muted: "#5b6478",
  line: "#e6e9f2",
  soft: "#eef1f7",
  head: "#f8f9fd",
};
/** The helper's lavender, which is also the cursor's. */
export const LAVENDER = "#cbc5f7";
/** The dark a terminal, an editor and a sheet's prompt bar are made of. */
export const DARK =
  "radial-gradient(130% 120% at 18% 0%, #1c2148 0%, #11142e 46%, #0c0e22 100%)";
/** What pipe0 has written, where a film tells it from what was there. */
export const OURS = "#3b49e0";
/** The shadow under a window that stands on the sky. */
export const LIFT =
  "0 0 0 1px rgba(20,26,90,0.1), 0 36px 80px rgba(18,24,74,0.34), 0 6px 18px rgba(18,24,74,0.14)";

/* ---- Pieces ---- */

export const abs = (style: CSSProperties): CSSProperties => ({
  position: "absolute",
  ...style,
});

/** A portrait: a square of the sheet of faces, or, in the terminal, the
 *  same face at 8, 16 or 32 pixels, the way a terminal shows a picture. */
export function Face({
  index,
  x,
  y,
  size,
  radius,
  res = 0,
  ring,
}: {
  index: number;
  x: number;
  y: number;
  size: number;
  radius: number;
  res?: 0 | 8 | 16 | 32;
  ring?: number;
}) {
  return (
    <span
      style={abs({
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: radius,
        backgroundImage: `url(${MEDIA}/${res ? `faces-${res}.png` : "faces.webp"})`,
        backgroundSize: `${(res ? 3 : 8) * size}px ${size}px`,
        backgroundPosition: `${-index * size}px 0`,
        imageRendering: res ? "pixelated" : undefined,
        boxShadow: ring
          ? `0 0 0 2px rgba(255,255,255,${ring}), 0 3px 10px rgba(20,26,90,${0.2 * ring})`
          : undefined,
      })}
    />
  );
}

/** A provider, as a plastic tile. It drops into the cell; a miss goes grey
 *  and tips off, a hit stays as the mark in front of what it found. */
export function Tile({
  frame,
  at,
  colour,
  hit,
  x,
  y,
}: {
  frame: number;
  at: number;
  colour: Colour;
  hit: boolean;
  x: number;
  y: number;
}) {
  const t = frame - at;
  if (t < 0) return null;
  const fall = 1 - ease(clamp01(t / 6));
  const grey = hit ? 0 : clamp01((t - 5) / 3);
  const off = hit ? 0 : clamp01((t - 8) / 7);
  if (off >= 1) return null;
  const pop = hit ? Math.max(0, 1 - Math.abs(t - 6.5) / 2.5) : 0;
  const glow = hit ? clamp01((t - 5) / 10) : 0;
  const [light, body, edge] = colours[colour];
  const skin = (a: string, b: string, c: string): CSSProperties => ({
    position: "absolute",
    inset: 0,
    borderRadius: 7,
    background: `linear-gradient(180deg, ${a} 0%, ${b} 70%)`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -2px 0 ${c}, 0 1px 2px rgba(20,26,90,0.22)`,
  });
  return (
    <span
      style={abs({
        left: x + off * off * 30,
        top: y - 11 - fall * 34 + off * off * 50,
        width: 22,
        height: 22,
        opacity: clamp01(t / 2) * (1 - off),
        transform: `rotate(${off * 80}deg) scale(${1 + pop * 0.22})`,
      })}
    >
      {glow > 0 && glow < 1 && (
        <span
          style={abs({
            inset: -2,
            borderRadius: 9,
            border: `2px solid ${body}`,
            opacity: 0.55 * (1 - glow),
            transform: `scale(${1 + glow * 0.9})`,
          })}
        />
      )}
      <span style={skin(light, body, edge)} />
      <span
        style={{ ...skin("#eef0f6", "#d3d8e4", "#bcc2d2"), opacity: grey }}
      />
    </span>
  );
}
