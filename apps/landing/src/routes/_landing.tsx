import { AskAiButton } from "@/components/ai/ask-ai-button";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer, type Close } from "@/components/footer";
import { Header } from "@/components/header";
import {
  createFileRoute,
  Outlet,
  useMatches,
} from "@tanstack/react-router";

/**
 * The sheet every marketing page lies on: the tinted paper, the header,
 * the page's sections, the footer that also closes the page, and the Ask
 * AI button. Pages only supply their sections.
 *
 * A page says how it ends in its route's `staticData.close`: its own
 * closing line, or `false` for none. Left out, the footer closes with the
 * site's line.
 */
export const Route = createFileRoute("/_landing")({
  component: LandingLayout,
});

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** The page opens on the sky (film-hero.tsx `SkyHero`): its header
     *  stands on it in white. */
    sky?: boolean;
    /** Or what it is for the page's loaded data, where the line is the
     *  content's own (a review). */
    close?: Close | ((loaderData: any) => Close);
  }
}

function LandingLayout() {
  const close = useMatches({
    select: (matches) => {
      const page = matches.at(-1);
      const said = page?.staticData.close;
      return typeof said === "function" ? said(page?.loaderData) : said;
    },
  });
  return (
    <div className="landing relative min-h-screen overflow-x-clip bg-[var(--paper)]">
      <Header />
      <Outlet />
      <Footer close={close} />
      <AskAiButton bound="1320px" variant="overlay" />
      <CookieBanner />
    </div>
  );
}
