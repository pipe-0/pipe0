import { docLink } from "@/lib/doc-link";
import { TextLink } from "@/components/text-link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { PriceView } from "@/lib/catalog-entry.server";
import { formatCredits } from "@/lib/utils";
import { ArrowRight, Info } from "lucide-react";

/**
 * Cost cell for the pipe/search catalog detail tables, one line. The column
 * header names the unit. When the operation is high-volume eligible, the
 * price reads as a step down: the standard price muted, an arrow, then the
 * cheapest tier, with a popover breaking down every tier. Screen-reader text
 * names both prices and the unit, so a page read as text (an agent's fetch)
 * still says which number is which. Alignment is inherited from the parent cell
 * (right-aligned for pipes, left-aligned for searches).
 */
export function HighVolumePriceCell({
  price,
  unit = "credits",
}: {
  price: PriceView;
  unit?: string;
}) {
  if (price === null) {
    return <span className="text-muted-foreground">n/a</span>;
  }

  if (price.highVolumeFrom === null) {
    // The trailing spacer is the info icon's width, so plain prices line up
    // with the high-volume prices in the rows above and below.
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span>
          {formatCredits(price.standard) || "Free"}
          <span className="sr-only"> {unit}</span>
        </span>
        <span aria-hidden className="size-3.5" />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="text-muted-foreground">
        <span className="sr-only">Standard price: </span>
        {formatCredits(price.standard)}
        <span className="sr-only"> {unit}, high volume from </span>
      </span>
      <ArrowRight aria-hidden className="size-3 text-muted-foreground/60" />
      <span>
        {formatCredits(price.highVolumeFrom)}
        <span className="sr-only"> {unit}</span>
      </span>
      <HighVolumePricePopover price={price} unit={unit} />
    </span>
  );
}

/**
 * Info trigger + popover with the full high-volume tier breakdown. Renders
 * nothing when the operation declares no tiers.
 */
function HighVolumePricePopover({
  price: { standard, tiers },
  unit,
}: {
  price: NonNullable<PriceView>;
  unit: string;
}) {
  if (tiers.length === 0) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="High volume pricing details"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          <Info className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0 text-sm">
        <div className="border-b p-3">
          <p className="font-medium">High volume pricing</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Enroll an eligible plan into a discounted per-operation tier. Deeper
            tiers cost more high-volume slots.
          </p>
        </div>
        <div className="divide-y">
          <TierRow label="Standard" price={standard} unit={unit} muted />
          {tiers.map((tier) => (
            <TierRow
              key={tier.level}
              label={`Level ${tier.level}`}
              price={tier.credits}
              unit={unit}
              slots={tier.weight}
            />
          ))}
        </div>
        <div className="border-t p-3">
          <TextLink {...docLink("highUsageBilling")} className="text-xs">
            Learn more
          </TextLink>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function TierRow({
  label,
  price,
  unit,
  slots,
  muted,
}: {
  label: string;
  price: number;
  unit: string;
  slots?: number;
  muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-3 py-1.5">
      <span className={muted ? "text-muted-foreground" : "font-medium"}>
        {label}
      </span>
      <span className="flex items-baseline gap-2 tabular-nums">
        <span>
          {formatCredits(price)}{" "}
          <span className="text-muted-foreground">{unit}</span>
        </span>
        <span className="w-14 text-right text-xs text-muted-foreground">
          {slots ? `${slots} slot${slots === 1 ? "" : "s"}` : "—"}
        </span>
      </span>
    </div>
  );
}
