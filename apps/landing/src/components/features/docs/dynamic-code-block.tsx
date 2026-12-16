import { useShiki } from "fumadocs-core/highlight/client";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { Fragment, type ReactNode, Suspense } from "react";
import { pipe0CodeTheme } from "@/lib/shiki-theme";
import { cn } from "@/lib/utils";

const shikiComponents = { pre: Pre };

function ShikiHighlight({ code, lang }: { code: string; lang: string }) {
  const rendered = useShiki(code, {
    lang,
    // One theme, the brand palette — the site has no dark mode.
    theme: pipe0CodeTheme,
    components: shikiComponents,
  });
  return <>{rendered}</>;
}

/**
 * Mirrors shiki's output structure (`pre.shiki > code > span.line` separated
 * by newlines) so fumadocs' `.shiki .line` padding applies to the fallback
 * too — otherwise the code paints flush-left and shifts right once
 * highlighting resolves.
 */
function PlainFallback({ code }: { code: string }) {
  return (
    <Pre className="shiki">
      <code>
        {code.split("\n").map((line, i) => (
          <Fragment key={i}>
            {i > 0 && "\n"}
            <span className="line">{line}</span>
          </Fragment>
        ))}
      </code>
    </Pre>
  );
}

export function DynamicCodeBlock({
  code,
  lang,
  className,
  title,
  hint,
  actions,
  pane,
  viewportClassName,
}: {
  code: string;
  lang: string;
  className?: string;
  /** Names the block on a strip above the code, beside the copy button. */
  title?: string;
  /** A sentence beside the title, where the strip has room for one. */
  hint?: ReactNode;
  /** Sits on the title's strip, before the copy button. */
  actions?: ReactNode;
  /**
   * The block is one pane of a framed surface (the catalog's playground), so
   * it brings no frame, corners or margin of its own.
   */
  pane?: boolean;
  /** For the scrolling area that holds the code: its least and most height. */
  viewportClassName?: string;
}) {
  return (
    <CodeBlock
      // The strip takes any node for a title, though it is typed as a string.
      title={
        (hint ? (
          <>
            {title}
            <span className="ml-3 text-[12.5px] font-normal text-muted-foreground max-sm:hidden">
              {hint}
            </span>
          </>
        ) : (
          title
        )) as string
      }
      className={cn(
        pane &&
          "my-0 rounded-none! border-0 shadow-none [&_figcaption]:text-[13px] [&_figcaption]:font-medium [&_figcaption]:text-foreground",
        className,
      )}
      viewportProps={{ className: viewportClassName }}
      Actions={
        actions
          ? ({ className, children }) => (
              <div className={cn("flex items-center gap-1", className)}>
                {actions}
                {children}
              </div>
            )
          : undefined
      }
    >
      <Suspense fallback={<PlainFallback code={code} />}>
        <ShikiHighlight code={code} lang={lang} />
      </Suspense>
    </CodeBlock>
  );
}
