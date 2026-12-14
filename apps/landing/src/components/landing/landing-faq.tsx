
/**
 * Questions buyers ask before they switch, and their answers.
 *
 * Set by `Questions` (features/compare/questions.tsx): a column of
 * questions that open, with every answer in the HTML while it is closed.
 * The same strings feed the page's FAQPage JSON-LD, so the markup and the
 * structured data can't drift apart.
 *
 * Each answer is a fact from the docs or the positioning evidence file; keep
 * it that way.
 */

export type Faq = {
  q: string;
  a: string;
  link?: { href: string; label: string };
};

export const faqItems: Faq[] = [
  {
    q: "How is pipe0 different from Clay?",
    /* Florian's wording (2026-12-14), his sharpened point of view. */
    a: "pipe0 is built on a universal engine that can power tables similar to Clay, which grow much larger and can be used faster with AI. But the same engine can also efficiently power fully stateless MCP servers and APIs. It is a new way to think about sales automation for AI-first teams.",
    link: { href: "/compare/pipe0-vs-clay", label: "Full comparison" },
  },
  {
    q: "Can pipe0 do CRM enrichment?",
    a: "Yes, without a separate product. Put a sheet on a schedule: pull the accounts created yesterday from HubSpot, Salesforce, or Attio, enrich them, and write the results back to the CRM.",
    link: { href: "/docs/sheets/schedules", label: "Schedules" },
  },
  {
    q: "Do I need a subscription?",
    a: "No. Buy credits as you go and they never expire. Monthly plans lower the price per credit when your volume grows.",
    link: { href: "/pricing", label: "Pricing" },
  },
  {
    q: "Can I take my data with me?",
    a: "Always. Export any sheet to CSV at any size, write rows back to HubSpot, Salesforce, or Attio, or read them over the API.",
  },
  {
    q: "Can I use my existing provider contracts?",
    a: "Yes. Store your own API key for a provider and pipe0 uses it instead of the managed connection, for a small platform fee per call.",
    link: { href: "/docs/connections", label: "Connections" },
  },
  {
    q: "Do I need to be technical?",
    a: "No. Most work starts as a sentence to the agent, and every column can be adjusted by hand. Engineers get the same engine as an API, a TypeScript SDK, and an MCP server.",
  },
];
