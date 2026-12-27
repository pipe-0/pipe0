import {
  MOUTH_Y,
  R_MOUTH,
  R_THROAT,
  TAU,
  WellLayer,
  WellSheet,
  n,
  project,
  toPath,
  type View,
} from "@/components/well-sheet";
import { useEffect, useRef } from "react";

/**
 * The moment — three building blocks falling into one.
 *
 * The site's sheet (components/well-sheet.tsx), bent into a gravity well.
 * Clay-like tables, GTM MCPs and B2B data APIs start on its rim as three
 * marbles and roll in to the same point, where the light is. That is the
 * claim of the section, as physics: enough of the right things in one
 * place, and something starts.
 *
 * Each marble is one of the colours that run through the pearl: blush,
 * peach and aqua. What they fall into is the pearl itself, and in the next
 * section it is what flows into the three levels (landing-story.tsx). Until
 * 2026-12-26 they were indigo, yellow and coral and the light was indigo,
 * and the pearl came from nowhere (Florian: the level pictures "stick out
 * a bit too much").
 *
 * Around them, clouds: a handful of glossy toy clouds (one render, cut
 * into four; assets/illustrations/well_sume.md) that come in from beyond
 * the screen's edges, gather over the rim and wind down into the mouth.
 * They are what makes the pull visible from across the page.
 *
 * All of it is moved by the reader's scrolling and by nothing else. As the
 * section comes up the screen, the clouds and the marbles fall further in;
 * by the time it leaves, everything has gone into the light, and the light
 * has grown. Scroll back and it comes out again. When the page stands
 * still, so does the scene. Readers who have asked for less motion get it
 * at rest, half way in, which is also what the server renders. (Until
 * 2026-12-14 the marbles ran on a clock and there were no clouds.)
 *
 * The scene is authored around its own centre and scaled to cover its box,
 * so the labels can be placed from the same numbers the lines are drawn
 * from (--well-scale, set by a ResizeObserver, for the reason given on
 * .hero-scene-inner).
 */

/** The view the scene is authored in: 1520 by 480 around the well's mouth.
 *  Wider than the page's frame: the section runs the width of the screen. */
const VIEW: View = { x: -760, y: -206, w: 1520, h: 480 };

/* ---- The three blocks ----------------------------------------------------
   Each starts on the rim at its own angle and winds in on a logarithmic
   spiral: the radius falls by the same factor for every step of angle. */

const R_START = 250;
const TURNS = 0.9;
/** Points along a path, evenly spaced by distance travelled on screen. */
const STEPS = 240;

/* The plastic's colours, each as highlight, body and edge: the pearl's
   three, which are the marbles here, and the stronger three of the tags in
   the films. */
export const colours = {
  blush: ["#fff1f4", "#f4bccb", "#cf87a0"],
  peach: ["#fff5ea", "#f9c9a6", "#d69670"],
  aqua: ["#f0fcfd", "#aadfe6", "#6fb2c0"],
  indigo: ["#8a94f6", "#3b49e0", "#2a35b0"],
  yellow: ["#ffe38f", "#f6bf38", "#d99d1c"],
  coral: ["#ffa091", "#f0593f", "#cc432c"],
} as const;

/* The same three as a tag: a light tint of the marble for the face, a
   deeper one for its rim, and a dark shade for the name, which is pressed
   into the face. Each name clears 4.5:1 against its face. */
const tags = {
  blush: { face: ["#fffafb", "#fdeaef"], rim: "#efc3d0", ink: "#7a3049" },
  peach: { face: ["#fffbf6", "#feeedf"], rim: "#f1cdb0", ink: "#7a4217" },
  aqua: { face: ["#f8fdfe", "#e0f4f7"], rim: "#b0dce3", ink: "#1d5661" },
  indigo: { face: ["#f1f3ff", "#e0e4fd"], rim: "#b9c0f6", ink: "#27319c" },
  yellow: { face: ["#fff8dc", "#ffecae"], rim: "#ecc864", ink: "#6a4a00" },
  coral: { face: ["#fff0ec", "#ffdcd4"], rim: "#f3aa9c", ink: "#96291a" },
} as const;

export type Colour = keyof typeof colours;

