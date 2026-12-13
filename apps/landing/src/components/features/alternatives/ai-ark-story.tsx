import {
  asks,
  homes,
  levels,
  prices,
  returned,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the AI Ark alternatives page, one for each chapter of
 * its story (story.tsx): where an answer comes from, what our test found,
 * how much of a job each tool runs, what a month costs and where the
 * teams work.
 */

/* ---- 1. Where an answer comes from ----------------------------------- */

/* AI Ark answers from its own database; pipe0 asks providers in turn. */
export const Sources = asks([
  { tool: "AI Ark", sources: 1 },
  { tool: "pipe0", sources: 3 },
]);

/* ---- 2. What our test found ------------------------------------------ */

/* Work emails for the same 120 LinkedIn profiles: AI Ark run d3c3, Blitz
   run 27b0, Surfe and pipe0 on the same rows (run d126). pipe0's waterfall
   is Wiza, Amplemarket, Crustdata, then Surfe. */
export const Found = returned(
  [
    { tool: "Blitz", found: 45 },
    { tool: "AI Ark", found: 50 },
    { tool: "Surfe", found: 83 },
    { tool: "pipe0", found: 101 },
  ],
  120,
);

/* ---- 3. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["AI Ark"] },
  { runs: "asked", by: ["Blitz", "Surfe"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 4. What a month costs ------------------------------------------- */

/* 2,000 LinkedIn profiles a month, a work email for each, in dollars.
   AI Ark: one credit per email found, about 830 at our test's rate (50 of
   120), on its $49 plan ("Paid plans start at $49/month", ai-ark.com
   llms.txt, read 2026-12-13; 5,000 credits on 2026-10-16). Blitz: its
   Start plan, flat. pipe0: about 1,680 emails at 0.25 credits with the $49
   plan's one slot, 420 credits (lib/pricing). */
export const Prices = prices([
  { tool: "AI Ark", cost: 49 },
  { tool: "Blitz", cost: 99 },
  { tool: "pipe0", cost: 49 },
]);

/* ---- 5. Where the teams work ----------------------------------------- */

/* Blitz's pages name no city; it stays off the map. Surfe (Paris) would sit
   under pipe0's mark, so it stays off too; its side names the city. */
export const Homes = homes([
  { tool: "AI Ark", lat: 29.76, lon: -95.37 }, // Houston
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
]);
