import type { ReactNode } from "react";
import {
  Bars,
  Cards,
  Gloss,
  Icon,
  Lens,
  Letters,
  Tiles,
} from "@/components/features/compare/ahead";
import { Coin, OurPaint } from "@/components/features/review/art";
import { type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * How much data there is, under the section's head: eleven kinds, each a
 * small glossy object with its name beside it, in one tight group of four
 * columns with wide margins around it. Nothing moves, there are no walls,
 * and nothing else is in the band.
 *
 * It is small and still on purpose. Larger objects in a grid, a wheel, and
 * a line that moved along were each tried and each asked for more
 * attention than the point deserves: the point is only that the list is
 * long.
 *
 * The objects are drawn with the kit of the comparison and review pages
 * (compare/ahead.tsx), in our colours, and where one of those pages
 * already had the object, it is that one. Every kind is something the
 * catalog returns or accepts today (@pipe0/base, read 2026-12-01).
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

/* Examples, not the whole catalog: eleven kinds, and a last place that says
   so. Four to a row; two on a phone. */
const kinds: { name: string; icon: ReactNode }[] = [
  { name: "Work emails", icon: <Letters /> },
  { name: "Company profiles", icon: <Building /> },
  { name: "Funding rounds", icon: <Coin /> },
  { name: "Ads", icon: <Megaphone /> },

  { name: "Local businesses", icon: <Shop /> },
  { name: "LinkedIn posts", icon: <Post /> },
  { name: "X posts", icon: <Bubble /> },
  { name: "CRM records", icon: <Cards /> },

  { name: "Web research", icon: <Lens /> },
  { name: "Signals", icon: <Bars /> },
  { name: "Webhooks", icon: <Hook /> },
];

/** One place in the group: a small object, and its name beside it. */
const item =
  "flex items-center gap-2.5 whitespace-nowrap sm:gap-3 [&>svg]:size-6 [&>svg]:shrink-0 sm:[&>svg]:size-7";

export function LandingData({
  card,
}: {
  /** Set in a column of its own (the homepage): two columns of kinds,
   *  and no room of its own around them. */
  card?: boolean;
}) {
  return (
    <div
      className={
        card
          ? undefined
          : "px-6 pb-20 pt-2 sm:bg-background sm:px-10 sm:pb-36 sm:pt-8"
      }
    >
      <OurPaint>
        {/* One tight group in the middle of the band, with wide margins to
            the rails: columns as wide as their longest name, a fixed gap
            between them. On a phone the two columns take the full width. */}
        <ul
          className={
            card
              ? "grid grid-cols-2 gap-x-6 gap-y-7"
              : "grid grid-cols-2 gap-y-8 max-sm:grid-cols-[auto_auto] max-sm:justify-between sm:mx-auto sm:w-fit sm:gap-x-14 sm:gap-y-9 lg:grid-cols-4"
          }
        >
          {kinds.map((kind) => (
            <li
              key={kind.name}
              className={item}
            >
              {kind.icon}
              <span className={cn(type.body, "font-medium text-foreground")}>
                {kind.name}
              </span>
            </li>
          ))}
          {/* The last place: a wall of tiles, and in grey, so it is not
              read as one more kind. */}
          <li className={item}>
            <Tiles />
            <span className={cn(type.body, "font-medium")}>And much more</span>
          </li>
        </ul>
      </OurPaint>
    </div>
  );
}
