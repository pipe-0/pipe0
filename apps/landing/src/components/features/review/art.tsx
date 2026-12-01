import { useId, type ReactNode } from "react";
import {
  Gloss,
  Icon,
  Palette,
  type Paint,
  type Shade,
} from "@/components/features/compare/ahead";
import type { CriterionKey } from "@/components/reviews/review-utils";

/**
 * The standing illustrations of a review: one small glossy object for the
 * overall score and for each of the four criteria, and the two tokens of
 * the "good fit" lists. They are the same on every review, so they are in
 * our colours, drawn in the manner of the icons a comparison page stands
 * over another tool's features (compare/ahead.tsx).
 */

const ours: Record<Paint, Shade> = {
  // Indigo, lavender, and the yellow of a coin.
  a: ["#8f98f5", "#4350e0", "#2732a8"],
  b: ["#f1edff", "#cbbff7", "#9d8de0"],
  c: ["#ffe999", "#ffc83a", "#db9a12"],
};

/** Paints the icons under it in our colours. */
export function OurPaint({ children }: { children: ReactNode }) {
  return <Palette.Provider value={ours}>{children}</Palette.Provider>;
}

/** A five-pointed star around a point. */
const star = (cx: number, cy: number, outer: number, inner: number) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join("L")}Z`;

/** A medal with a star: the overall score. */
export function Medal() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M15.5 25l-4.5 15l7 -3.2l4.5 5.2l4 -15z"
            fill={paint("a")}
            strokeLinejoin="round"
          />
          <path
            d="M32.5 25l4.5 15l-7 -3.2l-4.5 5.2l-4 -15z"
            fill={paint("a")}
            strokeLinejoin="round"
          />
          <circle cx="24" cy="19" r="13.5" fill={paint("c")} />
          <circle
            cx="24"
            cy="19"
            r="9.6"
            stroke="#fff"
            strokeOpacity="0.5"
            strokeWidth="1.6"
          />
          <path
            d={star(24, 19.4, 6.4, 2.9)}
            fill="#fff"
            stroke="#fff"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <Gloss x={17.5} y={11} size={4.2} turn={-28} />
        </>
      )}
    </Icon>
  );
}

/** A switch, on: ease of use. */
export function Switch() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="4" y="14" width="40" height="22" rx="11" fill={paint("b")} />
          <Gloss x={12.5} y={19} size={4.4} />
          <circle
            cx="32"
            cy="25"
            r="13"
            fill={paint("a")}
            stroke="#fff"
            strokeWidth="1.8"
          />
          <Gloss x={27.5} y={18.5} size={4.4} turn={-26} />
        </>
      )}
    </Icon>
  );
}

/** A cut stone: data quality. */
export function Gem() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M13 9h22l8.5 11l-19.5 21l-19.5 -21z"
            fill={paint("a")}
            stroke={paint("a")}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* The facets: lit from the top left, in shade on the right. */}
          <path d="M4.5 20l8.5 -11l4 11z" fill="#fff" opacity="0.34" />
          <path d="M13 9h22l-4 11h-14z" fill="#fff" opacity="0.16" />
          <path d="M35 9l8.5 11h-12.5z" fill="#141824" opacity="0.1" />
          <path d="M4.5 20h12.5l7 21z" fill="#fff" opacity="0.12" />
          <path d="M31 20h12.5l-19.5 21z" fill="#141824" opacity="0.2" />
          <Gloss x={13} y={13.5} size={3.2} turn={-40} />
        </>
      )}
    </Icon>
  );
}

/** A coin: pricing value. */
export function Coin() {
  return (
    <Icon>
      {(paint) => (
        <>
          {/* The coin's edge, a little below its face. */}
          <circle cx="24" cy="24.5" r="16.5" fill={paint("c")} />
          <circle cx="24" cy="24.5" r="16.5" fill="#141824" opacity="0.22" />
          <circle cx="24" cy="21.5" r="16.5" fill={paint("c")} />
          <circle
            cx="24"
            cy="21.5"
            r="11"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <circle cx="24" cy="21.5" r="4.6" fill="#fff" opacity="0.6" />
          <Gloss x={16} y={12.5} size={4.6} turn={-30} />
        </>
      )}
    </Icon>
  );
}

/** A plug: API and agent access. */
export function Plug() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M24 33v7.5"
            stroke={paint("b")}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="15" y="5" width="6" height="14" rx="3" fill={paint("c")} />
          <rect x="27" y="5" width="6" height="14" rx="3" fill={paint("c")} />
          <path
            d="M10 20a4 4 0 0 1 4 -4h20a4 4 0 0 1 4 4v3a14 14 0 0 1 -28 0z"
            fill={paint("a")}
          />
          <Gloss x={17} y={20.5} size={4.6} />
        </>
      )}
    </Icon>
  );
}

/** The illustration over each criterion's score. */
export const criterionArt: Record<CriterionKey, ReactNode> = {
  easeOfUse: <Switch />,
  dataQuality: <Gem />,
  pricingValue: <Coin />,
  agentAccess: <Plug />,
};

/* ---- Yes and no ------------------------------------------------------ */

/* A soft disc with a mark drawn on it by hand: the tint, the ring, and the
   pen. */
const TOKEN = {
  yes: { from: "#f1fbf6", to: "#d3f1e2", ring: "#34b27d", pen: "#157a54" },
  no: { from: "#fff3f0", to: "#ffdcd4", ring: "#ec6a53", pen: "#c23f2a" },
} as const;
const MARK = {
  // A tick made in one stroke: down a little, then up and away.
  yes: "M8.3 14.7c1.4 1.1 2.6 2.4 3.6 3.9c2 -4.1 4.6 -7.3 7.9 -9.7",
  // A cross made in two, neither quite straight.
  no: "M9.4 9.5c3 2.7 6 5.7 9.1 9.2M18.7 9.3c-3.1 2.9 -6.2 6 -9.2 9.5",
} as const;

/**
 * A tick or a cross for the lines of a "good fit if" and a "look elsewhere
 * if" list: a pale disc in the mark's colour, and the mark drawn on it as
 * with a pen.
 */
export function Token({
  says,
  className,
}: {
  says: "yes" | "no";
  className?: string;
}) {
  const id = useId();
  const { from, to, ring, pen } = TOKEN[says];
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <circle
        cx="14"
        cy="14"
        r="12.4"
        fill={`url(#${id})`}
        stroke={ring}
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path
        d={MARK[says]}
        stroke={pen}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
