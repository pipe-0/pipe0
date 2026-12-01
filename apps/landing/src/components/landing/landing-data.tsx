import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bars,
  Cards,
  Gloss,
  Icon,
  Lens,
  Letters,
  People,
  Shield,
} from "@/components/features/compare/ahead";
import { Coin, Medal, OurPaint } from "@/components/features/review/art";
import { type } from "@/components/grid";

/**
 * How much data there is, under the section's head: one line of the kinds
 * of data, running from rail to rail and turning one step at a time. The
 * kind in the middle is in focus; the ones either side fall away, out of
 * focus, and the outermost are cut by the rails. Few things are on screen
 * at once, there is nothing else in the band, and the turning says that
 * the line goes on.
 *
 * The intention is abundance. A grid of everything at once worked against
 * it: ten equal things are ten things to read, and one of them changing
 * went unnoticed. Beside a column of text the wheel read as dense.
 *
 * A kind is a small glossy object and its name. The objects are drawn with
 * the kit of the comparison and review pages (compare/ahead.tsx), in our
 * colours, and where one of those pages already had the object, it is that
 * one. Every kind is something the catalog returns or accepts today
 * (@pipe0/base, read 2026-12-01).
 */

/* ---- The objects that did not exist yet -------------------------------- */

/** Two blocks, the taller one with lit windows: a company. */
function Building() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="25" y="19" width="16" height="21" rx="4.5" fill={paint("b")} />
          <rect x="33" y="24.5" width="4.5" height="4.5" rx="1.3" fill={paint("a")} />
          <rect x="33" y="31.5" width="4.5" height="4.5" rx="1.3" fill={paint("a")} />
          <rect x="7" y="7" width="23" height="33" rx="5" fill={paint("a")} />
          {[13, 20, 27].flatMap((y) =>
            [12, 20].map((x) => (
              <rect
                key={`${x} ${y}`}
                x={x}
                y={y}
                width="5"
                height="4.5"
                rx="1.4"
                fill="#fff"
                opacity="0.85"
              />
            )),
          )}
          <path
            d="M15.5 40v-4.4a1.6 1.6 0 0 1 1.6 -1.6h2.8a1.6 1.6 0 0 1 1.6 1.6v4.4z"
            fill={paint("c")}
          />
          <Gloss x={13} y={9.8} size={3} />
        </>
      )}
    </Icon>
  );
}

/** Three sheets, one over the other: a tech stack. */
function Layers() {
  const band = {
    strokeWidth: 5.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <Icon>
      {(paint) => (
        <>
          <path d="M8 31l16 8l16 -8" stroke={paint("a")} {...band} />
          <path d="M8 22.5l16 8l16 -8" stroke={paint("b")} {...band} />
          <path
            d="M24 5l16 8l-16 8l-16 -8z"
            fill={paint("c")}
            stroke={paint("c")}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <Gloss x={18.5} y={10.3} size={3.6} turn={-27} />
        </>
      )}
    </Icon>
  );
}

/** A briefcase: open jobs. */
function Briefcase() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M17.5 15v-3a4 4 0 0 1 4 -4h5a4 4 0 0 1 4 4v3"
            stroke={paint("c")}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="5" y="14" width="38" height="26" rx="7" fill={paint("a")} />
          <path
            d="M5.5 25.7h37"
            stroke="#fff"
            strokeOpacity="0.4"
            strokeWidth="2"
          />
          <rect
            x="20"
            y="22"
            width="8"
            height="7.5"
            rx="2.4"
            fill={paint("c")}
            stroke="#fff"
            strokeWidth="1.6"
          />
          <Gloss x={13} y={18} size={4.4} />
        </>
      )}
    </Icon>
  );
}

/** A megaphone: ads. */
function Megaphone() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M40 18a7.5 7.5 0 0 1 0 12"
            stroke={paint("c")}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <rect x="13" y="27" width="6.5" height="13" rx="3.2" fill={paint("b")} />
          <path
            d="M12 18.5l19 -9.2a2.6 2.6 0 0 1 3.7 2.4v24.6a2.6 2.6 0 0 1 -3.7 2.4l-19 -9.2z"
            fill={paint("a")}
            stroke={paint("a")}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="5"
            y="17.5"
            width="11"
            height="13"
            rx="4.5"
            fill={paint("b")}
            stroke="#fff"
            strokeWidth="1.6"
          />
          <Gloss x={22} y={16.3} size={4.4} turn={-26} />
        </>
      )}
    </Icon>
  );
}

