import type { ComponentProps } from "react";
import {
  FirstAnswer,
  Loop,
  Sieves,
  Vessels,
  Weight,
  type Shown,
} from "@/components/features/compare/agent-stages";
import type { Competitor } from "@/lib/compare/pages";
import {
  Sealed,
  Stations,
  Stored,
} from "@/components/features/compare/figures";
import {
  Bars,
  Checks,
  Clean,
  Columns,
  Detect,
  Embedded,
  Index,
  OneSource,
  People,
  Pipeline,
  Query,
  Reputation,
  Share,
  Tradeoff,
} from "@/components/features/review/figures";
import { findings } from "@/components/features/review/findings";
import { Inline } from "@/components/inline";
import {
  Anchor,
  Key,
  Note,
  onPaper,
  Passage,
  Section,
  type Drawn,
} from "@/components/features/review/passage";
import {
  Ads,
  Breaks,
  Finish,
  Found,
  Growing,
  OneToken,
  Pieces,
  Relay,
  TeamMap,
  Wrong,
} from "@/components/features/review/treg-figures";
import {
  BillSteps,
  Meters,
  RecordRange,
  WhoAnswers,
} from "@/components/features/review/clay-pricing-figures";
import {
  Contract,
  Installed,
  Models,
  Overflows,
  ProxyTool,
  TableTool,
} from "@/components/features/mcp-page/figures";
import { History } from "./tech-history-figures";
import { Agreement, Upkeep } from "./contact-finder-figures";
import { Scrape } from "./scrape-figures";
import { Apart, OneLever, Toll, Unversioned } from "./clay-essay-figures";
import { Roundtrip } from "./crm-figures";
import { Keyword } from "./news-figures";
import {
  Answered,
  GoldenList,
  Hub,
  PushPull,
  Sync,
} from "./gtm-speed-figures";
import { FuzzyMatch, Resolved } from "./reverse-lookup-figures";
import {
  Candidates,
  TwoAddresses,
} from "./lookup-path-figures";
import { Extraction, PassedOn, SharedCache } from "./resell-figures";
import { CountryCoverage } from "@/components/reviews/country-coverage-charts";
import { ListBenchmark } from "@/components/reviews/list-benchmark-charts";
import { TechBenchmark } from "@/components/reviews/tech-benchmark-charts";

/**
 * The parts a page written as an article is drawn with: the reviews
 * (/reviews/<tool>) and the posts set like them (/blog/clay-alternatives).
 * The page's MDX is all its text, as `<Section>`s of `<Passage>`s, notes
 * and tables; a passage names its figure from the list below. How to write
 * one is in this folder's README.md.
 */

/** A comparison page's figure, with the other tool named in the passage's
 *  `data` (`data={{ them: "Deepline" }}`). Clay when it names none. */
const versus = (Figure: (props: Shown) => ReturnType<typeof Loop>) =>
  function Versus({ progress, data }: Drawn & { data?: unknown }) {
    const them = (data as { them?: Competitor } | undefined)?.them ?? "Clay";
    return <Figure progress={progress} them={them} />;
  };

/** The figures a passage can ask for by name. */
export const figures = {
  // Principles, for any review.
  Columns,
  Checks,
  Clean,
  Detect,
  Embedded,
  Index,
  OneSource,
  People,
  Pipeline,
  Query,
  Reputation,
  Tradeoff,
  // Measurements, drawn from the passage's `data`.
  Bars,
  Share,
  // Drawn for the Treg review.
  Ads,
  Breaks,
  Finish,
  Found,
  Growing,
  OneToken,
  Pieces,
  Relay,
  TeamMap,
  Wrong,
  // Drawn for the Clay pricing post: how the bill is built.
  BillSteps,
  Meters,
  RecordRange,
  WhoAnswers,
  // Drawn for the BuiltWith API post.
  History,
  // Drawn for the reverse email lookup post.
  FuzzyMatch,
  Resolved,
  // Drawn for the posts on contact data from a LinkedIn profile.
  Agreement,
  // Drawn for the posts on looking up contact data from a name, a work
  // email, any email and a LinkedIn profile.
  Candidates,
  TwoAddresses,
  // Drawn for the post on LinkedIn data for agents.
  Upkeep,
  // Drawn for the LinkedIn data reviews and post: a page read into a
  // record, the employer's domain left open unless a second source joins.
  Scrape,
  // Drawn for the essay on Clay.
  Apart,
  OneLever,
  Toll,
  Unversioned,
  // Drawn for the post on enriching HubSpot.
  Roundtrip,
  // Drawn for the post on company news APIs.
  Keyword,
  // Drawn for the post on what makes GTM teams faster.
  Answered,
  GoldenList,
  Hub,
  PushPull,
  Sync,
  // Drawn for the post on reselling pipe0 data.
  Extraction,
  PassedOn,
  SharedCache,
  // From the comparison pages: the other tool's mark in a corner.
  FirstAnswer: versus(FirstAnswer),
  Loop: versus(Loop),
  Sealed: versus(Sealed),
  Stations: versus(Stations),
  Stored: versus(Stored),
  Vessels: versus(Vessels),
  Weight: versus(Weight),
  // Two of them without the marks, for a post that explains a waterfall:
  // the order decides the answer, and overlapping providers add nothing.
  Order: ({ progress }: Drawn) => <FirstAnswer progress={progress} />,
  Sieves: ({ progress }: Drawn) => <Sieves progress={progress} />,
  // From the product pages (/mcp). They bring their own sheet and play
  // themselves.
  Contract: onPaper(() => <Contract />, 24),
  Installed: onPaper(Installed, 20),
  Models: onPaper(Models, 20),
  Overflows: onPaper(Overflows, 20),
  ProxyTool: onPaper(ProxyTool, 16),
  TableTool: onPaper(TableTool, 16),
};

/** What such a page's MDX is drawn with. */
export const articleParts = {
  Section,
  Note,
  Passage: ({
    figure,
    ...passage
  }: Omit<ComponentProps<typeof Passage>, "figure"> & {
    figure: keyof typeof figures;
  }) => {
    const Figure = figures[figure];
    if (!Figure)
      throw new Error(`A passage asks for an unknown figure: ${figure}`);
    return <Passage {...passage} figure={Figure} />;
  },
  strong: Key,
  a: Anchor,
  // A picture in the line, written `:square-icon:` in the text.
  Inline,
  ...findings,
  ListBenchmark,
  TechBenchmark,
  CountryCoverage,
};
