import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { textLink } from "@/components/grid";

/**
 * The terms we have written an explanation for, and where it is. A page
 * that uses one of them links it here the first time it comes up in its
 * running text, so a reader who does not know the word is one click from
 * our own account of it. Add a term when its explainer is published.
 */
const dictionary = {
  waterfall: "/blog/what-is-waterfall-enrichment",
  /** Why the provider that is asked first decides how accurate a
   *  waterfall is. */
  firstProvider: "/blog/cheapest-first-waterfall",
  dataEnrichment: "/blog/what-is-data-enrichment",
  clay: "/blog/what-is-clay",
  agentTurn: "/blog/what-is-an-agent-turn",
  /** The four data models of GTM orchestration, each a section of the post
   *  that explains them: the address ends in the heading's id. */
  universalEngine: "/blog/gtm-orchestration-data-models#universal-engine",
  tableFirst: "/blog/gtm-orchestration-data-models#table-first",
  workflowFirst: "/blog/gtm-orchestration-data-models#workflow-first",
  agentFirst: "/blog/gtm-orchestration-data-models#agent-first",
} as const;

export type TermName = keyof typeof dictionary;

/** Where a term is explained, for a link that is not set in running text
 *  (a question's "read more", a markdown twin). */
export const termUrl = (term: TermName): string => dictionary[term];

/**
 * A term in running text, linked to our explanation of it. Once per page,
 * where the term first appears: a link on every mention is noise.
 */
export function Term({
  is,
  children,
}: {
  is: TermName;
  /** The words as the sentence has them: "waterfalls", "a waterfall". */
  children: ReactNode;
}) {
  // An explanation can be one section of a post.
  const [to, hash] = termUrl(is).split("#");
  return (
    <Link to={to} hash={hash} className={textLink.quiet}>
      {children}
    </Link>
  );
}
