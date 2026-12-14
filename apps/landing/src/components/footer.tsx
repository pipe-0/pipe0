import { Image } from "@/components/image";
import { LogoRaw } from "@/components/logo";
import { getRouteApi } from "@tanstack/react-router";
import { comparePages } from "@/lib/compare/pages";
import { toolPages, toolPath } from "@/lib/tools/pages";
import { appInfo } from "@/lib/const";
import { GridCtas, frameBox, paperCard, type } from "@/components/grid";
import { cn } from "@/lib/utils";
import { Linkedin } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

type FooterLink = {
  label: string;
  href: string;
  nofollow?: boolean;
  /** A small square logo set to the left of the label: the other tool's,
   *  on a link to a comparison page, or a free tool's icon. */
  logo?: string;
};

type FooterGroup = {
  heading: string;
  links: FooterLink[];
};

// Reviews, A to Z. The footer lists the first ten and links to the index.
const REVIEW_LINK_LIMIT = 10;

const siteFrame = getRouteApi("__root__");

function reviewGroup(reviews: { name: string; url: string; logo?: string }[]): FooterGroup[] {
  if (reviews.length === 0) return [];
  return [
    {
      heading: "Tool reviews",
      links: [
        ...reviews.slice(0, REVIEW_LINK_LIMIT).map((r) => ({
          label: `${r.name} review`,
          href: r.url,
          logo: r.logo,
        })),
        { label: "All tool reviews", href: "/reviews" },
      ],
    },
  ];
}

/* Columns hold stacked groups (Ferndesk pattern): tall lists sit at the
   edges, short groups stack in the middle so column heights stay level. */
const footerColumns = (
  reviews: { name: string; url: string; logo?: string }[],
): FooterGroup[][] => [
  [
    {
      heading: "Developers",
      links: [
        { label: "Documentation", href: "/docs" },
        { label: "API reference", href: "/docs/api" },
        { label: "Pipe Catalog", href: "/docs/pipe-catalog" },
        { label: "Search Catalog", href: "/docs/search-catalog" },
        { label: "MCP server", href: "/docs/sdks/mcp" },
        { label: "TypeScript SDK", href: "/docs/sdks/typescript-client" },
      ],
    },
    // Up to 11 links: stacked under the shortest group to keep columns level.
    ...reviewGroup(reviews),
  ],
  [
    {
      heading: "Products",
      links: [
        { label: "GTM Teams", href: "/" },
        { label: "GTM data for agents", href: "/mcp" },
        { label: "Enrichment & search API", href: "/enrichment-api" },
        { label: "pipe0 Sheets", href: "/docs/sheets" },
        { label: "Slack integration", href: "/integrations/slack" },
        {
          label: "Google Workspace integration",
          href: "/integrations/google-workspace",
        },
        { label: "Pricing", href: "/pricing" },
        { label: "Sign up", href: appInfo.links.signupUrl, nofollow: true },
        { label: "Login", href: appInfo.links.loginUrl, nofollow: true },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "Blog", href: "/blog" },
        { label: "About", href: "/resources/legal/imprint" },
        { label: "Support", href: "/support" },
        { label: "AI instructions", href: "/ai-instructions" },
        { label: "Contact", href: `mailto:${appInfo.emails.support}` },
      ],
    },
    {
      heading: "Free tools",
      links: toolPages.map((tool) => ({
        label: tool.name,
        href: toolPath(tool.slug),
        logo: tool.icon,
      })),
    },
  ],
  [
    {
      heading: "Compare",
      links: [
        ...comparePages.map((page) => ({
          label: `pipe0 vs ${page.competitor}`,
          href: `/compare/${page.slug}`,
          logo: page.logo,
        })),
        {
          label: "Best waterfall enrichment tools",
          href: "/blog/best-waterfall-enrichment-tools",
        },
        { label: "Does Clay have an API?", href: "/blog/clay-api" },
        {
          label: "Best MCP servers for GTM",
          href: "/blog/best-mcp-servers-gtm",
        },
        {
          label: "Enrichment for Claude Code",
          href: "/blog/data-enrichment-claude-code",
        },
      ],
    },
    {
      // Sections that get one link to their index, not a list of their
      // pages: plain text, no logos.
      heading: "More",
      links: [{ label: "Alternatives", href: "/alternatives" }],
    },
    {
      heading: "Legal",
      links: [
        { label: "Privacy", href: "/resources/legal/privacy-policy" },
        { label: "Terms", href: "/resources/legal/terms-of-service" },
        { label: "Privacy request", href: "/privacy-request" },
      ],
    },
  ],
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="currentColor"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="currentColor"
    >
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  );
}

const socialLinks = [
  {
    label: "GitHub",
    href: appInfo.links.github,
    icon: <GitHubIcon className="size-4 text-[#181717]" />,
  },
  {
    label: "Discord",
    href: appInfo.links.discord,
    icon: <DiscordIcon className="size-4 text-[#5865F2]" />,
  },
  {
    label: "LinkedIn",
    href: appInfo.links.linkedin,
    icon: <Linkedin className="size-4 text-[#0A66C2]" />,
  },
];

