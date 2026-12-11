import { rehypeInline } from "./src/lib/inline-rehype";
import { pipe0CodeTheme } from "./src/lib/shiki-theme";
import { remarkSteps } from "fumadocs-core/mdx-plugins/remark-steps";
import { pageSchema } from "fumadocs-core/source/schema";
import {
  applyMdxPreset,
  defineCollections,
  defineConfig,
  defineDocs,
} from "fumadocs-mdx/config";
import jsonSchema from "fumadocs-mdx/plugins/json-schema";
import lastModified from "fumadocs-mdx/plugins/last-modified";
import { z } from "zod";

/** Shared by the collections that show code and images. */
const contentOptions = {
  rehypeCodeOptions: {
    themes: { light: pipe0CodeTheme, dark: pipe0CodeTheme },
  },
  // Keeps /media URLs and writes width and height at compile time.
  remarkImageOptions: { useImport: false },
  remarkNpmOptions: { persist: { id: "package-manager" } },
  remarkPlugins: [remarkSteps],
};

/** For posts and reviews: their text can hold small pictures, written
 *  `:square-icon:` (src/lib/inline.ts). */
const articleOptions = { ...contentOptions, rehypePlugins: [rehypeInline] };

export const docs = defineDocs({
  dir: "src/content/docs",
  docs: {
    schema: pageSchema.extend({
      /** API pages: what <APIPage> needs loaded before it renders. */
      _openapi: z
        .looseObject({
          preload: z.array(z.string()).min(1),
          operations: z
            .array(z.object({ path: z.string(), method: z.string() }))
            .min(1),
        })
        .optional(),
    }),
    // Compiled pages load on demand, so the first server function in a Worker
    // isolate does not evaluate every doc.
    async: true,
    postprocess: {
      includeProcessedMarkdown: true,
    },
    mdxOptions: applyMdxPreset({
      ...contentOptions,
      remarkStructureOptions: {
        stringify: {
          filterElement(node) {
            switch (node.type) {
              case "mdxJsxFlowElement":
              case "mdxJsxTextElement":
                switch (node.name) {
                  case "File":
                  case "TypeTable":
                  case "Callout":
                  case "Card":
                  case "Custom":
                    return true;
                }
                return "children-only";
            }

            return true;
          },
        },
      },
    }),
  },
});

export const legal = defineCollections({
  type: "doc",
  dir: "src/content/legal",
  schema: pageSchema.extend({
    date: z.iso.date().or(z.date()).optional(),
  }),
  async: true,
});

/** Word-count estimate from the raw MDX. A reader reads one tab of a code
 *  example, and neither the editorial notes in MDX comments nor what a
 *  component's tag is written with. */
function readingMinutes(source: string) {
  const words = source
    .replace(/^---[\s\S]*?---/, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<\/Tab>[\s\S]*?<\/Tabs>/g, "")
    .replace(/<\/?[A-Z][^>]*>/g, "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export const blog = defineCollections({
  type: "doc",
  dir: "src/content/blog",
  schema: ({ source }) => pageSchema.extend({
    /** Filled in at compile time; the Worker has no files to read. */
    minutes: z.number().default(readingMinutes(source)),
    authors: z
      .array(z.object({ name: z.string(), title: z.string() }))
      .optional(),
    date: z.iso.date().or(z.date()),
    /**
     * Date of the last substantive revision — new facts, corrected claims,
     * re-run numbers. Set by hand; typo and formatting fixes don't count.
     * Shown as "Updated …" and emitted as `dateModified`.
     */
    updated: z.iso.date().or(z.date()).optional(),
    excerpt: z.string().optional(),
    tags: z.array(z.string()).optional(),
    /** Editorial section — the index nav groups posts by this. */
    category: z.enum(["Thinking", "Engineering", "Sales data"]),
    /** Editors' pick — featured on the index with an inverted cover. */
    highlight: z.boolean().optional(),
    /**
     * Cover image path under /public (e.g. /media/blog/20260726-1.jpg).
     * Shown as the post hero and on index/related cards; posts without
     * one fall back to the generated SVG tile (cards only, no hero).
     */
    cover: z.string().optional(),
    /**
     * A short film that plays once on the post's page in place of the
     * cover and stops on its last frame, which is the cover. The index,
     * the feed and the Open Graph image keep showing `cover`. `poster` is
     * the film's first frame, shown while it loads.
     */
    coverFilm: z.object({ src: z.string(), poster: z.string() }).optional(),
    /**
     * One to three sentences shown in a TL;DR card between the cover and
     * the body. Also emitted as the BlogPosting `abstract` for answer
     * engines. Omit on posts that don't have one; nothing renders.
     */
    tldr: z.string().optional(),
    /**
     * Frequently asked questions rendered after the body and emitted as
     * FAQPage structured data. Omit on posts that don't have any.
     */
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    /**
     * Unpublished draft — excluded from the index, related reading, the
     * sitemap, and direct URLs (404). Remove the flag to publish.
     */
    draft: z.boolean().optional(),
    /**
     * Canonical URL override — point near-duplicate posts at the canonical
     * one so they don't compete in search.
     */
    canonicalUrl: z.string().optional(),
    /**
     * The pages a comparison or pricing post's facts are taken from, each
     * one backing something the post says. Printed after the body.
     */
    sources: z
      .array(z.object({ title: z.string(), url: z.url() }))
      .optional(),
    /** The day the sources were read. */
    sourcesChecked: z.iso.date().or(z.date()).optional(),
  }),
  async: true,
  // Feeds the /blog/<slug>.md twin served to answer engines and agents.
  postprocess: {
    includeProcessedMarkdown: true,
  },
  mdxOptions: applyMdxPreset(articleOptions),
});