/** A shop under its awning: a local business. */
function Shop() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="8" y="17" width="32" height="23" rx="4.5" fill={paint("b")} />
          <path
            d="M26 40v-11.8a2.2 2.2 0 0 1 2.2 -2.2h4.1a2.2 2.2 0 0 1 2.2 2.2v11.8z"
            fill={paint("a")}
          />
          <rect x="13" y="26" width="9" height="8" rx="2" fill="#fff" opacity="0.85" />
          {/* The awning, with a scalloped edge. */}
          <path
            d="M5 11a3 3 0 0 1 3 -3h32a3 3 0 0 1 3 3v8a4.75 4.75 0 0 1 -9.5 0a4.75 4.75 0 0 1 -9.5 0a4.75 4.75 0 0 1 -9.5 0a4.75 4.75 0 0 1 -9.5 0z"
            fill={paint("c")}
          />
          <Gloss x={13} y={11.5} size={4} />
        </>
      )}
    </Icon>
  );
}

/** A post with someone's reaction on its corner: LinkedIn posts. */
function Post() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="5" y="8" width="36" height="30" rx="7" fill={paint("b")} />
          <Gloss x={12.5} y={11.4} size={3.2} />
          <circle cx="14" cy="18.5" r="4.5" fill={paint("a")} />
          <path
            d="M22.5 18.5h12"
            stroke={paint("a")}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M11 27h18M11 32.5h10"
            stroke="#fff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle
            cx="36"
            cy="33.5"
            r="7.5"
            fill={paint("c")}
            stroke="#fff"
            strokeWidth="1.8"
          />
          <path
            d="M36 37.4l-3.6 -3.5a2.3 2.3 0 0 1 3.6 -2.8a2.3 2.3 0 0 1 3.6 2.8z"
            fill="#fff"
          />
        </>
      )}
    </Icon>
  );
}

/** A round speech bubble with two short lines: posts on X. */
function Bubble() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M24 7c10.5 0 19 6.5 19 15s-8.5 15 -19 15c-2 0 -4 -0.3 -5.8 -0.7l-8.2 4.2l1.8 -7.6c-4.2 -2.7 -6.8 -6.6 -6.8 -10.9c0 -8.5 8.5 -15 19 -15z"
            fill={paint("a")}
            strokeLinejoin="round"
          />
          <path
            d="M15 19h18M15 26h11"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Gloss x={15.5} y={12.5} size={4.2} turn={-30} />
        </>
      )}
    </Icon>
  );
}

/** A badge on its clip: a LinkedIn profile. */
function Profile() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="19" y="4.5" width="10" height="9" rx="3.2" fill={paint("c")} />
          <rect x="9" y="9" width="30" height="31" rx="7" fill={paint("a")} />
          <rect
            x="20.5"
            y="12"
            width="7"
            height="2.6"
            rx="1.3"
            fill="#141824"
            opacity="0.25"
          />
          <circle cx="24" cy="22" r="4.8" fill="#fff" opacity="0.95" />
          <path d="M15.5 36a8.5 8.5 0 0 1 17 0z" fill="#fff" opacity="0.95" />
          <Gloss x={15.5} y={14} size={3.2} />
        </>
      )}
    </Icon>
  );
}

/** A mobile phone: mobile numbers. */
function Mobile() {
  return (
    <Icon>
      {(paint) => (
        <>
          <rect x="12" y="5" width="24" height="36" rx="6.5" fill={paint("a")} />
          <rect x="15.5" y="9.5" width="17" height="23" rx="3.5" fill={paint("b")} />
          <circle cx="24" cy="36.6" r="1.9" fill="#fff" opacity="0.85" />
          <Gloss x={20.5} y={13} size={3.4} />
        </>
      )}
    </Icon>
  );
}

/** A hook on its ring: webhooks. */
function Hook() {
  return (
    <Icon>
      {(paint) => (
        <>
          <path
            d="M31 16v13a9 9 0 0 1 -18 0v-3.5"
            stroke={paint("a")}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="31" cy="10" r="4.6" stroke={paint("c")} strokeWidth="3.8" />
          <Gloss x={29.8} y={22} size={3} turn={90} />
        </>
      )}
    </Icon>
  );
}

