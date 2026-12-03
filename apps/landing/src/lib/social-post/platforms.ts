import type { Platform, SocialPost } from "./types";

/**
 * What the browser needs to know about each platform: how to read a post's
 * id from a pasted link, and the mark drawn in the card's corner. The server
 * half is the fetcher in posts.server.ts.
 */
export type PlatformSpec = {
  name: string;
  /** The post id in a pasted link, or undefined if it is not one. */
  parseUrl: (input: string) => string | undefined;
  /** The link input's placeholder: what a link to a post looks like. */
  placeholder: string;
  /** Under the input: where on the platform to get the link. */
  help: string;
  /** A one-colour logo as an SVG path on a square view box. */
  logo: { path: string; viewBox: number; color: string };
  /** The colour of links, mentions and hashtags in the text. */
  link: string;
  /** "compact" writes 13K, "full" writes 13,214. */
  counts: "compact" | "full";
  /** The word after the view count in the meta line. */
  views: { one: string; other: string };
  /** Shown before anything is pasted, so the page opens on a finished image. */
  example: SocialPost;
};

/** A post's id ("share:123") in anything LinkedIn hands out for it: the
 *  /posts/…-share-123-… page, a /feed/update/urn:li:activity:123 link, or
 *  the whole "Embed this post" code, encoded or not. The server reads it
 *  from where a lnkd.in short link redirects to. */
export function linkedInPostId(text: string) {
  const match = /(activity|ugcPost|share)(?::|%3A|-)(\d{15,25})/i.exec(text);
  return match ? `${match[1]}:${match[2]}` : undefined;
}

/** "Copy link to post" gives a short link, lnkd.in/p/<code>. */
const LINKEDIN_SHORT = /lnkd\.in\/p\/([\w-]{4,20})/i;

const X_STATUS =
  /(?:^|\/\/|\.)(?:x|twitter|fxtwitter|vxtwitter|fixupx|fixvx)\.com\/(?:[^/?#]+|i(?:\/web)?)\/status(?:es)?\/(\d{1,25})/i;

export const platforms: Record<Platform, PlatformSpec> = {
  x: {
    name: "X",
    placeholder: "https://x.com/jack/status/20",
    help: "On the post, open Share and choose Copy link.",
    parseUrl: (input) => {
      const text = input.trim();
      if (/^\d{5,25}$/.test(text)) return text;
      return X_STATUS.exec(text)?.[1];
    },
    logo: {
      viewBox: 24,
      color: "#0f1419",
      path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    },
    link: "#1d9bf0",
    counts: "compact",
    views: { one: "View", other: "Views" },
    // The first post on Twitter. Counts as of 2026-12-03.
    example: {
      platform: "x",
      id: "20",
      url: "https://x.com/jack/status/20",
      author: {
        name: "jack",
        handle: "jack",
        subtitle: "@jack",
        avatarUrl:
          "https://pbs.twimg.com/profile_images/1661201415899951105/azNjKOSH_400x400.jpg",
        avatarShape: "circle",
        verified: "blue",
        affiliateBadgeUrl:
          "https://pbs.twimg.com/profile_images/1285655593592791040/HtwPZgej_bigger.jpg",
      },
      text: [{ text: "just setting up my twttr" }],
      createdAt: "2006-03-21T20:50:14.000Z",
      media: [],
      stats: [
        { value: 19262, one: "Reply", other: "Replies" },
        { value: 126188, one: "Repost", other: "Reposts" },
        { value: 325115, one: "Like", other: "Likes" },
        { value: 25508, one: "Bookmark", other: "Bookmarks" },
      ],
    },
  },
  linkedin: {
    name: "LinkedIn",
    placeholder: "https://lnkd.in/p/…",
    help: "On the post, open the ··· menu and choose Copy link to post. The code from Embed this post works too.",
    parseUrl: (input) => {
      const text = input.trim();
      const short = LINKEDIN_SHORT.exec(text);
      if (short) return `lnkd:${short[1]}`;
      if (!/linkedin\.com|^urn:li:/i.test(text)) return undefined;
      return linkedInPostId(text);
    },
    logo: {
      viewBox: 24,
      color: "#0a66c2",
      path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    },
    link: "#0a66c2",
    counts: "full",
    views: { one: "Impression", other: "Impressions" },
    // A public company post. Counts as of 2026-12-03.
    example: {
      platform: "linkedin",
      id: "activity:7531408869902909440",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7531408869902909440/",
      author: {
        name: "Microsoft",
        handle: "microsoft",
        subtitle: "29,651,781 followers",
        avatarUrl:
          "https://media.licdn.com/dms/image/v2/D560BAQH32RJQCl3dDQ/company-logo_100_100/B56ZYQ0mrGGoAU-/0/1744038948046/microsoft_logo?e=2147483647&v=beta&t=rr_7_bFRKp6umQxIHErPOZHtR8dMPIYeTjlKFdotJBY",
        avatarShape: "square",
      },
      text: [
        { text: "A love of reading can start with simply having books of your own. But for too many children, especially those furthest from educational opportunity, that isn’t a given. " },
        { text: "Page Ahead Children's Literacy Program", link: true },
        { text: "  helps children build home libraries of their own. Last school year, it put 238,695 books into the hands of 22,561 children at 138 sites across 15 counties in Washington. \n \nMicrosoft and our employees have supported Page Ahead since 1993, with matching gifts that help fund books. Executive Director Susan stepped up to the plate with Cal Raleigh, who has made youth literacy one of his causes.\n\nFor more info: " },
        { text: "https://msft.it/6042xybhY", link: true },
      ],
      createdAt: "2026-11-25T17:30:01.395Z",
      media: [
        {
          kind: "video",
          url: "https://media.licdn.com/dms/image/v2/D4E10AQG4-7sPR5d2Cw/videocover-high/B4EaIO8hj1JAAs-/0/1795547091567?e=2147483647&v=beta&t=9zC4zGwHvPQT8y3y2IfyegAy3lXnMB56Lj1pGWAjt4s",
          width: 0,
          height: 0,
        },
      ],
      stats: [
        { value: 196, one: "Reaction", other: "Reactions" },
        { value: 27, one: "Comment", other: "Comments" },
      ],
    },
  },
};