const blocks = (
  [
    { name: "Clay-like tables", short: "Tables", at: 187, side: "left", colour: "aqua", rest: 0.4 },
    { name: "GTM MCPs", short: "MCPs", at: 90, side: "top", colour: "peach", rest: 0.62 },
    { name: "B2B data APIs", short: "APIs", at: 353, side: "right", colour: "blush", rest: 0.3 },
  ] as const
).map((block, index) => {
  const start = (block.at * Math.PI) / 180;
  const fine = 600;
  const raw = Array.from({ length: fine + 1 }, (_, i) => {
    const u = i / fine;
    const r = R_START * (R_THROAT / R_START) ** u;
    return { r, point: project(r, start + TURNS * TAU * u) };
  });
  // Distance travelled on screen, so a fraction of the path means the same
  // thing to the marble and to the dash that trails it.
  const travelled = [0];
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = raw[i - 1].point;
    const [bx, by] = raw[i].point;
    travelled.push(travelled[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  const total = travelled[fine];
  let j = 0;
  const along = Array.from({ length: STEPS + 1 }, (_, i) => {
    const want = (i / STEPS) * total;
    while (j < fine - 1 && travelled[j + 1] < want) j++;
    const t = (want - travelled[j]) / (travelled[j + 1] - travelled[j] || 1);
    const a = raw[j];
    const b = raw[j + 1];
    return {
      x: a.point[0] + (b.point[0] - a.point[0]) * t,
      y: a.point[1] + (b.point[1] - a.point[1]) * t,
      r: a.r + (b.r - a.r) * t,
    };
  });
  return {
    ...block,
    index,
    along,
    x: raw[0].point[0],
    y: raw[0].point[1],
    d: toPath(raw.map((s) => s.point)),
  };
});

/* ---- Motion --------------------------------------------------------------
   `p` is how far the section has come up the screen: 0 as its top edge
   reaches the foot of the window, 1 as its foot leaves the top. */

/** Where a marble is on its path at `p`: from where it rests on arrival to
 *  the light, which all three reach a little before the section leaves. */
const fall = (rest: number, p: number) =>
  Math.min(1, rest * 0.4 + p * (1 - rest * 0.4) * 1.16);

/* ---- The clouds ----------------------------------------------------------
   Each starts far out at its own angle and winds in on the same kind of
   spiral as the marbles, later or sooner (`lead`). `size` is its width in
   the scene's units, out at the start. */

const media = "/media/website/well";
const clouds = [
  { img: 1, at: 198, from: 700, turns: 0.82, size: 168, lead: 0.0 },
  { img: 2, at: 12, from: 640, turns: 0.74, size: 178, lead: 0.1 },
  { img: 3, at: 118, from: 560, turns: 0.9, size: 124, lead: 0.2 },
  { img: 4, at: 312, from: 760, turns: 0.7, size: 150, lead: 0.05 },
  { img: 2, at: 152, from: 820, turns: 0.62, size: 112, lead: 0.26 },
  { img: 3, at: 262, from: 520, turns: 0.98, size: 98, lead: 0.15 },
];
/** How wide each picture is for its height. */
const ratio = [0, 920 / 720, 960 / 560, 760 / 560, 960 / 530];

/** A cloud at `p`: where it is on screen (scene units, from the middle of
 *  the view), how large, how solid, and where its shadow lies. */
function drift(cloud: (typeof clouds)[number], p: number) {
  const u = Math.min(1, Math.max(0, p * 1.3 - cloud.lead));
  // Slow far out, fast near the mouth.
  const s = u ** 1.7;
  const end = R_MOUTH * 1.15;
  const r = cloud.from * (end / cloud.from) ** s;
  const theta = (cloud.at * Math.PI) / 180 + cloud.turns * TAU * s;
  const [x, y] = project(r, theta);
  const near = Math.sqrt(r / cloud.from);
  // It floats above the sheet, and comes down onto it as it falls.
  const lift = 54 * near;
  const scale = 0.24 + 0.76 * near;
  const leave = Math.min(1, (1 - s) / 0.1);
  return {
    x,
    y: y - lift * scale,
    floor: y,
    scale,
    opacity: leave,
  };
}
/** The trail behind a marble: a few dashes of its path, all ending at the
 *  marble, short and strong near it, long and faint behind. */
const trail = [
  { length: 0.12, opacity: 0.14, width: 1.4 },
  { length: 0.065, opacity: 0.3, width: 1.7 },
  { length: 0.028, opacity: 0.6, width: 2 },
];

/** Where a marble is, how big and how solid, a fraction `phase` of the way
 *  through its fall. It starts slowly and speeds up; it grows in as it
 *  leaves the rim, and shrinks and fades as it reaches the light. */
function pose(block: (typeof blocks)[number], phase: number) {
  const s = phase ** 1.8;
  const at = s * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(at));
  const t = at - i;
  const a = block.along[i];
  const b = block.along[i + 1];
  const r = a.r + (b.r - a.r) * t;
  const depth = 0.42 + 0.58 * Math.sqrt(r / R_START);
  const enter = Math.min(1, phase / 0.05);
  const leave = Math.min(1, (1 - s) / 0.07);
  return {
    s,
    transform: `translate(${n(a.x + (b.x - a.x) * t)} ${n(a.y + (b.y - a.y) * t)}) scale(${(depth * (0.6 + 0.4 * enter)).toFixed(3)})`,
    opacity: (enter * leave).toFixed(3),
  };
}

/* Beside its dot on wide screens. On a phone the two side dots sit at the
   edges of the screen, so their names go above them and inward. */
const labelSide = {
  left: "max-sm:ml-1 max-sm:-translate-y-[150%] sm:-ml-4 sm:-translate-x-full sm:-translate-y-1/2",
  right:
    "max-sm:-ml-1 max-sm:-translate-x-full max-sm:-translate-y-[150%] sm:ml-4 sm:-translate-y-1/2",
  top: "-mt-4 -translate-x-1/2 -translate-y-full",
} as const;

/** A tag in the plastic of its marble: lit from above, with a rim that
 *  catches the light at the top and darkens at the foot, like the buttons.
 *  The light line under each letter is what presses the name in. */
export const tag = (colour: Colour) => {
  const { face, rim, ink } = tags[colour];
  return {
    color: ink,
    background: `linear-gradient(180deg, ${face[0]} 0%, ${face[1]} 100%)`,
    border: `1px solid ${rim}`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -2px 0 ${rim}66, 0 1px 2px rgba(20,26,90,0.08), 0 4px 10px -4px ${colours[colour][2]}66`,
    textShadow: "0 1px 0 rgba(255,255,255,0.85)",
  };
};

/** How far the section has come up the screen (see "Motion"). */
function progress(el: HTMLElement) {
  const box = el.getBoundingClientRect();
  const span = window.innerHeight + box.height;
  return Math.min(1, Math.max(0, (window.innerHeight - box.top) / span));
}

/** What the server prints, and what stands still for readers who have
 *  asked for less motion: half way in, the clouds over the rim. */
const REST = 0.5;

/** How far past the scene's top and foot a cloud may go, in pixels. */
const SPILL = 160;

/** The frame the scene's catching-up is set for, in milliseconds. */
const FRAME = 1000 / 60;

const cx = VIEW.x + VIEW.w / 2;
const cy = VIEW.y + VIEW.h / 2;
/** A place in the scene as a CSS position in its box. */
const place = (x: number, y: number) => ({
  left: `calc(50% + var(--well-scale, 1) * ${n(x - cx)}px)`,
  top: `calc(50% + var(--well-scale, 1) * ${n(y - cy)}px)`,
});

export function LandingWell() {
  const host = useRef<HTMLDivElement>(null);
  const marbles = useRef<(SVGGElement | null)[]>([]);
  const trails = useRef<(SVGPathElement | null)[][]>([[], [], []]);
  const puffs = useRef<(HTMLImageElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const glow = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let scale = 1;
    // The scene covers its box, so its scale is whichever axis needs more.
    const fit = () => {
      scale = Math.max(el.clientWidth / VIEW.w, el.clientHeight / VIEW.h);
      el.style.setProperty("--well-scale", String(scale));
    };

    const draw = (p: number) => {
      for (const block of blocks) {
        const at = pose(block, fall(block.rest, p));
        const marble = marbles.current[block.index];
        if (marble) {
          marble.setAttribute("transform", at.transform);
          marble.setAttribute("opacity", at.opacity);
        }
        trails.current[block.index].forEach((path, k) => {
          if (path)
            path.style.strokeDashoffset = String(trail[k].length - at.s);
        });
      }
      clouds.forEach((cloud, i) => {
        const at = drift(cloud, p);
        const puff = puffs.current[i];
        if (puff) {
          puff.style.transform = `translate3d(${((at.x - cx) * scale).toFixed(1)}px, ${((at.y - cy) * scale).toFixed(1)}px, 0) translate(-50%, -50%) scale(${(at.scale * scale).toFixed(3)})`;
          puff.style.opacity = at.opacity.toFixed(3);
          // Nearer the viewer, further forward.
          puff.style.zIndex = String(Math.round(at.floor + 400));
        }
        const shade = shades.current[i];
        if (shade) {
          shade.style.transform = `translate3d(${((at.x - cx) * scale).toFixed(1)}px, ${((at.floor - cy) * scale).toFixed(1)}px, 0) translate(-50%, -50%) scale(${(at.scale * scale).toFixed(3)})`;
          shade.style.opacity = (at.opacity * 0.9).toFixed(3);
        }
      });
      // The light grows as things arrive in it.
      if (glow.current) {
        const lit = Math.min(1, Math.max(0, (p - 0.5) / 0.42));
        const eased = lit * lit * (3 - 2 * lit);
        glow.current.style.opacity = (0.15 + 0.85 * eased).toFixed(3);
        glow.current.style.transform = `translate(-50%, -50%) scale(${((0.7 + 0.8 * eased) * scale).toFixed(3)})`;
      }
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = still ? REST : progress(el);
    fit();
    draw(shown);
    const ro = new ResizeObserver(() => {
      fit();
      draw(shown);
    });
    ro.observe(el);
    if (still) return () => ro.disconnect();

    /* The scene follows the scroll a little behind it, so a mouse wheel's
       steps come out as one movement. It runs only while it has somewhere
       to go. */
    let raf = 0;
    /** When the last frame was drawn; 0 while the scene is at rest. */
    let last = 0;
    const step = (now: number) => {
      const want = progress(el);
      // The catching-up is set for a frame of a sixtieth of a second. An
      // iPhone that is saving power draws thirty a second, and a busy
      // phone fewer: there the scene catches up by as many frames' worth
      // as have gone by, or it would trail the page twice as far.
      const frames = last ? Math.max(1, (now - last) / FRAME) : 1;
      last = now;
      shown += (want - shown) * (1 - (1 - 0.14) ** frames);
      if (Math.abs(want - shown) < 0.0004) shown = want;
      draw(shown);
      raf = shown === want ? 0 : requestAnimationFrame(step);
      if (!raf) last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    // Only while the well is on screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", wake, { passive: true });
        wake();
      } else {
        window.removeEventListener("scroll", wake);
      }
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={host}
      // Clipped at the sides only, where the scene runs past the screen.
      // Above and below, the clouds and the light go as far as they go:
      // a cloud cut by a straight line in the middle of the page reads as
      // a mistake (Florian, 2026-12-14).
      // A layer of its own (`isolate`): the clouds are ordered among
      // themselves by depth, with numbers in the hundreds, and without it
      // those would also put them in front of the section's words.
      className="relative isolate h-[380px] overflow-x-clip sm:h-[480px] lg:h-[560px] 2xl:h-[640px]"
    >
      {/* What stands still is part of the sheet: each block's way in, as a
          hairline, and where it starts, a small ring. */}
      <WellSheet view={VIEW}>
        {blocks.map((block) => {
          const edge = colours[block.colour][2];
          return (
            <g key={block.name}>
              <path
                d={block.d}
                stroke={edge}
                strokeOpacity="0.34"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={n(block.x)}
                cy={n(block.y)}
                r="3"
                fill="var(--paper)"
                stroke={edge}
                strokeOpacity="0.7"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </WellSheet>

      {/* What moves has a layer of its own over the sheet (`WellLayer`):
          the marbles and the dashes that trail them. */}
      <WellLayer view={VIEW} scale="var(--well-scale, 1)">
        <defs>
          {blocks.map(({ colour }) => (
            <radialGradient
              key={colour}
              id={`marble-${colour}`}
              cx="36%"
              cy="30%"
              r="72%"
            >
              <stop offset="0" stopColor={colours[colour][0]} />
              <stop offset="0.6" stopColor={colours[colour][1]} />
              <stop offset="1" stopColor={colours[colour][2]} />
            </radialGradient>
          ))}
        </defs>
        {blocks.map((block) => {
          const p = pose(block, fall(block.rest, REST));
          const [, body, edge] = colours[block.colour];
          return (
            <g key={block.name}>
              {trail.map((dash, k) => (
                <path
                  key={dash.length}
                  ref={(node) => {
                    trails.current[block.index][k] = node;
                  }}
                  d={block.d}
                  pathLength="1"
                  stroke={body}
                  strokeLinecap="round"
                  strokeOpacity={dash.opacity}
                  strokeWidth={dash.width}
                  strokeDasharray={`${dash.length} 2`}
                  style={{ strokeDashoffset: dash.length - p.s }}
                />
              ))}
              {/* The marble: its shadow on the sheet, the ball, the shine. */}
              <g
                ref={(node) => {
                  marbles.current[block.index] = node;
                }}
                transform={p.transform}
                opacity={p.opacity}
              >
                <ellipse cx="2.5" cy="7.5" rx="7.5" ry="2.6" fill="#1c2466" opacity="0.16" />
                <circle
                  r="7.5"
                  fill={`url(#marble-${block.colour})`}
                  stroke={edge}
                  strokeWidth="0.6"
                />
                <ellipse
                  cx="-2.4"
                  cy="-3"
                  rx="2.7"
                  ry="1.7"
                  fill="#fff"
                  opacity="0.6"
                  transform="rotate(-28 -2.4 -3)"
                />
              </g>
            </g>
          );
        })}
      </WellLayer>

      {/* The light, growing as things arrive. On a layer of its own, like
          everything here that changes with the scrolling: what shares the
          sheet's pixels makes Safari draw the sheet again (`WellSheet`). */}
      <span
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute size-[300px] rounded-full will-change-transform bg-[radial-gradient(closest-side,rgba(255,247,240,0.95)_0%,rgba(255,212,196,0.6)_24%,rgba(243,196,220,0.36)_48%,rgba(196,186,246,0.18)_74%,rgba(190,178,246,0)_100%)]"
        style={{
          ...place(0, MOUTH_Y),
          opacity: 0.15,
          transform: "translate(-50%, -50%) scale(calc(var(--well-scale, 1) * 0.7))",
        }}
      />

      {/* The clouds, and under each its shadow on the sheet. They fade in
          from the sides, so nothing is cut off by the screen's edge. The
          layer is taller than the scene by `SPILL` above and below (a mask
          also cuts at its box), so a cloud over the rim is whole. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 [mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]"
        style={{ top: -SPILL, bottom: -SPILL }}
      >
        {clouds.map((cloud, i) => {
          const at = drift(cloud, REST);
          return (
            <span key={i}>
              <span
                ref={(node) => {
                  shades.current[i] = node;
                }}
                className="absolute left-1/2 top-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(28,36,102,0.2),rgba(28,36,102,0))] will-change-transform"
                style={{
                  width: cloud.size * 0.86,
                  height: cloud.size * 0.2,
                  opacity: at.opacity * 0.9,
                  transform: `translate3d(calc(var(--well-scale, 1) * ${n(at.x - cx)}px), calc(var(--well-scale, 1) * ${n(at.floor - cy)}px), 0) translate(-50%, -50%) scale(calc(var(--well-scale, 1) * ${at.scale.toFixed(3)}))`,
                }}
              />
              <img
                ref={(node) => {
                  puffs.current[i] = node;
                }}
                src={`${media}/cloud-${cloud.img}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
                width={cloud.size}
                height={Math.round(cloud.size / ratio[cloud.img])}
                className="absolute left-1/2 top-1/2 max-w-none will-change-transform"
                style={{
                  width: cloud.size,
                  opacity: at.opacity,
                  zIndex: Math.round(at.floor + 400),
                  transform: `translate3d(calc(var(--well-scale, 1) * ${n(at.x - cx)}px), calc(var(--well-scale, 1) * ${n(at.y - cy)}px), 0) translate(-50%, -50%) scale(calc(var(--well-scale, 1) * ${at.scale.toFixed(3)}))`,
                }}
              />
            </span>
          );
        })}
      </div>

      {/* The names, in the page's own type at its own size, placed from the
          same numbers as the lines. Above the clouds, always. */}
      {blocks.map((block) => (
        <span
          key={block.name}
          className={`absolute z-[1000] whitespace-nowrap rounded-[8px] px-3 py-1 text-[14px] font-semibold leading-5 ${labelSide[block.side]}`}
          style={{ ...tag(block.colour), ...place(block.x, block.y) }}
        >
          <span className="sm:hidden">{block.short}</span>
          <span className="max-sm:hidden">{block.name}</span>
        </span>
      ))}
    </div>
  );
}
