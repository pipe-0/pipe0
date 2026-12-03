import { paintBackground, type Background } from "./backgrounds";
import type { PlatformSpec } from "./platforms";
import type {
  LinkCard,
  PostAuthor,
  PostMedia,
  QuotedPost,
  SocialPost,
  TextRun,
  VerifiedBadge,
} from "./types";

/**
 * Draws a post as a card on a coloured ground, on a canvas. The canvas the
 * page shows is the image that downloads, so the preview and the file never
 * differ.
 *
 * Sizes are CSS pixels at 1x; `scale` multiplies all of them. The card is
 * set in the platform's own system font stack, the same one x.com falls back
 * to, so the post reads as itself on every machine without loading a font.
 */

const FONT =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const CARD_WIDTH = 600;
const FRAME = 64;
const PAD = 28;
const CONTENT = CARD_WIDTH - PAD * 2;
/** pipe0's mark in the card's bottom right corner. */
const MARK = "pipe0.com";

const colors = {
  card: "#ffffff",
  ink: "#0f1419",
  muted: "#536471",
  link: "#1d9bf0",
  rule: "#eff3f4",
  border: "#cfd9de",
  mark: "#9aa6b2",
  empty: "#eff3f4",
};

const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

/* ---- Images ------------------------------------------------------------ */

/** Loaded images by URL; null for one that failed. Kept between renders. */
export type Images = Map<string, HTMLImageElement | null>;

function postImageUrls(post: QuotedPost): string[] {
  return [
    post.author.avatarUrl,
    post.author.affiliateBadgeUrl,
    ...post.media.map((m) => m.url),
    post.card?.imageUrl,
  ].filter((url): url is string => Boolean(url));
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    // The image hosts allow cross-origin reads; without this the canvas
    // would be tainted and could not be exported.
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 8000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

/** Loads every image the post draws that `images` does not hold yet. */
export async function loadPostImages(post: SocialPost, images: Images) {
  const urls = [
    ...postImageUrls(post),
    ...(post.quote ? postImageUrls(post.quote) : []),
  ].filter((url) => !images.has(url));
  const loaded = await Promise.all(urls.map(loadImage));
  urls.forEach((url, i) => images.set(url, loaded[i]));
}

/* ---- Text -------------------------------------------------------------- */

let measurer: CanvasRenderingContext2D | null = null;
function measure(text: string, f: string) {
  measurer ??= document.createElement("canvas").getContext("2d")!;
  measurer.font = f;
  return measurer.measureText(text).width;
}

type Piece = { text: string; link?: boolean; x: number };
type Line = Piece[];

const lineWidth = (line: Line, f: string) => {
  const last = line.at(-1);
  return last ? last.x + measure(last.text, f) : 0;
};

/** Shortens `text` with an ellipsis until it fits `max`. */
function fit(text: string, f: string, max: number) {
  if (measure(text, f) <= max) return text;
  const chars = Array.from(text);
  while (chars.length > 0 && measure(`${chars.join("")}…`, f) > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

const graphemes = (text: string) =>
  Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);

/**
 * Breaks runs into lines no wider than `max`, at spaces where it can and
 * between characters where a word is wider than a line. With `maxLines`, the
 * text past it is cut and the last line ends on an ellipsis; `ellipsis` ends
 * the text on one in any case.
 */
function wrap(
  runs: TextRun[],
  f: string,
  max: number,
  { maxLines, ellipsis }: { maxLines?: number; ellipsis?: boolean } = {},
): Line[] {
  const lines: Line[] = [[]];
  let x = 0;
  const push = (text: string, link?: boolean) => {
    lines.at(-1)!.push({ text, link, x });
    x += measure(text, f);
  };
  const newLine = () => {
    lines.push([]);
    x = 0;
  };

  for (const run of runs) {
    for (const token of run.text.split(/(\n|[^\S\n]+)/)) {
      if (!token) continue;
      if (token === "\n") {
        newLine();
      } else if (/^\s+$/.test(token)) {
        if (x > 0) push(token, run.link);
      } else {
        const width = measure(token, f);
        if (x > 0 && x + width > max) newLine();
        if (width <= max) {
          push(token, run.link);
        } else {
          for (const g of graphemes(token)) {
            if (x > 0 && x + measure(g, f) > max) newLine();
            push(g, run.link);
          }
        }
      }
    }
  }

  const cut = maxLines !== undefined && lines.length > maxLines;
  const kept = cut ? lines.slice(0, maxLines) : lines;
  if (cut || ellipsis) {
    const last = kept.at(-1)!;
    // Drop trailing spaces, then whole pieces, then characters, until the
    // ellipsis fits on the line.
    while (last.length > 0 && /^\s+$/.test(last.at(-1)!.text)) last.pop();
    while (last.length > 0 && lineWidth(last, f) + measure("…", f) > max) {
      const piece = last.at(-1)!;
      const chars = Array.from(piece.text);
      chars.pop();
      if (chars.length === 0) last.pop();
      else piece.text = chars.join("");
    }
    const end = last.at(-1);
    if (end) end.text += "…";
    else last.push({ text: "…", x: 0 });
  }
  return kept;
}

/* ---- Drawing ----------------------------------------------------------- */

type Op = (ctx: CanvasRenderingContext2D) => void;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Draws `img` to cover the box, cropped from its centre. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!img) {
    ctx.fillStyle = colors.empty;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(
    img,
    (img.naturalWidth - sw) / 2,
    (img.naturalHeight - sh) / 2,
    sw,
    sh,
    x,
    y,
    w,
    h,
  );
}

/** Text whose box starts at `top` and is `height` tall, centred in it. */
function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  top: number,
  height: number,
  f: string,
  color: string,
  align: CanvasTextAlign = "left",
) {
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, top + height / 2 + 0.5);
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: Line[],
  x: number,
  top: number,
  lineHeight: number,
  f: string,
  linkColor: string,
) {
  lines.forEach((line, i) => {
    for (const piece of line) {
      drawText(ctx, piece.text, x + piece.x, top + i * lineHeight, lineHeight, f, piece.link ? linkColor : colors.ink);
    }
  });
}