const criterion = z.object({
  /**
   * Out of 5, to one decimal. `null` prints N/A and leaves the criterion
   * out of the overall mean, for a criterion that doesn't apply (pricing
   * value for data only sold inside a platform).
   */
  score: z
    .number()
    .min(1)
    .max(5)
    .refine((v) => Number.isInteger(Math.round(v * 10 * 1e6) / 1e6), {
      message: "Scores take at most one decimal",
    })
    .nullable(),
  /** One plain sentence: why this score, or why there is none. Shown under the bar. */
  why: z.string(),
});

/**
 * Tool reviews (/reviews/<slug>). One file is the whole review. These
 * fields are its record: what the page prints around the text (the summary,
 * the scores, the two fit lists, the questions, the sources) and what the
 * reviews index, the sitemap and the structured data need. The MDX body is
 * the page's text, as sections and passages
 * (components/features/review/README.md). A fact stands in one place: what
 * the body says is not repeated here.
 */
export const reviews = defineCollections({
  type: "doc",
  dir: "src/content/reviews",
  schema: pageSchema.extend({
    tool: z.object({
      name: z.string(),
      url: z.url(),
      /** Square logo under /public. Cards fall back to a monogram. */
      logo: z.string().optional(),
      category: z.enum([
        "Enrichment platform",
        "Sales database",
        "Waterfall enrichment",
        "Contact finder",
        "Email verification",
        "Sales engagement",
        "Agent data tools",
        "List building",
        "Technographics",
      ]),
    }),
    /**
     * The review in one sentence, 30 words or fewer: the card on the
     * reviews index, the llms.txt line, and the Review `reviewBody`.
     */
    verdict: z.string(),
    /** The four fixed criteria. The overall score is their mean. */
    scores: z.object({
      easeOfUse: criterion,
      dataQuality: criterion,
      pricingValue: criterion,
      agentAccess: criterion,
    }),
    bestFor: z.array(z.string()),
    skipIf: z.array(z.string()),
    pricing: z.object({
      /** Date the prices were read off the vendor's pricing page. */
      asOf: z.iso.date().or(z.date()),
      source: z.url(),
      /** Lowest paid price in USD per month, for cards and the Offer. */
      startingAt: z.number(),
      /** What `startingAt` buys, e.g. "per seat, billed annually". */
      startingAtNote: z.string(),
      /** "month" prints "$49/mo"; "one-time" prints "$39" for credit packs. */
      startingAtPeriod: z.enum(["month", "one-time"]).default("month"),
      freePlan: z.boolean(),
    }),
    /** The matching /compare/pipe0-vs-<tool> page, if there is one. */
    compare: z.string().optional(),
    /** An illustration over the title, under /public. Without one the
     *  tool's logo stands there. */
    art: z.string().optional(),
    /** The title of the closing band, when the default does not fit. */
    closing: z.string().optional(),
    /**
     * The pages the review's facts are taken from: the tool's own pages and
     * public registers, each one backing something the review says. Printed
     * as one line at the end of the page.
     */
    sources: z
      .array(z.object({ title: z.string(), url: z.url() }))
      .default([]),
    /** The day the sources were read. */
    sourcesChecked: z.iso.date().or(z.date()).optional(),
    /**
     * How pipe0 relates to the tool; picks the disclosure line under the
     * byline. "supplier" means pipe0 buys its data for waterfalls.
     */
    relationship: z
      .enum(["competitor", "supplier", "neutral"])
      .default("competitor"),
    /** Overrides the relationship's default disclosure line. */
    disclosure: z.string().optional(),
    authors: z.array(z.object({ name: z.string(), title: z.string() })),
    date: z.iso.date().or(z.date()),
    /** Last substantive revision (new prices, re-scored criteria). */
    updated: z.iso.date().or(z.date()).optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })),
    /** Hidden in production builds; dev renders it with a draft banner. */
    draft: z.boolean().optional(),
  }),
  async: true,
  // Feeds the /reviews/<slug>.md twin served to answer engines and agents.
  postprocess: {
    includeProcessedMarkdown: true,
  },
  mdxOptions: applyMdxPreset(articleOptions),
});

export default defineConfig({
  plugins: [
    jsonSchema({
      insert: true,
    }),
    lastModified(),
  ],
});
