import {
  BLITZ_COUNTRIES,
  BLITZ_COUNTRIES_TOTAL,
  COUNTRY_COVERAGE_PERIOD,
  PIPE0_WATERFALL,
  type CountryRow,
  share,
} from "./country-coverage";
import { Cell, Cells, Fill, Frame, Row, Swatch } from "./list-benchmark-charts";

const int = (n: number) => n.toLocaleString("en-US");

/** One bar: the share found, with the count beside it. */
function Coverage({
  label,
  row,
  pipe0,
}: {
  label: string;
  row: Pick<CountryRow, "found" | "people">;
  pipe0?: boolean;
}) {
  const tool = pipe0 ? "pipe0's default waterfall" : "Blitz";
  return (
    <Row
      label={label}
      strong={!pipe0 && label === "Blitz API"}
      value={`${share(row)}%`}
      aside={`${int(row.found)} of ${int(row.people)}`}
      title={`${label}: ${tool} found a work email for ${int(row.found)} of ${int(row.people)} people`}
    >
      <Fill to={share(row) / 100} skin={pipe0 ? "lose" : "win"} />
    </Row>
  );
}

/**
 * Work-email coverage by country, for review MDX: `<CountryCoverage />`.
 * pipe0's default waterfall, then Blitz over every profile, then Blitz per
 * country. One scale, 0 to 100%, for every bar.
 */
export function CountryCoverage() {
  const people = BLITZ_COUNTRIES.map((r) => r.people);
  return (
    <Frame
      title="Work emails found, by country"
      period={COUNTRY_COVERAGE_PERIOD}
      caption={`The share of people for whom each tool found a work email.`}
      note={`Coverage varies by region. The Netherlands and Australia came close to the United States. Canada was near the bottom.`}
      legend={
        <>
          <Swatch skin="win">Blitz API</Swatch>
          <Swatch skin="lose">pipe0 default waterfall</Swatch>
        </>
      }
    >
      <Cells>
        <Cell heading="All countries">
          <Coverage label="pipe0 default waterfall" row={PIPE0_WATERFALL} pipe0 />
          <Coverage label="Blitz API" row={BLITZ_COUNTRIES_TOTAL} />
        </Cell>
        <Cell heading="Blitz API by country">
          {BLITZ_COUNTRIES.map((r) => (
            <Coverage key={r.country} label={r.country} row={r} />
          ))}
        </Cell>
      </Cells>
    </Frame>
  );
}