const VERIFIED =
  "M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z";

function drawVerified(
  ctx: CanvasRenderingContext2D,
  kind: VerifiedBadge,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  if (kind === "gold") {
    const gold = ctx.createLinearGradient(0, 0, 24, 24);
    gold.addColorStop(0, "#f4e72a");
    gold.addColorStop(0.5, "#cd8105");
    gold.addColorStop(1, "#f4e72a");
    ctx.fillStyle = gold;
  } else {
    ctx.fillStyle = kind === "grey" ? "#829aab" : colors.link;
  }
  // The tick is a hole in the rosette, so the card shows through it.
  ctx.fill(new Path2D(VERIFIED), "evenodd");
  ctx.restore();
}

function drawLogo(
  ctx: CanvasRenderingContext2D,
  logo: PlatformSpec["logo"],
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / logo.viewBox, size / logo.viewBox);
  ctx.fillStyle = logo.color;
  ctx.fill(new Path2D(logo.path));
  ctx.restore();
}

function drawAvatar(
  ctx: CanvasRenderingContext2D,
  author: PostAuthor,
  images: Images,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  roundRect(ctx, x, y, size, size, author.avatarShape === "square" ? size * 0.2 : size / 2);
  ctx.clip();
  drawCover(ctx, images.get(author.avatarUrl), x, y, size, size);
  ctx.restore();
}

/**
 * The name with its badges after it, cut short so the badges always fit.
 * Returns the x where the line ends.
 */
