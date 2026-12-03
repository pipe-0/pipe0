import { createFileRoute } from "@tanstack/react-router";
import { Band, SectionHead, pad } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { ProductAd } from "@/components/blog/blog-cta";
import { Questions } from "@/components/features/compare/questions";
import { PostScreenshot } from "@/components/features/tools/post-screenshot";
import {
  faqJsonLd,
  jsonLd,
  webApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { toolImage, toolPages, toolPath } from "@/lib/tools/pages";

const tool = toolPages.find((t) => t.slug === "tweet-screenshot-generator")!;

const faqs = [
  {
    q: "Is the tweet screenshot generator free?",
    a: "Yes. There is no sign-up and no limit beyond a few dozen posts a minute. The image carries a small pipe0.com in the card's corner and nothing across the post.",
  },
  {
    q: "Does X have a built-in way to screenshot a post?",
    a: "Partly. Since November 2026 the X app on Android has a Screenshot button in a post's share menu. It makes a plain image with X's watermark. The iOS app and x.com do not have it.",
  },
  {
    q: "Does it work with quoted posts?",
    a: "Yes. The quoted post appears inside the card with its author, text and images, the way X shows it.",
  },
  {
    q: "Can I make an image of a private or deleted post?",
    a: "No. Only public posts load. Posts from protected accounts, deleted posts and age-restricted posts return an error.",
  },
  {
    q: "What size is the image?",
    a: "A PNG 1,456 pixels wide, twice the size it has on screen, so it stays sharp on high-density displays and when you post it to LinkedIn or Slack. Its height follows the post.",
  },
  {
    q: "Do you store the posts I paste?",
    a: "No. The post is fetched when you paste the link and cached for five minutes, so a second request is fast. The image is drawn in your browser and never uploaded.",
  },
];

export const Route = createFileRoute("/_landing/tools/tweet-screenshot-generator")({
  // ?url= opens the page on that post, for links and bookmarklets.
  validateSearch: (search: Record<string, unknown>): { url?: string } =>
    typeof search.url === "string" ? { url: search.url } : {},
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle: "Free tweet screenshot generator for X posts | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      image: toolImage(tool.slug),
      keywords: [
        "free tweet screenshot generator",
        "tweet screenshot generator",
        "tweet to image",
        "x post screenshot",
        "screenshot a tweet",
        "tweet screenshot",
        "twitter screenshot generator",
      ].join(","),
    }),
    scripts: [
      jsonLd(
        webApplicationJsonLd({
          name: tool.title,
          description: tool.description,
          path: toolPath(tool.slug),
          category: "MultimediaApplication",
        }),
      ),
      jsonLd(faqJsonLd(faqs)),
    ],
  }),
  component: TweetScreenshotGeneratorPage,
});

function TweetScreenshotGeneratorPage() {
  const { url } = Route.useSearch();
  return (
    <>
      <PageHero
        plain
        title="Free tweet screenshot generator."
        lede="Paste a link to a post on X. You get a clean image of it on a gradient, with the quoted post and the counts, ready to download."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <PostScreenshot platform="x" initialUrl={url} />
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
