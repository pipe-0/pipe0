import type { FieldKind } from "@/lib/field-kind";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/** The parts of a request, each with its own picture. */
export type PartIcon = "providers" | "input" | "output" | "widgets" | "config";

/** The products in the header's menu, each with its own picture. */
const productIcons = [
  "sheet",
  "agent",
  "api",
  "signal",
  "records",
  "workflow",
] as const;
export type ProductIcon = (typeof productIcons)[number];

/** The ready-made signals on /sales-signals, and the search that finds
 *  the rest. */
const signalIcons = [
  "job",
  "title",
  "move",
  "funding",
  "acquisition",
  "news",
  "headcount",
  "hiring",
  "meeting",
  "reply",
  "inbox",
  "webhook",
  "mention",
  "feed",
  "search",
] as const;
export type SignalIcon = (typeof signalIcons)[number];

/** The pictures made for the marketing pages, which are larger files. */
const isWebsite = (name: string): name is ProductIcon | SignalIcon =>
  ([...productIcons, ...signalIcons] as readonly string[]).includes(name);

/**
 * One of the site's small pictures: an object in the pale lavender plastic
 * of the landing page's illustrations. Decoration only, the words beside it
 * say the same. The docs' pictures are drawn at 20px; the marketing pages' are
 * larger files and take their size from `className`. The recipes are
 * "Docs icons" and "Menu and signal icons" in
 * `assets/illustrations/scenes_fal.md`.
 */
export function PlasticIcon({
  name,
  className,
  ...props
}: Omit<ComponentProps<"img">, "src" | "alt"> & {
  name: FieldKind | PartIcon | ProductIcon | SignalIcon;
}) {
  return (
    <img
      src={`/media/${isWebsite(name) ? "website" : "docs"}/icons/${name}.webp`}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("size-5 shrink-0 select-none", className)}
      {...props}
    />
  );
}
