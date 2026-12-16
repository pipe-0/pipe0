import type { FieldKind } from "@/lib/field-kind";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/** The parts of a request, each with its own picture. */
export type PartIcon = "providers" | "input" | "output" | "widgets" | "config";

/**
 * One of the docs' small pictures: an object in the pale lavender plastic of
 * the landing page's illustrations. Decoration only, the words beside it say
 * the same. The recipe is "Docs icons" in `assets/illustrations/scenes_fal.md`.
 */
export function PlasticIcon({
  name,
  className,
  ...props
}: Omit<ComponentProps<"img">, "src" | "alt"> & {
  name: FieldKind | PartIcon;
}) {
  return (
    <img
      src={`/media/docs/icons/${name}.webp`}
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
