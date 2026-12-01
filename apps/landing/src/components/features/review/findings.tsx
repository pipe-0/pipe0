import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentProps,
  type ReactElement,
} from "react";
import { Token } from "@/components/features/review/art";
import { Cell, Cells, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * A table in a review's text, drawn as a list of findings: the point on
 * the left, what we found beside it, rules between. For facts a reader
 * checks off one by one (certifications, prices) and that need no figure.
 *
 * The review writes an ordinary two-column markdown table; these are the
 * parts it is drawn with (pass them to the MDX as `components`). Its head
 * row names the columns for a screen reader and is not shown.
 *
 * The columns stand on the grid of the blueprint sheets: sixteen cells for
 * the point, and the finding two cells into the rest. The table is laid
 * out as blocks, so every part says what it is.
 */
const point = cn("block px-6 pb-2 pt-7 sm:px-10 lg:px-12 lg:py-7", type.body);
const finding = cn(
  "block max-w-[60ch] text-pretty px-6 pb-7 max-sm:text-[16px] sm:px-10 lg:py-7 lg:pl-[5%] lg:pr-12",
  type.subheading,
);

function Row({ children }: ComponentProps<"tr">) {
  const cells = Children.toArray(children).filter(
    (cell): cell is ReactElement<{ className?: string }> =>
      isValidElement(cell),
  );
  return (
    <tr
      role="row"
      className="block border-t border-[var(--rule)] lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,10fr)] lg:items-baseline"
    >
      {cells.map((cell, i) =>
        cloneElement(cell, { className: i === 0 ? point : finding }),
      )}
    </tr>
  );
}

export const findings = {
  table: ({ children }: ComponentProps<"table">) => (
    <table role="table" className="block w-full text-left">
      {children}
    </table>
  ),
  thead: ({ children }: ComponentProps<"thead">) => (
    <thead role="rowgroup" className="sr-only">
      {children}
    </thead>
  ),
  tbody: ({ children }: ComponentProps<"tbody">) => (
    <tbody role="rowgroup" className="block">
      {children}
    </tbody>
  ),
  tr: Row,
  th: ({ children, className }: ComponentProps<"th">) => (
    <th role="columnheader" scope="col" className={className}>
      {children}
    </th>
  ),
  td: ({ children, className }: ComponentProps<"td">) => (
    <td role="cell" className={className}>
      {children}
    </td>
  ),
};

/**
 * Who a tool suits and who it does not, as two cells side by side.
 */
export function Fit({ good, poor }: { good: string[]; poor: string[] }) {
  return (
    <Cells className="border-t border-[var(--rule)] sm:grid-cols-2">
      <Cell className="px-6 py-10 sm:px-10 lg:px-12 lg:py-12">
        <Suits title="A good fit if" items={good} says="yes" />
      </Cell>
      <Cell className="px-6 py-10 sm:px-10 lg:px-12 lg:py-12">
        <Suits title="Look elsewhere if" items={poor} says="no" />
      </Cell>
    </Cells>
  );
}

function Suits({
  title,
  items,
  says,
}: {
  title: string;
  items: string[];
  says: "yes" | "no";
}) {
  return (
    <>
      <h3 className={type.subheading}>{title}</h3>
      <ul className="mt-6 space-y-4">
        {items.map((item) => (
          <li
            key={item}
            className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-3.5"
          >
            <Token says={says} className="size-7" />
            <span
              className={cn("pt-0.5 text-pretty", type.body, "text-foreground")}
            >
              {item}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
