import { type } from "@/components/grid";
import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";
import {
  costPerThousand,
  DATAFORSEO_FILL,
  EXA_IN_DATAFORSEO,
  EXHIBITORS,
  FIT_COLUMNS,
  FIT_LABEL,
  FIT_MATRIX,
  format,
  formatRange,
  LIST_BENCHMARK_PERIOD,
  NYC_LICENSED_BARBERSHOPS,
  NYC_REGISTRY,
  product,
  RANGE_CHART_GROUPS,
  range,
  result,
  ROWS_CHART_PRODUCTS,
  SCENARIOS,
  SHOPIFY,
  type ChartName,
  type Fit,
  type Vendor,
} from "./list-benchmark";

/**
 * The list-building benchmark as charts, for use in review MDX:
 * `<ListBenchmark chart="rows" highlight="exa" />`.
 *
 * A chart is set like a passage of the review (features/review/passage.tsx):
 * its title and what you need to read it stand on the left as text, and the
 * bars are drawn on the right, on the same blueprint paper as the figures.
 * There is no frame around it and no band under it: the page's own lines
 * are the only ones. A chart too wide for half the page (four panels, a
 * table) puts its text on top and uses the full width.
 *
 * On the paper everything is measured in the paper's cells: a bar is one
 * cell high and starts on the line two cells in, and a row is three cells.
 * The reviewed tool is drawn in ink and what it is compared with is
 * hatched, as on the comparison pages; indigo stays pipe0's. Type is the
 * site's scale (14 and 16 pixels), and every bar prints its value beside
 * its name, so nothing depends on the drawing alone. The .md twin swaps each
 * tag for the same numbers as a table.
 */
export function ListBenchmark({
  chart,
  highlight,
}: {
  chart: ChartName;
  highlight?: Vendor;
}) {
  switch (chart) {
    case "rows":
      return <RowsChart highlight={highlight} />;
    case "time":
      return <TimeChart highlight={highlight} />;
    case "cost":
      return <CostChart highlight={highlight} />;
    case "nyc":
      return <NycChart highlight={highlight} />;
    case "fill":
      return <FillChart />;
    case "overlap":
      return <OverlapChart />;
    case "shopify":
      return <ShopifyChart />;
    case "exhibitors":
      return <ExhibitorsChart />;
    case "fit":
      return <FitMatrix highlight={highlight} />;
  }
}

/* ---- Frame ---------------------------------------------------------- */

const INK = "#1c2333";
const GREY = "#8a91a8";

/* The paper: a tile of four cells, with the stronger line on its edge. The
   same lines and tones as the figures' sheets (compare/blueprint.tsx). */
const PAPER = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4' shape-rendering='crispEdges' fill='none'>" +
    "<path d='M1 0V4M2 0V4M3 0V4M0 1H4M0 2H4M0 3H4' stroke='hsl(228 26% 93.5%)' stroke-width='0.0425'/>" +
    "<path d='M0 0V4M4 0V4M0 0H4M0 4H4' stroke='hsl(228 22% 88%)' stroke-width='0.085'/>" +
    "</svg>",
)}")`;

/* One cell of the paper, as a length. A sheet is 28 cells across, like a
   figure's; the wide one is two of them side by side from `lg`. */
const cell = (n: number) => `calc(var(--cell) * ${n})`;

/**
 * A sheet of paper that grows with what is drawn on it. What stands on it
 * is laid out in cells (`--cell`), so bars and rows keep to the lines at
 * every width.
 */
