import {
  levels,
  Opened,
  prices,
  reports,
  Shell,
  trips,
  type Drawn,
} from "@/components/features/alternatives/story";

/**
 * The drawings of the Freckle alternatives page, one for each chapter of
 * its story (story.tsx): where the work is done, how much of a job it
 * runs, the calls an agent makes, what a month's list costs and who holds
 * an audit report.
 */

/* ---- 1. Where the work is done ---------------------------------------- */

/* On Freckle a coding agent builds the workflow from the terminal and its
   rows come into a table in the web app, where a person opens them to
   look ("largely a review and observability layer", freckle.io/llms.txt,
   read 2026-12-13). On pipe0 the agent fills the same kind of sheet, and
   the person then adds a step of their own: a new column. */
const DESKS = [3, 9];

export function Worked({ progress }: Drawn) {
  return (
    <>
      <Shell progress={progress} tool="Freckle" y={DESKS[0]} from={0.04} />
      <Opened progress={progress} tool="Freckle" y={DESKS[0]} from={0.12} />
      <Shell progress={progress} tool="pipe0" y={DESKS[1]} from={0.4} />
      <Opened progress={progress} y={DESKS[1]} from={0.48} builds />
    </>
  );
}

/* ---- 2. How much of a job a tool runs -------------------------------- */

/* Freckle is a full orchestrator, like pipe0 and Clay (Florian,
   2026-12-13): signals checked daily and charged per event, webhooks in,
   CRM sync every five minutes (freckle.io/blog/freckle-vs-clay). Deepline
   is partly one: each run of a Play keeps its results apart. */
export const Levels = levels([
  { runs: "own", by: "Deepline", from: 0.08 },
  { runs: "synced", by: "Freckle", from: 0.34 },
  { runs: "synced", by: "pipe0", from: 0.6 },
]);

/* ---- 3. The calls an agent makes ------------------------------------- */

/* Freckle keeps the table-first data model it started with: each step is a
   column, AI columns included, and a run starts on a sample of ten rows
   (its Clay comparison). To get one step working, the agent adds the
   column, runs the sample, reads the rows back, rewrites the column where
   rows came back wrong, runs the sample again, reads it and runs the whole
   table: seven calls, the loop the chapter walks through. Freckle
   publishes no docs for its CLI, so the count is that walk-through, not a
   measurement. pipe0: one request with the contact and the steps. */
export const Calls = trips([
  { tool: "Freckle", calls: 7 },
  { tool: "pipe0", calls: 1 },
]);

/* ---- 4. What a month's list costs ------------------------------------ */

/* 2,000 contacts a month, each with a work email and a mobile number, in
   dollars, from the Clay alternatives calculator (lib/pricing): the same
   job as on the Floqer page. Freckle: LeadMagic's work email at 0.28
   credits and a mobile at 2.06, 4,680 credits, on the 5,000-credit step of
   its Build plan. */
export const Prices = prices([
  { tool: "Freckle", cost: 259 },
  { tool: "Clay", cost: 640 },
  { tool: "Deepline", cost: 404 },
  { tool: "pipe0", cost: 149 },
]);

/* ---- 5. Who holds an audit report ------------------------------------ */

/* Freckle: SOC 2 Type II since 4 March 2026 (its llms.txt). Clay: SOC 2
   and ISO 27001; Deepline: SOC 2 Type 2 (their alternatives pages). pipe0
   holds none. */
export const Audits = reports(
  ["Freckle", "Clay", "Deepline", "pipe0"],
  ["Freckle", "Clay", "Deepline"],
);
