import {
  Link,
  linkOptions,
  useLocation,
  useMatchRoute,
  useRouter,
} from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { buttonSkin, skyInset } from "@/components/grid";
import { Image } from "@/components/image";
import { LinkLogoSmall } from "@/components/logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { appInfo } from "@/lib/const";
import { products } from "@/lib/products";
import { cn } from "@/lib/utils";

/* The API lives in the Products menu; a second top-level entry for it read
   as a duplicate. */
const navigationItems = linkOptions([
  { to: "/docs", label: "Docs" },
  { to: "/pricing", label: "Pricing" },
]);

/**
 * The bar's state. It lives outside React so that a change reaches the
 * screen in the same frame as the scroll that caused it.
 *
 * `floating`: the page has moved from its top.
 *
 * `settling`: the page has only just been put in place. The header mounted,
 * or the router rendered a location and set the scroll position that
 * belongs to it (the remembered one for the back button, the top for a
 * link). While it is true the header changes state without a transition:
 * a page that opens scrolled simply has its floating bar. The collapse is
 * for a person scrolling, and replaying it on every navigation is noise.
 */
type Bar = { floating: boolean; settling: boolean };
const serverBar: Bar = { floating: false, settling: true };
let bar = serverBar;
const barListeners = new Set<() => void>();
let settleTimer: ReturnType<typeof setTimeout> | undefined;

const isFloating = () => window.scrollY > 8;

function setBar(next: Partial<Bar>) {
  bar = { ...bar, ...next };
  for (const notify of barListeners) notify();
}

function settle() {
  if (!bar.settling) setBar({ settling: true });
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => setBar({ settling: false }), 500);
}

function onBarScroll() {
  const floating = isFloating();
  if (floating !== bar.floating) setBar({ floating });
}

function subscribeBar(notify: () => void) {
  barListeners.add(notify);
  if (barListeners.size === 1) {
    window.addEventListener("scroll", onBarScroll, { passive: true });
  }
  return () => {
    barListeners.delete(notify);
    if (barListeners.size === 0) {
      window.removeEventListener("scroll", onBarScroll);
    }
  };
}

/* Read live, not only from scroll events: the header can mount on a page
   that is already scrolled. */
function readBar() {
  const floating = isFloating();
  if (floating !== bar.floating) bar = { ...bar, floating };
  return bar;
}

function useBar() {
  const router = useRouter();
  /* A layout effect, so `settling` is set before the browser reports the
     scroll the router is about to make. The router restores scroll on the
     same event. */
  useLayoutEffect(() => {
    settle();
    return router.subscribe("onRendered", settle);
  }, [router]);
  return useSyncExternalStore(subscribeBar, readBar, () => serverBar);
}

/* The floating bar's material, and its menu's: no outline, the edge is
   drawn by shadow alone. A tight one for the edge, a wide soft one for the
   lift. */
const lifted =
  "shadow-[0_0_1px_rgba(14,17,23,0.18),0_1px_3px_rgba(14,17,23,0.07),0_10px_32px_-4px_rgba(28,35,80,0.16)]";

/**
 * Products menu.
 *
 * Opens on hover like the references, but hover alone would strand keyboard
 * and touch users, so it also opens on focus and on click and closes on
 * Escape or focus leaving the group.
 *
 * Under the floating bar the menu hangs from the bar, not from the trigger:
 * it takes the bar's width and its corners, so the two read as one object.
 */
