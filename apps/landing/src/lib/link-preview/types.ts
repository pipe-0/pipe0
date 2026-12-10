/**
 * What a page tells the apps that unfurl its link: its Open Graph tags, its
 * X card tags, and the plain HTML every app falls back on. The three are
 * kept apart, as the page has them, because each app reads them in an order
 * of its own (surfaces.ts).
 */
export type PageTags = {
  /** The address the page answered at, after redirects. */
  url: string;
  og: {
    title?: string;
    description?: string;
    /** Absolute, like every address here. */
    image?: string;
    /** The size the page claims for its image. */
    imageWidth?: number;
    imageHeight?: number;
    siteName?: string;
    type?: string;
  };
  twitter: {
    card?: string;
    title?: string;
    description?: string;
    image?: string;
  };
  html: {
    title?: string;
    description?: string;
    icon?: string;
    themeColor?: string;
  };
  /** What the image's host says about the file, when it answers. */
  image?: { type?: string; bytes?: number };
};

/** Why a page could not be read. */
export type ReadError =
  | "invalid"
  /** An address on the visitor's own machine or network. */
  | "local"
  | "not_found"
  | "not_a_page"
  | "blocked"
  | "unavailable"
  | "rate_limited";
