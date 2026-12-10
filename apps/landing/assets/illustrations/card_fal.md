# The social card's picture (fal.ai)

`card/night.webp`: the picture under the name on the social card
(`public/media/website/social-card-*.jpg`, drawn by `card.tsx`, which every
page shares as its Open Graph image).

It is the night from the hero film: the helper asleep, alone, first light
along the horizon. The card is a place with someone in it, and the name in
the sky above: the logo's wordmark alone, small, in the picture's own
lavender. It carries no pitch and no customer logos; whatever shows the card
prints the page's title next to it.

The mark is not on it. It is a sticker (grey blocks on a white backing) and
has no one-colour form; the sticker sits on a picture as a patch of white,
and two one-colour marks made up for this card (thin lines, then solid
blocks) did not hold up. A one-colour mark is a job for the whole brand, not
for one card.

Two cards came before it and both were thrown out. One was a colourful
mountain under a blue sky, which copied a picture from another company's
card in a look the site does not have. The other was the homepage's well
with the footer's logo block, which was a piece of the site put on a card.
This one takes what the pictures we liked have in common (a calm place, one
small thing in a large quiet field, almost nothing else) and builds it from
pipe0's own cast and colours.

An earlier render of this night had the helper beside its alarm clock, both
tiny. The clock went: one figure is quieter than two. And the helper grew: a
card is mostly seen a third of its size or smaller, where a tiny figure is a
speck.

The picked render is kept in `card/` (WebP, 4128 wide, 514 KB), so the card
can be drawn again at another size or crop without rendering again. A new
render never comes back the same. It is kept at a higher quality than the
other sources because a smooth dark sky is where a harder squeeze shows
first.

Needs `FAL_KEY` in the environment; never commit the key.

## 1. The scene: `fal-ai/nano-banana-pro/edit`

`image_urls`: `film/sleep.webp` (as a PNG), which pins the helper and the
plastic. `aspect_ratio: "16:9"`, `resolution: "2K"`, four renders; the
fourth was picked. It is the one with a level band of light. The others put
a dome of light behind the helper, which reads as a sun, and a sun behind a
subject is the first card again.

> Create a new premium 3D illustration in exactly the style, material and
> quality of the reference image: smooth glossy plastic, Pixar or Apple
> marketing quality. A wide shot of a quiet night just before dawn, most of
> it empty sky. The sky is a perfectly smooth, clean gradient: deep indigo
> blue (#171866) at the top, turning slowly to royal indigo (#2a35a0) lower
> down. Only in the lowest part of the sky, a thin, low band of first dawn
> light lies along the entire horizon from the left edge to the right edge:
> soft lavender, turning to warm peach right at the horizon line, a little
> brighter in the middle. A smooth, glossy, pale lavender-white floor fills
> the bottom quarter of the frame; where it meets the sky there is a
> perfectly level, straight horizon line; the floor continues out of the
> bottom of the frame, with no front edge, no step and no table edge. On the
> floor, exactly in the horizontal middle of the frame, sits one small
> figure, alone: the pale lavender blob from the reference, asleep with
> closed eyes and its indigo two-leaf sprout drooping, seen from the front,
> with its exact look, colours and glossy material. It is small in the
> frame: one tenth of the frame width. A faint soft reflection of it on the
> floor. Nothing else in the picture. Calm, minimal, cinematic. No text, no
> letters, no numbers, no logos, no people, no frame or border, no stars, no
> moon, no clouds, no sun, no clock.

The floor takes a quarter of the frame so the helper can stand a fifth of
the way up the card: X prints the page's title over the bottom sixth of the
picture.

## 2. The same picture, larger: `fal-ai/nano-banana-pro/edit`

`image_urls`: the picked scene. `resolution: "4K"`, two renders; the first
was picked. The card shows the helper larger than the 2K render holds it,
and a render drawn larger by the browser is soft beside the letters.

> Reproduce this exact image at higher resolution and with finer detail.
> Keep everything identical: the same composition and framing, the same
> smooth night sky gradient, the same band of dawn light along the horizon,
> the same pale glossy floor and straight level horizon, and the same
> sleeping lavender blob with its drooping two-leaf sprout, at the same size
> and in the same place, with the same reflection. Change nothing, add
> nothing, remove nothing. No text, no letters, no logos, no stars, no
> clouds, no sun.

It comes back the same picture, a little more violet: the sky gains red, the
band turns from peach to pink. Step 3 takes that out again.

What an edit cannot do is move or resize anything: asked to pull the camera
back or to soften a glow, it returns the same frame, or a sun three times
the size. Composition is decided in step 1. It will take one thing out
cleanly, though: the clock came out of the earlier render in one go.

## 3. The card: `card.tsx`

```sh
ffmpeg -i big.png -vf "curves=r='0/0 0.09/0.067 0.16/0.129 0.216/0.196 0.565/0.565 1/1':g='0/0 0.063/0.07 0.145/0.149 0.208/0.224 0.475/0.506 0.784/0.80 1/1':b='0/0 0.35/0.33 0.51/0.505 0.64/0.64 0.78/0.762 0.84/0.83 0.93/0.914 1/0.985',scale=4128:2304:flags=lanczos" night.png
cwebp -q 95 -m 6 -sharp_yuv night.png -o card/night.webp
pnpm exec tsx assets/illustrations/card.tsx
```

The curves are the difference between the two renders, measured at nine
places (sky, haze, band, floor, helper), so the large one has the first
one's colours.

`card.tsx` places the render so the helper stands under the middle of the
card at the width it is given, lets the light fall off towards the corners,
sets the wordmark (the letters of `public/logo-dark.svg`) in the sky above
it, lays a fine grain over all of it and writes the JPEG at twice the card's
layout size. The numbers that say where the helper and the horizon are in
the render sit at the top of that file; a new render needs new ones.
