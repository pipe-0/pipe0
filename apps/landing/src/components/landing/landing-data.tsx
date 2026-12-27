import {
  PlasticIcon,
  type ProductIcon,
  type SignalIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * How much data there is, under the section's head: eleven kinds, each a
 * small object with its name beside it, in one tight group of four columns
 * with wide margins around it. Nothing moves, there are no walls, and
 * nothing else is in the band.
 *
 * It is small and still on purpose. Larger objects in a grid, a wheel, and
 * a line that moved along were each tried and each asked for more
 * attention than the point deserves: the point is only that the list is
 * long.
 *
 * The objects are the site's own small pictures, in the pale plastic of
 * the illustrations (`PlasticIcon`). Every kind is something the catalog
 * returns or accepts today (@pipe0/base, read 2026-12-01).
 */

/* Examples, not the whole catalog: eleven kinds, and a last place that says
   so. Four to a row; two on a phone. */
const kinds: { name: string; icon: ProductIcon | SignalIcon }[] = [
  { name: "Work emails", icon: "reply" },
  { name: "Company profiles", icon: "job" },
  { name: "Funding rounds", icon: "funding" },
  { name: "Ads", icon: "hiring" },

  { name: "Local businesses", icon: "move" },
  { name: "LinkedIn posts", icon: "news" },
  { name: "X posts", icon: "mention" },
  { name: "CRM records", icon: "records" },

  { name: "Web research", icon: "search" },
  { name: "Signals", icon: "signal" },
  { name: "Webhooks", icon: "webhook" },
];

/** One place in the group: a small object, and its name beside it. */
const item = "flex items-center gap-2.5 whitespace-nowrap sm:gap-3";
const size = "size-6 sm:size-7";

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
          : "px-6 sm:px-10"
      }
    >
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
            <PlasticIcon name={kind.icon} className={size} />
            <span className={cn(type.body, "font-medium text-foreground")}>
              {kind.name}
            </span>
          </li>
        ))}
        {/* The last place: a wall of tiles, and in grey, so it is not
            read as one more kind. */}
        <li className={item}>
          <PlasticIcon name="sheet" className={cn(size, "opacity-55")} />
          <span className={cn(type.body, "font-medium")}>And much more</span>
        </li>
      </ul>
    </div>
  );
}
