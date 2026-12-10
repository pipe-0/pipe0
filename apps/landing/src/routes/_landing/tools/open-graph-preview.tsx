import { createFileRoute } from "@tanstack/react-router";
import { Band, SectionHead, pad } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { ProductAd } from "@/components/blog/blog-cta";
import { Questions } from "@/components/features/compare/questions";
import { LinkPreview } from "@/components/features/tools/link-preview";
import {
  faqJsonLd,
  jsonLd,
  webApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { toolPages, toolPath } from "@/lib/tools/pages";

const tool = toolPages.find((t) => t.slug === "open-graph-preview")!;

const faqs = [
  {
    q: "Is the Open Graph preview free?",
    a: "Yes. There is no sign-up and no limit beyond a few dozen links a minute.",
  },
  {
    q: "Which apps does it show?",
    a: "X, LinkedIn, Facebook, WhatsApp, iMessage, Telegram, Slack and Discord. Every card is drawn at the size it has in its app and all of them are at one scale, so a thumbnail is as small here as it is there.",
  },
  {
    q: "Which tags do the apps read?",
    a: "og:title, og:description and og:image, and the page's own title and description where those are missing. X reads its twitter: tags first and falls back to the og: ones. iMessage shows the title and the picture and no description. Slack, Discord and Telegram also print og:site_name.",
  },
  {
    q: "What size should an og:image be?",
    a: "1,200 by 630 pixels. That is 1.91:1, the shape Facebook shows without cutting it, and every app here shows it whole. Facebook shows a picture under 600 by 315 as a small square. WhatsApp asks for a file under 600 KB and at least 300 pixels wide, and may show a small preview otherwise. X and LinkedIn take files up to 5 MB, Facebook up to 8 MB.",
  },
  {
    q: "Why is my picture small on X, Telegram or Discord?",
    a: "The three show a thumbnail beside the text unless the page sets twitter:card to summary_large_image. With that tag the picture goes across the card.",
  },
  {
    q: "I changed my tags. Why do the apps still show the old card?",
    a: "Each app keeps its own copy of a page. Facebook reads the page again in its Sharing Debugger and LinkedIn in its Post Inspector. Slack and Discord forget a page after about 30 minutes. On Telegram, send the link to @WebpageBot. This page reads your tags fresh, at most a minute old.",
  },
  {
    q: "Why does it not find the tags I set?",
    a: "The apps read the HTML a server sends and run no scripts, and so does this page. Tags that a page only adds in the browser, as some single-page apps do, are seen by neither.",
  },
  {
    q: "Do you store the links I check?",
    a: "No. The page is fetched when you paste its link and kept for a minute, so a second look is fast. Its picture loads in your browser, straight from the site.",
  },
];

export const Route = createFileRoute("/_landing/tools/open-graph-preview")({
  // ?url= opens the page on that link, for sharing a check with someone.
  validateSearch: (search: Record<string, unknown>): { url?: string } =>
    typeof search.url === "string" ? { url: search.url } : {},
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle: "Free Open Graph preview: your link in 8 apps | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      keywords: [
        "free open graph preview",
        "open graph preview",
        "og image preview",
        "open graph checker",
        "link preview checker",
        "social share preview",
        "twitter card preview",
        "whatsapp link preview",
      ].join(","),
    }),
    scripts: [
      jsonLd(
        webApplicationJsonLd({
          name: tool.title,
          description: tool.description,
          path: toolPath(tool.slug),
          category: "DeveloperApplication",
        }),
      ),
      jsonLd(faqJsonLd(faqs)),
    ],
  }),
  component: OpenGraphPreviewPage,
});

function OpenGraphPreviewPage() {
  const { url } = Route.useSearch();
  return (
    <>
      <PageHero
        plain
        title="Free Open Graph preview."
        lede="Paste a link. You see its card in X, LinkedIn, WhatsApp, Slack and four more apps at once, and where one of them cuts the picture or the title."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <LinkPreview initialUrl={url} />
        </div>
      </Band>

      <Band plain>
        <div className={pad}>
          <ProductAd variant="sky" />
        </div>
      </Band>

      <Band plain>
        <SectionHead title="Frequently asked questions." />
        <Questions items={faqs} />
      </Band>
    </>
  );
}