function FooterAnchor({
  link,
  children,
}: {
  link: FooterLink;
  children: ReactNode;
}) {
  const isExternal =
    link.href.startsWith("http") || link.href.startsWith("mailto:");
  const className =
    "text-sm text-muted-foreground transition-colors hover:text-foreground";
  if (isExternal) {
    return (
      <a
        href={link.href}
        rel={link.nofollow ? "nofollow noreferrer" : "noreferrer"}
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      to={link.href}
      rel={link.nofollow ? "nofollow" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

export function Footer({
  paper,
}: {
  /** On a page without rails (the homepage): the footer is one white card
   *  on the paper, and it is also the page's close. It opens with the
   *  closing line, what pipe0 is in a sentence, and the two ways in; the
   *  links follow; the name, very large and very faint, runs off its foot.
   *  Elsewhere the page's own closing band does that job, above the
   *  footer. */
  paper?: boolean;
}) {
  const { reviews, year } = siteFrame.useLoaderData();
  return (
    /* Sits inside the landing frame (LandingShell) on a muted band: the link
       grid is one white panel; the copyright row below it is muted and its
       rule runs the full width of the frame. */
    <footer className={cn("landing", paper && cn(frameBox, "pb-4 sm:pb-6"))}>
      <div className={cn(paper && cn(paperCard, "relative overflow-hidden"))}>
        {paper && (
          /* Centred, like the claim at the top of the page: the page
             ends the way it began. */
          <div className="px-6 pb-10 pt-14 sm:px-10 sm:pb-16 sm:pt-24 sm:text-center">
            <h2 className={cn("max-w-[16em] sm:mx-auto", type.display)}>
              Give your GTM team its AI moment.
            </h2>
            <p
              className={cn(
                "mt-4 max-w-[52ch] text-pretty sm:mx-auto sm:mt-5 sm:text-balance",
                type.displayLede,
              )}
            >
              pipe0 finds and enriches people and companies across 50+ data
              providers: in a table, through an API, or from your agent.
            </p>
            <GridCtas className="mt-8 sm:justify-center" />
          </div>
        )}
        <div
          className={cn(
            "grid grid-cols-2 gap-x-6 gap-y-10 px-6 pb-14 pt-14 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr_1.1fr] md:gap-x-8",
            !paper && "bg-background lg:px-12",
          )}
        >
          {/* Brand */}
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <Link to="/" className="inline-flex">
              <LogoRaw />
            </Link>
            {!paper && (
              <p className="max-w-[240px] text-sm leading-relaxed text-muted-foreground">
                Give your GTM team its AI moment.
              </p>
            )}
            <ul className="mt-1 space-y-2.5">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {social.icon}
                    {social.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${appInfo.emails.support}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {appInfo.emails.support}
                </a>
              </li>
            </ul>
          </div>

          {/* Link columns, each a stack of groups */}
          {footerColumns(reviews).map((groups) => (
            <div key={groups[0].heading} className="flex flex-col gap-10">
              {groups.map((group) => (
                <div key={group.heading}>
                  <h2 className="mb-4 text-[14px] font-semibold text-foreground">
                    {group.heading}
                  </h2>
                  <ul className="space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <FooterAnchor link={link}>
                          {link.logo ? (
                            <span className="inline-flex items-center gap-2">
                              <Image
                                src={link.logo}
                                alt=""
                                width={32}
                                height={32}
                                className="size-4 shrink-0 rounded-[3px] object-contain"
                              />
                              {link.label}
                            </span>
                          ) : (
                            link.label
                          )}
                        </FooterAnchor>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div
          className={cn(
            "relative z-10 flex flex-col gap-2 px-6 py-6 text-[14px] text-muted-foreground sm:flex-row sm:justify-between sm:px-10",
            !paper && "border-t border-[var(--rule)] bg-[var(--well)] lg:px-12",
          )}
        >
          <span>
            © {year} {appInfo.productName}. All rights reserved. Other
            trademarks belong to their owners.
          </span>
          <span>Built quietly.</span>
        </div>
        {/* The name, as large as the card is wide, fading out downward and
            cut off by the card's foot. */}
        {paper && (
          <div
            aria-hidden
            className="pointer-events-none select-none overflow-hidden text-center"
          >
            {/* It has faded to nothing where the card cuts it, so the cut
                is not seen. Nudged left by the room the tight tracking
                leaves after the last letter. */}
            <span className="-mb-[0.17em] block -translate-x-[0.03em] bg-gradient-to-b from-[hsl(236_60%_55%/0.15)] from-25% to-[hsl(236_60%_55%/0)] to-[82%] bg-clip-text text-[clamp(110px,26vw,380px)] font-medium leading-[0.86] tracking-[-0.065em] text-transparent">
              pipe0
            </span>
          </div>
        )}
      </div>
    </footer>
  );
}
