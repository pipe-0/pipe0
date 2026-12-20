import { estimate, fmt } from "./clay";
import {
  PAID_PLANS,
  PAY_AS_YOU_GO_CENTS_PER_CREDIT,
  PLAN_FEATURES,
} from "@pipe0/base";

/**
 * What one list costs on Clay and on five tools sold as alternatives to it:
 * the Clay alternatives calculator under /tools.
 *
 * The list is contacts a month for which a work email, a mobile number or
 * both are found. Five of the six tools charge what the provider that
 * answers costs, so the same tool has many prices for one mobile number. To
 * compare the tools and not the order of their providers, every tool is
 * priced for the same result: one that LeadMagic finds, the one provider
 * all six carry. A bill is then the cheapest way to buy those results on
 * the tool's published plans.
 *
 * Read on 2026-12-10 from the vendors' own pages (the `sources` below).
 * When one changes, change it here; nothing else holds these numbers.
 *
 * - Clay publishes no price per provider outside its app. Its own pricing
 *   calculator plans with 1 Data Credit and 3 Actions for a work email and
 *   5 and 3 for a phone number, and those are used. Tiers and top-ups:
 *   lib/pricing/clay.ts.
 * - pipe0 (pipe catalog, LeadMagic in the work email and mobile
 *   waterfalls): 0.5 credits an email and 3 a mobile number; 0.25 and 2 at
 *   the high-volume price, which takes one billing slot each. The $49 plan
 *   has one slot, larger plans six and more, pay as you go none. Credits
 *   past a plan's are bought one-off.
 * - Floqer: $0.0135 a credit on every plan and for top-ups. An email finder
 *   costs at most 1 credit and each verification check 0.1 to 1; "a typical
 *   verified work email comes to about 1.5 credits". LeadMagic's mobile
 *   number is 5 credits. Self-serve plans end at 74,000 credits ($999).
 * - Freckle: credits per output from its provider breakdown (dated
 *   2026-10-30): LeadMagic work email 0.28. It lists no LeadMagic price for
 *   a mobile number; its own source, 2.06 credits, stands in. Plan steps
 *   are the ones its pricing slider shows. It sells top-ups and publishes
 *   no price for them, so a list takes the step that covers it.
 * - Bitscale: LeadMagic is 1 credit in the email waterfall and 6 in the
 *   phone waterfall. Growth $349 for 15,000 credits, Booster $799 for
 *   50,000, Enterprise from $15,000 a year. No price for extra credits.
 *   HubSpot sync starts on Growth (Salesforce on Booster).
 * - Deepline: dollars per call, the same on every plan, and a plan with no
 *   monthly fee. LeadMagic's email finder $0.034, its mobile finder $0.168.
 *   Its docs say a waterfall's earlier calls "can be billable, including
 *   valid misses"; a call to one provider is priced here.
 */

export type Job = {
  /** Contacts a month for which the data is found. */
  contacts: number;
  email: boolean;
  mobile: boolean;
  /** The contacts are synced to a CRM. */
  crm: boolean;
};

export type Quote = {
  /** Dollars a month. Missing when the vendor prices the volume on request. */
  total?: number;
  /** What is bought, in under 30 characters, so it stays on one line beside
   *  the chart: "$149 plan". */
  buys: string;
};

export type ToolName =
  | "Clay"
  | "pipe0"
  | "Bitscale"
  | "Deepline"
  | "Floqer"
  | "Freckle";

/** Credits a month, when an email costs `email` and a mobile number `mobile`. */
const credits = (job: Job, email: number, mobile: number) =>
  job.contacts * ((job.email ? email : 0) + (job.mobile ? mobile : 0));

const whole = (n: number) => fmt(Math.ceil(n));

function clay(job: Job): Quote {
  const result = estimate({
    records: job.contacts,
    creditsPerRecord: credits({ ...job, contacts: 1 }, 1, 5),
    actionsPerRecord: credits({ ...job, contacts: 1 }, 3, 3),
    needsCrm: job.crm,
    needsPhones: job.mobile,
    billing: "monthly",
  });
  if (result.kind === "free") return { total: 0, buys: "Free plan" };
  if (result.kind === "enterprise") {
    return { buys: "Enterprise, priced on request" };
  }
  // Which Actions and Data Credits tiers the plan is bought with is in the
  // calculator of /blog/clay-pricing; the plan and its top-ups say it here.
  return {
    total: result.total,
    buys: result.topUp
      ? `${result.plan} + ${fmt(result.topUp)} top-ups`
      : `${result.plan} plan`,
  };
}