/* ---- The kinds ---------------------------------------------------------- */

/* In the order they come round. Neighbours differ in shape and colour, and
   the wheel starts on the third, so the first five on screen are a company,
   ads, a shop, a post and a CRM: none of them contact data. */
const kinds: { name: string; icon: ReactNode }[] = [
  { name: "Company profiles", icon: <Building /> },
  { name: "Ads", icon: <Megaphone /> },
  { name: "Local businesses", icon: <Shop /> },
  { name: "LinkedIn posts", icon: <Post /> },
  { name: "CRM records", icon: <Cards /> },
  { name: "Web research", icon: <Lens /> },
  { name: "Signals", icon: <Bars /> },
  { name: "Webhooks", icon: <Hook /> },
  { name: "Funding rounds", icon: <Coin /> },
  { name: "X posts", icon: <Bubble /> },
  { name: "Tech stacks", icon: <Layers /> },
  { name: "Open jobs", icon: <Briefcase /> },
  { name: "Search rankings", icon: <Medal /> },
  { name: "LinkedIn profiles", icon: <Profile /> },
  { name: "Event guests", icon: <People /> },
  { name: "Email validation", icon: <Shield /> },
  { name: "Mobile numbers", icon: <Mobile /> },
  { name: "Work emails", icon: <Letters /> },
];

/* ---- The line ----------------------------------------------------------- */

/** The kind in focus when the page loads. */
const START = 2;
/** Places kept either side of the one in focus. The outermost cannot be
 *  seen: it is where a kind arrives and leaves. */
const REACH = 3;
/** How a kind looks by its distance from the middle. */
const LOOK = [
  { opacity: 1, blur: 0, scale: 1 },
  { opacity: 0.36, blur: 1.2, scale: 0.94 },
  { opacity: 0.1, blur: 3, scale: 0.88 },
  { opacity: 0, blur: 5, scale: 0.84 },
];
/** The line rests on a kind long enough to read it, then moves one place. */
const EVERY_MS = 2200;
const TURN_MS = 800;

/* A place is a share of the band's width, and a kind moves by its own
   width, so the line needs no measuring: a quarter each on a desktop (three
   in view and half of one more at each rail), a third on a tablet, and most
   of the screen on a phone, with the neighbours cut by its edges. */
const place =
  "left-[20%] w-[60%] sm:left-1/3 sm:w-1/3 lg:left-[37.5%] lg:w-1/4";

export function LandingData() {
  const host = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(START);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // Under reduced motion the line stands still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = false;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
    });
    io.observe(el);
    const tick = window.setInterval(() => {
      if (onScreen && !document.hidden) setFocus((now) => now + 1);
    }, EVERY_MS);
    return () => {
      io.disconnect();
      window.clearInterval(tick);
    };
  }, []);

  const shown = Array.from({ length: 2 * REACH + 1 }, (_, i) => {
    const from = i - REACH;
    const kind = (((focus + from) % kinds.length) + kinds.length) % kinds.length;
    return { kind, from, look: LOOK[Math.abs(from)] };
  });

  return (
    <div className="pb-16 sm:bg-background sm:pb-28">
      <div
        ref={host}
        aria-hidden
        className="relative h-20 overflow-hidden"
      >
        <OurPaint>
          {shown.map(({ kind, from, look }) => (
            <div
              // A kind keeps its key as it moves along, so it slides
              // instead of being redrawn.
              key={kind}
              className={`absolute inset-y-0 flex items-center justify-center gap-4 whitespace-nowrap transition-[transform,opacity,filter] ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:transition-none ${place}`}
              style={{
                transform: `translateX(${from * 100}%) scale(${look.scale})`,
                opacity: look.opacity,
                filter: look.blur ? `blur(${look.blur}px)` : undefined,
                transitionDuration: `${TURN_MS}ms`,
              }}
            >
              <span className="[&>svg]:size-12">{kinds[kind].icon}</span>
              <span className={type.heading}>{kinds[kind].name}</span>
            </div>
          ))}
        </OurPaint>
      </div>
      {/* The line is for the eye. This is the whole list, read out. */}
      <ul className="sr-only">
        {kinds.map((kind) => (
          <li key={kind.name}>{kind.name}</li>
        ))}
      </ul>
    </div>
  );
}
