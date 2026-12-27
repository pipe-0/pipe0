import type { Metric, Report } from "./types";

/**
 * The periods a report can be shown for, read from its dates, and how its
 * numbers have changed over each. An export holds no days before its first
 * one, so every comparison is between two stretches of the export itself,
 * and the image says which two.
 */

export type Period = {
  id: string;
  /** Its name beside its control: "3 months". */
  label: string;
  /** How many of the report's last points it covers. */
  points: number;
  /** What is held against what, beside the numbers. */
  caption: string;
  /** Set when the change is that from the period's first points to its last,
   *  this many each. Without it the period is held against the one just
   *  before it. */
  ends?: number;
};

export type Change = {
  /** "34%", "1.2 pts" */
  text: string;
  /** 1 for better, -1 for worse, 0 for the same. */
  direction: -1 | 0 | 1;
};

type Unit = "hour" | "day" | "week" | "month";

/** What one point of the chart stands for. */
export function unitOf(dates: string[]): Unit {
  if (new Set(dates).size < dates.length) return "hour";
  const days = (Date.parse(dates.at(-1)!) - Date.parse(dates[0])) / 86_400_000;
  const gap = days / Math.max(1, dates.length - 1);
  if (gap > 20) return "month";
  return gap > 4 ? "week" : "day";
}

const count = (n: number, unit: Unit) => (n === 1 ? unit : `${n} ${unit}s`);

/** The period as Search Console's date picker names it: "3 months". */
function period(points: number, unit: Unit) {
  if (unit !== "day" || points < 80) return count(points, unit);
  return count(Math.round(points / 30.4), "month");
}

/** The periods a report can be shown for, all of it first. */
export function periodsOf({ dates }: Report): Period[] {
  const unit = unitOf(dates);
  const from = (id: string, label: string, points: number, before: boolean): Period => {
    if (before) {
      const name = period(points, unit);
      return { id, label, points, caption: `Last ${name} vs ${Number.parseInt(name)} before` };
    }
    // Whole weeks where there are two, so that weekends weigh the same.
    const ends = Math.min(
      { hour: 6, day: 7, week: 4, month: 3 }[unit],
      Math.floor(points / 2),
    );
    return { id, label, points, ends, caption: `Last ${count(ends, unit)} vs first ${ends}` };
  };
  const all = dates.length;
  const recent = unit === "day" ? [91, 28, 7].filter((days) => days < all * 0.9) : [];
  return [
    from("whole", period(all, unit), all, false),
    ...recent.map((days) =>
      from(String(days), `Last ${period(days, unit)}`, days, days * 2 <= all),
    ),
  ];
}

/** The report for one of its periods alone. */
export function during(report: Report, { points }: Period): Report {
  const start = report.dates.length - points;
  return {
    ...report,
    dates: report.dates.slice(start),
    metrics: report.metrics.map((metric) => {
      const over = (from: number, to: number) => metric.over(start + from, start + to);
      return {
        ...metric,
        over,
        values: metric.values.slice(start),
        running: Array.from({ length: points }, (_, i) => over(0, i + 1)),
      };
    }),
  };
}

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * A metric's change as it stood at a point of a period, of a report cut to
 * that period. Counts change by a share; rates and positions by their
 * difference, since a share of a share misleads. Nothing when what it is
 * held against is empty.
 */
export function changeAt(
  metric: Metric,
  { points, ends }: Period,
  point: number,
): Change | undefined {
  // Until the first stretch is over, nothing has changed from it yet.
  const end = Math.max(point + 1, ends ?? 1);
  // Against the period before, the days so far are held against as many.
  const before = ends ? metric.over(0, ends) : metric.over(-points, end - points);
  const now = metric.over(ends ? end - ends : 0, end);

  let size: number;
  let text: string;
  if (metric.kind === "count") {
    if (before === 0) return undefined;
    size = (100 * (now - before)) / before;
    // From tenfold on, a multiple is easier to read than a per cent.
    text =
      size >= 1000
        ? `${whole.format(now / before)}x`
        : `${whole.format(Math.abs(size))}%`;
  } else {
    size = now - before;
    text = oneDecimal.format(Math.abs(size)) + (metric.kind === "percent" ? " pts" : "");
  }
  const same = Number.parseFloat(text) === 0;
  const direction = same ? 0 : size > 0 !== Boolean(metric.inverted) ? 1 : -1;
  return { text, direction };
}
