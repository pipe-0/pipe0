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
 * The marketing pages' layout parts.
 *
 * A page is one sheet of faintly tinted paper (--paper, set by the layout
 * route). What stands on it is either type and drawings, straight on the
 * paper, or a white card with no outline and no shadow. Sections are told
 * apart by the room between them and by tone, not by lines.
 *
 * Until 2026-12-14 every page but the homepage sat in a line grid: two
 * rails from header to footer, a rule under every band, a cross where they
 * met, and cells that shared 1px walls. The parts kept their names (`Band`,
 * `Cells`, `Cell`, `SectionHead`) and lost their lines, so every page built
 * from them moved to paper at once.
 */

/** The frame: the width a page's words and cards stand in. Edge to edge
 *  on phones, where each part brings its own side padding. */
export const frame = "relative mx-auto w-full max-w-330 sm:w-[calc(100%-3rem)]";

/** A band of a page: the frame, and whatever stands in it. It draws
 *  nothing itself. The room around its content is the content's own (a
 *  `SectionHead` brings a section's room above it). */
export function Band({
  children,
  className,
  inner,
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Classes for the framed inner box. */
  inner?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("relative", className)}>
      <div className={cn(frame, inner)}>{children}</div>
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

/** Cards inside a card are its compartments: no gap and no corners of
 *  their own, and a hairline where two of them meet. */
const within = {
  cells:
    "[[data-cell]_&]:gap-px [[data-cell]_&]:border-t! [[data-cell]_&]:border-[var(--rule)] [[data-cell]_&]:bg-[var(--rule)] [[data-cell]_&]:px-0",
  cell: "[[data-cell]_&]:rounded-none",
};

/** White cards side by side, with the same gap between them everywhere.
 *  Children should each be a <Cell>. */
export function Cells({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-cells
      className={cn(
        // Callers from the line grid still ask for a rule above the cells;
        // cards carry no rule. Two groups, one under the other, keep the
        // cards' gap between them.
        "grid gap-3 border-0! max-sm:px-4 [[data-cells]+&]:mt-3",
        within.cells,
        className,
      )}
    >
      {children}
    </div>
  );
}

/** One of them: a white card on the paper (`paperCard`). */
export function Cell({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-cell
      className={cn(
        "relative min-w-0 overflow-hidden",
        paperCard,
        within.cell,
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

/**
 * Bar fills for comparison charts: indigo for pipe0, one quiet grey for
 * everything else. Colour on this site means "pipe0" or "you can press
 * this"; a chart that used a colour for each of the others would spend it
 * on nothing. (The others were hatched until 2026-12-14; Florian does not
 * like the hatching.)
 */
export const barSkin = {
  win: { background: "#3b49e0", border: "1px solid #3b49e0" },
  lose: {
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
  /** A section's title: one sentence, centred, in the regular weight. Size
   *  does the work weight would, so the line reads as said, not announced. */
  display:
    "text-balance text-[clamp(28px,3.1vw,46px)] font-normal leading-[1.08] tracking-[-0.04em] text-foreground",
  /** The sentence under it. */
  displayLede:
    "text-[17px] leading-[1.5] text-muted-foreground sm:text-[20px]",
  /** A title in a column: a chapter of a page that is read, or one half of
   *  a section in two halves. A step under `display`, the same weight. */
  title:
    "text-balance text-[clamp(26px,2.5vw,36px)] font-normal leading-[1.12] tracking-[-0.038em] text-foreground",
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
    <div className={cn(centred && "sm:text-center")}>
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
            // On the left edge the line under a title can run to a
            // paragraph, so it gets a reading measure and is not balanced.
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

/** The room between two sections of a page, as a top padding: what
 *  stands above a section's head, and above the footer. */
export const sectionRoom = "pt-28 sm:pt-40 lg:pt-56";
/** The room a head stands in inside a band: the section's room above it,
 *  and a quarter of that below, so the head belongs to what follows. */
const headSpace = cn(sectionRoom, "pb-10 sm:pb-14");
/** A section's head inside a `Band`. Its side padding is a card's, so a
 *  head on the left edge starts where the words in the cards under it
 *  start. */
export function SectionHead({
  title,
  lede,
  align,
}: {
  title: ReactNode;
  lede?: ReactNode;
  /** "start" keeps the head on the left edge at every width, for a section
   *  that carries real text: a centred paragraph is hard to read, and
   *  nothing under it lines up with it. Centred when left out. */
  align?: "center" | "start";
}) {
  return (
    <div className={cn("px-6 sm:px-10", headSpace)}>
      <Head title={title} lede={lede} align={align} />
    </div>
  );
}

/* ---- Cards, widths and sections -------------------------------------- */

/** A white card on paper: the film panel's radius, a step down on phones,
 *  and nothing drawn around it. */
export const paperCard = "rounded-[20px] bg-white sm:rounded-[28px]";
/** The room inside one, around its words: the same in every card. */
export const paperPad = "px-6 py-8 sm:p-10";

/** The frame, for what stands outside a `Band`: on phones it keeps a
 *  card's distance from the screen's edge. */
export const frameBox = cn(frame, "max-sm:px-4");

/** The film panel's width, for the few things that are shown, not read: a
 *  drawing, a row of pictures. Edge to edge on phones. */
export const wideBox =
  "relative mx-auto w-full sm:w-[calc(100%-3rem)] 2xl:w-[max(95%,1320px+5rem)]";

/** A section whose parts choose their own width (the homepage's: a
 *  drawing as wide as the screen, a row that stops while the page
 *  scrolls). It only brings the room: half of `sectionRoom` above and half
 *  below, so two of them stand as far apart as two bands do. Anything that
 *  fits the frame is a `Band` with a `SectionHead`. */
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
 * The same head as `SectionHead`, in the frame and with no room of its
 * own: for a `Section`, and for a head its container places (one that
 * stops with the row under it).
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
  return (
    <div className={cn(frameBox, "max-sm:px-6", className)}>
      <Head title={title} lede={lede} align={align} />
    </div>
  );
}

/** A white card that is an object on a stage (a tool's editor, a table in
 *  a film), not a surface for a section's words: it keeps an outline and a
 *  shadow, which `paperCard` does not have. */
export const card = cn(
  radius.card,
  "border border-[var(--rule)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_18px_44px_-20px_rgba(28,35,80,0.2)]",
);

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
  ComponentPropsWithoutRef<"a"> & { tone?: keyof typeof buttonSkin }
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