function drawName(
  ctx: CanvasRenderingContext2D,
  author: PostAuthor,
  images: Images,
  x: number,
  top: number,
  height: number,
  size: number,
  max: number,
) {
  const f = font(700, size);
  const badge = size + 2;
  const badges =
    (author.verified ? badge + 3 : 0) +
    (author.affiliateBadgeUrl ? badge - 2 + 4 : 0);
  const name = fit(author.name, f, max - badges);
  drawText(ctx, name, x, top, height, f, colors.ink);
  let end = x + measure(name, f);
  const mid = top + height / 2;
  if (author.verified) {
    drawVerified(ctx, author.verified, end + 3, mid - badge / 2, badge);
    end += badge + 3;
  }
  if (author.affiliateBadgeUrl) {
    const s = badge - 2;
    const bx = end + 4;
    const by = mid - s / 2;
    ctx.save();
    roundRect(ctx, bx, by, s, s, 3);
    ctx.clip();
    drawCover(ctx, images.get(author.affiliateBadgeUrl), bx, by, s, s);
    ctx.restore();
    roundRect(ctx, bx + 0.25, by + 0.25, s - 0.5, s - 0.5, 3);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 0.5;
    ctx.stroke();
    end = bx + s;
  }
  return end;
}

/** Heights of a media grid: one item keeps its shape within limits, more
 *  share a 16:9 box the way the platform lays them out. */
function mediaHeight(media: PostMedia[], images: Images, width: number) {
  if (media.length === 1) {
    const img = images.get(media[0].url);
    const ratio = media[0].width
      ? media[0].height / media[0].width
      : img
        ? img.naturalHeight / img.naturalWidth
        : 0.5625;
    return width * Math.min(1.25, Math.max(0.5, ratio));
  }
  return width * 0.5625;
}

function mediaCells(n: number, x: number, y: number, w: number, h: number) {
  const g = 2;
  const half = (w - g) / 2;
  const halfH = (h - g) / 2;
  if (n === 1) return [[x, y, w, h]];
  if (n === 2) return [[x, y, half, h], [x + half + g, y, half, h]];
  if (n === 3) {
    return [
      [x, y, half, h],
      [x + half + g, y, half, halfH],
      [x + half + g, y + halfH + g, half, halfH],
    ];
  }
  return [
    [x, y, half, halfH],
    [x + half + g, y, half, halfH],
    [x, y + halfH + g, half, halfH],
    [x + half + g, y + halfH + g, half, halfH],
  ];
}

function drawMedia(
  ctx: CanvasRenderingContext2D,
  media: PostMedia[],
  images: Images,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
) {
  const items = media.slice(0, 4);
  mediaCells(items.length, x, y, w, h).forEach(([cx, cy, cw, ch], i) => {
    drawCover(ctx, images.get(items[i].url), cx, cy, cw, ch);
    if (items[i].kind === "video") {
      const r = Math.min(24, cw / 6);
      const mx = cx + cw / 2;
      const my = cy + ch / 2;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.3, my - r * 0.45);
      ctx.lineTo(mx + r * 0.5, my);
      ctx.lineTo(mx - r * 0.3, my + r * 0.45);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }
  });
}

/* ---- Layout ------------------------------------------------------------ */

/** Lays out a block of the card; `height` is its height, `draw` paints it
 *  with its top left corner at the origin. */
type Block = { height: number; draw: Op };

function mediaBlock(
  media: PostMedia[],
  images: Images,
  width: number,
  theme: Theme,
): Block {
  const h = mediaHeight(media, images, width);
  return {
    height: h,
    draw: (ctx) => {
      ctx.save();
      roundRect(ctx, 0, 0, width, h, 16);
      ctx.clip();
      drawMedia(ctx, media, images, 0, 0, width, h, theme.link);
      ctx.restore();
      roundRect(ctx, 0.5, 0.5, width - 1, h - 1, 16);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      ctx.stroke();
    },
  };
}

