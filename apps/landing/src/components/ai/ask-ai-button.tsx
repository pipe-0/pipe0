import { lazy, Suspense } from "react";
import { useAskAiContext } from "@/components/ai/ask-ai-provider";
import { BuddyAvatar } from "@/components/ai/buddy-avatar";
import { cn } from "@/lib/utils";

// The chat panel (AI SDK, zod, markdown) is fetched on intent rather than with
// the page — see AskAiProvider.
const AISearchPanelRoot = lazy(() =>
  import("@/components/ai/search").then((m) => ({ default: m.AISearchPanelRoot })),
);

/**
 * Floating "Ask AI" button + chat panel.
 *
 * The button is `fixed` (always visible while scrolling) but stays inside the
 * page's content bounds rather than hugging the viewport edge: on screens wider
 * than `bound` it aligns to the right edge of the centered content column; on
 * narrower screens it falls back to a fixed gutter from the viewport edge.
 *
 * `bound` is the max content width to align to (the widest element on the page):
 * - docs  → `var(--fd-layout-width, 97rem)` (the fumadocs layout width)
 * - home  → the hero width (`1750px`)
 * - pricing → the hero width (`96rem`)
 *
 * Render it once inside a layout/page that sits within a fumadocs `RootProvider`.
 */
export function AskAiButton({
  bound = "var(--fd-layout-width, 97rem)",
  variant = "docked",
}: {
  bound?: string;
  /**
   * `docked` (default) docks the chat panel into the fumadocs docs grid.
   * `overlay` renders it as a fixed right-side drawer — use on non-docs pages
   * (e.g. the marketing site) that have no docs grid to dock into.
   */
  variant?: "docked" | "overlay";
}) {
  // Gap from the content edge; `--removed-body-scroll-bar-size` keeps the button
  // from shifting when the panel opens and the page scrollbar is removed.
  const gap = "calc(1.5rem + var(--removed-body-scroll-bar-size, 0px))";

  const { open, setOpen, panelWanted, wantPanel } = useAskAiContext();

  return (
    <>
      {panelWanted && (
        <Suspense fallback={null}>
          <AISearchPanelRoot variant={variant} />
        </Suspense>
      )}
      <button
        data-state={open ? "open" : "closed"}
        onClick={() => setOpen(!open)}
        onPointerEnter={wantPanel}
        onTouchStart={wantPanel}
        onFocus={wantPanel}
        style={{
          insetInlineEnd: `max(${gap}, calc((100vw - ${bound}) / 2 + ${gap}))`,
        }}
        /* A friendly assistant rather than a chat bubble: see BuddyAvatar. */
        className={cn(
          "fixed bottom-6 z-20 transition-[translate,opacity]",
          open && "translate-y-10 opacity-0",
          "group flex h-12 items-center gap-2.5 rounded-full border border-[var(--rule-strong)] bg-background/95 py-1 pl-1 pr-5 text-[15px] font-medium text-foreground shadow-[0_1px_2px_rgba(14,17,23,0.06),0_10px_30px_rgba(28,35,80,0.12)] backdrop-blur transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-[0_1px_2px_rgba(14,17,23,0.06),0_14px_36px_rgba(28,35,80,0.18)]",
        )}
      >
        <BuddyAvatar />
        Ask AI
      </button>
    </>
  );
}
