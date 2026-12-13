import { createContext, useContext, useId, type ReactNode } from "react";
import { type } from "@/components/grid";
import type { Rival } from "@/components/features/compare/blueprint";
import { cn } from "@/lib/utils";

/**
 * What the other tool has and pipe0 does not have yet: three features side
 * by side, each a small icon, its name, and one line.
 *
 * The features are the other tool's, so the icons are in its colours, not
 * ours: small glossy objects, like modelling clay. No paper, no rules,
 * nothing that moves.
 */
export type AheadFeature = {
  name: string;
  /** One line, a dozen words at most. */
  what: string;
  icon: ReactNode;
};

export function Ahead({
  them,
  says,
  features,
}: {
  them: Rival;
  /** Paints the icons by what the features say about the tool, not in its
   *  colours: green for what speaks for it, red for what speaks against
   *  it. For a page that sets the two side by side. */
  says?: "yes" | "no";
  features: AheadFeature[];
}) {
  return (
    <Palette.Provider value={says ? verdicts[says] : palettes[them]}>
      <ul className="grid gap-x-12 gap-y-10 px-6 pb-14 sm:grid-cols-3 sm:px-10 lg:px-12 lg:pb-20">
        {features.map((feature) => (
          <li key={feature.name}>
            {feature.icon}
            <h3 className={cn("mt-5", type.subheading)}>{feature.name}</h3>
            <p className={cn("mt-2 max-w-[34ch]", type.body)}>{feature.what}</p>
          </li>
        ))}
      </ul>
    </Palette.Provider>
  );
}

/* ---- The colours ----------------------------------------------------- */

/* A colour as light, body and shade. An icon is painted in three: `a` is
   the tool's own colour, `b` and `c` go with it. */
export type Shade = readonly [light: string, body: string, shade: string];
export type Paint = "a" | "b" | "c";

const ink: Shade = ["#666d82", "#2b3142", "#141824"];
const grey: Shade = ["#f4f5f9", "#d3d7e2", "#a7adc0"];

const palettes: Record<Rival, Record<Paint, Shade>> = {
  Clay: {
    a: ["#93defa", "#38b7ec", "#1c8ac0"],
    b: ["#ffa8a2", "#f35d64", "#c63c48"],
    c: ["#ffe999", "#ffc83a", "#db9a12"],
  },
  Apollo: { a: ["#fbfd9c", "#ecf22a", "#b4ba00"], b: ink, c: grey },
  ZoomInfo: { a: ["#ff958c", "#ea2f27", "#ad1711"], b: ink, c: grey },
  FullEnrich: { a: ink, b: grey, c: ["#c9d0ff", "#7f8cf2", "#4a56c4"] },
  Treg: { a: ink, b: grey, c: ["#ffe999", "#ffc83a", "#db9a12"] },
  Monid: { a: ["#a9b2ff", "#2232ee", "#0d16a6"], b: grey, c: ink },
  Deepline: { a: ["#a99cf0", "#4b3aa8", "#231848"], b: grey, c: ink },
  Landbase: {
    a: ["#7fd9c2", "#17866f", "#0b4a45"],
    b: ["#e2fbee", "#a8eccb", "#63c69b"],
    c: ink,
  },
  Bitscale: { a: ink, b: grey, c: ["#c9d0ff", "#7f8cf2", "#4a56c4"] },
  Floqer: { a: ["#ffab85", "#ff5a1f", "#c23a07"], b: grey, c: ink },
  RocketReach: {
    a: ["#8fa3dc", "#304890", "#1b2a5c"],
    b: ["#ffe08a", "#f0a800", "#b87d00"],
    c: grey,
  },
  Cognism: { a: ["#b3b3ff", "#4848f0", "#2a2ab0"], b: grey, c: ink },
  Lusha: { a: ["#b99cff", "#5a14f0", "#3a06a8"], b: grey, c: ink },
  Surfe: { a: ["#8fb0d4", "#1f4a78", "#102a48"], b: grey, c: ink },
  Crustdata: { a: ink, b: grey, c: ["#b3a6f5", "#4830d8", "#2a1a96"] },
  Wiza: { a: ["#a48fe0", "#3a1a9c", "#180060"], b: grey, c: ink },
  Instantly: { a: ["#9cc9ff", "#0078f0", "#0052a8"], b: grey, c: ink },
  lemlist: { a: ["#a3b8ff", "#3060f0", "#1a3ab0"], b: grey, c: ink },
  Amplemarket: { a: ink, b: grey, c: ["#c9d0ff", "#7f8cf2", "#4a56c4"] },
  Nooks: { a: ["#ffb3ff", "#e040e0", "#902090"], b: grey, c: ink },
  HeyReach: {
    a: ["#c9b3ff", "#8a5cf6", "#5a2fc0"],
    b: ["#ffd0e8", "#f472b6", "#c0407f"],
    c: grey,
  },
  "AI Ark": { a: ["#9cb8ff", "#2563eb", "#1440a8"], b: grey, c: ink },
  Blitz: { a: ["#a3c4ff", "#2f6bff", "#1a44b0"], b: grey, c: ink },
  ZeroBounce: { a: ink, b: ["#fff0a0", "#f2c200", "#b08800"], c: grey },
  Bouncer: {
    a: ["#b0a8e8", "#4b3fb0", "#2a2070"],
    b: ["#a8e8c8", "#2db37a", "#1a7a50"],
    c: ink,
  },
  LeadMagic: { a: ["#c4a8ff", "#7b3ff0", "#4a1aa8"], b: grey, c: ink },
  MillionVerifier: { a: ["#a8e0dc", "#2aa198", "#1a6e68"], b: grey, c: ink },
  BuiltWith: { a: ["#a8d8a0", "#2e7d1f", "#1a4d10"], b: grey, c: ink },
  Wappalyzer: { a: ["#b8a0f0", "#5b2bd0", "#3a1490"], b: grey, c: ink },
  TheirStack: { a: ink, b: grey, c: ["#c9d0ff", "#7f8cf2", "#4a56c4"] },
  Freckle: { a: ["#6b6f9e", "#2b2f5e", "#151838"], b: ["#efeaff", "#cfc3f5", "#a493dc"], c: grey },
  DataForSEO: {
    a: ["#a8c8f0", "#1a5fb4", "#0f3c78"],
    b: ["#fff0a0", "#f2c200", "#b08800"],
    c: ink,
  },
  Emailable: { a: ink, b: grey, c: ["#c9d0ff", "#7f8cf2", "#4a56c4"] },
};

