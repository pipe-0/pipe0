import { Link2 } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import type { Shown, Size, SurfaceId } from "@/lib/link-preview/surfaces";
import type { PageTags } from "@/lib/link-preview/types";
import { cn } from "@/lib/utils";

/**
 * A link's card as each app draws it: only what the app itself puts around
 * a link (the bubble, the bar, the border), in the app's colours and the
 * system typeface. No avatars, names or times: nothing here is made up.
 *
 * The colours, radii and sizes in this file are the apps', not the site's,
 * which is why they are written out. Every card is laid out at the size it
 * has in its app and scaled as a whole (`AppScale`), so a title breaks where
 * it breaks in the app. Inside a card 1em is ten of the app's pixels; a font
 * size is only ever set on an element that holds text and nothing else, so
 * the unit never compounds.
 *
 * The element that holds the title carries `data-title`; the board measures
 * it to tell whether the app cuts the title.
 */

const sans =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Scales a card laid out `width` app pixels wide to the room it is given. */
export function AppScale({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div style={{ containerType: "inline-size" }}>
      <div style={{ fontSize: `calc(100cqw / ${width / 10})`, fontFamily: sans }}>
        {children}
      </div>
    </div>
  );
}

type CardProps = {
  shown: Shown;
  page: PageTags;
  /** The picture's own size, once known. */
  size?: Size;
};

/** The picture, cut to `shape` (width over height) from its centre. */
function Pic({
  src,
  shape,
  className,
}: {
  src: string;
  shape: number;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      draggable={false}
      style={{ aspectRatio: shape }}
      className={cn("block w-full bg-black/5 object-cover", className)}
    />
  );
}

/** A picture's own shape, within what a chat bubble allows. */
const own = (size: Size | undefined, tallest = 0.8, widest = 4) =>
  size ? Math.min(widest, Math.max(tallest, size.width / size.height)) : 1.91;

/** The page's icon; gone when the site has none. */
function Icon({ src, className }: { src?: string; className: string }) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      className={cn("shrink-0 object-contain", className)}
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}

/* ---- Feeds --------------------------------------------------------------- */

function X({ shown, page }: CardProps) {
  if (!shown.title) {
    return (
      <span className="break-all text-[1.5em] leading-[1.33] text-[#1d9bf0]">
        {page.url}
      </span>
    );
  }
  if (shown.picture === "large" && shown.image) {
    return (
      <div className="flex flex-col gap-[0.4em]">
        <div className="relative overflow-hidden rounded-[1.6em] border border-[#cfd9de]">
          <Pic src={shown.image} shape={1.91} />
          <div className="absolute bottom-[1.2em] left-[1.2em] flex max-w-[calc(100%-2.4em)] rounded-[0.4em] bg-black/75 px-[0.4em]">
            <span data-title className="truncate text-[1.3em] leading-[1.54] text-white">
              {shown.title}
            </span>
          </div>
        </div>
        <span className="text-[1.3em] leading-[1.23] text-[#536471]">
          From {shown.host}
        </span>
      </div>
    );
  }
  return (
    <div className="flex overflow-hidden rounded-[1.6em] border border-[#cfd9de] bg-white">
      <div className="flex w-[13em] shrink-0 items-center justify-center border-r border-[#cfd9de] bg-[#f7f9f9]">
        {shown.image ? (
          <Pic src={shown.image} shape={1} />
        ) : (
          <Link2 aria-hidden className="size-[3em] text-[#536471]" strokeWidth={1.5} />
        )}
      </div>
      <div className="flex min-h-[13em] min-w-0 flex-col justify-center gap-[0.2em] p-[1.2em]">
        <span className="truncate text-[1.5em] leading-[1.33] text-[#536471]">
          {shown.host}
        </span>
        <span data-title className="truncate text-[1.5em] leading-[1.33] text-[#0f1419]">
          {shown.title}
        </span>
        {shown.description && (
          <span className="line-clamp-2 text-[1.5em] leading-[1.33] text-[#536471]">
            {shown.description}
          </span>
        )}
      </div>
    </div>
  );
}

function LinkedIn({ shown }: CardProps) {
  return (
    <div className="flex items-center gap-[1.2em] rounded-[0.8em] bg-[#edf3f8] p-[0.8em]">
      {shown.image && (
        <Pic src={shown.image} shape={1.5} className="w-[10.8em] shrink-0 rounded-[0.6em]" />
      )}
      <div className="flex min-w-0 flex-col gap-[0.3em] py-[0.4em]">
        <span
          data-title
          className="line-clamp-2 text-[1.4em] font-semibold leading-[1.43] text-black/90"
        >
          {shown.title ?? shown.host}
        </span>
        <span className="truncate text-[1.2em] leading-[1.33] text-black/60">
          {shown.host}
        </span>
      </div>
    </div>
  );
}

