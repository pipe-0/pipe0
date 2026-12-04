/**
 * Work-email coverage by country: Blitz API on pipe0's 1,204 LinkedIn
 * profiles, stratified by country and job title, 2026-10-11 (closed repo
 * provider-benchmark, run 20261011T174046Z-5a57, data/people-profiles.csv;
 * country is the second half of each row's stratum). No other provider ran
 * on all 1,204, so the chart shows Blitz alone.
 */
export const COUNTRY_COVERAGE_PERIOD = "October 2026";

export type CountryRow = { country: string; found: number; people: number };

/** Highest coverage first. */
export const BLITZ_COUNTRIES: CountryRow[] = [
  { country: "United States", found: 36, people: 67 },
  { country: "Netherlands", found: 73, people: 143 },
  { country: "Australia", found: 63, people: 124 },
  { country: "Germany", found: 36, people: 76 },
  { country: "France", found: 33, people: 78 },
  { country: "United Kingdom", found: 32, people: 77 },
  { country: "Singapore", found: 27, people: 67 },
  { country: "Brazil", found: 49, people: 128 },
  { country: "India", found: 33, people: 91 },
  { country: "Japan", found: 28, people: 80 },
  { country: "Canada", found: 40, people: 123 },
  { country: "Spain", found: 45, people: 150 },
];

export const share = (r: Pick<CountryRow, "found" | "people">) =>
  Math.round((100 * r.found) / r.people);

export const BLITZ_COUNTRIES_TOTAL = BLITZ_COUNTRIES.reduce(
  (all, r) => ({ found: all.found + r.found, people: all.people + r.people }),
  { found: 0, people: 0 },
);

/**
 * pipe0's default work-email waterfall (Wiza, Amplemarket, Crustdata, Surfe)
 * on the 120-person subset of the same profiles that every provider ran on,
 * run d126. It never ran on all 1,204, so it has no bars per country.
 */
export const PIPE0_WATERFALL: Pick<CountryRow, "found" | "people"> = {
  found: 101,
  people: 120,
};

const int = (n: number) => n.toLocaleString("en-US");

export function countryCoverageMarkdown(): string {
  return [
    `Share of LinkedIn profiles for which Blitz API found a work email, by country (pipe0 benchmark, ${COUNTRY_COVERAGE_PERIOD}).`,
    "",
    "| Tool or country | Work emails found | Coverage |",
    "| --- | --- | --- |",
    `| pipe0 default waterfall, ${PIPE0_WATERFALL.people} of the same people | ${PIPE0_WATERFALL.found} of ${PIPE0_WATERFALL.people} | ${share(PIPE0_WATERFALL)}% |`,
    `| Blitz API, all countries | ${int(BLITZ_COUNTRIES_TOTAL.found)} of ${int(BLITZ_COUNTRIES_TOTAL.people)} | ${share(BLITZ_COUNTRIES_TOTAL)}% |`,
    ...BLITZ_COUNTRIES.map(
      (r) => `| ${r.country} | ${r.found} of ${r.people} | ${share(r)}% |`,
    ),
  ].join("\n");
}
