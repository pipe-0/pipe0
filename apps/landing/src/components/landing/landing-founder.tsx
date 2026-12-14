import { Link } from "@tanstack/react-router";
import { FilmButton } from "@/components/landing/product-film";
import { frameBox, type } from "@/components/grid";
import { cn } from "@/lib/utils";

/**
 * Founder note: who is behind this, and the invitation to test.
 *
 * The note is Florian's own line from his emails to prospects (see the
 * positioning skill's language.md), not a testimonial. The bio facts are the
 * ones the skill approves; don't add funding, headcount or customer counts.
 *
 * It stands straight on the paper, with no card: the line large, like
 * something said, and beside it the person who says it, with a face. After several sections of cards, this is the one that is only a
 * person and a sentence. (Until 2026-12-14 it was two cells, the portrait
 * small, square and grey.) The portrait has a white rim, the white of the
 * cards, and the quotation's apostrophes are the curled ones its marks
 * are.
 */

const AVATAR =
  "https://imagedelivery.net/3B3AWuP94-S3Ro5eEac6JA/9a5da7c5-b8e7-44fb-5070-f2b1c8842e00/catalogpreview";

export function LandingFounder() {
  return (
    <div className={cn(frameBox, "max-sm:px-6")}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-16">
        {/* On a phone the line comes first and the person signs it. */}
        <blockquote
          className={cn("max-w-[23em] text-pretty lg:order-2", type.display)}
        >
          {/* The opening mark hangs in the margin, so the words of every
              line begin on one edge. The first sentence has a line of its
              own: where the ink ends, the line does. */}
          <span className="block">
            <span className="-ml-[0.44em]">&ldquo;</span>Don&rsquo;t trust any
            vendor&rsquo;s find rate.
          </span>{" "}
          <span className="text-muted-foreground">
            Run a real list through pipe0 next to your current tool. If the
            difference isn&rsquo;t obvious, we did something wrong.&rdquo;
          </span>
        </blockquote>

        <div className="mt-10 lg:order-1 lg:mt-1">
          <img
            src={AVATAR}
            alt="Florian Martens"
            width={88}
            height={88}
            loading="lazy"
            className="size-[72px] rounded-full object-cover ring-4 ring-white sm:size-[88px]"
          />
          <p className="mt-5">
            <Link
              to="/authors/$slug"
              params={{ slug: "florian-martens" }}
              className="text-[18px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              Florian Martens
            </Link>
          </p>
          <p className={cn(type.small, "mt-0.5 leading-snug")}>
            Founder · Berlin and San Francisco
          </p>
          <p className={cn("mt-4 max-w-[36ch] text-pretty", type.body)}>
            Built data pipelines at Cloudflare, then joined Cursor as its first
            growth engineering hire and built its GTM data platform.
          </p>
          <div className="mt-6">
            <FilmButton film="intro" where="home-founder">
              Why we built it
            </FilmButton>
          </div>
        </div>
      </div>
    </div>
  );
}