/** A tool's own colour: what its mark and the icons under its name are
 *  painted in. */
export const colourOf = (tool: Rival) => palettes[tool].a[1];

/* The green and the red of a review's tick and cross (review/art.tsx),
   as glossy colours: the colour, a pale tint of it and a deep shade of it,
   so the whole icon is green or red and says so at a glance. */
const verdicts: Record<"yes" | "no", Record<Paint, Shade>> = {
  yes: {
    a: ["#8fe0b8", "#34b27d", "#157a54"],
    b: ["#f4fcf8", "#cdeedd", "#93d3b3"],
    c: ["#3f9a78", "#17694a", "#0b3f2c"],
  },
  no: {
    a: ["#ffa091", "#ec6a53", "#c23f2a"],
    b: ["#fff5f2", "#ffd9d0", "#f2a999"],
    c: ["#c9543f", "#8f2a1a", "#571509"],
  },
};

/** The three colours the icons under it are painted in. A comparison
 *  page sets the other tool's; a review sets ours (review/art.tsx). */
export const Palette = createContext<Record<Paint, Shade>>(palettes.Clay);

/* ---- The icons ------------------------------------------------------- */

/**
 * An icon's canvas, 48 units square: the three colours as soft gradients,
 * lit from the top left, and the shadow the object stands on.
 */
export function Icon({
  children,
}: {
  children: (paint: (colour: Paint) => string) => ReactNode;
}) {
  const id = useId();
  const palette = useContext(Palette);
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className="size-12">
      <defs>
        {(["a", "b", "c"] as const).map((colour) => (
          <linearGradient
            key={colour}
            id={`${id}-${colour}`}
            x1="0.15"
            y1="0"
            x2="0.85"
            y2="1"
          >
            <stop offset="0" stopColor={palette[colour][0]} />
            <stop offset="0.5" stopColor={palette[colour][1]} />
            <stop offset="1" stopColor={palette[colour][2]} />
          </linearGradient>
        ))}
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#1c2333" stopOpacity="0.2" />
          <stop offset="1" stopColor="#1c2333" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="42.5" rx="18" ry="3.5" fill={`url(#${id}-shadow)`} />
      {children((colour) => `url(#${id}-${colour})`)}
    </svg>
  );
}

