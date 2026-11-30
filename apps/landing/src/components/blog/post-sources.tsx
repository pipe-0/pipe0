import { formatDate } from "@/components/blog/blog-utils";

export type PostSource = { title: string; url: string; group?: string };

/** `www.clay.com/pricing` → `clay.com`; a path on this site → `pipe0.com`. */
function host(url: string) {
  if (url.startsWith("/")) return "pipe0.com";
  return new URL(url).hostname.replace(/^www\./, "");
}

/**
 * "Sources" — the pages a comparison or pricing post took its facts from,
 * folded by default so the article still ends on its last paragraph. Same
 * hairline row as "In this post". Native `<details>`, so the links stay in
 * the HTML for crawlers while it is closed.
 */
export function PostSources({
  items,
  checked,
}: {
  items: PostSource[];
  checked?: string | Date;
}) {
  if (items.length === 0) return null;

  // Keep the order the post lists them in; a group appears where its first
  // source does.
  const groups = new Map<string, PostSource[]>();
  for (const item of items) {
    const key = item.group ?? "";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return (
    <details className="group mx-auto mt-14 max-w-[680px] border-y border-fd-border py-3">
      <summary className="cursor-pointer list-none text-[13px] font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground [&::-webkit-details-marker]:hidden">
        <span className="mr-1.5 inline-block transition-transform group-open:rotate-90">
          ›
        </span>
        Sources · {items.length}
      </summary>
      <div className="pb-1 pl-5">
        {[...groups].map(([group, sources]) => (
          <div key={group} className="mt-3">
            {group && (
              <p className="text-[13px] font-medium text-fd-muted-foreground">
                {group}
              </p>
            )}
            <ul className="mt-1.5 space-y-1.5 text-[14px] leading-snug">
              {sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    className="text-fd-foreground underline decoration-fd-border underline-offset-[3px] transition-colors hover:text-fd-primary hover:decoration-current"
                  >
                    {source.title}
                  </a>
                  <span className="ml-2 text-[13px] text-fd-muted-foreground">
                    {host(source.url)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {checked && (
          <p className="mt-4 text-[13px] text-fd-muted-foreground">
            Read on {formatDate(checked)}.
          </p>
        )}
      </div>
    </details>
  );
}
