import { createFileRoute } from "@tanstack/react-router";
import { Band, SectionHead, pad } from "@/components/grid";
import { PageHero } from "@/components/landing-shell";
import { ProductAd } from "@/components/blog/blog-cta";
import { Questions } from "@/components/features/compare/questions";
import { ReportScreenshot } from "@/components/features/tools/report-screenshot";
import {
  faqJsonLd,
  jsonLd,
  webApplicationJsonLd,
} from "@/components/seo/json-ld";
import { seo } from "@/lib/seo";
import { toolImage, toolPages, toolPath } from "@/lib/tools/pages";

const tool = toolPages.find(
  (t) => t.slug === "google-search-console-screenshot-generator",
)!;

const faqs = [
  {
    q: "Is the Search Console screenshot generator free?",
    a: "Yes. There is no sign-up and no limit. The image carries a small pipe0.com in its corner and nothing across the chart.",
  },
  {
    q: "Where do I get the file?",
    a: "In Google Search Console, open Performance and set the date range you want to show. Click Export in the top right and choose Download CSV. You get a zip. Upload the zip, or only the Chart.csv inside it.",
  },
  {
    q: "Is my search data uploaded anywhere?",
    a: "No. The file is opened and read in your browser, and the image is drawn there too. Nothing from the export is sent to pipe0 or to anyone else.",
  },
  {
    q: "Which numbers does the image show?",
    a: "Total clicks, total impressions, average CTR and average position over the days in the export, and one line per metric you tick. They are worked out the way Search Console does it, so they match the tiles in your account.",
  },
  {
    q: "Can I leave my domain out?",
    a: "Yes. Clear the Site field and the image shows the numbers without a name.",
  },
  {
    q: "Can I get the chart as a video?",
    a: "Yes. Download video gives you six seconds of the chart drawing itself while the totals count up, ending on the finished image. It is an H.264 MP4 at 60 frames a second, 1,512 by 1,050 pixels, the kind of file X and LinkedIn take. It is made in your browser too.",
  },
  {
    q: "What size is the image?",
    a: "A PNG 2,016 by 1,400 pixels, twice the size it has on screen, so it stays sharp when you post it to X or LinkedIn.",
  },
];

export const Route = createFileRoute(
  "/_landing/tools/google-search-console-screenshot-generator",
)({
  head: () => ({
    ...seo({
      title: tool.title,
      documentTitle: "Free Google Search Console screenshot generator | pipe0",
      description: tool.description,
      path: toolPath(tool.slug),
      image: toolImage(tool.slug),
      keywords: [
        "free google search console screenshot generator",
        "google search console screenshot generator",
        "search console screenshot",
        "gsc screenshot",
        "search console chart image",
        "search console chart video",
        "share search console performance",
        "seo traffic screenshot",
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
  component: SearchConsoleScreenshotGeneratorPage,
});

function SearchConsoleScreenshotGeneratorPage() {
  return (
    <>
      <PageHero
        plain
        title="Free Google Search Console screenshot generator."
        lede="Upload the export from your Performance report. You get a clean image of your clicks and impressions, or a video of the chart drawing itself, made in your browser."
        actions={false}
      />

      <Band plain>
        <div className="px-4 pb-16 sm:px-10 lg:px-12">
          <ReportScreenshot source="search-console" />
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
