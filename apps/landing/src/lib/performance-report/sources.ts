import type { Upload } from "./files";
import { exampleDays, readSearchConsole, searchConsoleReport } from "./search-console";
import type { Report, Source } from "./types";

/**
 * What the page needs to know about each source of reports: how it is named
 * and marked in the image, what to ask the visitor for, and how to read what
 * they hand over.
 */
export type SourceSpec = {
  name: string;
  /** The product's icon, drawn first in the card's header. */
  icon: string;
  /** Its name in the lettering the product itself uses, drawn after the icon.
   *  `ratio` is the file's width over its height. */
  wordmark: { url: string; ratio: number };
  upload: {
    /** The upload's name above it. */
    label: string;
    /** Where in the product to get the file. */
    help: string;
    /** What to say when a file has no report in it. */
    missing: string;
  };
  /** The field for whose numbers these are. */
  subject: { label: string; placeholder: string };
  /** The metrics drawn as lines before the visitor chooses. */
  shown: string[];
  /** The report in an upload, or nothing if there is none in it. */
  read: (upload: Upload) => Report | undefined;
  /** Shown before anything is uploaded, so the page opens on a finished image. */
  example: Report;
};

export const sources: Record<Source, SourceSpec> = {
  "search-console": {
    name: "Google Search Console",
    icon: "/media/website/logos/google-search-console.png",
    wordmark: {
      url: "/media/website/logos/google-search-console-wordmark.svg",
      ratio: 224 / 24,
    },
    upload: {
      label: "Export from Search Console",
      help: "In Search Console, open Performance, click Export and choose Download CSV. Upload the zip you get, or only Chart.csv from inside it. You can also drop it here.",
      missing:
        "There are no daily numbers in that file. Upload the whole zip, or Chart.csv from inside it.",
    },
    subject: { label: "Site", placeholder: "example.com" },
    shown: ["clicks", "impressions"],
    read: readSearchConsole,
    example: searchConsoleReport(exampleDays(), "example.com"),
  },
};
