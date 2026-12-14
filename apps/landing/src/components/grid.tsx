import { createLink } from "@tanstack/react-router";
import CalButton from "@/components/cal-button";
import { appInfo } from "@/lib/const";
import { cn } from "@/lib/utils";
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";

/**
 * The landing page's line grid.
 *
 * The whole page sits in one frame: two rails (the `border-x` of every band)
 * run from the header to the footer, each band closes with a full-bleed rule,
 * and a small cross marks every point where a rule meets a rail. Inside a
 * band, content is laid out in cells that share 1px walls — drawn with the
 * gap-px-over-a-rule-coloured-background trick, so walls never double up and
 * never need per-cell border bookkeeping.
 *
 * Nothing here is rounded. Radius belongs to the product UI shown inside the
 * cells, not to the page around it; that contrast is what makes the product
 * read as the subject.
 */

/** The frame: rails either side from `sm` up; on phones the content runs
 *  edge to edge with section rules only — rails and crosses are clutter at
 *  that width. */
export const frame =
  "relative mx-auto w-full max-w-330 border-[var(--rule)] sm:w-[calc(100%-3rem)] sm:border-x";

/** A full-bleed band: rule below, rails either side, crosses on top. */
export function Band({
  children,
  className,
  inner,
  marks = true,
  marksClassName,
  id,
  tone = "default",
  plain = false,
}: {
  children: ReactNode;
  className?: string;
  /** For pages outside the line grid, such as the free tools: the frame's
   *  width and padding with no rails, no rule below and no crosses. */
  plain?: boolean;
  /** "muted" lays the band, edge to edge, on the well colour. Cells stay
   *  white, so the grid reads as white panels on a muted ground. */
  tone?: "default" | "muted";
  /** Classes for the framed inner box. */
  inner?: string;
  /** Crosses where the band's top edge meets the rails. */
  marks?: boolean;
  /** Classes for both crosses, e.g. to hide them where no rule is drawn. */
  marksClassName?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        // On phones a band of cells is a stack of bordered cards; a rule
        // right under the last card would be a second line doing the same
        // job, so the band drops it there.
        "relative border-b border-[var(--rule)] max-sm:has-[[data-cells]]:border-b-0",
        tone === "muted" && "bg-[var(--well)]",
        plain && "border-b-0",
        className,
      )}
    >
      <div className={cn(frame, plain && "sm:border-transparent", inner)}>
        {marks && !plain && (
          <>
            <Cross className={cn("-left-[6px] -top-[6px]", marksClassName)} />
            <Cross className={cn("-right-[6px] -top-[6px]", marksClassName)} />
          </>
        )}
        {children}
      </div>
    </section>
  );
}

/**
 * A link in text. `quiet` is ink on a faint underline, for a link inside a
 * sentence. `primary` is indigo, for a link that stands on its own.
 */
export const textLink = {
  quiet:
    "text-foreground underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:decoration-current",
  primary:
    "font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary",
} as const;

/**
 * A pill: a word or two on a tint, saying what a thing is. Indigo is for
 * pipe0's own, ink for everything else, and a dashed outline for what a
 * thing is not. `tint` is glossy and in a colour of the thing's own, for a
 * pill beside a tool's mark: set the colour as `--pill` on the element
 * (.pill-glossy in globals.css).
 */
export const pill = {
  tint: "pill-glossy inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[13px] font-medium leading-5",
  ours: "inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary",
  plain:
    "inline-flex items-center gap-1.5 rounded-full bg-foreground/[0.06] px-3 py-1 text-[13px] font-medium text-foreground/80",
  off: "inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--rule-strong)] px-3 py-1 text-[13px] text-muted-foreground",
} as const;

/**
 * A registration cross on whole pixels. 11px box, 1px arms at pixel 5, so the
 * centre pixel sits exactly on a 1px rule when the box is offset by -6px from
 * the padding edge (the rail border and the rule above both sit 1px outside
 * it). No percentages or half-pixel translates — those rendered the arms
 * blurred and a pixel off the rails.
 */