/** The soft highlight every object has. */
export function Gloss({
  x,
  y,
  size = 5,
  turn = -14,
}: {
  x: number;
  y: number;
  size?: number;
  turn?: number;
}) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={size}
      ry={size * 0.38}
      fill="#fff"
      opacity="0.42"
      transform={`rotate(${turn} ${x} ${y})`}
    />
  );
}

/** Two pieces packed into one box: steps made into one thing, apps that
 *  plug together. */
export function Packed() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="9" y="9" width="14" height="18" rx="4.5" fill={paint("c")} />
          <Gloss x={14.5} y={13} size={3.4} />
          <rect
            x="25"
            y="12"
            width="14"
            height="16"
            rx="4.5"
            fill={paint("b")}
          />
          <Gloss x={30.5} y={16} size={3.4} />
          <rect
            x="5"
            y="21"
            width="38"
            height="19"
            rx="6.5"
            fill={paint("a")}
          />
          <Gloss x={15} y={26.5} size={6} />
        </>
      )}
    </Icon>
  );
}

/** Three letters, one behind the other: a sequence of emails. */
export function Letters() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="16" y="8" width="27" height="19" rx="5" fill={paint("a")} />
          <Gloss x={23} y={11.5} size={4} />
          <rect
            x="10.5"
            y="14"
            width="27"
            height="19"
            rx="5"
            fill={paint("b")}
          />
          <rect
            x="5"
            y="20"
            width="28"
            height="20"
            rx="5.5"
            fill={paint("c")}
          />
          <path
            d="M8.5 24.5l10.5 7.5l10.5 -7.5"
            stroke="#1c2333"
            strokeOpacity="0.3"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </Icon>
  );
}

/** Three people, standing together: audiences, accounts, a team. */
export function People() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M5 36v-2a8.5 8.5 0 0 1 17 0v2a3 3 0 0 1 -3 3h-11a3 3 0 0 1 -3 -3z"
            fill={paint("a")}
          />
          <circle cx="13.5" cy="18" r="5.5" fill={paint("a")} />
          <path
            d="M26 36v-2a8.5 8.5 0 0 1 17 0v2a3 3 0 0 1 -3 3h-11a3 3 0 0 1 -3 -3z"
            fill={paint("c")}
          />
          <circle cx="34.5" cy="18" r="5.5" fill={paint("c")} />
          <path
            d="M12.5 37.5v-1a11.5 11.5 0 0 1 23 0v1a3.5 3.5 0 0 1 -3.5 3.5h-16a3.5 3.5 0 0 1 -3.5 -3.5z"
            fill={paint("b")}
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle
            cx="24"
            cy="18.5"
            r="7"
            fill={paint("b")}
            stroke="#fff"
            strokeWidth="1.6"
          />
          <Gloss x={21.5} y={15.5} size={3} />
        </>
      )}
    </Icon>
  );
}

/** A telephone receiver: a dialer, phone numbers. */
export function Handset() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M10 22c0 -9 6 -14 14 -14s14 5 14 14"
            stroke={paint("a")}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect x="4" y="19" width="13" height="16" rx="5" fill={paint("b")} />
          <rect x="31" y="19" width="13" height="16" rx="5" fill={paint("b")} />
          <Gloss x={18} y={11.5} size={4.5} turn={-30} />
          <Gloss x={9} y={23} size={2.6} />
        </>
      )}
    </Icon>
  );
}

/** A magnifying glass: search. */
export function Lens() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M30 30l9 9"
            stroke={paint("b")}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="21" cy="21" r="14" fill={paint("a")} />
          <circle cx="21" cy="21" r="8.5" fill="#fff" opacity="0.72" />
          <Gloss x={15} y={13.5} size={4.5} turn={-32} />
        </>
      )}
    </Icon>
  );
}

/** A shield with a tick: certifications, verification. */
export function Shield() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M24 6l15 5.5v10.5c0 9.5 -6.5 15.5 -15 18.5c-8.5 -3 -15 -9 -15 -18.5v-10.5z"
            fill={paint("a")}
            strokeLinejoin="round"
          />
          <path
            d="M16.5 23l5.5 5.5l10 -11"
            stroke="#fff"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Gloss x={17} y={12.5} size={4.5} />
        </>
      )}
    </Icon>
  );
}

