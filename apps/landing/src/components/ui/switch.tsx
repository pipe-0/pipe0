import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/**
 * An on/off switch: a native checkbox with the switch role, so it works
 * without script, reads as on or off to assistive technology, and prints its
 * state into the page's HTML.
 *
 * A switch that cannot be moved stays in its place, dimmed, and says why on
 * hover and on focus. That keeps a list of switches a list of switches.
 */
export function Switch({
  className,
  locked,
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "type" | "role" | "disabled"> & {
  /** Why the switch cannot be moved. */
  locked?: string;
}) {
  const control = (
    <label
      className={cn(
        "relative inline-flex shrink-0",
        locked ? "cursor-not-allowed" : "cursor-pointer",
        className,
      )}
    >
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        // Not `disabled`: the reason has to be reachable by keyboard.
        aria-disabled={locked ? true : undefined}
        aria-description={locked}
        onChange={locked ? () => {} : onChange}
        {...props}
      />
      <span
        aria-hidden
        className="h-[18px] w-[30px] rounded-full bg-[var(--rule-strong)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-3.5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-aria-disabled:opacity-45"
      />
    </label>
  );

  if (!locked) return control;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent>{locked}</TooltipContent>
    </Tooltip>
  );
}