export function Cross({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-cross
      className={cn(
        "pointer-events-none absolute z-20 size-[11px] max-sm:hidden",
        className,
      )}
    >
      <span className="absolute left-[5px] top-0 h-[11px] w-px bg-[var(--mark)]" />
      <span className="absolute left-0 top-[5px] h-px w-[11px] bg-[var(--mark)]" />
    </span>
  );
}

/** Cells that share 1px walls. Children should each be a <Cell>. */
export function Cells({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    /* Desktop: cells share 1px walls. Phones: the same cells become stacked
       rounded cards with breathing room — hairline walls alone don't give
       enough separation on a narrow screen. */
    <div
      data-cells
      className={cn(
        // Most callers add a rule above the cells. On phones the cards
        // carry their own border, so that rule goes too.
        "grid gap-px bg-[var(--rule)] max-sm:gap-3 max-sm:!border-t-0 max-sm:bg-transparent max-sm:px-4 max-sm:pb-6 max-sm:pt-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Cell({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative min-w-0 bg-[var(--cell-bg,var(--background))] max-sm:overflow-hidden max-sm:rounded-[14px] max-sm:border max-sm:border-[var(--rule)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Dot grid for illustration wells — the drafting-paper stage the Blender line
 * drawings stand on. Inline rather than a class in globals.css: the CSS
 * pipeline dropped the equivalent `.landing .dots` rule without a warning.
 */
export const dotsStyle = {
  backgroundColor: "var(--well)",
  backgroundImage: "radial-gradient(#cfd4e6 1px, transparent 1.3px)",
  backgroundSize: "8px 8px",
} as const;

/* Everything pipe0 is compared against is hatched in one grey, as it is in
   the blueprint figures. */
const compared = {
  background:
    "repeating-linear-gradient(135deg, #8a91a8 0 1px, #fff 1px 6px)",
  border: "1px solid #8a91a8",
} as const;

/**
 * Bar fills for comparison charts drawn in HTML, in the manner of the
 * blueprint charts (components/charts/paper-bars.tsx): flat indigo for
 * pipe0, hatching for everything else. Colour on this site means "pipe0" or
 * "you can press this"; a chart that used yellow and coral for the others
 * was louder than its own message. Until 2026-12-01 these were glossy, like
 * the buttons. Inline styles, like `dotsStyle`, so they don't depend on
 * globals.css.
 */
export const barSkin = {
  win: { background: "#3b49e0", border: "1px solid #3b49e0" },
  lose: compared,
  /* Kept as its own key for the charts that mark their weakest row; it is
     the same hatching, and the bar's length says the rest. */
  worst: compared,
  /* The same comparison without the hatching: one quiet grey. Florian does
     not like the hatching (2026-12-10); the free calculator is the first to
     use this, and `lose` is to follow if he says so. */
  flat: {
    background: "var(--rule-strong)",
    border: "1px solid var(--rule-strong)",
  },
} as const;

/**
 * One answer in a comparison of yes and no: a check, a dash, and between
 * the two a wave for "in part". pipe0's own answers are indigo, everybody
 * else's are ink. `small` is the size for a table of many answers; without
 * it the mark is the size the homepage sets beside a kind of tool.
 */
export function Tick({
  state,
  ours,
  small,
}: {
  state: "yes" | "partly" | "no";
  ours?: boolean;
  small?: boolean;
}) {
  if (state === "no")
    return (
      <span
        role="img"
        aria-label="No"
        className={cn(
          "block h-[2px] bg-[var(--rule-strong)]",
          small ? "w-3.5" : "w-5",
        )}
      />
    );
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn(
        small ? "size-5" : "size-7",
        state === "partly"
          ? "text-[var(--mark)]"
          : ours
            ? "text-primary"
            : "text-foreground/70",
      )}
      role="img"
      aria-label={state === "yes" ? "Yes" : "In part"}
    >
      <path
        d={
          state === "yes"
            ? "M5 12.5l4.5 4.5L19 7"
            : "M5 13.5c2.4-3.6 4.6-3.6 7-1.5s4.6 2.1 7-1.5"
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Standard cell padding. */
export const pad = "px-6 py-10 sm:px-10 sm:py-12 lg:px-12";

/**
 * The type scale of the marketing pages: 14, 16, 18 and 22 pixels, a
 * section title, and the hero's headline (set where it is used). Nothing
 * else. On phones the two largest text steps come down one (18 to 16, 22 to
 * 20). A new size is almost never the answer; pick the nearest step. Before
 * this existed the homepage alone used twenty sizes, and it showed.
 *
 * Each step carries its own tone and leading, so a component only adds
 * layout (margins, max-widths). Override the colour with `cn(type.x, ...)`.
 * Controls (buttons, the nav) are 14 or 16 and medium.
 */
export const type = {
  /** A section's title. */
  title:
    "text-balance text-[clamp(26px,2.3vw,32px)] font-medium leading-[1.14] tracking-[-0.035em] text-foreground",
  /** A section's title on a page without rails (see "Paper" below): larger
   *  and in the regular weight. Size does the work that weight did, so the
   *  line reads as said, not announced. The homepage is the first page on
   *  it; when the others follow, `title` goes. */
  display:
    "text-balance text-[clamp(28px,3.1vw,46px)] font-normal leading-[1.08] tracking-[-0.04em] text-foreground",
  /** The sentence under a display title. */
  displayLede:
    "text-[17px] leading-[1.5] text-muted-foreground sm:text-[20px]",
  /** A display title in a column half the frame wide. */
  displayHalf:
    "text-pretty text-[clamp(26px,2.5vw,36px)] font-normal leading-[1.12] tracking-[-0.038em] text-muted-foreground",
  /** A card's title that runs on into its sentence: the name in ink (wrap
   *  it in `text-foreground`), the rest in this grey. */
  runIn:
    "text-pretty text-[22px] font-medium leading-[1.22] tracking-[-0.03em] text-muted-foreground sm:text-[26px]",
  /** The sentence under a title, and under the hero's headline. */
  lede: "text-[16px] leading-[1.55] text-muted-foreground sm:text-[18px]",
  /** The title of a card or a cell, and a quote. */
  heading:
    "text-[20px] font-medium leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[22px]",
  /** A smaller title where many stand together: a question in a list. */
  subheading:
    "text-[18px] font-medium leading-snug tracking-[-0.015em] text-foreground",
  /** Running text. */
  body: "text-[16px] leading-relaxed text-muted-foreground",
  /** Captions, labels and notes. */
  small: "text-[14px] leading-relaxed text-muted-foreground",
} as const;

/** Corner radii: the film's panel, a card, a control, a bar. Nothing else on
 *  the page is rounded (product UI shown inside a card keeps its own). */
export const radius = {
  panel: "rounded-[28px]",
  card: "rounded-[14px]",
  control: "rounded-[8px]",
  bar: "rounded-[4px]",
} as const;

/**
 * The shape of the homepage's product film: edge to edge up to 2xl, and
 * from there a rounded panel, 95% of the screen and always wider than the
 * rails. It has no rule above or below it, no corner marks and no rails:
 * its own edges are where the sections around it end. The closing band is
 * not this shape; it stays inside the rails.
 */
export const panel =
  "relative overflow-hidden 2xl:mx-auto 2xl:w-[max(95%,1320px+5rem)] 2xl:rounded-[28px]";

/** The strip of paper around the homepage's sky, which is this panel as a
 *  card: above it, and beside it below 2xl, where the panel has no margin
 *  of its own. The strip above is slim at every width: 8px, and 12px from
 *  2xl, where the panel is 95% wide and has far more beside it. (For an
 *  hour on 2026-12-14 the top matched the sides there, about 43px.
 *  Florian: "much slimmer".) */
export const skyGap = "px-2 pt-2 2xl:px-0 2xl:pt-3";
/** The same strip as a margin, for the header that lies over the sky. */
export const skyInset = "mt-2 2xl:mt-3";

/**
 * A section's head: the title, and under it one or two sentences, a clear
 * step smaller and in grey. Centred from tablet width up, like the hero, so
 * every section opens the same way the page does; on phones it stays on the
 * left edge with the cards under it. No eyebrow, no index: the rule above
 * already says "new section".
 *
 * Keep the title short. The line under it is where the sentence goes.
 *
 * A head is simply there when it scrolls into view. It used to fade and
 * rise into place; that read as a template effect, and was removed.
 */
function Head({
  title,
  lede,
  align = "center",
}: {
  title: ReactNode;
  lede?: ReactNode;
  align?: "center" | "start";
}) {
  const centred = align === "center";
  return (
    <div
      className={cn("sm:max-w-[820px]", centred && "sm:mx-auto sm:text-center")}
    >
      <h2 className={type.title}>{title}</h2>
      {lede && (
        <p
          className={cn(
            "mt-3 text-pretty sm:mt-4",
            // On the left edge the line under a title can run to a
            // paragraph, so it gets a reading measure and is not balanced.
            centred
              ? "max-w-[58ch] sm:mx-auto sm:text-balance"
              : "max-w-[66ch]",
            type.lede,
          )}
        >
          {lede}
        </p>
      )}
    </div>
  );
}

/** The space a head stands in: generous above, so a section starts with
 *  air, and a little less below, so the head belongs to what follows. */
const headSpace = "pb-9 pt-12 sm:pb-14 sm:pt-20";
/** The same with less of it, for a head inside a pinned stage, where every
 *  pixel of height is taken from the content under it. */
const headSpaceTight = "pb-8 pt-12";
/** The same room above and below, for a head that a rule closes off from
 *  what follows: it stands in a box of its own, and less room below makes
 *  that box look top-heavy. */
const headSpaceBoxed = "py-10 sm:py-16";

export function SectionHead({
  title,
  lede,
  align,
  boxed,
}: {
  title: ReactNode;
  lede?: ReactNode;
  /** "start" keeps the head on the left edge at every width, for a section
   *  that carries real text: a centred paragraph is hard to read, and
   *  nothing under it lines up with it. Centred when left out. */
  align?: "center" | "start";
  /** Set where a full-width rule follows the head. It is then centred
   *  between that rule and the band's own. */
  boxed?: boolean;
}) {
  return (
    <div
      className={cn(
        "px-6 sm:bg-background sm:px-10 lg:px-12",
        boxed ? headSpaceBoxed : headSpace,
      )}
    >
      <Head title={title} lede={lede} align={align} />
    </div>
  );
}

/* ---- Paper ---------------------------------------------------------------
   A page without the line grid: no rails, no rules, no crosses. The page is
   one sheet of faintly tinted paper (--paper), and what stands on it is
   either type and drawings, straight on the paper, or a white card with no
   outline and no shadow. Tone does what the hairlines did. Sections are
   told apart by the room between them.

   The homepage is the first page built this way (2026-12-14). The parts:
   `Section` for the room, `PaperHead` for a section's words, `paperCard`
   for a card, `frameBox` and `wideBox` for the two widths. */

/** A white card on paper: the film panel's radius, a step down on phones,
 *  and nothing drawn around it. */
export const paperCard = "rounded-[20px] bg-white sm:rounded-[28px]";
/** The room inside one, around its words: the same in every card. */
export const paperPad = "px-6 py-8 sm:p-10";

/** The frame's width with no rails: where a paper section's text and cards
 *  stand. */
export const frameBox =
  "relative mx-auto w-full max-w-330 px-4 sm:w-[calc(100%-3rem)] sm:px-0";

/** The film panel's width, for the few things that are shown, not read: a
 *  drawing, a row of pictures. Edge to edge on phones. */
export const wideBox =
  "relative mx-auto w-full sm:w-[calc(100%-3rem)] 2xl:w-[max(95%,1320px+5rem)]";

/** A section on paper. The room above and below is the only thing that
 *  separates it from its neighbours, so it is the same everywhere. */
export function Section({
  children,
  id,
  className,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn("relative py-14 sm:py-20 lg:py-28", className)}
    >
      {children}
    </section>
  );
}

/**
 * A paper section's words: a title, and under it at most one sentence in
 * grey. Never a line above the title. Centred like the hero from tablet
 * width up, on the left edge on phones; `align="start"` keeps it on the
 * left at every width, for a section that argues.
 */
export function PaperHead({
  title,
  lede,
  align = "center",
  className,
}: {
  title: ReactNode;
  lede?: ReactNode;
  align?: "center" | "start";
  className?: string;
}) {
  const centred = align === "center";
  return (
    <div
      className={cn(
        frameBox,
        "max-sm:px-6",
        centred && "sm:text-center",
        className,
      )}
    >
      <h2
        className={cn(
          type.display,
          centred ? "sm:mx-auto sm:max-w-[22em]" : "max-w-[24em]",
        )}
      >
        {title}
      </h2>
      {lede && (
        <p
          className={cn(
            "mt-4 text-pretty sm:mt-5",
            centred ? "max-w-[58ch] sm:mx-auto sm:text-balance" : "max-w-[62ch]",
            type.displayLede,
          )}
        >
          {lede}
        </p>
      )}
    </div>
  );
}

/* ---- Breaks from the grid ------------------------------------------------
   Most of the page is hairlines and shared walls. A break is a section
   where the rails stop: the ground fades from white into a muted tone,
   and what stands on it are white cards with a radius and a shadow,
   objects rather than cells. It marks a change of subject. Use it
   sparingly; a page of breaks has no grid to break from. */

/** The ground of a break: a step more muted than the well, so a white card
 *  reads against it. */
export const ground = "hsl(228 33% 96.4%)";

/** A white card on the ground of a break. */
export const card = cn(
  radius.card,
  "border border-[var(--rule)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_18px_44px_-20px_rgba(28,35,80,0.2)]",
);

/**
 * A full-bleed section without rails. The ground fades in from white at the
 * top. At the bottom it fades back to white, or, with `into="well"`, settles
 * into the well colour when the bands that follow are muted ones.
 *
 * A section that tints its own ground (the surfaces row does, while its
 * cards move) passes it as `tint`: the section is then white, and the tint
 * is drawn behind its content.
 */
export function Break({
  children,
  into = "background",
  tint,
  id,
}: {
  children: ReactNode;
  into?: "background" | "well";
  tint?: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="relative isolate border-b border-[var(--rule)] bg-background"
      style={
        tint
          ? undefined
          : {
              background: `linear-gradient(to bottom, var(--background) 0, ${ground} 11rem, ${ground} calc(100% - 10rem), var(--${into}) calc(100% - 1rem))`,
            }
      }
    >
      {tint}
      {/* The marks where the rails of the band above come to an end. */}
      <div aria-hidden className={cn(frame, "h-0 border-transparent")}>
        <Cross className="-left-[6px] -top-[6px]" />
        <Cross className="-right-[6px] -top-[6px]" />
      </div>
      {children}
    </section>
  );
}

/** The frame's box with no rails drawn: content in a break stands on the
 *  same left and right edges as content in a band. */
export const breakFrame = cn(frame, "border-transparent px-6 sm:px-10 lg:px-12");

/** A section head inside a break. */
export function BreakHead({
  title,
  lede,
  tight = false,
}: {
  title: ReactNode;
  lede?: ReactNode;
  tight?: boolean;
}) {
  return (
    <div className={cn(breakFrame, tight ? headSpaceTight : headSpace)}>
      <Head title={title} lede={lede} />
    </div>
  );
}

/** Four corner brackets, inset a few pixels from the parent's edge. */
export function Brackets({
  inset = 6,
  tone = "default",
}: {
  inset?: number;
  /** "inverse" on the indigo surfaces. */
  tone?: "default" | "inverse";
}) {
  const arm = cn(
    "absolute size-2.5",
    tone === "inverse" ? "border-white/50" : "border-[var(--mark)]",
  );
  const s = { margin: inset };
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <span style={s} className={cn(arm, "left-0 top-0 border-l border-t")} />
      <span style={s} className={cn(arm, "right-0 top-0 border-r border-t")} />
      <span
        style={s}
        className={cn(arm, "bottom-0 left-0 border-b border-l")}
      />
      <span
        style={s}
        className={cn(arm, "bottom-0 right-0 border-b border-r")}
      />
    </span>
  );
}

const RowAnchor = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<"a">>(
  function RowAnchor({ children, className, ...props }, ref) {
    return (
      <a
        ref={ref}
        className={cn(
          "group flex h-14 items-center justify-between border-t border-[var(--rule)] px-6 text-[16px] font-medium text-foreground transition-colors hover:bg-[var(--well)] sm:px-10 lg:px-12",
          className,
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden
          className="text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5"
        >
          &rarr;
        </span>
      </a>
    );
  },
);

/** A link that runs the full width of its cell, as the cell's last row. */
export const RowLink = createLink(RowAnchor);

const btn =
  "inline-flex h-11 items-center justify-center rounded-[8px] border px-5 text-[16px] font-medium transition-[background,border-color] outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/**
 * Button skins. The two default ones are the glossy treatment from the
 * original site (.btn-glossy / .btn-glossy-outline in globals.css: a top
 * highlight, a darker edge, a soft vertical gradient), so a button reads as
 * an object you can press against the flat line grid. The inverse pair is
 * the same idea drawn in white for the indigo closing band.
 */
export const buttonSkin = {
  primary: "btn-glossy text-white",
  secondary: "btn-glossy-outline text-foreground",
  inversePrimary:
    "border-white/80 bg-[linear-gradient(180deg,#ffffff_0%,#eef0fb_100%)] text-[#1c2333] shadow-[inset_0_-1px_0_rgba(28,35,80,0.08),0_1px_2px_rgba(10,14,60,0.35)] hover:bg-[linear-gradient(180deg,#f6f7fd_0%,#e4e7f8_100%)]",
  inverseSecondary:
    "border-white/35 bg-[linear-gradient(180deg,#4652d8_0%,#3a46c8_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(10,14,60,0.35)] hover:border-white/55 hover:bg-[linear-gradient(180deg,#505ce0_0%,#4450d2_100%)] hover:text-white",
} as const;

const ButtonAnchor = forwardRef<
  HTMLAnchorElement,
  ComponentPropsWithoutRef<"a"> & { tone?: "primary" | "secondary" }
>(function ButtonAnchor({ tone = "primary", className, ...props }, ref) {
  return (
    <a ref={ref} className={cn(btn, buttonSkin[tone], className)} {...props} />
  );
});

/** A link styled as a grid button, for pages whose actions aren't the
 *  Start free / Book a demo pair. */
export const ButtonLink = createLink(ButtonAnchor);

/** Primary + demo pair. */
export function GridCtas({
  className,
  tone = "default",
}: {
  className?: string;
  /** "inverse" for the indigo closing band. */
  tone?: "default" | "inverse";
}) {
  const inverse = tone === "inverse";
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <a
        href={appInfo.links.signupUrl}
        rel="nofollow"
        className={cn(
          btn,
          inverse ? buttonSkin.inversePrimary : buttonSkin.primary,
        )}
      >
        Start free
      </a>
      {/* CalButton renders a <Button>; the classes win via tailwind-merge. */}
      <CalButton
        variant="ghost"
        className={cn(
          btn,
          "h-11 rounded-[8px]",
          inverse ? buttonSkin.inverseSecondary : buttonSkin.secondary,
        )}
      >
        Book a demo
      </CalButton>
    </div>
  );
}
