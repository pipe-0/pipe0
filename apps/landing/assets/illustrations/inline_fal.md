# Pictures in the line (fal.ai)

`public/media/inline/<name>.webp`, the small glossy objects set into running
text (`:square-icon:`, `src/lib/inline.ts`, drawn by
`src/components/inline.tsx`). Each is a still from fal.ai's
`fal-ai/nano-banana-pro`, cut from its white backdrop and saved 96 pixels
high. Needs `FAL_KEY` in the environment; never commit the key.

The scripts are in the video repo (`video-pipeline/scripts/film`). The
prompts and the two renders the set is built on are in
`video-pipeline/film/inline/board/`.

## What a picture has to be

A picture is shown 20 pixels high in a paragraph and 35 in a section title.
At 20 pixels almost nothing of a render is left, so:

- **One object, seen straight on.** No angle, no floor, no shadow, no
  second object.
- **One bold shape with one feature on it.** The letter on the tile is about
  60% of the tile's height. Anything under a third of the height is a smudge
  at 20 pixels.
- **It shows the thing the word names**, not a sign for it. "Square icon"
  is a square icon.
- **One family.** Every picture is the same thick glossy plastic in our
  indigo (#4350e0) with white features raised from it, the same corner
  rounding, the same highlight along the top edge. That comes from
  rendering each new picture with `square-letter-2.png` as its reference.
- **Two shapes only:** square, and wide at about 2.8 to 1. Nothing taller
  than it is wide; it would push the lines apart.
- **No real company's logo.** A company is "acme".

Judge a render in the text at real size, never in the 2K file. A picture
that needs a second look at 20 pixels is dropped.

## 1. Render

```sh
cd video-pipeline
tsx scripts/film/keyframes.ts film/inline/board/shots.json <shot> --n 2
```

The look, added to every prompt (`look` in `shots.json`):

> This is an icon that will be shown tiny, about 22 pixels tall, like an
> emoji in a line of text. So it is one bold, simple, compact shape with
> very few and very large features: no thin parts, no small details, no
> texture, no text other than what is described. Seen exactly straight on
> from the front, a flat frontal view with no rotation and no tilt. Smooth
> glossy plastic like a toy block or a candy-coloured key cap, softly
> rounded edges, one soft highlight along the top edge. Charming, Pixar or
> Apple product marketing quality. Pure seamless white background
> (#ffffff), no floor, no cast shadow, bright soft studio lighting, crisp
> edges

`square-icon` (`square-letter`, `1:1`, no reference; the second of two was
picked for its plain letter):

> A premium 3D icon: one thick rounded-square tile, like a chunky app icon,
> in saturated indigo blue (#4350e0). On its front sits one very bold, very
> large lowercase white letter 'a' in a rounded geometric sans-serif,
> slightly raised from the surface, filling most of the tile. Nothing else
> on the tile. The tile is exactly as wide as it is tall and fills most of
> the square frame, centred, with an even white margin all round

`wide-logo` (`wide-name`, `21:9`, reference `square-letter-2.png`, so it
goes through the edit endpoint; the first of three was picked):

> Create a new premium 3D icon that is the wide sibling of the tile in the
> reference image: the same thick tile in the same saturated indigo blue
> glossy plastic, with the same corner rounding and the same soft highlight
> along the top edge, but stretched sideways into a horizontal name plate
> about three times as wide as it is tall. On its front sits the lowercase
> word 'acme' in the same very bold white rounded letters, slightly raised
> from the surface. The first letter is exactly the 'a' from the reference
> image, at the same size relative to the plate's height, and the other
> three letters match it in weight and height. The four letters are evenly
> spaced and fill most of the plate. Nothing else on the plate. The plate
> fills almost the whole width of the wide frame, centred, with an even
> white margin all round

A new picture is a new shot in `shots.json` with `square-letter-2.png` as
its reference, and a prompt that starts from the tile: "the same tile, with
… in place of the letter".

## 2. Cut out and save

`icons.py --key` cuts the object from the white backdrop (fal's matting
model punches holes into white letters), crops to its edges and writes it
96 pixels high. `cwebp` makes the file the site serves, 3 to 5 KB.

```sh
uv run --with pillow --with numpy --with scipy python -I scripts/film/icons.py \
  film/inline/board work/inline-cut work/inline-out --key --sizes 512,96 \
  square-letter-2=square-icon wide-name-1=wide-logo
for name in square-icon wide-logo; do
  cwebp -q 90 -alpha_q 100 -m 6 work/inline-out/$name-96.png \
    -o ../duo/open/apps/landing/public/media/inline/$name.webp
done
```

`work/inline-out/check.png` shows each picture at 44, 28 and 22 pixels on
white, grey and black.

## 3. Add it to the list

One line in `inlinePictures` (`src/lib/inline.ts`) with the file's width
and height, and a row in the table in
`src/components/features/review/README.md`. Then look at it in a paragraph
and in a title, on a phone's width too.

## Tried and dropped

- **A four-pointed star on the tile.** It reads as an AI product's mark.
- **A smiling face on the tile, and face plus name on the plate.** The tile
  was charming. On the plate the face and four letters were each too small
  at 20 pixels.