function ProductsMenu({
  active,
  floating,
  inverse,
}: {
  active: boolean;
  floating: boolean;
  /** On the sky: the label is white. The menu itself stays a white card. */
  inverse?: boolean;
}) {
  const [open, setOpen] = useState(false);
  /* Which product's drawing the menu shows; follows hover and focus. */
  const [shown, setShown] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  /* Document-level, not on the wrapper: clicking a button does not focus it
     in Safari, so a wrapper-scoped Escape or blur handler never fires for a
     mouse user. This also covers touch, where mouseleave never happens. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  /* The menu changes its anchor with the bar; an open one would jump. */
  useEffect(() => setOpen(false), [floating]);

  return (
    <div
      ref={ref}
      className={floating ? "static" : "relative"}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex cursor-pointer items-center gap-1 transition-colors",
          !inverse && "hover:text-foreground",
          active && !inverse && "text-foreground",
        )}
      >
        Products
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {/* A small mega-menu: the hovered product's still on the left, the
          products on the right. At the top of a page it is anchored to the
          trigger's left edge so it never runs off the page. Under the
          floating bar it spans the bar; its top padding reaches up over
          the bar's own padding, so the pointer never leaves the menu on
          the way down. */}
      <div
        className={cn(
          "absolute top-full z-50 transition-[opacity,transform] duration-200 ease-out",
          floating
            ? "-inset-x-px -mt-[9px] pt-[18px]"
            : "left-0 w-[560px] -translate-x-3 pt-3",
          open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <div
          className={cn(
            "grid grid-cols-[200px_minmax(0,1fr)] overflow-hidden rounded-[14px] border bg-background font-normal",
            floating
              ? cn("border-transparent", lifted)
              : "border-[var(--rule-strong)] shadow-[0_1px_2px_rgba(14,17,23,0.06),0_18px_44px_rgba(28,35,80,0.14)]",
          )}
        >
          <div
            aria-hidden
            className="relative border-r border-[var(--rule)] bg-background"
          >
            {products.map((product, i) => (
              <Image
                key={product.href}
                src={product.illustration}
                alt=""
                width={1000}
                height={750}
                sizes="200px"
                className={cn(
                  "absolute inset-0 m-auto h-auto w-[92%] mix-blend-multiply transition-opacity duration-300",
                  i === shown ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>
          <div className="p-1.5">
            {products.map((product, i) => (
              <Link
                key={product.href}
                to={product.href}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setShown(i)}
                onFocus={() => setShown(i)}
                className="group/item flex items-start justify-between gap-4 rounded-[8px] px-4 py-3.5 transition-colors hover:bg-[var(--well)] focus-visible:bg-[var(--well)] focus-visible:outline-none"
              >
                <span>
                  <span className="block text-[16px] font-medium text-foreground">
                    {product.name}
                  </span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-muted-foreground">
                    {product.description}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="pt-0.5 text-muted-foreground opacity-0 transition-[opacity,transform] duration-200 group-hover/item:translate-x-0.5 group-hover/item:opacity-100"
                >
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const matchRoute = useMatchRoute();
  const pathname = useLocation({ select: (location) => location.pathname });
  /* A page that opens on a film has no rails at its top: they start under
     the film. The free tools are outside the line grid altogether. */
  const opensOnFilm =
    Boolean(matchRoute({ to: "/" })) ||
    Boolean(matchRoute({ to: "/mcp" })) ||
    Boolean(matchRoute({ to: "/enrichment-api" })) ||
    pathname.startsWith("/tools/");
  /* Two states. At the top of a page the header is part of the page: the
     logo, the sections and Log in, with nothing drawn around them but the
     page's own rails. Once the page moves, it lifts off as a small bar
     that floats over the content. The change between the two is animated
     only while the page is not settling (see `Bar`). */
  const bar = useBar();
  /* A page that opens on the sky (film-hero.tsx `SkyHero`) has its header
     on the sky: white, with nothing behind it, and part of the page. It
     scrolls away with the hero and never lifts off as a bar. Florian's
     experiment of 2026-12-14, on the homepage. */
  const onSky = Boolean(matchRoute({ to: "/" }));
  const floating = !onSky && bar.floating;
  const { settling } = bar;
  const glide = (properties: string) =>
    !settling &&
    `${properties} duration-300 ease-out motion-reduce:transition-none`;

  return (
    <header
      className={cn(
        // Clicks beside the floating bar go to the page under it.
        "landing pointer-events-none top-0 z-50 w-full border-b",
        onSky ? cn("absolute inset-x-0", skyInset) : "sticky",
        glide("transition-[background-color,border-color]"),
        floating || onSky
          ? "border-transparent bg-transparent"
          : cn(
              "bg-background",
              opensOnFilm ? "border-transparent" : "border-[var(--rule)]",
            ),
      )}
    >
      {/* What scrolls up past the floating bar goes out of focus on its
          way off the screen, so nothing sharp is left in the few pixels
          over the bar. Full strength above the bar, gone by its lower
          edge, where the page is sharp again. */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-16 backdrop-blur-[10px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]",
          glide("transition-opacity"),
          floating ? "opacity-100" : "opacity-0",
        )}
      />
      {/* As wide as the page's frame (grid.tsx `frame`), so at the top the
          bar's sides are the rails. */}
      <div
        className={cn(
          "mx-auto flex h-16 max-w-[calc(82.5rem+3rem)] items-start justify-center sm:px-6",
          glide("transition-[padding]"),
          floating && "max-sm:px-2",
        )}
      >
        {/* Logo and nav as one group on the left; actions on the right. No
            dividers inside the bar. It narrows by giving up its share of
            the free space (flex-grow), which runs smoothly between the two
            widths; from md the floating bar is 600px, on a phone it keeps
            the screen's width. */}
        <div
          className={cn(
            "pointer-events-auto relative flex min-w-0 grow basis-0 items-center justify-between gap-6 border md:basis-[600px]",
            glide(
              "transition-[flex-grow,height,margin,padding,border-radius,border-color,background-color,box-shadow]",
            ),
            floating
              ? cn(
                  "mt-3 h-[52px] rounded-[14px] border-transparent bg-background px-[7px] md:grow-0",
                  lifted,
                )
              : cn(
                  "h-16 rounded-none border-transparent px-3 sm:px-5",
                  !opensOnFilm && "sm:border-x-[var(--rule)]",
                ),
          )}
        >
          <div
            className={cn(
              "flex items-center",
              glide("transition-[gap]"),
              floating ? "gap-3" : "gap-6",
            )}
          >
            <span className="px-2">
              <LinkLogoSmall />
            </span>
            {/* Dark, semibold labels with a soft pill on hover. */}
            <nav
              className={cn(
                "hidden items-center gap-1 text-[14px] font-semibold md:flex [&>*]:rounded-[8px] [&>*]:px-3 [&>*]:py-1.5 [&>*]:transition-colors",
                onSky
                  ? "text-white [&>*:hover]:bg-white/[0.12]"
                  : "text-foreground [&>*:hover]:bg-[var(--well)]",
              )}
            >
              <ProductsMenu
                floating={floating}
                inverse={onSky}
                active={
                  !!matchRoute({ to: "/enrichment-api" }) ||
                  !!matchRoute({ to: "/mcp" })
                }
              />
              {navigationItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    matchRoute({ to: item.to }) && "bg-[var(--well)]",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Log in, and Start free. */}
          <div className="hidden items-center md:flex">
            <a
              href={appInfo.links.loginUrl}
              rel="nofollow"
              className={cn(
                "rounded-[8px] px-3 py-1.5 text-[14px] font-semibold transition-colors",
                onSky
                  ? "text-white hover:bg-white/[0.12]"
                  : "text-foreground hover:bg-[var(--well)]",
              )}
            >
              Log in
            </a>
            <a
              href={appInfo.links.signupUrl}
              rel="nofollow"
              className={cn(
                "ml-2 inline-flex h-9 items-center whitespace-nowrap rounded-[8px] border px-4 text-[14px] font-medium",
                onSky ? buttonSkin.inversePrimary : buttonSkin.primary,
              )}
            >
              Start free
            </a>
          </div>

          {/* Mobile: the primary action and the menu, both at the logo's
              36px height so the bar balances. */}
          <div className="flex items-center md:hidden">
            <a
              href={appInfo.links.signupUrl}
              rel="nofollow"
              className={cn(
                "mr-2 inline-flex h-9 items-center whitespace-nowrap rounded-[8px] border px-3.5 text-[14px] font-medium",
                onSky ? buttonSkin.inversePrimary : buttonSkin.primary,
              )}
            >
              Start free
            </a>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Toggle menu"
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-[8px] border",
                    onSky ? buttonSkin.inverseSecondary : buttonSkin.secondary,
                  )}
                >
                  <Menu className="size-[18px]" strokeWidth={2} />
                  <span className="sr-only">Open mobile menu</span>
                </button>
              </SheetTrigger>
              {/* Mobile menu: the products as illustrated cards (the same
                  stills as the desktop Products menu), the plain
                  pages as ruled rows, and the two actions pinned to the
                  bottom where a thumb reaches them. */}
              <SheetContent
                side="right"
                className="landing flex w-[86%] flex-col gap-0 p-0 sm:w-[380px]"
              >
                <SheetHeader className="flex h-16 flex-row items-center border-b border-[var(--rule)] px-5">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <LinkLogoSmall />
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-4 pb-6 pt-5">
                  <p className="px-1 text-[14px] text-muted-foreground">
                    Products
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {products.map((product) => (
                      <Link
                        key={product.href}
                        to={product.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-stretch overflow-hidden rounded-[12px] border border-[var(--rule)] transition-colors active:bg-[var(--well)]"
                      >
                        <span className="relative flex w-[88px] shrink-0 items-center justify-center border-r border-[var(--rule)] bg-background">
                          <Image
                            src={product.illustration}
                            alt=""
                            width={1000}
                            height={750}
                            sizes="88px"
                            className="h-auto w-[80px] mix-blend-multiply"
                          />
                        </span>
                        <span className="min-w-0 px-3.5 py-3">
                          <span className="block text-[16px] font-medium text-foreground">
                            {product.name}
                          </span>
                          <span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">
                            {product.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>

                  <ul className="mt-6 border-t border-[var(--rule)]">
                    {navigationItems.map((item) => (
                      <li key={item.to} className="border-b border-[var(--rule)]">
                        <Link
                          to={item.to}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            "flex h-12 items-center justify-between px-1 text-[16px] font-medium text-foreground",
                            matchRoute({ to: item.to }) && "text-primary",
                          )}
                        >
                          {item.label}
                          <span aria-hidden className="text-muted-foreground">
                            &rarr;
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--rule)] bg-[var(--well)] p-4">
                  <a
                    href={appInfo.links.loginUrl}
                    rel="nofollow"
                    className={cn(
                      "inline-flex h-11 items-center justify-center rounded-[8px] border text-[16px] font-medium",
                      buttonSkin.secondary,
                    )}
                  >
                    Log in
                  </a>
                  <a
                    href={appInfo.links.signupUrl}
                    rel="nofollow"
                    className={cn(
                      "inline-flex h-11 items-center justify-center rounded-[8px] border text-[16px] font-medium",
                      buttonSkin.primary,
                    )}
                  >
                    Start free
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
