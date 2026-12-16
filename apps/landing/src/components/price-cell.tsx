import { docLink } from "@/lib/doc-link";
import { TextLink } from "@/components/text-link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  BILLING,
  type Billing,
  billingWords,
  creditWord,
} from "@/lib/billing";
import type { PriceView } from "@/lib/catalog-entry.server";
import { formatCredits } from "@/lib/utils";
import { Info } from "lucide-react";

/**
 * What one operation costs, on one line of a catalog entry's provider list.
 * It shows one number, the lowest price on any level, and what that buys
 * where a search bills by the result, the page or the search. A click opens
 * the rest of what a bill needs: the standard price and every high-volume
 * level, when it bills, whose connection it runs on, the unit a usage rate is
 * charged in, and the billable operation's name. Screen-reader text names the
 * standard price too, so a page read as text (an agent's fetch) has both.
 */
export function PriceCell({
  price,
  label,
  note,
  operation,
  rates = [],
  billing,
  connections = [],
}: {
  price: PriceView;
  /** Stands in for a price that is no number ("Usage-based"). */
  label?: string;
  /** The unit a rate is charged in, where the number alone does not say. */
  note?: string;
  /** The billable operation's id, as a bill prints it. */
  operation?: string;
  /** Every rate behind a price that is billed by usage. */
  rates?: { operation: string; credits: number }[];
  /** When it bills. */
  billing?: Billing;
  /** Whose connection it can run on: "Managed", "User". */
  connections?: string[];
}) {
  const tiers = price?.tiers ?? [];
  const ownOnly = connections.length === 1 && connections[0] === "User";
  const facts = [
    ...(billing && (price || rates.length > 0)
      ? [["Billed", BILLING[billing].label]]
      : []),
    ...(connections.length > 0
      ? [["Connection", connections.map(connectionName).join(" or ")]]
      : []),
  ] as [string, string][];
  const amount = (
    <Amount
      price={price}
      label={label}
      unit={billing && billingWords(billing).unit}
      none={ownOnly ? "Own connection" : "n/a"}
    />
  );

  if (
    tiers.length === 0 &&
    rates.length === 0 &&
    !note &&
    !operation &&
    facts.length === 0
  ) {
    return <span className="whitespace-nowrap">{amount}</span>;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          title="Price details"
          // Its hover band reaches past the words, which keep their place.
          className="group/price -mx-1.5 h-7 px-1.5 font-normal has-[>svg]:px-1.5"
        >
          {amount}
          <Info className="size-3.5 text-muted-foreground transition-colors group-hover/price:text-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(30rem,var(--radix-popover-content-available-height))] w-72 divide-y overflow-y-auto whitespace-normal p-0 text-left text-sm"
      >
        {price && tiers.length > 0 && (
          <>
            <div className="divide-y">
              <TierRow label="Standard" price={price.standard} muted />
              {tiers.map((tier) => (
                <TierRow
                  key={tier.level}
                  label={`Level ${tier.level}`}
                  price={tier.credits}
                  slots={tier.weight}
                />
              ))}
            </div>
            <div className="p-3">
              <p className="font-medium">High volume pricing</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Enroll an eligible plan into a discounted per-operation tier.
                Deeper tiers cost more high-volume slots.{" "}
                <TextLink {...docLink("highUsageBilling")}>Learn more</TextLink>
              </p>
            </div>
          </>
        )}
        {rates.length > 0 && (
          <>
            <dl className="divide-y">
              {rates.map((rate) => (
                <div
                  key={rate.operation}
                  className="flex items-baseline justify-between gap-3 px-3 py-1.5"
                >
                  <dt className="font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
                    {rate.operation}
                  </dt>
                  <dd className="whitespace-nowrap tabular-nums">
                    {formatCredits(rate.credits)}{" "}
                    <span className="text-muted-foreground">
                      {creditWord(rate.credits)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="p-3 text-xs leading-relaxed text-muted-foreground">
              Model token rates are charged per 100-token block. The rest are
              charged per call.
            </p>
          </>
        )}
        {facts.length > 0 && (
          <dl className="space-y-1.5 p-3 text-xs">
            {facts.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {note && (
          <p className="p-3 text-xs leading-relaxed text-muted-foreground">
            {note}
          </p>
        )}
        {operation && (
          <div className="p-3">
            <p className="text-xs text-muted-foreground">Billable operation</p>
            <p className="mt-0.5 font-mono text-xs [overflow-wrap:anywhere]">
              {operation}
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

const connectionName = (connection: string, index: number) =>
  connection === "User" ? "your own" : index === 0 ? "Managed" : "managed";

function Amount({
  price,
  label,
  unit,
  none,
}: {
  price: PriceView;
  label?: string;
  /** What the price buys: "per result". */
  unit?: string;
  /** What stands where pipe0 bills nothing. */
  none: string;
}) {
  if (label) return <span>{label}</span>;

  if (price === null) {
    return <span className="text-muted-foreground">{none}</span>;
  }

  if (price.standard === 0) return <span>Free</span>;

  return (
    <span>
      <span className="font-medium text-foreground">
        {formatCredits(price.lowest)}
      </span>{" "}
      <span className="text-[12.5px] text-muted-foreground">
        {creditWord(price.lowest)}
        {unit && ` ${unit}`}
      </span>
      {price.lowest < price.standard && (
        <span className="sr-only">
          {" "}
          at the lowest high-volume level, standard price{" "}
          {formatCredits(price.standard)} {creditWord(price.standard)}
        </span>
      )}
    </span>
  );
}

function TierRow({
  label,
  price,
  slots,
  muted,
}: {
  label: string;
  price: number;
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
          <span className="text-muted-foreground">{creditWord(price)}</span>
        </span>
        <span className="w-14 text-right text-xs text-muted-foreground">
          {slots ? `${slots} slot${slots === 1 ? "" : "s"}` : null}
        </span>
      </span>
    </div>
  );
}
