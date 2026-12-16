import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  type PartIcon,
  PlasticIcon,
} from "@/components/features/pipe-catalog/plastic-icon";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

/*
 * How a catalog entry's page is divided, for pipes and searches alike. Under
 * its head stands one window, the playground: the request, what comes back,
 * and everything a reader can set on the request, each set under a `Section`.
 * What they look up later (the config reference, the defaults, the form) is a
 * row in the `Reference` list at the foot of the page, closed until asked for.
 */

type Label = {
  label: string;
  /** How many things the section lists. */
  count?: number | string;
  /** A quiet word beside the label: "Beta", "2 min". */
  hint?: string;
};

/**
 * The white card a set of rows stands on. The window around it is pale, so
 * what a reader can set reads as the things lying on it.
 */
export function Rows({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-[var(--rule)] bg-background px-3.5 py-1",
        className,
      )}
      {...props}
    />
  );
}

/** One set of things in the playground: its name, then the things on a card. */
export function Section({
  icon,
  label,
  aside,
  lead,
  className,
  children,
}: {
  /** The picture that stands for this part of a request. */
  icon?: PartIcon;
  label: string;
  /** Sits at the far end of the name's line: a word or a link. */
  aside?: ReactNode;
  /** What the reader should know before the content, in a sentence or two. */
  lead?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[13px] font-medium text-foreground">
          {icon && <PlasticIcon name={icon} />}
          {label}
        </h2>
        {aside && (
          <div className="flex items-center text-[12.5px] text-muted-foreground">
            {aside}
          </div>
        )}
      </div>
      {lead && (
        <p className="text-balance pb-1.5 text-[13px] leading-relaxed text-muted-foreground [&_code]:rounded-[5px] [&_code]:bg-background [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-foreground">
          {lead}
        </p>
      )}
      {children && <Rows>{children}</Rows>}
    </section>
  );
}

/** The list of things to look up, each closed until it is opened. */
export function Reference(
  props: Omit<ComponentProps<typeof Accordion>, "type">,
) {
  return (
    <Accordion
      type="multiple"
      className="border-t border-[var(--rule)]"
      {...(props as object)}
    />
  );
}

export function ReferenceItem({
  value,
  children,
  label,
  count,
  hint,
}: Label & { value: string; children: ReactNode }) {
  return (
    <AccordionItem value={value} className="border-[var(--rule)] last:border-b">
      {/* The arrow sits at the far end, so the names line up with the
          window above. */}
      <AccordionTrigger className="flex-row-reverse justify-between py-3.5">
        <span className="flex items-baseline gap-2">
          <span className="text-[17px] font-medium tracking-[-0.015em] text-foreground">
            {label}
          </span>
          {(count !== undefined || hint) && (
            <span className="text-[13px] font-normal tabular-nums text-muted-foreground">
              {count ?? hint}
            </span>
          )}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-6">{children}</AccordionContent>
    </AccordionItem>
  );
}
