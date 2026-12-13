import {
  homes,
  levels,
  prices,
  returned,
  scans,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the BuiltWith alternatives page, one for each chapter of
 * its story (story.tsx): what a source can see of a company's tools, what
 * a lookup returns, how much of a job each tool runs, what a month costs
 * and where the teams work.
 */

/* ---- 1. What a source can see ---------------------------------------- */

/* BuiltWith reads websites: the three tools that show on one. TheirStack
   reads job posts, which name tools used inside a company too. pipe0 puts
   several sources behind one interface (BuiltWith, Amplemarket, Crustdata,
   which also reads job posts, and its own research agent), so it sees what
   the two rows above see together; one internal tool stays unseen. */
export const Seen = scans([
  { tool: "BuiltWith", from: "site", sees: [true, true, true, false, false, false] },
  { tool: "TheirStack", from: "posts", sees: [false, true, false, true, true, false] },
  { tool: "pipe0", from: "many", sees: [true, true, true, true, true, false] },
]);

/* ---- 2. What a lookup returns ---------------------------------------- */

/* One online store from our test (store A of the BuiltWith review): 502
   technologies by default, 124 after pipe0's filter for tools in use
   today. The red end is the rest. */
export const Kept = returned(
  [
    { tool: "BuiltWith", found: 502, unusable: 378 },
    { tool: "pipe0", found: 124 },
  ],
  540,
);

/* ---- 3. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["BuiltWith"] },
  { runs: "asked", by: ["Wappalyzer", "TheirStack"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* The tech stack of 2,000 companies a month through an API, in dollars.
   BuiltWith: 2,000 API credits, $99, credits that don't expire. TheirStack:
   3 credits a lookup, 6,000 credits, its 10,000-credit tier at $69.
   Wappalyzer: its API comes with the Business plan, $450. pipe0: 2 credits
   a company, 4,000 credits: the $49 plan's 1,600 and 2,400 more at $0.035
   (lib/pricing). */
export const Prices = prices([
  { tool: "BuiltWith", cost: 99 },
  { tool: "TheirStack", cost: 69 },
  { tool: "Wappalyzer", cost: 450 },
  { tool: "pipe0", cost: 133 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

/* Wappalyzer (Victoria, Australia) would cover BuiltWith's mark; it stays
   off the map, and its side names the place. */
export const Homes = homes([
  { tool: "BuiltWith", lat: -33.87, lon: 151.21 }, // Sydney
  { tool: "TheirStack", lat: 43.36, lon: -8.41 }, // A Coruña
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
]);
