import {
  asks,
  homes,
  levels,
  reports,
  returned,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Cognism alternatives page, one for each chapter of
 * its story (story.tsx): where an answer comes from, what our test found,
 * who holds an audit report, how much of a job each tool runs and where
 * the teams work.
 */

/* ---- 1. Where an answer comes from ----------------------------------- */

export const Sources = asks([
  { tool: "Cognism", sources: 1 },
  { tool: "pipe0", sources: 3 },
]);

/* ---- 2. What our test found ------------------------------------------ */

/* Mobile numbers for the same 150 people (benchmark run 237d). Wiza and
   Crustdata each answer from one database; Surfe is a waterfall, and
   pipe0's is Wiza, Crustdata and Surfe. Cognism is not in our test. */
export const Found = returned(
  [
    { tool: "Wiza", found: 98 },
    { tool: "Crustdata", found: 117 },
    { tool: "Surfe", found: 144 },
    { tool: "pipe0", found: 145 },
  ],
  150,
);

/* ---- 3. Who holds an audit report ------------------------------------ */

/* Crustdata's trust center did not render for us; it stays off. */
export const Audits = reports(["Cognism", "Surfe", "pipe0"], ["Cognism", "Surfe"]);

/* ---- 4. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["Cognism"] },
  { runs: "asked", by: ["Surfe", "Crustdata"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

export const Homes = homes([
  { tool: "Cognism", lat: 51.5, lon: -0.09 }, // London
  { tool: "Surfe", lat: 48.86, lon: 2.35 }, // Paris
  { tool: "Crustdata", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
]);
