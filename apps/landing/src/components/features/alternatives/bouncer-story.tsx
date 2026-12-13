import {
  homes,
  levels,
  prices,
  returned,
  verdicts,
  ways,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Bouncer alternatives page, one for each chapter of
 * its story (story.tsx): what a verifier is, what it says on work domains, what you
 * would send after our test, how much of a job each tool runs, what a
 * month costs and where the teams work.
 */

/* ---- 1. What a verifier is ------------------------------------------ */

/* A list uploaded in its app and single addresses through its API, both
   checked against the mail server; most answers are clear, one is left
   open. */
export const Ways = ways("Bouncer", ["valid", "valid", "invalid", "valid", "invalid", "unsure"]);

/* ---- 2. What a verifier says ----------------------------------------- */

/* The same six addresses as on the ZeroBounce page. Emailable said
   accept-all on 12 of our 30 real work addresses; Bouncer flagged 17 of
   them accept-all and still confirmed 16. */
export const Says = verdicts([
  {
    tool: "Emailable",
    verdicts: ["valid", "unsure", "invalid", "unsure", "invalid", "unsure"],
  },
  {
    tool: "Bouncer",
    verdicts: ["valid", "valid", "invalid", "valid", "invalid", "invalid"],
  },
]);

/* ---- 3. What you would send ------------------------------------------ */

/* Run 245c: the addresses each verifier called valid, against the 50 real
   ones. The red end is the fakes among them, which would bounce. */
export const Sent = returned(
  [
    { tool: "Emailable", found: 37, unusable: 1 },
    { tool: "ZeroBounce", found: 47 },
    { tool: "Bouncer", found: 48, unusable: 1 },
    { tool: "LeadMagic", found: 49 },
  ],
  50,
);

/* ---- 4. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["Bouncer"] },
  { runs: "asked", by: ["ZeroBounce", "LeadMagic"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 5. What a month costs ------------------------------------------- */

/* 10,000 checks a month, in dollars: the same bills as on the ZeroBounce
   page (zerobounce-story.tsx). */
export const Prices = prices([
  { tool: "Bouncer", cost: 60 },
  { tool: "ZeroBounce", cost: 99 },
  { tool: "LeadMagic", cost: 99 },
  { tool: "pipe0", cost: 98 },
]);

/* ---- 6. Where the teams work ----------------------------------------- */

/* LeadMagic's pages name no city; it stays off the map. */
/* Bouncer comes last, so its mark lands on top of pipe0's. */
export const Homes = homes([
  { tool: "ZeroBounce", lat: 36.17, lon: -115.14 }, // Las Vegas
  { tool: "pipe0", lat: 47.37, lon: 8.54 }, // Zurich
  { tool: "Bouncer", lat: 51.11, lon: 17.03 }, // Wroclaw
]);
