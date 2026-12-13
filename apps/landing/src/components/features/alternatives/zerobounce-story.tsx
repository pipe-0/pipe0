import {
  levels,
  prices,
  reports,
  returned,
  verdicts,
  ways,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the ZeroBounce alternatives page, one for each chapter
 * of its story (story.tsx): what a verifier is, what it says on work domains, what our
 * test found, how much of a job each tool runs, what a month costs and
 * who holds an audit report.
 */

/* ---- 1. What a verifier is ------------------------------------------ */

/* A list uploaded in its app and single addresses through its API, both
   checked against the mail server; most answers are clear, one is left
   open. */
export const Ways = ways("ZeroBounce", ["valid", "valid", "invalid", "valid", "invalid", "unsure"]);

/* ---- 2. What a verifier says ----------------------------------------- */

/* Six addresses: a real gmail address, a real work address on a catch-all
   domain, a fake work address, another real one on a catch-all domain, a
   fake gmail address and a fake on a catch-all domain. A budget verifier
   (MillionVerifier, which said catch-all on 18 of our 30 real work
   addresses) leaves the catch-all ones open; ZeroBounce answers them. */
export const Says = verdicts([
  {
    tool: "MillionVerifier",
    verdicts: ["valid", "unsure", "invalid", "unsure", "invalid", "unsure"],
  },
  {
    tool: "ZeroBounce",
    verdicts: ["valid", "valid", "invalid", "valid", "invalid", "invalid"],
  },
]);

/* ---- 3. What our test found ------------------------------------------ */

/* The 50 work addresses of the verification test (30 real, 20 fake), run
   245c: how many each verifier got right. */
export const Found = returned(
  [
    { tool: "MillionVerifier", found: 16 },
    { tool: "Bouncer", found: 44 },
    { tool: "ZeroBounce", found: 46 },
    { tool: "LeadMagic", found: 47 },
  ],
  50,
);

/* ---- 4. How much of a job a tool runs -------------------------------- */

export const Levels = levels([
  { runs: "asked", by: ["ZeroBounce"] },
  { runs: "asked", by: ["LeadMagic", "Bouncer"] },
  { runs: "synced", by: "pipe0", from: 0.5 },
]);

/* ---- 5. What a month costs ------------------------------------------- */

/* 10,000 checks a month, in dollars. ZeroBounce: ONE, $99 a month for
   10,000 credits. LeadMagic: 0.25 credits a clear answer, 2,500 credits,
   on its $99 Essential plan (5,000 credits). Bouncer: its 10,000 pack, $60,
   credits that never expire. pipe0: ZeroBounce's check at 0.3 credits with
   the $49 plan's one slot, 3,000 credits: the plan's 1,600 and 1,400 more
   at $0.035 (lib/pricing). With MillionVerifier's check (0.1 credits) the
   1,000 credits fit in the $49 plan. */
export const Prices = prices([
  { tool: "ZeroBounce", cost: 99 },
  { tool: "LeadMagic", cost: 99 },
  { tool: "Bouncer", cost: 60 },
  { tool: "pipe0", cost: 98 },
]);

/* ---- 6. Who holds an audit report ------------------------------------ */

/* ZeroBounce: SOC 2 Type 2 and ISO 27001 (zerobounce.net/trust). LeadMagic
   says it holds neither; Bouncer's pages name none. */
export const Audits = reports(
  ["ZeroBounce", "LeadMagic", "Bouncer", "pipe0"],
  ["ZeroBounce"],
);