function cardBlock(card: LinkCard, images: Images, width: number): Block {
  const h = width / 1.91;
  const title = font(400, 13);
  const from = font(400, 13);
  return {
    height: h + 24,
    draw: (ctx) => {
      ctx.save();
      roundRect(ctx, 0, 0, width, h, 16);
      ctx.clip();
      drawCover(ctx, images.get(card.imageUrl), 0, 0, width, h);
      if (card.title) {
        const text = fit(card.title, title, width - 48);
        const tw = measure(text, title);
        roundRect(ctx, 12, h - 12 - 22, tw + 12, 22, 4);
        ctx.fillStyle = "rgba(0, 0, 0, 0.77)";
        ctx.fill();
        drawText(ctx, text, 18, h - 12 - 22, 22, title, "#ffffff");
      }
      ctx.restore();
      roundRect(ctx, 0.5, 0.5, width - 1, h - 1, 16);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (card.domain) {
        drawText(ctx, `From ${card.domain}`, 0, h + 4, 20, from, colors.muted);
      }
    },
  };
}

function quoteBlock(
  quote: QuotedPost,
  images: Images,
  width: number,
  theme: Theme,
): Block {
  const inner = 12;
  const head = 20;
  const textFont = font(400, 15);
  const lineHeight = 20;
  // A quoted post runs its paragraphs together, the way X shows it.
  const text = quote.text.map((run) => ({
    ...run,
    text: run.text.replace(/\s*\n\s*/g, " "),
  }));
  const lines = text.length
    ? wrap(text, textFont, width - inner * 2, {
        maxLines: 4,
        ellipsis: quote.truncated,
      })
    : [];
  const textTop = inner + head + 6;
  const textBottom = textTop + lines.length * lineHeight;
  const media = quote.media.length
    ? { top: textBottom + 12, height: mediaHeight(quote.media, images, width) }
    : undefined;
  const height = media ? media.top + media.height : textBottom + inner;

  return {
    height,
    draw: (ctx) => {
      ctx.save();
      roundRect(ctx, 0, 0, width, height, 16);
      ctx.clip();
      drawAvatar(ctx, quote.author, images, inner, inner, head);
      const nameEnd = drawName(ctx, quote.author, images, inner + head + 6, inner, head, 15, width - inner * 2 - head - 6 - 80);
      drawText(
        ctx,
        fit(quote.author.subtitle, font(400, 15), width - inner - (nameEnd + 4)),
        nameEnd + 4,
        inner,
        head,
        font(400, 15),
        colors.muted,
      );
      drawLines(ctx, lines, inner, textTop, lineHeight, textFont, theme.link);
      if (media) drawMedia(ctx, quote.media, images, 0, media.top, width, media.height, theme.link);
      ctx.restore();
      roundRect(ctx, 0.5, 0.5, width - 1, height - 1, 16);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      ctx.stroke();
    },
  };
}

const oneDecimal = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const noDecimal = new Intl.NumberFormat("en-US", { notation: "compact" });
const full = new Intl.NumberFormat("en-US");
/** Counts the way each platform writes them: 1.1K, 13K, 126K, 2.6M on X;
 *  every digit (47,789) on LinkedIn. */
const counts = {
  compact: (n: number) => {
    const short = oneDecimal.format(n);
    return parseFloat(short) >= 10 ? noDecimal.format(n) : short;
  },
  full: (n: number) => full.format(n),
};

/** What differs between platforms in the drawing. */
type Theme = { link: string; count: (n: number) => string };

function metaLine(post: SocialPost) {
  const date = new Date(post.createdAt);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
  return { when: `${time} · ${day}`, views: post.views };
}

/**
 * Renders the post into `canvas`, sizing the canvas to fit it. The card is
 * CARD_WIDTH wide on a FRAME of ground, as tall as its content.
 */
