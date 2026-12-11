import { Fragment } from "react";
import { Band } from "@/components/grid";

/**
 * Where a comparison page took the other tool's side from: one quiet line
 * at the very end of the page, under the closing band, so the sections
 * above carry no footnotes.
 */
export function Sources({
  items,
  checked,
  plain,
}: {
  items: { label: string; href: string }[];
  /** When the pages were read, as it should be printed: "November 2026". */
  checked: string;
  /** For a page outside the line grid, such as a free tool. */
  plain?: boolean;
}) {
  return (
    <Band plain={plain}>
      <p className="px-6 py-6 text-[14px] leading-relaxed text-muted-foreground sm:px-10 lg:px-12">
        <span className="font-medium text-foreground">Sources</span>
        <span aria-hidden> · </span>
        {items.map((item, i) => (
          <Fragment key={item.href}>
            {i > 0 && <span aria-hidden> · </span>}
            <a
              href={item.href}
              rel="noopener"
              className="underline decoration-[var(--rule)] underline-offset-4 transition-colors hover:text-foreground hover:decoration-current"
            >
              {item.label}
            </a>
          </Fragment>
        ))}
        <span aria-hidden> · </span>
        Read in {checked}.
      </p>
    </Band>
  );
}
