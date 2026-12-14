import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Columns } from "@/components/charts/columns";
import { Cells, textLink } from "@/components/grid";
import { ChartCard, chartRoom, Switch, switchIds } from "@/components/landing/chart-card";
import { costBars, rows as products } from "@/components/landing/landing-economics";
import { coverage, coverageBars } from "@/components/landing/landing-proof";

/**
 * Proof: what comes back, and what it costs, side by side.
 *
 * Two white cards. One answers "how much of my list do you find", the
 * other "what does a result cost". They are one design used twice: a
 * title, a chart of columns on a hairline (components/charts/columns.tsx),
 * one line with a link. The cost card shows one result at a time, picked
 * by the switch in its head; its title names the result, so the chart
 * needs no label of its own.
 *
 * The numbers are not kept here. They come from landing-proof and
 * landing-economics, which also document their sources, so a figure can
 * only be changed in one place. Cost is pipe0's high-volume price, the one
 * most teams end up on. /pricing shows both.
 */

/** What the switch calls each result; the card's title has the full name. */
const SHORT: Record<string, string> = {
  "Mobile number": "Mobile",
  "Work email": "Email",
};

const results = products.map((product, i) => ({
  key: String(i),
  label: SHORT[product.label] ?? product.label,
}));
const ids = switchIds("cost");

export function LandingValue() {
  const [shown, setShown] = useState(results[0].key);

  return (
    <Cells className="lg:grid-cols-2">
      {/* ---- Coverage ---- */}
      <ChartCard
        title="Mobile numbers found"
        foot={
          <>
            A traditional waterfall asks the cheapest provider first.{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "cheapest-first-waterfall" }}
              className={textLink.primary}
            >
              Method and data
            </Link>
          </>
        }
      >
        <Columns bars={coverageBars} shows={coverage} className={chartRoom} />
      </ChartCard>

      {/* ---- Cost ---- */}
      <ChartCard
        title={`Cost per ${products[Number(shown)].label.toLowerCase()}`}
        aside={
          <Switch
            label="Result"
            name="cost"
            options={results}
            value={shown}
            onChange={setShown}
          />
        }
        foot={
          <>
            Misses cost nothing.{" "}
            <Link to="/pricing" className={textLink.primary}>
              See pricing
            </Link>
          </>
        }
      >
        {/* Both results stay in the page; the one not chosen is hidden. */}
        {products.map((product, i) => (
          <div
            key={product.label}
            role="tabpanel"
            id={ids.panel(String(i))}
            aria-labelledby={ids.tab(String(i))}
            hidden={String(i) !== shown}
          >
            <Columns {...costBars(product, "volume")} className={chartRoom} />
          </div>
        ))}
      </ChartCard>
    </Cells>
  );
}
