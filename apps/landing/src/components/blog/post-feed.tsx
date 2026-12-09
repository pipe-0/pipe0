import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Image } from "@/components/image";
import { AuthorAvatar } from "./author-avatar";

/** One card in the feed. */
export type FeedPost = {
  url: string;
  title: string;
  excerpt?: string;
  /** Generated cover as a data URI. */
  cover: string;
  /** Looked up against the managed author list for the avatar. */
  authorName: string;
  /** "Founder · Apr 8, 2025" */
  authorMeta?: string;
  /** Section label shown above the title. */
  category?: string;
  /** Only ever true under the dev server, which lists drafts for review. */
  draft?: boolean;
};

const BATCH = 9;

/** The card grid — a batch at a time, with a Load-more button below. */
export function PostFeed({ posts }: { posts: FeedPost[] }) {
  const [visible, setVisible] = useState(BATCH);

  return (
    <>
      <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, visible).map((post) => (
          <PostCard key={post.url} post={post} />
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

function PostCard({ post }: { post: FeedPost }) {
  return (
    <Link to={post.url} className="group flex flex-col">
      <Image
        src={post.cover}
        alt=""
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="aspect-[2/1] w-full rounded-lg object-cover ring-1 ring-fd-foreground/10 transition-opacity group-hover:opacity-90"
      />
      <PostLabel post={post} className="mt-4" />
      <h3 className="font-blog mt-1.5 text-[19px] font-bold leading-[1.25] tracking-[-0.005em] text-fd-foreground text-pretty transition-colors group-hover:text-fd-primary">
        {post.title}
      </h3>
      {post.excerpt && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-normal text-fd-muted-foreground">
          {post.excerpt}
        </p>
      )}
      <PostByline post={post} className="mt-3.5" />
    </Link>
  );
}

/** The line above a card's title: its category, and a draft pill when the
 *  dev server lists a draft. */
export function PostLabel({
  post,
  className,
}: {
  post: FeedPost;
  className?: string;
}) {
  if (!post.category && !post.draft) return null;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {post.draft && <Badge variant="secondary">Draft</Badge>}
      {post.category && (
        <span className="text-[13px] font-medium text-fd-primary">
          {post.category}
        </span>
      )}
    </div>
  );
}

/** Two-line author block — name over role, the date tucked after the role. */
export function PostByline({
  post,
  className,
}: {
  post: FeedPost;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <AuthorAvatar name={post.authorName} />
      <div className="flex min-w-0 flex-col">
        <span className="text-[13px] leading-snug font-medium text-fd-foreground">
          {post.authorName}
        </span>
        {post.authorMeta && (
          <span className="truncate text-xs leading-snug text-fd-muted-foreground">
            {post.authorMeta}
          </span>
        )}
      </div>
    </div>
  );
}
