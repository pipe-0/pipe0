import { categorySlug, lastRevised } from "@/components/blog/blog-utils";
import {
  ORG_ID,
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLd,
  personRefJsonLd,
} from "@/components/seo/json-ld";
import { authorUrl, getAuthor } from "@/lib/authors";
import type { BlogPost as Post } from "@/lib/blog";
import { seo } from "@/lib/seo";
import { getBaseUrl } from "@/lib/utils";

/** Cover when the post has one, otherwise its rendered title card. */
export function postShareImage(page: Post): string {
  return page.data.cover ?? `/og/blog/${page.slug}`;
}

/**
 * A post's <head>: title and description, Open Graph, the markdown twin,
 * and the BlogPosting, breadcrumb and FAQ structured data. The same for
 * every post, however its body is set.
 */
export function postHead(page: Post) {
  const lede = page.data.description ?? page.data.excerpt;
  const authors = page.data.authors ?? [];
  const shareUrl = `${getBaseUrl()}${page.url}`;
  const faq = page.data.faq ?? [];
  return {
    ...seo({
      title: page.data.title,
      description: lede,
      path: page.url,
      canonical: page.data.canonicalUrl,
      ogType: "article",
      image: postShareImage(page),
      og: {
        "article:published_time": page.data.date
          ? new Date(page.data.date).toISOString()
          : undefined,
        "article:modified_time": lastRevised(page).toISOString(),
        "article:author": authors.map((a) => {
          const managed = getAuthor(a.name);
          return managed ? `${getBaseUrl()}${authorUrl(managed)}` : a.name;
        }),
        "article:section": page.data.category,
      },
      // Plain-markdown twin for answer engines and agents.
      alternates: { "text/markdown": `${page.url}.md` },
    }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: page.data.title,
        description: lede,
        ...(page.data.tldr && { abstract: page.data.tldr }),
        articleSection: page.data.category,
        datePublished: page.data.date,
        dateModified: lastRevised(page).toISOString().slice(0, 10),
        url: shareUrl,
        mainEntityOfPage: shareUrl,
        image: `${getBaseUrl()}${postShareImage(page)}`,
        author: authors.length
          ? authors.map((a) => {
              const managed = getAuthor(a.name);
              return managed
                ? personRefJsonLd(managed)
                : { "@type": "Person", name: a.name, jobTitle: a.title };
            })
          : { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
        ...(page.data.tags?.length && { keywords: page.data.tags }),
        inLanguage: "en",
      }),
      jsonLd(
        breadcrumbJsonLd([
          { name: "pipe0", url: "/" },
          { name: "Blog", url: "/blog" },
          ...(page.data.category
            ? [
                {
                  name: page.data.category,
                  url: `/blog/category/${categorySlug(page.data.category)}`,
                },
              ]
            : []),
          { name: page.data.title, url: page.url },
        ]),
      ),
      ...(faq.length > 0 ? [jsonLd(faqJsonLd(faq))] : []),
    ],
  };
}
