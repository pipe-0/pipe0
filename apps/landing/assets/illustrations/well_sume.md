# The well's clouds (Sume)

`public/media/website/well/cloud-{1,2,3,4}.webp`: the four toy clouds that
wind into the gravity well on the homepage
(`src/components/landing/landing-well.tsx`). About 40 KB in all.

One render, cut into four. The render is kept at full size in
`well/clouds.webp` next to this file, so a cloud can be cut again without
rendering it again. A new render never comes back the same.

Needs `SUME_KEY` in the environment; never commit the key.

## 1. The render

`POST https://api.sume.com/v1/image-router/generate`, with
`Authorization: Bearer $SUME_KEY`. The answer is a job; poll its
`status_url` until `terminal`, then read the picture's address from
`result_url` (`data.result.artifacts[0].url`).

```json
{
  "model": "nano-banana-pro",
  "aspect_ratio": "1:1",
  "resolution": "2K",
  "image_urls": [
    "https://pipe0.com/media/website/illustrations/scene-research.webp"
  ]
}
```

> Create a new premium 3D illustration in exactly the material, light and
> quality of the reference image. Four separate toy clouds and nothing
> else, arranged in a two by two grid, each in its own quarter of the
> picture with wide white space between them, none touching. Each cloud is
> smooth, hard, glossy solid plastic, like a premium vinyl designer toy: a
> chunky, rounded cumulus shape made of a few big soft bulges with a
> flatter underside, perfectly even surfaces, clear soft studio reflections
> along the top. Colour: pale lavender (#cbc5f7), with a deeper lavender
> indigo in the shaded underside and a bright white highlight on top. Each
> of the four has a different silhouette: one wide and low, one tall and
> puffy, one small and round, one long with three bumps. No faces, no eyes,
> no rain, no lightning, no characters, no text, no letters. Seen from the
> front and very slightly above. Pure seamless white background (#ffffff),
> no floor, no cast shadows. Bright soft studio lighting, crisp detail.

The first render was used (2026-12-14).

## 2. The cut

`film_cut.swift` (macOS Vision) lifts each cloud off the white. Its
arguments are a box in the render, from the top left: x, y, width, height.

```sh
swiftc -O -o cut film_cut.swift
./cut clouds.png c1.png 60 160 920 720
./cut clouds.png c2.png 1060 240 960 560
./cut clouds.png c3.png 140 1260 760 560
./cut clouds.png c4.png 1060 1290 960 530
for i in 1 2 3 4; do
  cwebp -q 86 -alpha_q 90 -resize 460 0 c$i.png -o cloud-$i.webp
done
```

The boxes' proportions are the `ratio` table in `landing-well.tsx`.

## 3. The lift

The render's undersides are a dark indigo, much darker than anything in the
level pictures. `well/lift.py` brings only that shade up (2026-12-26). Run
it once on freshly cut clouds; a second run lifts them again.

```sh
uv run --with opencv-python-headless --with numpy \
  python well/lift.py cloud-1.webp cloud-2.webp cloud-3.webp cloud-4.webp
```
