import {
  freshness,
  homes,
  levels,
  prices,
  sequences,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the lemlist alternatives page, one for each chapter of
 * its story (story.tsx): what a sequence sends, how fresh a list is, how
 * much of a job each tool runs, what a month costs and where the teams
 * work.
 */

/* ---- 1. What a sequence sends ---------------------------------------- */

export const Sends = sequences([
  {
    tool: "lemlist",
    steps: ["email", "linkedin", "linkedin", "email", "call", "linkedin"],
  },
  { tool: "Amplemarket", steps: ["email", "linkedin", "call", "email", "call"] },
  { tool: "Instantly", steps: ["email", "email", "email", "email"] },
]);

/* ---- 2. How fresh a list is ------------------------------------------ */

export const Fresh = freshness([
  { lists: "once" },
  { tool: "pipe0", lists: "fresh" },
]);

/* ---- 3. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["lemlist"] },
  { runs: "asked", by: ["Instantly", "Amplemarket"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* The same job as on the Instantly page (instantly-story.tsx). */
export const Prices = prices([
  { tool: "lemlist", cost: 109 },
  { tool: "Instantly", cost: 107 },
  { tool: "HeyReach", cost: 79 },
  { tool: "Amplemarket", cost: 600 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

/* Instantly says it is fully remote; Nooks and Amplemarket work from San
   Francisco. */
export const Homes = homes([
  { tool: "lemlist", lat: 48.86, lon: 2.35 }, // Paris
  { tool: "Amplemarket", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
]);
