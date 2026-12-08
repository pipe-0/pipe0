import type { Upload } from "./files";
import type { Report } from "./types";

/**
 * Google Search Console's performance report. On the Performance page,
 * Export and then Download CSV gives a zip; the chart's rows are in its
 * Chart.csv: a date, clicks, impressions, CTR and position per day.
 *
 * The table is found by what is in it and read by column order, since the
 * file names and the headings are in the language of the account.
 */

/** The colours Search Console gives each metric's tile and line. */
const colors = {
  clicks: "#4285f4",
  impressions: "#5e35b1",
  ctr: "#00897b",
  position: "#e8710a",
};

export type Day = {
  /** 2026-09-07 */
  date: string;
  clicks: number;
  impressions: number;
  position: number;
};

/** A number as an export writes it: 1240, 18.9, or "18,9" in some languages. */
function number(text: string) {
  const digits = text.replace(/[^\d.,-]/g, "");
  const comma = digits.lastIndexOf(",");
  const decimalComma = comma > digits.lastIndexOf(".") && digits.length - comma <= 3;
  const value = Number(
    decimalComma ? digits.replace(/\./g, "").replace(",", ".") : digits.replace(/,/g, ""),
  );
  return Number.isFinite(value) ? value : 0;
}

function days(rows: string[][]): Day[] {
  return rows
    .filter((row) => row.length >= 5 && /^\d{4}-\d{2}-\d{2}(?:$|[ T])/.test(row[0].trim()))
    .map((row) => ({
      date: row[0].trim(),
      clicks: number(row[1]),
      impressions: number(row[2]),
      position: number(row[4]),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "pipe0.com-Performance-on-Search-2026-12-08" starts with the property. */
function property(container = "") {
  const match = /^(?:sc-domain[_:]|https?[_:/]+)?((?:[a-z0-9-]+\.)+[a-z]{2,})/i.exec(container);
  return match ? match[1].toLowerCase().replace(/^www\./, "") : "";
}

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 3,
});
const oneDecimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

/** The totals over the tiles, worked out the way Search Console does: CTR is
 *  all clicks over all impressions, and a day's position counts for as much
 *  as it had impressions. */
export function searchConsoleReport(rows: Day[], subject: string): Report {
  /** The sum of something up to and including each day. */
  const soFar = (pick: (day: Day) => number) => {
    let sum = 0;
    return rows.map((day) => (sum += pick(day)));
  };
  const clicks = soFar((day) => day.clicks);
  const impressions = soFar((day) => day.impressions);
  const weighted = soFar((day) => day.position * day.impressions);
  const positions = soFar((day) => day.position);

  return {
    source: "search-console",
    subject,
    dates: rows.map((day) => day.date.slice(0, 10)),
    metrics: [
      {
        id: "clicks",
        label: "Total clicks",
        name: "Clicks",
        kind: "count",
        values: rows.map((day) => day.clicks),
        running: clicks,
        write: (value) => compact.format(Math.round(value)),
        color: colors.clicks,
      },
      {
        id: "impressions",
        label: "Total impressions",
        name: "Impressions",
        kind: "count",
        values: rows.map((day) => day.impressions),
        running: impressions,
        write: (value) => compact.format(Math.round(value)),
        color: colors.impressions,
      },
      {
        id: "ctr",
        label: "Average CTR",
        name: "CTR",
        kind: "percent",
        values: rows.map((day) =>
          day.impressions ? (100 * day.clicks) / day.impressions : 0,
        ),
        running: clicks.map((n, i) => (impressions[i] ? (100 * n) / impressions[i] : 0)),
        write: (value) => `${oneDecimal.format(value)}%`,
        color: colors.ctr,
      },
      {
        id: "position",
        label: "Average position",
        name: "Position",
        kind: "decimal",
        values: rows.map((day) => day.position),
        running: weighted.map((n, i) =>
          impressions[i] ? n / impressions[i] : positions[i] / (i + 1),
        ),
        write: (value) => oneDecimal.format(value),
        color: colors.position,
        inverted: true,
      },
    ],
  };
}

/** The report in an upload, or nothing if no table in it has dated rows. */
export function readSearchConsole(upload: Upload): Report | undefined {
  const rows = upload.tables
    .map((table) => days(table.rows))
    .reduce<Day[]>((best, next) => (next.length > best.length ? next : best), []);
  return rows.length >= 2
    ? searchConsoleReport(rows, property(upload.container))
    : undefined;
}

/**
 * Made-up numbers for the image the page opens on: three months of a site
 * that is growing, with quieter weekends. The same every time.
 */
export function exampleDays(): Day[] {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 91 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 8, 7 + i));
    const done = i / 90;
    const weekend = date.getUTCDay() % 6 === 0 ? 0.7 : 1;
    const impressions = Math.round(
      4200 * (1 + 1.9 * done ** 1.5) * weekend * (0.9 + 0.2 * random()),
    );
    // More of the impressions turn into clicks as the site climbs.
    const rate = (0.014 + 0.03 * done ** 1.3) * (0.85 + 0.3 * random());
    return {
      date: date.toISOString().slice(0, 10),
      clicks: Math.round(impressions * rate),
      impressions,
      position: 17 - 7 * done + 1.6 * (random() - 0.5),
    };
  });
}