/** Rising bars: intent, signals, analytics. */
export function Bars() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect
            x="6"
            y="26"
            width="10"
            height="14"
            rx="3.5"
            fill={paint("c")}
          />
          <rect
            x="19"
            y="17"
            width="10"
            height="23"
            rx="3.5"
            fill={paint("b")}
          />
          <rect
            x="32"
            y="8"
            width="10"
            height="32"
            rx="3.5"
            fill={paint("a")}
          />
          <Gloss x={36} y={12} size={2.8} />
        </>
      )}
    </Icon>
  );
}

/** A speech bubble with a voice in it: calls, conversations. */
export function Voice() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M12 8h24a7 7 0 0 1 7 7v12a7 7 0 0 1 -7 7h-12l-9 7v-7h-3a7 7 0 0 1 -7 -7v-12a7 7 0 0 1 7 -7z"
            fill={paint("a")}
            strokeLinejoin="round"
          />
          <path
            d="M14 21v0.01M19.5 17v8M25 14v14M30.5 18v6M36 21v0.01"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Gloss x={14} y={12} size={4} />
        </>
      )}
    </Icon>
  );
}

/** A wall of tiles: a large catalog. */
export function Tiles() {
  const at = [6, 19, 32];
  return (
    <Icon>
      {(paint) => (
        <>
          {at.flatMap((y, row) =>
            at.map((x, column) => (
              <rect
                key={`${x} ${y}`}
                x={x}
                y={y}
                width="10"
                height="10"
                rx="3"
                fill={paint((["a", "b", "c"] as const)[(row + column) % 3])}
              />
            )),
          )}
          <Gloss x={10} y={9} size={2.6} />
        </>
      )}
    </Icon>
  );
}

/** A terminal window: a command line. */
export function Terminal() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="4" y="8" width="40" height="31" rx="7" fill={paint("b")} />
          <path
            d="M12 19l6 5l-6 5"
            stroke={paint("a")}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23 30h11"
            stroke={paint("c")}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <Gloss x={12} y={12} size={4} />
        </>
      )}
    </Icon>
  );
}

/** An open box: open source, self-hosting. */
export function OpenBox() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M6 18l8 -9h20l8 9z"
            fill={paint("c")}
            strokeLinejoin="round"
          />
          <rect x="6" y="18" width="36" height="22" rx="5" fill={paint("a")} />
          <rect x="19" y="18" width="10" height="8" rx="2" fill={paint("b")} />
          <Gloss x={13} y={23} size={4} />
        </>
      )}
    </Icon>
  );
}

/** A stack of cards with a mark on the top one: ready-made playbooks. */
export function Cards() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="13" y="6" width="27" height="30" rx="5" fill={paint("c")} />
          <rect x="9" y="9" width="27" height="30" rx="5" fill={paint("b")} />
          <rect x="5" y="12" width="27" height="29" rx="5" fill={paint("a")} />
          <path
            d="M11 21h15M11 27h15M11 33h9"
            stroke="#fff"
            strokeOpacity="0.8"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <Gloss x={12} y={15.5} size={3.6} />
        </>
      )}
    </Icon>
  );
}

/** A watching eye: monitors, alerts. */
export function Watch() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M3 24c5 -9 12 -14 21 -14s16 5 21 14c-5 9 -12 14 -21 14s-16 -5 -21 -14z"
            fill={paint("a")}
          />
          <circle cx="24" cy="24" r="9" fill="#fff" opacity="0.85" />
          <circle cx="24" cy="24" r="5" fill={paint("b")} />
          <Gloss x={14} y={16.5} size={4} turn={-28} />
        </>
      )}
    </Icon>
  );
}

/** A clock: schedules, the time something takes. */
export function Clock() {
  return (
    <Icon>
      {(paint) => (
        <>
          <circle cx="24" cy="23" r="18" fill={paint("a")} />
          <circle cx="24" cy="23" r="12.5" fill="#fff" opacity="0.85" />
          <path
            d="M24 15v8.5l6 3.5"
            stroke={paint("a")}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Gloss x={13.5} y={11} size={5} turn={-34} />
        </>
      )}
    </Icon>
  );
}

/** A cylinder: a database of one's own. */
export function Drum() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M8 13v22c0 3.5 7 6 16 6s16 -2.5 16 -6v-22z"
            fill={paint("a")}
          />
          <ellipse cx="24" cy="13" rx="16" ry="6" fill={paint("c")} />
          <path
            d="M8 24c0 3.5 7 6 16 6s16 -2.5 16 -6"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <Gloss x={17} y={11.5} size={5} turn={-6} />
        </>
      )}
    </Icon>
  );
}