export function renderPost(
  canvas: HTMLCanvasElement,
  post: SocialPost,
  platform: PlatformSpec,
  background: Background,
  images: Images,
  scale = 2,
) {
  const blocks: { top: number; draw: Op }[] = [];
  let y = PAD;
  const theme: Theme = { link: platform.link, count: counts[platform.counts] };

  // Header: avatar, name and handle, the platform's mark on the right.
  const avatar = 48;
  blocks.push({
    top: y,
    draw: (ctx) => {
      drawAvatar(ctx, post.author, images, 0, 0, avatar);
      const x = avatar + 12;
      const { subtitle } = post.author;
      // Without a second line the name sits level with the avatar's middle.
      drawName(ctx, post.author, images, x, subtitle ? 3 : 13, 21, 16, CONTENT - x - 40);
      if (subtitle) {
        drawText(ctx, fit(subtitle, font(400, 15), CONTENT - x - 40), x, 25, 20, font(400, 15), colors.muted);
      }
      drawLogo(ctx, platform.logo, CONTENT - 22, 13, 22);
    },
  });
  y += avatar + 16;

  // The text.
  const textFont = font(400, 18);
  const lineHeight = 26;
  if (post.text.length) {
    const lines = wrap(post.text, textFont, CONTENT, { ellipsis: post.truncated });
    blocks.push({
      top: y,
      draw: (ctx) => drawLines(ctx, lines, 0, 0, lineHeight, textFont, theme.link),
    });
    y += lines.length * lineHeight;
  }

  const attach = (block: Block) => {
    y += 14;
    blocks.push({ top: y, draw: block.draw });
    y += block.height;
  };
  if (post.media.length) attach(mediaBlock(post.media, images, CONTENT, theme));
  else if (post.card) attach(cardBlock(post.card, images, CONTENT));
  if (post.quote) attach(quoteBlock(post.quote, images, CONTENT, theme));

  // When it was posted, and how often it was seen.
  y += 16;
  const meta = metaLine(post);
  blocks.push({
    top: y,
    draw: (ctx) => {
      const f = font(400, 15);
      drawText(ctx, meta.when, 0, 0, 20, f, colors.muted);
      if (meta.views) {
        let x = measure(meta.when, f);
        drawText(ctx, " · ", x, 0, 20, f, colors.muted);
        x += measure(" · ", f);
        const n = theme.count(meta.views);
        drawText(ctx, n, x, 0, 20, font(700, 15), colors.ink);
        x += measure(n, font(700, 15));
        const label = meta.views === 1 ? platform.views.one : platform.views.other;
        drawText(ctx, ` ${label}`, x, 0, 20, f, colors.muted);
      }
    },
  });
  y += 20;

  // The counts, and pipe0's mark in the corner.
  y += 16;
  blocks.push({
    top: y,
    draw: (ctx) => {
      ctx.fillStyle = colors.rule;
      ctx.fillRect(0, 0, CONTENT, 1);
      const rowTop = 17;
      const markFont = font(500, 13);
      const markWidth = measure(MARK, markFont);
      let x = 0;
      for (const stat of post.stats) {
        const n = theme.count(stat.value);
        const label = ` ${stat.value === 1 ? stat.one : stat.other}`;
        const w = measure(n, font(700, 15)) + measure(label, font(400, 15));
        if (x + w > CONTENT - markWidth - 16) break;
        drawText(ctx, n, x, rowTop, 20, font(700, 15), colors.ink);
        drawText(ctx, label, x + measure(n, font(700, 15)), rowTop, 20, font(400, 15), colors.muted);
        x += w + 16;
      }
      drawText(ctx, MARK, CONTENT, rowTop, 20, markFont, colors.mark, "right");
    },
  });
  y += 17 + 20 + PAD - 4;

  const cardHeight = Math.ceil(y);
  const width = CARD_WIDTH + FRAME * 2;
  const height = cardHeight + FRAME * 2;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = "high";
  paintBackground(ctx, background, width, height);

  // The card, lifted off the ground by a soft shadow.
  ctx.save();
  roundRect(ctx, FRAME, FRAME, CARD_WIDTH, cardHeight, 24);
  ctx.shadowColor = "rgba(16, 24, 48, 0.14)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = colors.card;
  ctx.fill();
  ctx.shadowColor = "rgba(16, 24, 48, 0.06)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fill();
  ctx.restore();

  for (const block of blocks) {
    ctx.save();
    ctx.translate(FRAME + PAD, FRAME + block.top);
    block.draw(ctx);
    ctx.restore();
  }
}
