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

const tool = toolPages.find(
  (t) => t.slug === "linkedin-post-screenshot-generator",
)!;

const faqs = [
  {
    q: "Is the LinkedIn post screenshot generator free?",
    a: "Yes. There is no sign-up and no limit beyond a few dozen posts a minute. The image carries a small pipe0.com in the card's corner and nothing across the post.",
  },
  {
    q: "Which LinkedIn posts can I turn into an image?",
    a: "Public posts: those shared with anyone, by a person or by a company page. Posts shared with connections only and posts inside groups do not load.",
  },
  {
    q: "Why does the image show no repost count?",
    a: "LinkedIn shows how often a post was reposted only to members who are signed in. The image shows the reactions and comments that are public.",
  },
  {
    q: "Which link do I paste?",
    a: "Open the ··· menu at the top right of the post and choose Copy link to post. That gives a short lnkd.in link, which works. So does the whole code from Embed this post in the same menu, and the post's address from your browser (linkedin.com/posts/... or linkedin.com/feed/update/...).",
  },
  {
    q: "What size is the image?",
    a: "A PNG 1,456 pixels wide, twice the size it has on screen, so it stays sharp on high-density displays and when you post it to X or Slack. Its height follows the post.",
  },
  {
    q: "Do you store the posts I paste?",
    a: "No. The post is fetched when you paste the link and cached for five minutes, so a second request is fast. The image is drawn in your browser and never uploaded.",
  },
];

export const Route = createFileRoute(
  "/_landing/tools/linkedin-post-screenshot-generator",
)({
  // ?url= opens the page on that post, for links and bookmarklets.
  validateSearch: (search: Record<string, unknown>): { url?: string } =>
    typeof search.url === "string" ? { url: search.url } : {},
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle: "Free LinkedIn post screenshot generator | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      image: toolImage(tool.slug),
      keywords: [
        "free linkedin post screenshot generator",
        "linkedin post screenshot",
        "linkedin post to image",
        "screenshot a linkedin post",
        "linkedin post image generator",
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
  component: LinkedInPostScreenshotGeneratorPage,
});

function LinkedInPostScreenshotGeneratorPage() {
  const { url } = Route.useSearch();
  return (
    <>
      <PageHero
        plain
        title="Free LinkedIn post screenshot generator."
        lede="Paste a link to a LinkedIn post. You get a clean image of it on a gradient, with its picture and its counts, ready to download."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <PostScreenshot platform="linkedin" initialUrl={url} />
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