function pipe0(job: Job): Quote {
  // A plan's slots go to the mobile number first: it saves a credit, the
  // email a quarter of one.
  const plans = PAID_PLANS.map((plan) => ({
    price: plan.priceUsd,
    credits: plan.credits,
    slots: PLAN_FEATURES[plan.slug].highVolumeCapacity,
  }));
  const options = [{ price: 0, credits: 0, slots: 0 }, ...plans].map((plan) => {
    const mobile = plan.slots >= 1 ? 2 : 3;
    const email = plan.slots >= (job.mobile ? 2 : 1) ? 0.25 : 0.5;
    const needed = credits(job, email, mobile);
    const extra = Math.max(0, needed - plan.credits);
    const total = plan.price + (extra * PAY_AS_YOU_GO_CENTS_PER_CREDIT) / 100;
    return { plan, needed, extra, total };
  });
  const best = options.reduce((a, b) => (b.total < a.total ? b : a));
  return {
    total: best.total,
    buys:
      best.plan.price === 0
        ? `${whole(best.needed)} credits, pay as you go`
        : `$${fmt(best.plan.price)} plan${best.extra ? ` + ${whole(best.extra)} credits` : ""}`,
  };
}

function floqer(job: Job): Quote {
  const CREDIT = 0.0135;
  const needed = credits(job, 1.5, 5);
  if (!job.crm && needed <= 100) return { total: 0, buys: "Free plan" };
  if (needed > 74_000) return { buys: "Enterprise, priced on request" };
  return needed <= 3_630
    ? { total: 49, buys: "$49 plan" }
    : { total: needed * CREDIT, buys: `${whole(needed)} credits at 1.35¢` };
}

function freckle(job: Job): Quote {
  const needed = credits(job, 0.28, 2.06);
  if (!job.crm && needed <= 250 && job.contacts <= 500) {
    return { total: 0, buys: "Free plan" };
  }
  const steps = [
    { credits: 1_000, price: 99, plan: "Build" },
    { credits: 5_000, price: 259, plan: "Build" },
    { credits: 10_000, price: 429, plan: "Build" },
    { credits: 20_000, price: 699, plan: "Scale" },
    { credits: 40_000, price: 1_119, plan: "Scale" },
    { credits: 100_000, price: 2_149, plan: "Scale" },
    { credits: 250_000, price: 4_429, plan: "Scale" },
    { credits: 500_000, price: 8_709, plan: "Scale" },
  ];
  const step = steps.find((s) => s.credits >= needed);
  return step
    ? { total: step.price, buys: `${step.plan}, ${fmt(step.credits)} credits` }
    : { buys: "Enterprise, priced on request" };
}

function bitscale(job: Job): Quote {
  const needed = credits(job, 1, 6);
  if (!job.crm && needed <= 200) return { total: 0, buys: "Free plan" };
  if (needed <= 15_000) return { total: 349, buys: "Growth, 15,000 credits" };
  if (needed <= 50_000) return { total: 799, buys: "Booster, 50,000 credits" };
  return { buys: "Enterprise, from $15,000 a year" };
}

function deepline(job: Job): Quote {
  return { total: credits(job, 0.034, 0.168), buys: "Usage, no monthly fee" };
}

/** Clay first, as what the others are measured against; then pipe0, then
 *  the rest by name. The order holds whatever the bills are, so no row
 *  moves while a number is being set. */
const tools: [ToolName, (job: Job) => Quote][] = [
  ["Clay", clay],
  ["pipe0", pipe0],
  ["Bitscale", bitscale],
  ["Deepline", deepline],
  ["Floqer", floqer],
  ["Freckle", freckle],
];

/** Every tool's bill for a job. */
export const quotes = (job: Job) =>
  tools.map(([tool, quote]) => ({ tool, ...quote(job) }));

export const sources = [
  { label: "Clay pricing", href: "https://www.clay.com/pricing" },
  {
    label: "Clay pricing calculator",
    href: "https://www.clay.com/pricing-calculator",
  },
  {
    label: "Clay: unsuccessful searches",
    href: "https://www.clay.com/faq/do-unsuccessful-searches-consume-data-credits-what-about-actions",
  },
  { label: "Floqer pricing", href: "https://www.floqer.com/pricing" },
  {
    label: "Floqer waterfall guide",
    href: "https://floqer.com/guides/waterfall-enrichment",
  },
  { label: "Freckle pricing", href: "https://freckle.io/pricing" },
  {
    label: "Freckle provider breakdown",
    href: "https://freckle.io/provider-breakdown",
  },
  { label: "Bitscale pricing", href: "https://www.bitscale.ai/pricing" },
  {
    label: "Bitscale providers",
    href: "https://docs.bitscale.ai/playbook/provider-integrations-directory",
  },
  { label: "Deepline pricing", href: "https://deepline.com/pricing" },
  {
    label: "Deepline rate card",
    href: "https://deepline.com/docs/_generated/pricing-schedule.md",
  },
  { label: "Deepline billing", href: "https://deepline.com/docs/pricing" },
];

/** When the pages were read, as the sources line prints it. */
export const sourcesChecked = "December 2026";
