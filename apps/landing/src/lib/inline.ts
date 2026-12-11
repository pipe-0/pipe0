/**
 * Pictures in the line: a small picture set into running text, as high as
 * the line, before the word it shows. "17 of 22 had a :square-icon: square
 * icon" prints a small square tile before "square icon".
 *
 * A picture is written as its name between colons. That works in the text
 * of a review or a post and in the `title` of a section, a passage or a
 * note. This file is the list of pictures and the reading of the text. The
 * drawing is components/inline.tsx. How to write one, and when, is in
 * components/features/review/README.md. How to make a new picture is in
 * assets/illustrations/inline_fal.md.
 */

/**
 * Every picture, by name. The file is public/media/inline/<name>.webp, cut
 * to the object's edges and 96 pixels high. `width` and `height` are the
 * file's own.
 */
export const inlinePictures = {
  /** A company's square icon: a tile with one letter. */
  "square-icon": { width: 96, height: 96 },
  /** A company's wide logo: the same tile, wide, with the whole name. */
  "wide-logo": { width: 266, height: 96 },
} as const;

export type InlineName = keyof typeof inlinePictures;

/** Whether a name is one of the pictures. */
export const isInlinePicture = (name: string): name is InlineName =>
  name in inlinePictures;

/* `:name:`, with lowercase words and hyphens between the colons. A letter,
   a digit or a colon right before or after means it is something else: a
   pipe's id (people:email:waterfall@1), a time, a ratio. */
const written = () => /(^|[^\w:]):([a-z][a-z0-9]*(?:-[a-z0-9]+)*):(?![\w:])/g;

/** A picture, as it stands in read text. Its name is as written: whether
 *  there is such a picture is checked where it is drawn. */
export type InlinePicture = { picture: string };

/** A picture with the word it belongs to, and whatever touches it: they
 *  stay on one line. */
export type InlineRun = (string | InlinePicture)[];

/** A piece of text that had pictures written in it: plain words, and the
 *  runs that hold a picture. */
export type InlinePart = string | InlineRun;

/* One word, split at the pictures written in it. Mostly the picture is
   the whole word; it can have a bracket or a full stop on it. */
function pieces(word: string): InlineRun | undefined {
  const run: InlineRun = [];
  let at = 0;
  for (const found of word.matchAll(written())) {
    const [whole, before, name] = found;
    run.push(word.slice(at, found.index + before.length), { picture: name });
    at = found.index + whole.length;
  }
  if (run.length === 0) return undefined;
  run.push(word.slice(at));
  return run.filter((piece) => piece !== "");
}

/**
 * Splits text at the pictures written in it. A picture stays on the line of
 * the word after it, so the two come back as one run. At the end of a
 * sentence, or with a comma after it, it stays with the word before it.
 * A browser breaks a line on either side of a picture, whatever kind of
 * space stands there; only a run that does not wrap keeps them together.
 */
export function readInline(text: string): InlinePart[] {
  // Words at the even places, the space between them at the odd ones.
  const tokens = text.split(/(\s+)/);
  const words = tokens.map((token, i) => (i % 2 ? undefined : pieces(token)));
  const word = (i: number) => tokens[i] !== undefined && tokens[i] !== "";

  // Which spaces join the words on either side of them into one run.
  const joins = new Set<number>();
  words.forEach((run, i) => {
    if (!run) return;
    const last = run[run.length - 1];
    if (typeof last !== "string" && word(i + 2)) joins.add(i + 1);
    else if (word(i - 2)) joins.add(i - 1);
  });

  const parts: InlinePart[] = [];
  let plain = "";
  for (let i = 0; i < tokens.length; i += 2) {
    if (!joins.has(i + 1) && !words[i]) {
      plain += tokens[i] + (tokens[i + 1] ?? "");
      continue;
    }
    const run: InlineRun = [];
    for (; ; i += 2) {
      run.push(...(words[i] ?? [tokens[i]]));
      if (!joins.has(i + 1)) break;
      run.push(" ");
    }
    if (plain) parts.push(plain);
    parts.push(run);
    plain = tokens[i + 1] ?? "";
  }
  if (plain) parts.push(plain);
  return parts;
}

/** Whether something written like a picture is in the text. */
export const hasInline = (text: string) => written().test(text);

/**
 * The text without its pictures, for everything that is read and not seen:
 * the .md version of a page, a feed, an index. The word next to a picture
 * already says what it shows. Only the names in the list are taken out, so
 * a `:tada:` in a code example stays.
 */
export function withoutInline(text: string) {
  let plain = "";
  let at = 0;
  for (const found of text.matchAll(written())) {
    const [whole, before, name] = found;
    if (!isInlinePicture(name)) continue;
    const start = found.index + before.length;
    const end = found.index + whole.length;
    const spaceAfter = text[end] === " " || text[end] === "\t";
    const lead = text.slice(at, start);
    // "a :x: word" is "a word"; "a word :x:." is "a word.".
    plain += spaceAfter ? lead : lead.replace(/[ \t]+$/, "");
    at = spaceAfter ? end + 1 : end;
  }
  return plain + text.slice(at);
}
