import {
  asks,
  levels,
  prices,
  reports,
  returned,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Lusha alternatives page, one for each chapter of
 * its story (story.tsx): where an answer comes from, what our test found,
 * how much of a job each tool runs, what a month costs and who holds an
 * audit report.
 */

/* ---- 1. Where an answer comes from ----------------------------------- */

/* Lusha's waterfall (since July 2026) works only on people Lusha already
   has: someone its own database does not know is lost at the first
   source. */
export const Sources = asks([
  { tool: "Lusha", sources: 3, gated: true },
  { tool: "pipe0", sources: 3 },
]);

/* ---- 2. What our test found ------------------------------------------ */

/* Mobile numbers for the same 150 people (benchmark run 237d). Lusha's
   waterfall carries six providers; two of them are in our test, Wiza and
   Prospeo, and found 104 together: the row under Lusha's mark. Surfe and Crustdata, which found the
   most, are not among them. pipe0's waterfall of Wiza, Crustdata and
   Surfe found 145. */
export const Found = returned(
  [
    { tool: "Lusha", found: 104 },
    { tool: "Crustdata", found: 117 },
    { tool: "Surfe", found: 144 },
    { tool: "pipe0", found: 145 },
  ],
  150,
);

/* ---- 3. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["Lusha"] },
  { runs: "asked", by: ["Surfe", "Crustdata"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* 500 contacts a month, each with a work email and a mobile number, in
   dollars. Lusha: Premium billed yearly, $299.95 a month, 3,400 credits
   (an email 1, a phone 5). Surfe: one Pro seat plus 4,000 credits in
   monthly packs, €172.50, at $1.17 a euro. pipe0: lib/pricing (the $49
   plan covers it). */
export const Prices = prices([
  { tool: "Lusha", cost: 300 },
  { tool: "Surfe", cost: 291 },
  { tool: "pipe0", cost: 49 },
]);

/* ---- 5. Who holds an audit report ------------------------------------ */

export const Audits = reports(["Lusha", "Surfe", "pipe0"], ["Lusha", "Surfe"]);