function Sheet({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "bg-[var(--well)] [container-type:inline-size] [background-size:calc(100%/7)_auto]",
        wide && "lg:[background-size:calc(100%/14)_auto]",
      )}
      style={{ backgroundImage: PAPER }}
    >
      <div
        className={cn(
          "[--cell:calc(100cqw/28)]",
          wide && "lg:[--cell:calc(100cqw/56)]",
        )}
        style={{ padding: `${cell(2)} ${cell(2)} ${cell(3)}` }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * The figure. `side`: the words on the left half and the chart on the
 * right, like a passage. `spread`: the words on top and the chart across
 * both halves. `table`: the words on top and whatever follows at full
 * width, off the paper.
 */
export function Frame({
  title,
  caption,
  period = LIST_BENCHMARK_PERIOD,
  legend,
  note,
  layout = "side",
  children,
}: {
  title: string;
  /** How to read the chart, when the bars alone don't say. */
  caption?: ReactNode;
  /** When the runs happened. */
  period?: string;
  legend?: ReactNode;
  note?: ReactNode;
  layout?: "side" | "spread" | "table";
  children: ReactNode;
}) {
  const words = (
    <>
      <h3 className={type.heading}>{title}</h3>
      {(caption || note) && (
        <div className={cn("mt-6 max-w-[52ch] space-y-5", type.body)}>
          {caption && <p>{caption}</p>}
          {note && <p>{note}</p>}
        </div>
      )}
      {legend && <ul className={cn("mt-6 space-y-2", type.small)}>{legend}</ul>}
      <p className="mt-6 text-[14px] leading-relaxed text-[var(--mark-text)]">
        Tested in {period}.
      </p>
    </>
  );

  if (layout === "side") {
    return (
      <figure
        data-chart="side"
        className="not-prose border-t border-[var(--rule)] lg:grid lg:grid-cols-2"
      >
        <figcaption className="px-6 pb-10 pt-12 sm:px-10 lg:px-12 lg:py-16">
          <div className="lg:sticky lg:top-28">{words}</div>
        </figcaption>
        <Sheet>{children}</Sheet>
      </figure>
    );
  }
  return (
    <figure
      data-chart={layout}
      className="not-prose border-t border-[var(--rule)]"
    >
      <figcaption className="px-6 pb-10 pt-12 sm:px-10 lg:px-12 lg:pt-16">
        {words}
      </figcaption>
      {layout === "spread" ? <Sheet wide>{children}</Sheet> : children}
    </figure>
  );
}

/** Groups of bars on one sheet: under each other, or two across on the
 *  wide sheet. */
export function Cells({
  children,
  columns = 1,
}: {
  children: ReactNode;
  columns?: 1 | 2;
}) {
  return (
    <div
      className={cn("grid", columns === 2 && "lg:grid-cols-2")}
      style={{ rowGap: cell(3), columnGap: cell(4) }}
    >
      {children}
    </div>
  );
}

/** One group: what it is about, then its bars. */
export function Cell({
  heading,
  marker,
  foot,
  children,
}: {
  heading?: string;
  /** A reference line through every bar of the group, as a share of the
   *  scale: a licence count, ten minutes. */
  marker?: number;
  /** What stands under the bars, clear of the reference line: the scale. */
  foot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      {heading && (
        <p
          className="flex items-start text-[14px] font-medium leading-none text-foreground sm:text-[16px]"
          style={{ height: cell(2) }}
        >
          <span className="bg-[var(--well)] pr-2">{heading}</span>
        </p>
      )}
      <div className="relative grid" style={{ rowGap: cell(1) }}>
        {children}
        {marker !== undefined && (
          <span
            aria-hidden
            className="absolute inset-y-0 w-px"
            style={{ left: `${marker * 100}%`, background: INK }}
          />
        )}
      </div>
      {foot && <div style={{ marginTop: cell(1) }}>{foot}</div>}
    </div>
  );
}

/* ---- Bars ----------------------------------------------------------- */

type Skin = "win" | "lose" | "faint";

/* Ink for the tool the review is about. Hatching for what it is compared
   with. A dashed outline for the part of a bar that did not count. */
const skins: Record<Skin, CSSProperties> = {
  win: { background: INK },
  lose: {
    background: `repeating-linear-gradient(135deg, ${GREY} 0 1px, #fff 1px 5px)`,
    boxShadow: `inset 0 0 0 1px ${GREY}`,
  },
  faint: {
    background: "rgb(255 255 255 / 0.6)",
    outline: `1px dashed ${GREY}`,
    outlineOffset: "-1px",
  },
};

/**
 * A bar with its name and its value on the line above it. The bar's own
 * row is one cell high and as wide as the scale; fills and reference lines
 * are placed in it as shares of that width.
 */
export function Row({
  label,
  strong,
  value,
  aside,
  title,
  children,
}: {
  label: string;
  /** The row the review is about. */
  strong?: boolean;
  value: ReactNode;
  /** What else belongs to the value: a second count, a time, a price. */
  aside?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div title={title}>
      <p className="flex h-[calc(var(--cell)*2)] items-end pb-1.5 text-[14px] leading-none sm:h-[var(--cell)] sm:items-center sm:pb-0">
        <span className="relative z-10 flex flex-wrap items-baseline gap-x-2 bg-[var(--well)] pr-2">
          <span
            className={
              strong ? "font-medium text-foreground" : "text-muted-foreground"
            }
          >
            {label}
          </span>
          <span className="whitespace-nowrap font-medium text-foreground">
            {value}
          </span>
          {aside && (
            <span className="whitespace-nowrap text-muted-foreground">
              {aside}
            </span>
          )}
        </span>
      </p>
      <div className="relative" style={{ height: cell(1) }}>
        {children}
      </div>
    </div>
  );
}

/** A fill from `from` to `to`, as shares of the scale (0 to 1). */
export function Fill({
  from = 0,
  to,
  skin,
  min = "3px",
}: {
  from?: number;
  to: number;
  skin: Skin;
  min?: string;
}) {
  return (
    <span
      className="absolute inset-y-0"
      style={{
        left: `${from * 100}%`,
        width: `max(${(to - from) * 100}%, ${min})`,
        ...skins[skin],
      }}
    />
  );
}

/** One line of a chart's key: the mark, and what it stands for. */
export function Swatch({
  skin,
  children,
}: {
  skin: Skin;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        aria-hidden
        className="inline-block h-3 w-6 shrink-0"
        style={skins[skin]}
      />
      {children}
    </li>
  );
}

const isSelf = (key: string, highlight?: Vendor) =>
  highlight !== undefined && product(key).vendor === highlight;

const skinFor = (key: string, highlight?: Vendor): Skin =>
  !highlight || isSelf(key, highlight) ? "win" : "lose";

function vendorLegend(highlight?: Vendor) {
  if (!highlight) return undefined;
  const name =
    FIT_COLUMNS.find((c) => c.key === highlight)?.name ?? "This vendor";
  return (
    <>
      <Swatch skin="win">{name}</Swatch>
      <Swatch skin="lose">Compared tools</Swatch>
    </>
  );
}

/* ---- Charts --------------------------------------------------------- */

function RowsChart({ highlight }: { highlight?: Vendor }) {
  const max = Math.max(
    ...ROWS_CHART_PRODUCTS.flatMap((key) =>
      SCENARIOS.map((s) => result(key, s.key)?.rows ?? 0),
    ),
  );
  return (
    <Frame
      layout="spread"
      title="How many businesses each tool finds"
      caption="All four lists share one scale."
      legend={vendorLegend(highlight)}
      note="Company databases count every row they returned. Most were neighbouring businesses such as suppliers, software and planners."
    >
      <Cells columns={2}>
        {SCENARIOS.map((s) => (
          <Cell key={s.key} heading={s.label}>
            {ROWS_CHART_PRODUCTS.map((key) => {
              const r = result(key, s.key);
              if (!r) return null;
              return (
                <Row
                  key={key}
                  label={product(key).short}
                  strong={isSelf(key, highlight)}
                  value={format.int(r.rows)}
                  title={`${product(key).name}: ${format.int(r.rows)} rows${r.note ? ` (${r.note})` : ""}`}
                >
                  <Fill to={r.rows / max} skin={skinFor(key, highlight)} />
                </Row>
              );
            })}
          </Cell>
        ))}
      </Cells>
    </Frame>
  );
}

/** Time and cost: min-to-max spans per product, grouped by how it works. */
function RangeChart({
  title,
  caption,
  note,
  highlight,
  measure,
  scale,
  label,
  ticks,
  marker,
}: {
  title: string;
  caption: string;
  note: string;
  highlight?: Vendor;
  measure: Parameters<typeof range>[1];
  scale: (v: number) => number;
  label: (span: [number, number]) => string;
  ticks: { at: number; label: string }[];
  marker?: number;
}) {
  return (
    <Frame
      title={title}
      caption={caption}
      legend={vendorLegend(highlight)}
      note={note}
    >
      <Cells>
        {RANGE_CHART_GROUPS.map((group, i) => (
          <Cell
            key={group.label}
            heading={group.label}
            marker={marker}
            foot={
              i === RANGE_CHART_GROUPS.length - 1 ? (
                <Axis ticks={ticks} />
              ) : undefined
            }
          >
            {group.products.map((key) => {
              const span = range(key, measure);
              if (!span) return null;
              return (
                <Row
                  key={key}
                  label={product(key).short}
                  strong={isSelf(key, highlight)}
                  value={label(span)}
                  title={`${product(key).name}: ${label(span)}`}
                >
                  <Fill
                    from={scale(span[0])}
                    to={scale(span[1])}
                    skin={skinFor(key, highlight)}
                    min="8px"
                  />
                </Row>
              );
            })}
          </Cell>
        ))}
      </Cells>
    </Frame>
  );
}

/** What the scale counts, written under the last bar. */
function Axis({ ticks }: { ticks: { at: number; label: string }[] }) {
  return (
    <div className="relative" style={{ height: cell(1) }}>
      {ticks.map((t) => (
        <span
          key={t.label}
          className={cn(
            "absolute top-0 whitespace-nowrap bg-[var(--well)] px-1 text-[14px] leading-none text-[var(--mark-text)]",
            t.at === 0
              ? "-ml-1"
              : t.at === 1
                ? "-translate-x-full"
                : "-translate-x-1/2",
          )}
          style={{ left: `${t.at * 100}%` }}
        >
          {t.label}
        </span>
      ))}
    </div>
  );
}

function TimeChart({ highlight }: { highlight?: Vendor }) {
  const MAX = 900;
  return (
    <RangeChart
      title="How long a list takes"
      caption="Each bar runs from the fastest list to the slowest. The line marks 10 minutes."
      note="Past 10 minutes, a run doesn't fit an interactive workflow or the step limit most automation tools set."
      highlight={highlight}
      measure={(r) => r.seconds}
      scale={(s) => Math.min(s / MAX, 1)}
      label={(span) => formatRange(span, format.seconds)}
      marker={600 / MAX}
      ticks={[
        { at: 0, label: "0" },
        { at: 300 / MAX, label: "5 min" },
        { at: 600 / MAX, label: "10 min" },
        { at: 1, label: "15 min" },
      ]}
    />
  );
}

function CostChart({ highlight }: { highlight?: Vendor }) {
  // Log scale from 1 cent to $100 per 1,000 rows: four decades.
  const scale = (usd: number) =>
    Math.min(Math.max((Math.log10(usd) + 2) / 4, 0), 1);
  return (
    <RangeChart
      title="What 1,000 rows cost"
      caption="Vendor prices before any reseller margin. Each step on the scale is ten times the one before."
      note="Per-run pricing makes a short list expensive per row. Parallel Entity is the cheapest per row, but its rows are company profiles without an address or a phone."
      highlight={highlight}
      measure={costPerThousand}
      scale={scale}
      label={(span) => formatRange(span, format.usd)}
      ticks={[
        { at: 0, label: "$0.01" },
        { at: 0.25, label: "$0.10" },
        { at: 0.5, label: "$1" },
        { at: 0.75, label: "$10" },
        { at: 1, label: "$100" },
      ]}
    />
  );
}

function NycChart({ highlight }: { highlight?: Vendor }) {
  const max = Math.max(...NYC_REGISTRY.map((r) => r.rows));
  const line = NYC_LICENSED_BARBERSHOPS / max;
  const row = (r: (typeof NYC_REGISTRY)[number]) => (
    <Row
      key={r.product}
      label={product(r.product).short}
      strong={isSelf(r.product, highlight)}
      value={`${format.int(r.rows)} rows`}
      aside={
        r.licensed !== undefined
          ? `${format.int(r.licensed)} licensed`
          : undefined
      }
      title={`${product(r.product).name}: ${format.int(r.rows)} rows${r.licensed !== undefined ? `, ${format.int(r.licensed)} matching a licensed shop` : ""}`}
    >
      {r.licensed !== undefined ? (
        <>
          <Fill to={r.rows / max} skin="faint" />
          <Fill to={r.licensed / max} skin="win" />
        </>
      ) : (
        <Fill to={r.rows / max} skin={skinFor(r.product, highlight)} />
      )}
    </Row>
  );
  return (
    <Frame
      title="New York City barbershops against the licence list"
      caption={`The line marks the ${format.int(NYC_LICENSED_BARBERSHOPS)} barbershops New York State licenses in the city.`}
      legend={
        <>
          <Swatch skin="win">Matches a licensed shop</Swatch>
          <Swatch skin="faint">Other rows</Swatch>
        </>
      }
      note="A list can pass the licence count: unlicensed shops, salons that also cut hair, and permanently closed listings, which DataForSEO flags."
    >
      <Cells>
        <Cell heading="Checked against the licence list" marker={line}>
          {NYC_REGISTRY.filter((r) => r.licensed !== undefined).map(row)}
        </Cell>
        <Cell heading="Not checked" marker={line}>
          {NYC_REGISTRY.filter((r) => r.licensed === undefined).map(row)}
        </Cell>
      </Cells>
    </Frame>
  );
}

function FillChart() {
  return (
    <Frame
      title="DataForSEO rows ready to call or visit"
      note="94% of NYC records and 98% of Dallas records had been updated in 2026. Each row also carries rating, review count, opening hours and whether the owner claimed the listing."
    >
      <Cells>
        {DATAFORSEO_FILL.map((f) => {
          const s = SCENARIOS.find((x) => x.key === f.scenario)!;
          return (
            <Cell key={f.scenario} heading={s.label}>
              <Row
                label="With a phone"
                strong
                value={`${f.phone}%`}
                title={`${s.short}: ${f.phone}% with a phone`}
              >
                <Fill to={f.phone / 100} skin="win" />
              </Row>
              <Row
                label="With a website"
                strong
                value={`${f.website}%`}
                title={`${s.short}: ${f.website}% with a website`}
              >
                <Fill to={f.website / 100} skin="win" />
              </Row>
            </Cell>
          );
        })}
      </Cells>
    </Frame>
  );
}

function OverlapChart() {
  const asides = EXA_IN_DATAFORSEO.filter((o) => o.note).map((o) => {
    const s = SCENARIOS.find((x) => x.key === o.scenario)!;
    return `${s.short} is measured ${o.note}.`;
  });
  return (
    <Frame
      title="How much of Exa's list DataForSEO already had"
      caption="The rest are businesses DataForSEO missed, or rows just outside its radius or category."
      note={asides.join(" ") || undefined}
    >
      <Cells>
        <Cell heading="Exa rows also in DataForSEO">
          {EXA_IN_DATAFORSEO.map((o) => {
            const s = SCENARIOS.find((x) => x.key === o.scenario)!;
            return (
              <Row
                key={o.scenario}
                label={s.short}
                strong
                value={`${o.share}%`}
                title={`${s.label}: ${o.share}% of Exa's rows also in DataForSEO`}
              >
                <Fill to={o.share / 100} skin="win" />
              </Row>
            );
          })}
        </Cell>
      </Cells>
    </Frame>
  );
}

function ShopifyChart() {
  const max = Math.max(...SHOPIFY.rows.map((r) => r.rows));
  return (
    <Frame
      title="Online brands: a filter beats a prompt"
      caption="We asked for US sustainable apparel brands with their own Shopify store. A brand is verified when its domain serves a live Shopify store."
      legend={
        <>
          <Swatch skin="win">Verified Shopify brands</Swatch>
          <Swatch skin="faint">Other rows</Swatch>
        </>
      }
      note={`Crustdata already held ${SHOPIFY.exaAlsoInCrustdata} of the 26 brands Exa verified, and lists ${format.int(SHOPIFY.crustdataPool)} US apparel companies with Shopify detected.`}
    >
      <Cells>
        <Cell heading="Verified brands per search">
          {SHOPIFY.rows.map((r) => (
            <Row
              key={r.name}
              label={r.name}
              strong={r.name.startsWith("Exa")}
              value={`${r.verified} of ${r.rows}`}
              aside={`${r.time}, ${r.cost}`}
              title={`${r.name}: ${r.verified} verified of ${r.rows} rows`}
            >
              <Fill to={r.rows / max} skin="faint" />
              <Fill to={r.verified / max} skin="win" />
            </Row>
          ))}
        </Cell>
      </Cells>
    </Frame>
  );
}

function ExhibitorsChart() {
  return (
    <Frame
      title="A public directory: how much of it each tool returns"
      caption={`Each bar is measured against the official list of ${format.int(EXHIBITORS.official)} Natural Products Expo West 2026 exhibitors.`}
      legend={
        <>
          <Swatch skin="win">Exa</Swatch>
          <Swatch skin="lose">Research agent with list reading</Swatch>
        </>
      }
      note="An agent that writes every row itself tops out at a few hundred. Copying the whole list needs a tool that reads the directory page directly, and finding that page is the hard part."
    >
      <Cells>
        <Cell heading="Exhibitors returned">
          {EXHIBITORS.rows.map((r) => {
            const share = Math.min(r.found / EXHIBITORS.official, 1);
            const self = r.name.startsWith("Exa");
            return (
              <Row
                key={r.name}
                label={r.name}
                strong={self}
                value={`${r.value} (${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%)`}
                title={`${r.name}: ${r.value} of ${format.int(EXHIBITORS.official)} exhibitors. ${r.sub}`}
              >
                <Fill to={share} skin={self ? "win" : "lose"} />
              </Row>
            );
          })}
        </Cell>
      </Cells>
    </Frame>
  );
}

/* ---- Fit matrix ----------------------------------------------------- */

/* How well a tool does a job, as a mark before the word: ink for the best
   pick, grey for one that works, hatching for a mixed or weak result, an
   outline for no fit, a dashed one where we did not test. */
const FIT_MARK: Record<Fit, CSSProperties> = {
  best: skins.win,
  good: { background: GREY },
  mixed: skins.lose,
  weak: skins.lose,
  none: { boxShadow: `inset 0 0 0 1px ${GREY}` },
  untested: { outline: `1px dashed ${GREY}`, outlineOffset: "-1px" },
};

function FitMatrix({ highlight }: { highlight?: Vendor }) {
  return (
    <Frame
      layout="table"
      title="Which tool for which list"
      caption="Company databases are Crustdata and Amplemarket, searched with their filters."
      note="One run per scenario. “Not tested” means we didn't measure it, not that it fails."
    >
      <div className="overflow-x-auto border-t border-[var(--rule)]">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className={type.small}>
              <th
                scope="col"
                className="w-[22%] px-6 py-4 font-normal sm:px-10 lg:px-12"
              >
                Job
              </th>
              {FIT_COLUMNS.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "px-4 py-4 font-normal",
                    c.key === highlight &&
                      "bg-[var(--well)] font-medium text-foreground",
                  )}
                >
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIT_MATRIX.map((row) => (
              <tr
                key={row.job}
                className="border-t border-[var(--rule)] align-top"
              >
                <th
                  scope="row"
                  className="px-6 py-5 text-[16px] font-medium leading-snug text-foreground sm:px-10 lg:px-12"
                >
                  {row.job}
                </th>
                {FIT_COLUMNS.map((c) => {
                  const fit = row.cells[c.key];
                  return (
                    <td
                      key={c.key}
                      className={cn(
                        "px-4 py-5",
                        c.key === highlight && "bg-[var(--well)]",
                      )}
                    >
                      <span className="flex items-center gap-2 text-[16px] font-medium leading-snug text-foreground">
                        <span
                          aria-hidden
                          className="inline-block size-3 shrink-0"
                          style={FIT_MARK[fit.fit]}
                        />
                        {FIT_LABEL[fit.fit]}
                      </span>
                      <span className={cn("mt-1.5 block", type.small)}>
                        {fit.why}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
