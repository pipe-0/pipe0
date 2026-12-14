import { AskAiButton } from "@/components/ai/ask-ai-button";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer } from "@/components/footer";
import { Band } from "@/components/grid";
import { Header } from "@/components/header";
import { cn } from "@/lib/utils";
import {
  createFileRoute,
  Outlet,
  useMatchRoute,
} from "@tanstack/react-router";

/**
 * The frame every marketing page lives in: the grid header, the page's bands,
 * the footer inside the frame, and the Ask AI button bounded to the frame
 * width. Pages only supply their bands.
 *
 * The homepage is the first page without the line grid (grid.tsx, "Paper"):
 * its ground is the tinted paper, and its footer is a card on it that also
 * closes the page. The other pages follow once that language is settled.
 */
export const Route = createFileRoute("/_landing")({
  component: LandingLayout,
});

function LandingLayout() {
  const onPaper = Boolean(useMatchRoute()({ to: "/" }));
  return (
    <div
      className={cn(
        "landing relative min-h-screen overflow-x-clip",
        onPaper ? "bg-[var(--paper)]" : "bg-background",
      )}
    >
      <Header />
      <Outlet />
      {onPaper ? (
        <Footer paper />
      ) : (
        /* Muted ground outside the rails; the footer draws its own white
           panel and muted copyright row inside them. */
        <Band tone="muted" className="border-b-0">
          <Footer />
        </Band>
      )}
      <AskAiButton bound="1320px" variant="overlay" />
      <CookieBanner />
    </div>
  );
}
