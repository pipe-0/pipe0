import type { ComponentProps } from "react";
import { preload } from "react-dom";

const WIDTHS = [64, 128, 256, 384, 640, 828, 1080, 1200, 1920, 2048, 3840];

/**
 * On in every production build: pipe0.com is a Cloudflare zone and resizes at
 * /cdn-cgi/image. Local dev and workers.dev have no such path, so the dev
 * server keeps the original files, and a production build shows its raster
 * images there (`vite preview`, a version URL) only when it was built with
 * VITE_IMAGE_TRANSFORMS=0.
 */
const TRANSFORMS =
  import.meta.env.PROD && import.meta.env.VITE_IMAGE_TRANSFORMS !== "0";

const isRaster = (src: string) =>
  src.startsWith("/") && /\.(png|jpe?g|webp)$/i.test(src);

/**
 * The URL for one rendered width of a local raster image. `onerror=redirect`
 * answers with the original file when a transformation fails, as new ones do
 * once the plan's monthly count of them is used up.
 */
export function imageUrl(src: string, width: number) {
  if (!TRANSFORMS || !isRaster(src)) return src;
  return `/cdn-cgi/image/width=${width},quality=75,format=auto,onerror=redirect${src}`;
}

/**
 * An `<img>` that loads lazily, and from Cloudflare Transformations, which do
 * the resizing and format negotiation from the URL. `priority` is for images
 * above the fold: it preloads the image instead.
 */
export function Image({
  src,
  sizes,
  priority,
  alt = "",
  ...props
}: ComponentProps<"img"> & { src: string; priority?: boolean }) {
  const srcSet =
    TRANSFORMS && isRaster(src)
      ? WIDTHS.map((width) => `${imageUrl(src, width)} ${width}w`).join(", ")
      : undefined;
  const imageSizes = srcSet && (sizes ?? `${props.width ?? 1920}px`);
  const url = imageUrl(src, 1920);

  if (priority) {
    preload(url, {
      as: "image",
      fetchPriority: "high",
      imageSrcSet: srcSet,
      imageSizes,
    });
  }

  return (
    <img
      alt={alt}
      src={url}
      srcSet={srcSet}
      sizes={imageSizes}
      decoding="async"
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      {...props}
    />
  );
}