function Facebook({ shown }: CardProps) {
  const text = (
    <div className="flex min-w-0 flex-col justify-center gap-[0.2em] px-[1.2em] py-[1em]">
      {/* Facebook sets the address in capitals. */}
      <span className="truncate text-[1.2em] uppercase leading-[1.33] text-[#65676b]">
        {shown.host}
      </span>
      <span
        data-title
        className="line-clamp-2 text-[1.6em] font-semibold leading-[1.25] text-[#050505]"
      >
        {shown.title ?? shown.host}
      </span>
      {shown.description && (
        <span className="truncate text-[1.4em] leading-[1.36] text-[#65676b]">
          {shown.description}
        </span>
      )}
    </div>
  );
  const box = "overflow-hidden rounded-[0.8em] border border-[#ced0d4] bg-[#f0f2f5]";
  if (shown.picture === "small" && shown.image) {
    return (
      <div className={cn(box, "flex")}>
        <Pic src={shown.image} shape={1} className="w-[11em] shrink-0" />
        {text}
      </div>
    );
  }
  return (
    <div className={box}>
      {shown.image && <Pic src={shown.image} shape={1.91} />}
      {text}
    </div>
  );
}

/* ---- Chats --------------------------------------------------------------- */

function WhatsApp({ shown, page }: CardProps) {
  const text = (
    <div className="flex min-w-0 flex-col justify-center gap-[0.2em] px-[0.9em] py-[0.7em]">
      <span
        data-title
        className="line-clamp-2 text-[1.4em] font-semibold leading-[1.36] text-[#111b21]"
      >
        {shown.title ?? shown.host}
      </span>
      {shown.description && (
        <span className="line-clamp-2 text-[1.2em] leading-[1.33] text-[#667781]">
          {shown.description}
        </span>
      )}
      <span className="truncate text-[1.2em] leading-[1.33] text-[#667781]">
        {shown.host}
      </span>
    </div>
  );
  return (
    <div className="rounded-[0.75em] bg-[#d9fdd3] p-[0.3em] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
      <div
        className={cn(
          "overflow-hidden rounded-[0.6em] bg-[#d1f4cc]",
          shown.picture === "small" && "flex",
        )}
      >
        {shown.image &&
          (shown.picture === "small" ? (
            <Pic src={shown.image} shape={1} className="w-[8em] shrink-0 self-start" />
          ) : (
            <Pic src={shown.image} shape={1.91} />
          ))}
        {text}
      </div>
      <div className="flex px-[0.6em] pb-[0.5em] pt-[0.6em]">
        <span className="line-clamp-2 break-all text-[1.42em] leading-[1.34] text-[#027eb5]">
          {page.url}
        </span>
      </div>
    </div>
  );
}

function IMessage({ shown, page, size }: CardProps) {
  return (
    <div className="overflow-hidden rounded-[1.8em] bg-[#e9e9eb]">
      {shown.image && <Pic src={shown.image} shape={own(size)} />}
      <div className="flex items-center gap-[1em] px-[1.2em] py-[0.9em]">
        <div className="flex min-w-0 flex-1 flex-col gap-[0.1em]">
          <span
            data-title
            className="line-clamp-2 text-[1.3em] font-semibold leading-[1.3] text-black"
          >
            {shown.title ?? shown.host}
          </span>
          <span className="truncate text-[1.2em] leading-[1.33] text-[#8a8a8e]">
            {shown.host}
          </span>
        </div>
        {/* Without a picture Messages shows the page's icon. */}
        {!shown.image && <Icon src={page.html.icon} className="size-[3.2em] rounded-[0.7em]" />}
      </div>
    </div>
  );
}

