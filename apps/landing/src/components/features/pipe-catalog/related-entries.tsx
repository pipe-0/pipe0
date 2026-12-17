import { CatalogListRow } from "@/components/features/pipe-catalog/catalog-list-row";
import type { RelatedEntry } from "@/lib/catalog-related.server";

/**
 * The foot of a catalog page: the entries closest to this one, as rows of the
 * catalog index. Open in the page, never folded away, so every one is a link
 * a reader (and a crawler) can follow.
 */
export function RelatedEntries({
  label,
  entries,
}: {
  label: string;
  entries: RelatedEntry[];
}) {
  if (entries.length === 0) return null;
  return (
    <section>
      <h2 className="text-[17px] font-medium tracking-[-0.015em] text-foreground">
        {label}
      </h2>
      <div className="mt-3">
        {entries.map((entry) => (
          <CatalogListRow key={entry.entryId} {...entry} />
        ))}
      </div>
    </section>
  );
}
