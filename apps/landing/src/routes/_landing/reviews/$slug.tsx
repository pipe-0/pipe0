import { createFileRoute, notFound } from "@tanstack/react-router";
import browserCollections from "collections/browser";
import type { ComponentProps, ReactNode } from "react";

import { formatDate, lastRevised } from "@/components/blog/blog-utils";
import { Questions } from "@/components/features/compare/questions";
import { Sources } from "@/components/features/compare/sources";
import { articleParts } from "@/components/features/review/article";
import { Fit } from "@/components/features/review/findings";
import { Disclosure, ReviewHero } from "@/components/features/review/hero";
import { Ratings } from "@/components/features/review/ratings";
import { Band, SectionHead } from "@/components/grid";
import { Image } from "@/components/image";
import { ToolLogo } from "@/components/reviews/review-parts";
import {
  CRITERIA,
  disclosureFor,
  formatScore,
  overallScore,
} from "@/components/reviews/review-utils";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLd,
  personRefJsonLd,
  softwareReviewJsonLd,
} from "@/components/seo/json-ld";
import { authorUrl, getAuthor } from "@/lib/authors";
import { seo } from "@/lib/seo";
import { getBaseUrl } from "@/lib/utils";

/**
 * A review: /reviews/<tool>.
 *
 * This file is the layout of a review and nothing else. It has no text.
 * Every word of a review is in src/content/reviews/<tool>/index.mdx, once:
 *
 * - the frontmatter is the review's record: the summary under the title,
 *   the scores and their reasons, the two fit lists, the questions, the
 *   sources. The reviews index, the sitemap and the structured data read
 *   the same;
 * - the body is the page's text, written as `<Section>`s of `<Passage>`s
 *   and tables. A passage names its figure; `**bold**` marks the fact it
 *   turns on; a link is a markdown link.
 *
 * The .md version of a review is made from that file as well, so an edit
 * there changes the page, the index and the .md version together. How to
 * write one, and what each figure expects, is in
 * components/features/review/README.md.
 *
 * A review is still a page of its own: which sections it has, what its
 * passages say and which figure stands beside each is decided in its file.
 * A figure only one review needs is drawn for it and added to `figures`
 * to `figures` in components/features/review/article.tsx.
 */

/* ---- The text --------------------------------------------------------- */

const content = browserCollections.reviews.createClientLoader({
  id: "review",
  component({ default: Text }) {
    return <Text components={articleParts} />;
  },
});

export const Route = createFileRoute("/_landing/reviews/$slug")({
  staticData: {
    close: (data: { review: { data: { closing?: string } } }) => ({
      title: data.review.data.closing,
      lede: "The first 20 credits are on us. No credit card required.",
    }),
  },
  loader: async ({ params }) => {
    const { reviewPage } = await import("@/lib/reviews");
    const data = reviewPage(params.slug);
    if (!data) throw notFound();
    await content.preload(data.review.path);
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const page = loaderData.review;
    const d = page.data;
    const tool = d.tool.name;
    const rating = overallScore(d.scores);
    const revised = lastRevised(page);
    const year = new Date().getFullYear();
    const authors = d.authors.map((a) => getAuthor(a.name) ?? a);
    return {
      ...seo({
        title: `${tool} review: ${formatScore(rating)}/5`,
        // Written for search results: the rating is what people click on,
        // and the year is the current one at build time, like the footer's.
        // Under 60 characters.
        documentTitle:
          rating === null
            ? `${tool} Review (${year}): Pricing and Who It's For`
            : `${tool} Review (${year}): Rated ${formatScore(rating)}/5, Pricing`,
        description: d.description ?? d.verdict,
        path: page.url,
        ogType: "article",
        robots: d.draft ? "noindex, nofollow" : undefined,
        og: {
          "article:published_time": new Date(d.date).toISOString(),
          "article:modified_time": revised.toISOString(),
          "article:author": authors.map((a) =>
            "slug" in a ? `${getBaseUrl()}${authorUrl(a)}` : a.name,
          ),
        },
        alternates: { "text/markdown": `${page.url}.md` },
      }),
      scripts: [
        jsonLd(
          softwareReviewJsonLd({
            url: page.url,
            headline: d.title,
            reviewBody: d.verdict,
            rating,
            tool: {
              name: tool,
              url: d.tool.url,
              category: d.tool.category,
              image: d.tool.logo,
            },
            price: d.pricing.startingAt,
            authors: authors.map((a) =>
              "slug" in a
                ? personRefJsonLd(a)
                : { "@type": "Person", name: a.name, jobTitle: a.title },
            ),
            datePublished: new Date(d.date).toISOString().slice(0, 10),
            dateModified: revised.toISOString().slice(0, 10),
          }),
        ),
        jsonLd(
          breadcrumbJsonLd([
            { name: "pipe0", url: "/" },
            { name: "Reviews", url: "/reviews" },
            { name: `${tool} review`, url: page.url },
          ]),
        ),
        ...(d.faq.length > 0 ? [jsonLd(faqJsonLd(d.faq))] : []),
      ],
    };
  },
  component: Review,
});

function Review() {
  const { review } = Route.useLoaderData();
  const d = review.data;
  const tool = d.tool.name;

  return (
    <>
      {d.draft && (
        <p className="bg-amber-50 px-6 py-2.5 text-center text-[14px] text-amber-900">
          Draft: visible in development only.
        </p>
      )}
      <ReviewHero
        art={
          d.art ? (
            <Image
              src={d.art}
              alt=""
              width={780}
              height={400}
              priority
              className="h-auto w-[340px] max-w-full mix-blend-multiply"
            />
          ) : (
            <ToolLogo
              name={tool}
              logo={d.tool.logo}
              size={72}
              className="rounded-2xl"
            />
          )
        }
        title={`${tool} review.`}
        summary={d.description ?? d.verdict}
        tool={{ name: d.tool.name, url: d.tool.url }}
        author={d.authors
          .map((a) => getAuthor(a.name))
          .find((a) => a !== undefined)}
        revised={lastRevised(review)}
        url={`${getBaseUrl()}${review.url}`}
      />

      {/* ===== Rating ===== */}
      <Band>
        <Ratings
          tool={tool}
          overall={overallScore(d.scores)}
          criteria={CRITERIA.map((c) => ({
            label: c.label,
            score: d.scores[c.key].score,
            why: d.scores[c.key].why,
          }))}
        />
      </Band>

      {/* ===== The review's text: its sections, passages and tables ===== */}
      {content.useContent(review.path)}

      {/* ===== Who it is for ===== */}
      <Band>
        <SectionHead align="start" title={`Who ${tool} is for.`} />
        <Fit good={d.bestFor} poor={d.skipIf} />
      </Band>

      {/* ===== Questions ===== */}
      {d.faq.length > 0 && (
        <Band>
          <SectionHead title="Common questions." />
          <Questions
            items={d.faq.map((item) =>
              // The question about us is answered at length on its own page.
              d.compare && item.q.includes("pipe0")
                ? {
                    ...item,
                    link: {
                      href: d.compare,
                      label: `Compare pipe0 and ${tool}`,
                    },
                  }
                : item,
            )}
          />
        </Band>
      )}

      {d.sources.length > 0 && (
        <Sources
          items={d.sources.map((source) => ({
            label: source.title,
            href: source.url,
          }))}
          checked={formatDate(d.sourcesChecked ?? lastRevised(review))}
        />
      )}
      <Disclosure>{disclosureFor(review)}</Disclosure>
    </>
  );
}
