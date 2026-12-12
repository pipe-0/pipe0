import {
  asks,
  levels,
  prices,
  reports,
  returned,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the RocketReach alternatives page, one for each chapter
 * of its story (story.tsx): where an answer comes from, what our test
 * found, how much of a job each tool runs, what a month costs and who
 * holds an audit report.
 */

/* ---- 1. Where an answer comes from ----------------------------------- */

/* RocketReach answers from its own database; pipe0 asks providers in turn. */
export const Sources = asks([
  { tool: "RocketReach", sources: 1 },
  { tool: "pipe0", sources: 3 },
]);

/* ---- 2. What our test found ------------------------------------------ */

/* Work emails for the same 120 people (benchmark run d126). Crustdata and
   Wiza each answer from one database; Surfe and pipe0 are waterfalls.
   pipe0's is Wiza, Amplemarket, Crustdata, then Surfe. RocketReach is not
   in our test. */
export const Found = returned(
  [
    { tool: "Crustdata", found: 61 },
    { tool: "Wiza", found: 79 },
    { tool: "Surfe", found: 83 },
    { tool: "pipe0", found: 101 },
  ],
  120,
);

/* ---- 3. How much of a job a tool runs -------------------------------- */

/* RocketReach and Surfe answer a lookup when asked; pipe0 runs the whole
   job on a schedule, into one sheet. */
export const Levels = levels([
  { runs: "asked", by: ["RocketReach"] },
  { runs: "asked", by: ["Surfe"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* 1,500 contacts a month, each with a work email and a mobile number, in
   dollars. RocketReach: Ultimate + Phone billed yearly, $1,699 a year
   (20,000 exports a year). Surfe: one Pro seat ($89, 1,000 emails and 100
   mobile numbers) plus 14,500 credits in monthly packs, €555, at $1.17 a
   euro. pipe0: lib/pricing (the $49 plan and 2,150 credits). */
export const Prices = prices([
  { tool: "RocketReach", cost: 142 },
  { tool: "Surfe", cost: 738 },
  { tool: "pipe0", cost: 124 },
]);

/* ---- 5. Who holds an audit report ------------------------------------ */

export const Audits = reports(
  ["RocketReach", "Surfe", "pipe0"],
  ["RocketReach", "Surfe"],
);
