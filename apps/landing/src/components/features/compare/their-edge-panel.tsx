import { Cell, Cells } from "@/components/grid";

/**
 * The honest verdict: where the competitor wins, then who should pick what.
 *
 * `points` are real, verifiable strengths. `pickThem` must survive being read
 * aloud to a prospect's face; no backhanded compliments.
 */
export function TheirEdgePanel({
  competitor,
  points,
  pickThem,
  pickUs,
}: {
  competitor: string;
  points: string[];
  pickThem: string;
  pickUs: string;
}) {
  return (
    <>
      <ul className="border-t border-[var(--rule)]">
        {points.map((point) => (
          <li
            key={point}
            className="border-b border-[var(--rule)] px-6 py-4 text-[15.5px] text-foreground last:border-b-0 sm:px-10 lg:px-12"
          >
            {point}
          </li>
        ))}
      </ul>
      <PickEither competitor={competitor} pickThem={pickThem} pickUs={pickUs} />
    </>
  );
}

/** Who should pick which tool, side by side. On its own for a page that
 *  tells the competitor's strengths in its own way. */
export function PickEither({
  competitor,
  pickThem,
  pickUs,
}: {
  competitor: string;
  pickThem: string;
  pickUs: string;
}) {
  return (
    <Cells className="border-t border-[var(--rule)] sm:grid-cols-2">
      <Cell className="px-6 py-10 sm:px-10 lg:px-12">
        <p className="text-[17px] font-medium text-foreground">
          Pick {competitor} if
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {pickThem}
        </p>
      </Cell>
      <Cell className="bg-[var(--well)] px-6 py-10 sm:px-10 lg:px-12">
        <p className="text-[17px] font-medium text-foreground">Pick pipe0 if</p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {pickUs}
        </p>
      </Cell>
    </Cells>
  );
}