function Telegram({ shown, page, size }: CardProps) {
  return (
    <div className="flex flex-col gap-[0.5em] rounded-[1.2em] bg-[#eeffde] px-[0.8em] pb-[0.8em] pt-[0.6em] shadow-[0_1px_2px_rgba(16,35,47,0.15)]">
      <span className="line-clamp-2 break-all text-[1.5em] leading-[1.33] text-[#3390ec]">
        {page.url}
      </span>
      {shown.title && (
        <div className="relative overflow-hidden rounded-[0.4em] bg-[#4fae4e]/10 py-[0.5em] pl-[1.1em] pr-[0.7em]">
          <div className="absolute inset-y-0 left-0 w-[0.3em] bg-[#4fae4e]" />
          <div className="flex gap-[0.8em]">
            <div className="flex min-w-0 flex-1 flex-col gap-[0.1em]">
              <span className="truncate text-[1.4em] font-semibold leading-[1.36] text-[#3fa13e]">
                {shown.site ?? shown.host}
              </span>
              <span
                data-title
                className="line-clamp-2 text-[1.4em] font-semibold leading-[1.36] text-black"
              >
                {shown.title}
              </span>
              {shown.description && (
                <span className="line-clamp-3 text-[1.4em] leading-[1.36] text-black">
                  {shown.description}
                </span>
              )}
            </div>
            {shown.image && shown.picture === "small" && (
              <Pic
                src={shown.image}
                shape={1}
                className="w-[5.4em] shrink-0 self-start rounded-[0.4em]"
              />
            )}
          </div>
          {shown.image && shown.picture === "large" && (
            <Pic src={shown.image} shape={own(size)} className="mt-[0.6em] rounded-[0.4em]" />
          )}
        </div>
      )}
    </div>
  );
}

function Slack({ shown, page, size }: CardProps) {
  return (
    <div className="flex gap-[1.2em] rounded-[0.8em] bg-white p-[1.2em] shadow-[0_0_0_1px_rgba(29,28,29,0.13)]">
      <div className="w-[0.4em] shrink-0 rounded-full bg-[#dddddd]" />
      <div className="flex min-w-0 flex-col gap-[0.3em]">
        <div className="flex items-center gap-[0.6em]">
          <Icon src={page.html.icon} className="size-[1.6em] rounded-[0.3em]" />
          <span className="truncate text-[1.3em] font-bold leading-[1.38] text-[#1d1c1d]">
            {shown.site ?? shown.host}
          </span>
        </div>
        <span data-title className="text-[1.5em] font-bold leading-[1.47] text-[#1264a3]">
          {shown.title ?? page.url}
        </span>
        {shown.description && (
          <span className="line-clamp-5 text-[1.5em] leading-[1.47] text-[#1d1c1d]">
            {shown.description}
          </span>
        )}
        {shown.image && (
          <Pic src={shown.image} shape={own(size)} className="mt-[0.5em] rounded-[0.8em]" />
        )}
      </div>
    </div>
  );
}

function Discord({ shown, page, size }: CardProps) {
  // Discord takes #RRGGBB and #RRGGBBAA; anything else leaves its own grey.
  const accent = /^#([\da-f]{6}|[\da-f]{8})$/i.test(page.html.themeColor ?? "")
    ? page.html.themeColor
    : "#1e1f22";
  if (!shown.title && !shown.description) {
    return (
      <span className="break-all text-[1.6em] leading-[1.375] text-[#006ce7]">
        {page.url}
      </span>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-[0.4em] bg-[#2b2d31]">
      <div className="absolute inset-y-0 left-0 w-[0.4em]" style={{ background: accent }} />
      <div className="flex flex-col pb-[1.6em] pl-[1.6em] pr-[1.6em] pt-[1.2em]">
        <div className="flex gap-[1.6em]">
          <div className="flex min-w-0 flex-1 flex-col gap-[0.5em]">
            {shown.site && (
              <span className="truncate text-[1.2em] leading-[1.33] text-[#dbdee1]">
                {shown.site}
              </span>
            )}
            {shown.title && (
              <span
                data-title
                className="line-clamp-3 text-[1.6em] font-semibold leading-[1.375] text-[#00a8fc]"
              >
                {shown.title}
              </span>
            )}
            {shown.description && (
              <span className="text-[1.4em] leading-[1.29] text-[#dbdee1]">
                {shown.description}
              </span>
            )}
          </div>
          {shown.image && shown.picture === "small" && (
            <Pic
              src={shown.image}
              shape={own(size, 1)}
              className="w-[8em] shrink-0 self-start rounded-[0.4em]"
            />
          )}
        </div>
        {shown.image && shown.picture === "large" && (
          <Pic src={shown.image} shape={own(size)} className="mt-[1.6em] rounded-[0.4em]" />
        )}
      </div>
    </div>
  );
}

/** Each app's card, and how wide it is in the app, in the app's pixels. */
export const cards: Record<SurfaceId, { width: number; Card: ComponentType<CardProps> }> = {
  x: { width: 344, Card: X },
  linkedin: { width: 344, Card: LinkedIn },
  facebook: { width: 344, Card: Facebook },
  whatsapp: { width: 275, Card: WhatsApp },
  imessage: { width: 275, Card: IMessage },
  telegram: { width: 275, Card: Telegram },
  slack: { width: 344, Card: Slack },
  discord: { width: 344, Card: Discord },
};
