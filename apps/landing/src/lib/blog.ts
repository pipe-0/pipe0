import {
  CATEGORY_DESCRIPTIONS,
  categoryFromSlug,
  categorySlug,
  lastRevised,
  postCover,
  SHADOWED_POST,
  usedCategories,
  type Category,
} from "@/components/blog/blog-utils";
import type { IndexPost } from "@/components/blog/post-search";
import type { FeedPost } from "@/components/blog/post-feed";
import { getAuthorBySlug } from "@/lib/authors";
import {
  contentPages,
  type ContentPage,
  type Frontmatter,
} from "@/lib/content";

export type BlogPost = ContentPage<Frontmatter<"blog">>;

// Loaders import this module with import(), so these travel in one chunk that
// a page needs only when a client navigation reaches the blog.
const posts: BlogPost[] = contentPages(
  "/blog",
  import.meta.glob<Frontmatter<"blog">>("./**/index.mdx", {
    base: "/src/content/blog",
    query: { collection: "blog", only: "frontmatter" },
    import: "frontmatter",
    eager: true,
  }),
).filter((post) => post.path !== SHADOWED_POST);

const newestFirst = (a: BlogPost, b: BlogPost) =>
  new Date(b.data.date ?? 0).getTime() - new Date(a.data.date ?? 0).getTime();

/** Published posts, newest first. Everything that leaves the site reads
 *  this: the sitemap, RSS, llms.txt, related posts. Never drafts. */
export function sortedPosts(): BlogPost[] {
  return posts.filter((post) => post.data.draft !== true).sort(newestFirst);
}

/** The posts the index, category and author pages list. Under the dev
 *  server drafts are listed too, marked as drafts, for review; a build
 *  lists published posts only, so a draft never reaches pipe0.com. */
function listedPosts(): BlogPost[] {
  return import.meta.env.DEV ? [...posts].sort(newestFirst) : sortedPosts();
}

const SLUG_FILLER = new Set(["the", "and", "for", "with", "how", "what", "from", "your", "use", "using", "are", "not", "into"]);

/** What a post is about, for matching: its tags and the words of its slug. */
function postTerms(post: BlogPost): string[] {
  const tags = (post.data.tags ?? []).map((tag) => `#${tag.toLowerCase()}`);
  const words = post.slug
    .split("-")
    .filter((word) => word.length > 2 && !SLUG_FILLER.has(word));
  return [...new Set([...tags, ...words])];
}

/**
 * Related reading — the posts that share the most with this one, where a term
 * few posts carry ("linkedin", "zerobounce") counts for more than one most
 * carry ("data enrichment"). Section and editors' pick only break ties, then
 * the post written closest in time. Ranking picks first put the same two posts
 * under every post, and the rest were linked from nowhere.
 */
function relatedPosts(current: BlogPost, count: number): BlogPost[] {
  const published = sortedPosts();
  const carriers = new Map<string, number>();
  for (const post of published) {
    for (const term of postTerms(post)) {
      carriers.set(term, (carriers.get(term) ?? 0) + 1);
    }
  }
  const mine = new Set(postTerms(current));
  const score = (post: BlogPost) =>
    postTerms(post)
      .filter((term) => mine.has(term))
      .reduce((sum, term) => sum + 1 / (carriers.get(term) ?? 1), 0) +
    (post.data.category === current.data.category ? 0.01 : 0) +
    (post.data.highlight ? 0.001 : 0);
  const time = (post: BlogPost) => new Date(post.data.date ?? 0).getTime();
  const distance = (post: BlogPost) => Math.abs(time(post) - time(current));
  return published
    .filter((post) => post.url !== current.url)
    .map((post) => ({ post, score: score(post) }))
    .sort((a, b) => b.score - a.score || distance(a.post) - distance(b.post))
    .slice(0, count)
    .map(({ post }) => post);
}

function toFeedPost(post: BlogPost, ratio: number): FeedPost {
  return {
    url: post.url,
    title: post.data.title,
    excerpt: post.data.excerpt,
    cover: postCover(post, ratio),
    draft: post.data.draft === true,
  };
}

/** A post as the index lists it, with the words its search looks through
 *  beyond the title and the excerpt on the card. */
function toIndexPost(post: BlogPost, ratio: number): IndexPost {
  return {
    ...toFeedPost(post, ratio),
    keywords: [
      post.slug,
      post.data.category,
      ...(post.data.tags ?? []),
      ...(post.data.faq ?? []).map(({ q }) => q),
    ].join(" "),
  };
}

function indexView(activeCategory?: Category) {
  const all = listedPosts();
  const filtered = activeCategory
    ? all.filter((post) => post.data.category === activeCategory)
    : all;

  // The hero is the view's freshest editors' pick (falling back to the
  // newest post); everything else flows into the grid, newest first.
  const hero = filtered.find((post) => post.data.highlight) ?? filtered[0];
  const rest = filtered.filter((post) => post !== hero);

  return {
    activeCategory,
    description: activeCategory
      ? CATEGORY_DESCRIPTIONS[activeCategory]
      : undefined,
    path: activeCategory
      ? `/blog/category/${categorySlug(activeCategory)}`
      : "/blog",
    postCount: filtered.length,
    updated: filtered
      .map(lastRevised)
      .sort((a, b) => b.getTime() - a.getTime())[0]
      ?.toISOString(),
    chips: [
      { key: "all", label: "All", count: all.length, href: "/blog" },
      ...usedCategories(all).map((category) => ({
        key: category as string,
        label: category as string,
        count: all.filter((post) => post.data.category === category).length,
        href: `/blog/category/${categorySlug(category)}`,
      })),
    ],
    hero: hero && toIndexPost(hero, 16 / 9),
    feed: rest.map((post) => toIndexPost(post, 2)),
  };
}

export type BlogIndexData = ReturnType<typeof indexView>;

export const blogIndex = () => indexView();

export function blogCategory(slug: string) {
  const category = categoryFromSlug(slug);
  return category && indexView(category);
}

export function blogPost(slug: string) {
  // Drafts 404 like missing pages, except in dev, where they open by URL
  // for review. They stay out of every list either way.
  const post = posts.find(
    (p) => p.slug === slug && (import.meta.env.DEV || p.data.draft !== true),
  );
  return post && { post, related: relatedPosts(post, 2) };
}

export function authorPage(slug: string) {
  const author = getAuthorBySlug(slug);
  if (!author) return undefined;
  const key = author.key.toLowerCase();
  const written = listedPosts().filter((post) =>
    post.data.authors?.some((a) => a.name.trim().toLowerCase() === key),
  );
  return {
    slug: author.slug,
    posts: written.map((post) => toFeedPost(post, 2)),
    newest: written.map((post) => post.data.updated ?? post.data.date),
  };
}
