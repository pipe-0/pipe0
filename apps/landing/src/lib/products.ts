/**
 * The things pipe0 sells, in the groups the header's Products menu shows
 * them in. One source for the menu on desktop and on a phone. A new product
 * page is one more item here; a new kind of page is one more group.
 *
 * `icon` names a small picture in the pale plastic of the site's
 * illustrations (`PlasticIcon`, recipe "Menu and signal icons" in
 * assets/illustrations/scenes_fal.md).
 */
export const productGroups = [
  {
    label: "Platform",
    items: [
      {
        href: "/",
        name: "Tools to make GTM teams faster",
        description:
          "Describe a play. The agent builds a sheet your team can see, change, and trust.",
        icon: "sheet",
      },
      {
        href: "/mcp",
        name: "GTM data for agents",
        description:
          "Searches, waterfalls, and sheets inside Claude, ChatGPT, Cursor, and any other agent.",
        icon: "agent",
      },
      {
        href: "/enrichment-api",
        name: "Enrichment & search API",
        description:
          "Every provider behind one call, for your product and your agents.",
        icon: "api",
      },
    ],
  },
  {
    label: "Use cases",
    items: [
      {
        href: "/sales-signals",
        name: "Sales signals",
        description:
          "Job changes, funding rounds, news, and any signal you build yourself.",
        icon: "signal",
      },
      {
        href: "/crm-enrichment",
        name: "CRM enrichment",
        description:
          "Tell an agent what to keep current in HubSpot, Salesforce, or Attio.",
        icon: "records",
      },
      {
        href: "/gtm-workflows",
        name: "GTM workflows",
        description:
          "Build any workflow with AI. Run it in your agent, your code, or a sheet.",
        icon: "workflow",
      },
    ],
  },
] as const;

/** Every product, in menu order. */
export const products = productGroups.flatMap((group) => [...group.items]);
