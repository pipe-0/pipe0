import {
  asks,
  freshness,
  homes,
  levels,
  prices,
  sequences,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Amplemarket alternatives page, one for each chapter
 * of its story (story.tsx): what a sequence sends, where an answer comes
 * from, how fresh a list is, how much of a job each tool runs, what a
 * month costs and where the teams work.
 */

/* ---- 1. What a sequence sends ---------------------------------------- */

/* The rows of the lemlist page (lemlist-story.tsx), Amplemarket first. */
export const Sends = sequences([
  { tool: "Amplemarket", steps: ["email", "linkedin", "call", "email", "call"] },
  {
    tool: "lemlist",
    steps: ["email", "linkedin", "linkedin", "email", "call", "linkedin"],
  },
  { tool: "Instantly", steps: ["email", "email", "email", "email"] },
]);

/* ---- 2. Where an answer comes from ----------------------------------- */

/* Amplemarket answers from its own database; pipe0 asks providers in turn,
   Amplemarket among them. */
export const Sources = asks([
  { tool: "Amplemarket", sources: 1 },
  { tool: "pipe0", sources: 3 },
]);

/* ---- 3. How fresh a list is ------------------------------------------ */

export const Fresh = freshness([
  { lists: "once" },
  { tool: "pipe0", lists: "fresh" },
]);

/* ---- 4. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["Amplemarket"] },
  { runs: "asked", by: ["lemlist", "Instantly"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 5. What a month costs ------------------------------------------- */

/* One rep writing to 3,000 new contacts a month. Amplemarket: Startup,
   $600 a month billed yearly for two users, its data included. lemlist:
   Multichannel Expert, $109 per user. Instantly: $107, as on its page.
   pipe0: the 3,000 work emails, found and checked, on the $49 plan
   (lib/pricing/alternatives.ts, quotes for 3,000 emails). */
export const Prices = prices([
  { tool: "Amplemarket", cost: 600 },
  { tool: "lemlist", cost: 109 },
  { tool: "Instantly", cost: 107 },
  { tool: "pipe0", cost: 49 },
]);

/* ---- 6. Where the teams work ----------------------------------------- */

/* Instantly says it is fully remote. */
export const Homes = homes([
  { tool: "Amplemarket", lat: 37.77, lon: -122.42 }, // San Francisco
  { tool: "lemlist", lat: 48.86, lon: 2.35 }, // Paris
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
]);
