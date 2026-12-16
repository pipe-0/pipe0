import type { ProviderLever } from "@/components/features/pipe-catalog/use-playground";
import { PriceCell } from "@/components/price-cell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BILLING, billingModes } from "@/lib/billing";
import type { OperationRow } from "@/lib/catalog-entry.server";
import { isOrdered } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { GripVertical } from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { type KeyboardEvent, type ReactNode, useState } from "react";

/**
 * Who a catalog entry calls and what each call costs. One list for both
 * catalogs: a pipe's providers, a search's provider, and the operations a
 * usage-metered search bills.
 *
 * A row is a provider and its price, so the list reads as a price list. The
 * price is the lowest on any level. The rest of what a bill needs opens from
 * it.
 *
 * A waterfall's rows stand in the order they are tried, as an ordered list.
 * With a lever the reader switches them and drags them into another order.
 * A provider that is off is greyed where it stands.
 */
export function ProviderTable({
  rows,
  lever,
}: {
  rows: OperationRow[];
  /** Lets the reader switch and reorder a waterfall's providers. */
  lever?: ProviderLever;
}) {
  const ordered = isOrdered(rows);
  const sortable = ordered ? lever : undefined;
  const listed = sortable
    ? sortable.order.flatMap((id) => rows.filter((row) => row.id === id))
    : rows;
  // Lines that bill alike leave it to the list's heading to say how.
  const billsAlike = billingModes(rows).length < 2;
  const timesListed = (row: OperationRow) =>
    rows.filter((other) => other.id === row.id).length;

  const items = listed.map((row) => (
    <ProviderRow
      key={row.operation ?? row.id}
      row={row}
      as={ordered ? "li" : "div"}
      namesOperation={timesListed(row) > 1}
      saysBilling={!billsAlike}
      off={
        ordered && !(sortable ? sortable.on(row.id) : row.position !== null)
      }
      lever={sortable}
    />
  ));

  if (sortable) {
    return (
      <Reorder.Group
        as="ol"
        axis="y"
        values={sortable.order}
        onReorder={sortable.reorder}
      >
        {items}
      </Reorder.Group>
    );
  }
  if (ordered) return <ol>{items}</ol>;
  return <div className="divide-y divide-[var(--rule)]">{items}</div>;
}

function ProviderRow({
  row,
  as: Row,
  namesOperation,
  saysBilling,
  off,
  lever,
}: {
  row: OperationRow;
  as: "li" | "div";
  /** The provider alone does not say which row this is. */
  namesOperation: boolean;
  /** The rows bill differently, so each says how. */
  saysBilling: boolean;
  /** A waterfall offers the provider but does not try it. */
  off: boolean;
  lever?: ProviderLever;
}) {
  const { operation, provider, billing, connections } = row;
  const drag = useDragControls();
  const [held, setHeld] = useState(false);

  /** The arrow keys move the row, for a reader who does not drag. */
  const moveByKey = (event: KeyboardEvent) => {
    if (!lever) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const from = lever.order.indexOf(row.id);
    const to = from + (step ?? 0);
    if (!step || to < 0 || to >= lever.order.length) return;
    event.preventDefault();
    const order = [...lever.order];
    order.splice(to, 0, ...order.splice(from, 1));
    lever.reorder(order);
  };

  const content: ReactNode = (
    <>
      {lever && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Move ${provider.label}. Drag, or use the arrow keys.`}
          title="Drag to reorder"
          onPointerDown={(event) => drag.start(event)}
          onKeyDown={moveByKey}
          // Narrower than it is tall, and close to the logo it moves.
          className="-ml-1.5 -mr-1 h-7 w-5 cursor-grab touch-none self-center px-0 text-muted-foreground/60 hover:text-foreground active:cursor-grabbing has-[>svg]:px-0"
        >
          <GripVertical className="size-3.5" />
        </Button>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 py-2">
        <Avatar
          className={cn(
            "size-6 rounded-[5px] transition-[opacity,filter]",
            off && "opacity-45 grayscale",
          )}
          style={{ backgroundColor: provider.tileColor }}
        >
          <AvatarImage src={provider.logoUrl} alt={`${provider.label} logo`} />
          <AvatarFallback className="rounded-[5px] text-[10px]">
            {provider.label.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  "cursor-default truncate leading-tight transition-colors",
                  off && "text-muted-foreground",
                )}
              >
                {provider.label}
              </div>
            </TooltipTrigger>
            <TooltipContent>{provider.description}</TooltipContent>
          </Tooltip>
          {namesOperation && operation && (
            <div className="font-mono text-[11px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">
              {operation}
            </div>
          )}
          {saysBilling && row.price && (
            <div className="text-[12px] leading-snug text-muted-foreground">
              {BILLING[billing].label}
            </div>
          )}
        </div>
      </div>
      <div
        className={cn(
          "flex items-center tabular-nums transition-opacity",
          off && "opacity-55",
        )}
      >
        <PriceCell
          price={row.price}
          label={row.priceLabel}
          note={row.note}
          operation={operation}
          rates={row.rates}
          billing={billing}
          connections={connections}
        />
      </div>
      {lever && (
        <div className="flex items-center">
          <Switch
            checked={!off}
            locked={
              lever.last(row.id)
                ? "A waterfall needs one provider to try"
                : undefined
            }
            onChange={() => lever.toggle(row.id)}
            aria-label={`Try ${provider.label}`}
          />
        </div>
      )}
    </>
  );

  const className = "relative flex items-stretch gap-2 text-sm";
  if (!lever) return <Row className={className}>{content}</Row>;
  return (
    <Reorder.Item
      as="li"
      value={row.id}
      dragListener={false}
      dragControls={drag}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => setHeld(false)}
      // The row in hand covers the ones it passes, on a pale band as wide
      // as the card.
      className={cn(
        className,
        "bg-background before:absolute before:-inset-x-3.5 before:inset-y-0 before:-z-10 before:bg-[var(--well)] before:opacity-0 before:transition-opacity",
        held && "before:opacity-100",
      )}
    >
      {content}
    </Reorder.Item>
  );
}
