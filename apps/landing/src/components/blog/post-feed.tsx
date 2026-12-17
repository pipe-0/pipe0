import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Image } from "@/components/image";

/** One card in the feed: the cover, the title and a line of what the post
 *  says. No section and no author, so the picture and the title speak
 *  (Florian, 2026-12-14); the section is the index's own navigation, and
 *  the author is named on the post. */
export type FeedPost = {
  url: string;
  title: string;
  excerpt?: string;
  /** Generated cover as a data URI. */
  cover: string;
  /** Only ever true under the dev server, which lists drafts for review. */
  draft?: boolean;
};

const BATCH = 9;

/**
 * The card grid — a batch at a time, with a Load-more button below. Every
 * card is in the markup from the start and the later ones are only hidden:
 * a crawler does not press the button, and a post it cannot reach by a link
 * stays out of the index.
 */
export function PostFeed({ posts }: { posts: FeedPost[] }) {
  const [visible, setVisible] = useState(BATCH);

  return (
    <>
      <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <PostCard key={post.url} post={post} hidden={index >= visible} />
        ))}
      </div>
      {visible < posts.length && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer",
            )}
            onClick={() => setVisible((v) => v + BATCH)}
          >
            Load more
          </button>
        </div>
      )}
    </>
  );
}

function PostCard({ post, hidden }: { post: FeedPost; hidden: boolean }) {
  return (
    <Link
      to={post.url}
      className={cn("group flex flex-col", hidden && "hidden")}
    >
      <Image
        src={post.cover}
        alt=""
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="aspect-[2/1] w-full rounded-lg object-cover ring-1 ring-fd-foreground/10 transition-opacity group-hover:opacity-90"
      />
      <DraftMark post={post} className="mt-4" />
      <h3 className="font-blog mt-4 text-[19px] font-bold leading-[1.25] tracking-[-0.005em] text-fd-foreground text-pretty transition-colors group-hover:text-fd-primary [div+&]:mt-1.5">
        {post.title}
      </h3>
      {post.excerpt && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-normal text-fd-muted-foreground">
          {post.excerpt}
        </p>
      )}
    </Link>
  );
}

/** A pill above the title of a draft, which only the dev server lists. */
export function DraftMark({
  post,
  className,
}: {
  post: FeedPost;
  className?: string;
}) {
  if (!post.draft) return null;
  return (
    <div className={className}>
      <Badge variant="secondary">Draft</Badge>
    </div>
  );
}
