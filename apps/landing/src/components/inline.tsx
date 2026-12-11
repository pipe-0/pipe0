import type { ReactNode } from "react";
import {
  hasInline,
  inlinePictures,
  isInlinePicture,
  readInline,
} from "@/lib/inline";

/**
 * A picture in the line: a small glossy object set into running text
 * before the word it shows, written `:square-icon:` (lib/inline.ts).
 *
 * It takes the text's size, so the same picture fits a paragraph and a
 * title: a little higher than the letters, and never higher than the line,
 * so two pictures on lines under each other do not touch. Its margins pull
 * it in, so a line with a picture is exactly as high as a line without.
 * It is not read out: the word next to it says the same.
 *
 * A name that is not in the list is an error, so a typo never prints as
 * `:sqare-icon:` on the page. Posts and reviews are rendered when the site
 * is built, so the build stops on it.
 */
export function Inline({ name }: { name: string }) {
  if (!isInlinePicture(name))
    throw new Error(
      `The text asks for a picture that does not exist, :${name}:. The pictures are ${Object.keys(inlinePictures).join(", ")} (src/lib/inline.ts).`,
    );
  const { width, height } = inlinePictures[name];
  return (
    <img
      data-inline={name}
      src={`/media/inline/${name}.webp`}
      alt=""
      aria-hidden
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      draggable={false}
      // 1.3 letter heights in a paragraph. In a title, whose lines stand
      // closer, as high as the line allows (`lh`; 1.15 where a browser
      // does not know that unit). It stands on the middle of the small
      // letters, raised a little for the capitals. Its size and margins
      // are marked important: a post's text styles every image in it as a
      // full-width figure.
      className="-my-[0.2em]! inline-block! h-[1.15em]! w-auto! max-w-none -translate-y-[0.07em] rounded-none! select-none align-middle supports-[height:1lh]:h-[min(1.3em,0.96lh)]!"
    />
  );
}

/**
 * A title with the pictures written in it: for text that is passed as a
 * string and not written in the MDX body, where they are set at compile
 * time (lib/inline-rehype.ts). A picture and its word stay on one line.
 */
export function inlined(text: string): ReactNode {
  if (!hasInline(text)) return text;
  return readInline(text).map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <span key={i} className="whitespace-nowrap">
        {part.map((piece, j) =>
          typeof piece === "string" ? (
            piece
          ) : (
            <Inline key={j} name={piece.picture} />
          ),
        )}
      </span>
    ),
  );
}
