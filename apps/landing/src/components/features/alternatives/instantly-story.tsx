import {
  freshness,
  levels,
  prices,
  reports,
  sequences,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Instantly alternatives page, one for each chapter of
 * its story (story.tsx): what a sequence sends, how fresh a list is, how
 * much of a job each tool runs, what a month costs and who holds an audit
 * report.
 */

/* ---- 1. What a sequence sends ---------------------------------------- */

/* Instantly sends email; LinkedIn steps run through a partner tool.
   lemlist mixes email, LinkedIn and calls in one sequence. HeyReach is
   LinkedIn only. */
export const Sends = sequences([
  { tool: "Instantly", steps: ["email", "email", "email", "email"] },
  { tool: "lemlist", steps: ["email", "linkedin", "email", "call", "linkedin"] },
  { tool: "HeyReach", steps: ["linkedin", "linkedin", "linkedin", "linkedin"] },
]);

/* ---- 2. How fresh a list is ------------------------------------------ */

/* The usual way, a list built on day one, against pipe0's always-on
   prospecting, which pulls a small batch when fewer than two days' worth
   are waiting. */
export const Fresh = freshness([
  { lists: "once" },
  { tool: "pipe0", lists: "fresh" },
]);

/* ---- 3. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["Instantly"] },
  { runs: "asked", by: ["lemlist"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* One rep writing to 3,000 new contacts a month whose emails are known, in
   dollars a month, billed monthly. Instantly: Hypergrowth (125,000 emails,
   25,000 contacts). lemlist: Multichannel Expert, one user, LinkedIn
   included. HeyReach: Growth, one LinkedIn sender. Amplemarket: Startup,
   two users, billed yearly, its data included. */
export const Prices = prices([
  { tool: "Instantly", cost: 107 },
  { tool: "lemlist", cost: 109 },
  { tool: "HeyReach", cost: 79 },
  { tool: "Amplemarket", cost: 600 },
]);

/* ---- 5. Who holds an audit report ------------------------------------ */

export const Audits = reports(
  ["Instantly", "lemlist", "Amplemarket", "HeyReach"],
  ["Instantly", "lemlist", "Amplemarket"],
);
