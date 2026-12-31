import { useHydrated, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { FeedPost } from "./post-feed";

/*
 * Searching the blog index. The query lives in the address (/blog?q=clay),
 * so Back from a post returns to the results and a search can be linked.
 */

export type IndexPost = FeedPost & {
  /** Slug, section, tags and the questions it answers: searched, not shown. */
  keywords: string;
};

export type BlogSearch = { q?: string };

/** `validateSearch` of the routes that show the index. */
export function validateBlogSearch(
  search: Record<string, unknown>,
): BlogSearch {
  // The router reads ?q=2026 as a number.
  const q = search.q;
  return (typeof q === "string" || typeof q === "number") && q !== ""
    ? { q: String(q) }
    : {};
}

/** Lower case, accents dropped, punctuation as spaces: "catch-all" and
 *  "Catch all" are the same search. */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** The posts that have every word of the query, those with all of them in
 *  the title first. Within each, the index's own order. */
export function searchPosts(posts: IndexPost[], query: string): IndexPost[] {
  const words = plain(query).split(" ").filter(Boolean);
  const hasAll = (text: string) => words.every((word) => text.includes(word));
  const found = posts.flatMap((post) => {
    const title = plain(post.title);
    const all = `${title} ${plain(`${post.excerpt ?? ""} ${post.keywords}`)}`;
    return hasAll(all) ? [{ post, inTitle: hasAll(title) }] : [];
  });
  return [
    ...found.filter((hit) => hit.inTitle),
    ...found.filter((hit) => !hit.inTitle),
  ].map((hit) => hit.post);
}

/**
 * The query, kept in step with the address. The page is prerendered without
 * one, so a page opened at ?q= takes it over once it has hydrated.
 */
export function useBlogQuery() {
  const { q = "" } = useSearch({ strict: false }) as BlogSearch;
  const navigate = useNavigate();
  const live = useHydrated();
  const initial = live ? q : "";
  const [query, setQuery] = useState(initial);
  /** The query the address was last known to hold. */
  const held = useRef(initial);
  // The address changed by itself: hydration, Back, a link.
  useEffect(() => {
    if (!live || q === held.current) return;
    held.current = q;
    setQuery(q);
  }, [live, q]);
  useEffect(() => {
    if (!live || query === held.current) return;
    // Typing is not worth a history entry, nor one address per letter.
    const wait = setTimeout(() => {
      held.current = query;
      void navigate({
        to: ".",
        search: query ? { q: query } : {},
        replace: true,
        resetScroll: false,
      });
    }, 250);
    return () => clearTimeout(wait);
  }, [live, navigate, query]);
  return [query, setQuery] as const;
}
