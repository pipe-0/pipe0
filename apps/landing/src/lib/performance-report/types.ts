/**
 * One performance report, as the screenshot tools draw it: a few headline
 * numbers and their course over time. Every source's reader
 * (search-console.ts today) turns an export into this shape, and the canvas
 * renderer (render.ts) only ever reads this shape. A new source, an ads
 * account for one, is a reader, an entry in sources.ts and a route file; the
 * renderer and the page stay as they are.
 */

export type Source = "search-console";

/** How a metric's values are written on its axis. */
export type MetricKind = "count" | "percent" | "decimal";

export type Metric = {
  id: string;
  /** Over the tile's number: "Total clicks". */
  label: string;
  /** Over its axis, and beside its checkbox in the editor: "Clicks". */
  name: string;
  kind: MetricKind;
  /** One value per date: the points of its line. */
  values: number[];
  /** The tile's number as it stood after each date: the sum so far of a
   *  count, the average so far of a rate. The last one is the total. */
  running: number[];
  /** The tile's number for a stretch of the points alone, `to` left out. In a
   *  report cut to a period, points before it count down from -1. */
  over: (from: number, to: number) => number;
  /** A tile's number the way the source writes it: 50761 as "50.8K". */
  write: (value: number) => string;
  /** The colour of its tile and of its line. */
  color: string;
  /** Lower is better, so its axis runs downwards: an average position. */
  inverted?: boolean;
};

export type Report = {
  source: Source;
  /** Whose numbers these are: a site, an account. Empty when not known. */
  subject: string;
  /** One ISO day per point of the chart, oldest first. */
  dates: string[];
  /** In the order of the tiles. */
  metrics: Metric[];
};
