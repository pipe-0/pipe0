# The plastic mark (Sume)

`logo/mark.webp` and `logo/mark-soft.webp`: pipe0's mark, the two stacked
blocks, cast in the same pale plastic as the well's clouds
(`well_sume.md`). `social.tsx` sets them into the profile pictures and the
special logo.

- `mark.webp`: the upper block pale, the lower one a deeper lavender, as
  the logo has a white block on a grey one. The two stay apart at the size
  of a profile picture in a feed. For light grounds.
- `mark-soft.webp`: pillowy, both blocks in one pale tone. On paper the
  two run together when small; on a dark ground it is the one that holds.

The renders are kept at full size in `logo/render.webp` and
`logo/render-soft.webp`. A new render never comes back the same.

Needs `SUME_KEY` in the environment; never commit the key.

## 1. The render

`POST https://api.sume.com/v1/image-router/generate`, as in `well_sume.md`.
Two reference pictures: the logo for the shape, a cloud for the plastic.

```json
{
  "model": "nano-banana-pro",
  "aspect_ratio": "1:1",
  "resolution": "2K",
  "image_urls": [
    "https://pipe0.com/android-chrome-512x512.png",
    "https://pipe0.com/media/website/well/cloud-1.webp"
  ]
}
```

`mark.webp` (the first of two renders was used, 2026-12-17):

> Create a premium 3D render of the logo mark shown in the first reference
> image, as a real object cast in the material of the toy cloud in the
> second reference image. The object: two identical thick square slabs
> with generously rounded corners and edges, like two chunky rounded
> tiles. They are stacked and overlap exactly as in the logo: the upper
> slab lies on top of the lower one, shifted up and to the right, so the
> lower slab shows along the left and along the bottom. Both are seen from
> the same angle as in the logo, a three-quarter view from above, so each
> slab shows its large flat top face and two side faces. Keep the logo's
> silhouette, proportions and viewing angle exactly; do not add or remove
> parts. Material: smooth, hard, glossy solid plastic, like a premium
> vinyl designer toy fresh out of the mould, in pale lavender (#cbc5f7),
> with a bright soft white studio highlight along the upper edges and a
> deeper lavender indigo only on the shaded side faces and where the upper
> slab shades the lower one. The lower slab is a slightly deeper tone of
> the same lavender. One colour only, monochrome: no outlines, no dark
> lines, no white border, no sticker edge, no text, no letters, no faces.
> The object is centred with wide white space on all sides. Pure seamless
> white background (#ffffff), no floor, no cast shadow. Bright soft studio
> lighting, crisp detail.

`mark-soft.webp` (the first render was used):

> Create a premium 3D render of the logo mark shown in the first reference
> image, as a real object cast in the material of the toy cloud in the
> second reference image. The object: two identical thick square slabs,
> soft and pillowy like the bulges of the cloud: very round corners and
> edges and a slightly domed top, as if gently inflated, yet still clearly
> two flat square blocks. They are stacked and overlap exactly as in the
> logo: the upper slab lies on top of the lower one, shifted up and to the
> right, so the lower slab shows along the left and along the bottom. Both
> are seen from the same angle as in the logo, a three-quarter view from
> above, so each slab shows its large top face and two side faces. Keep
> the logo's silhouette, proportions and viewing angle; do not add or
> remove parts. Material: smooth, hard, glossy solid plastic, like a
> premium vinyl designer toy fresh out of the mould, in pale lavender
> (#cbc5f7), with a bright soft white studio highlight on the upper left
> and a deeper lavender indigo only on the shaded undersides and where the
> upper slab shades the lower one, exactly like the cloud's shaded
> underside. One colour only, monochrome: no outlines, no dark lines, no
> white border, no sticker edge, no text, no letters, no faces. The object
> is centred with wide white space on all sides. Pure seamless white
> background (#ffffff), no floor, no cast shadow. Bright soft studio
> lighting, crisp detail.

## 2. The cut

`film_cut.swift` lifts the mark off the white; the picture is then cut to
the mark's own edges.

```sh
swiftc -O -o cut film_cut.swift
./cut render.png cut.png 0 0 2048 2048
ffmpeg -loop 1 -t 1 -i cut.png -vf "alphaextract,cropdetect=limit=10:round=2:reset=0" -f null - 2>&1 | grep -o "crop=[0-9:]*" | tail -1
ffmpeg -i cut.png -vf "crop=1702:1520:182:254" mark.png   # the answer of the line above
cwebp -q 92 -alpha_q 100 mark.png -o mark.webp
```

Both marks come out 1.12 wide for their height, as the logo's mark is;
`social.tsx` counts on it.
