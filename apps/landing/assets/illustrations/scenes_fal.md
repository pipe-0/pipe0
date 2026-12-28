# Scene stills (fal.ai)

`public/media/website/illustrations/scene-*.webp`: the pictures on the
marketing pages below the hero. They are the four agents from the hero
knife (`knife_fal.md`) at work, so every section speaks the picture
language the headline starts. Used by `landing-story.tsx` (`Scene`), the
surfaces cards, the Products menu, `/mcp` and `/enrichment-api`.

They are glossy plastic, not clay. Clay figures are the visual identity of
Clay, a direct competitor, so nothing on the site should look modelled by
hand. The scenes are rendered first and given their material in a second
pass (below), which is also how to restyle them again without losing the
compositions.

Stills on purpose. A reader is reading next to them, and anything that
moves beside the words competes with them. They are also 17 to 34 KB each,
where a loop was 100 to 400 KB.

The three pale level pictures are the exception since 2026-12-14: each also
has a clip that runs once and comes to rest as the still ("Level clips",
further down).

The picked renders are kept at full size in `scenes/` next to this file
(WebP, about 1 MB in all), so a still can be cropped or encoded again
without rendering it again. A new render never comes back the same.

`moment` is in `scenes/` but not on the site at the moment: the band it
illustrated was cut from the homepage.

Needs `FAL_KEY` in the environment; never commit the key.

## 1. Render: `fal-ai/nano-banana-pro/edit`

`image_urls`: the hero knife's poster (`knife.webp`, as a PNG), which pins
the characters, the clay and the light. `resolution: "2K"`, three renders
per scene, `aspect_ratio: "4:3"` (`"3:4"` for `moment`). The prompt is one
shared opening, the scene, and one shared close.

Opening:

> Create a new premium 3D illustration in exactly the style of the
> reference image, using its characters. The reference shows four cute clay
> characters: a blocky orange pixel-art crab with raised claws, two small
> dark eyes and a smile; a puffy four-pointed sparkle star with a blue to
> violet gradient and two tiny white eyes; a glossy black ball with two big
> white cartoon eyes; and a pale lavender pebble-shaped blob with a tiny
> indigo two-leaf sprout on top and small navy eyes. Keep each character's
> exact look and colors. Do not show the red knife.

Close:

> Everything is made of smooth, clean, soft matte clay with gently rounded
> shapes, in bright, saturated, cheerful candy colors: sunny yellow,
> orange, coral red, mint green, sky blue, indigo blue and white. Colorful,
> light and lively, never dark, dull or dirty. Friendly and charming, Pixar
> or Apple product marketing quality. Pure seamless white background
> (#ffffff), a very soft small contact shadow, bright soft studio lighting,
> crisp detail. The whole scene sits in the middle of the frame with wide
> white margins on all sides. No text, no letters, no numbers, no logos.

The colour sentence matters. An earlier set in the brand's indigo, white
and navy alone read as dark and grimy next to the hero. The words "soft
matte clay" are still in this prompt because the hero's characters are
described that way and the model keeps them on model with it; the next step
takes the clay out.

Scenes:

- `moment`: the four characters stand on each other's shoulders in a
  slightly wobbly tower. From bottom to top: the lavender blob, the orange
  pixel crab, the blue-violet star, and on top the black ball. Above them,
  a glowing warm yellow lightbulb hangs on a thin cord from the top of the
  frame. The black ball looks up at it and stretches as high as it can, but
  the lightbulb is still just out of reach: a clear small gap remains
  between them. All four look up, hopeful.
- `research`: the glossy black ball character peers through a large
  magnifying glass with a chunky orange rim and handle. Under the glass
  lies a small white clay profile card showing a simple round
  head-and-shoulders figure in sky blue and three short colored lines. The
  glass makes part of the card look bigger. Only this one character
  appears.
- `systems`: the orange pixel crab runs a cute little clay machine. The
  machine is a rounded sky blue box with a sunny yellow funnel on top, a
  coral red lever on its side and two round dials. A short mint green
  conveyor belt comes out of the machine carrying a neat row of five small
  white clay envelopes with colored seals, evenly spaced. The crab holds
  the lever with one claw and looks pleased. Only this one character
  appears.
- `infrastructure`: the pale lavender blob with the indigo sprout looks
  after a small free-standing machine made of chunky clay pipes in indigo
  blue, sunny yellow, coral red and mint green, with round joints, a red
  valve wheel and a small round pressure gauge. The pipes rise from a low
  base, and every pipe end is closed with a rounded cap, so no pipe leaves
  the picture. Three pipes bend down into three outlets, and small colored
  clay balls drop from each outlet into three little matching bins. The
  blob wears a tiny sunny yellow hard hat and stands beside the bins. Only
  this one character appears. Nothing touches the edges of the frame.
- `sheets`: a chunky clay spreadsheet lies tilted toward the viewer like a
  tray: a thick rounded white slab with a neat grid of square cells, five
  columns by four rows. About half of the cells hold bright colored tiles
  in indigo blue, sunny yellow, coral red and mint green; the rest are
  empty white. The pale lavender blob stands on the sheet and carries one
  more colored tile to an empty cell. A small round sunny yellow alarm
  clock stands beside the sheet. Only this one character appears.
- `mcp`: in the middle stands a rounded indigo blue hub block with three
  round sockets and a small glowing white light. The orange pixel crab, the
  blue-violet star and the black ball are arranged around it, and each is
  connected to the hub by its own chunky curly cable with a plug: one cable
  sunny yellow, one coral red, one mint green. All three plugs are plugged
  in. The characters look happy. Only these three characters appear.
- `slack`: a big puffy white clay speech bubble with a small tail, and on
  its front a chunky at sign, the symbol @, in indigo blue clay. The pale
  lavender blob with the indigo sprout sits on top of the bubble. Beside it
  floats a smaller mint green reply bubble with three white dots, and a
  tiny sunny yellow bubble and a tiny coral red bubble float nearby. Only
  this one character appears.
- `api`: the blue-violet sparkle star builds with chunky toy building
  blocks in sunny yellow, coral red, mint green and sky blue, stacked into
  a small sturdy tower. The star holds one more block, a white one with a
  pair of bold indigo curly braces pressed into its front, about to place
  it on the tower. Only this one character appears.

Two prompts were rewritten after a first batch. `infrastructure` first ran
its pipes out of the top of the frame, which a crop cannot fix. `slack`
first asked for a four-colour hash sign, which came back as Slack's retired
logo; an at sign says "mention" without borrowing a mark.

Picking: reject a render where a character is hidden (a ball behind the
magnifying glass), where the scene touches the frame, or where the
characters drift from the hero's.

## 2. Material: `fal-ai/nano-banana-pro/edit`

`image_urls`: the picked render from step 1, nothing else. Same aspect
ratio and resolution. The result comes back aligned with its source to
within a few pixels, so the crops below carry over.

> Edit this image and change only the material that every object and
> character is made of. Everything is now made of smooth, hard, glossy
> plastic, like a premium vinyl designer toy or polished injection-moulded
> plastic: perfectly even surfaces, crisp clean edges, clear soft studio
> reflections and highlights. Remove every trace of clay: no hand-made
> texture, no fingerprints, no lumps, no dents, no soft matte modelling-clay
> look. Keep everything else exactly as it is, pixel for pixel: the same
> shapes, the same characters and faces, the same positions and sizes, the
> same bright colours, the same composition, camera, framing, shadows and
> white background. No text, no logos.

A satin, soft-touch plastic was tried next to it. It is closer to the clay
originals and, at the size the pictures are shown, still reads as clay.
Gloss is what tells the eye "not clay" at a glance, and it matches the
knife's handle and the site's glossy buttons and bars.

## 3. Encode

`scenes_encode.sh` crops a render to the scene plus an even margin, lifts
the backdrop to pure white and writes the WebP. The crop and the backdrop's
white point belong to the render, so measure them for a new one: the
figure's bounds, and the backdrop's value along the top edge.

```sh
sh scenes_encode.sh moment         scenes/moment.webp         1100:2389:301:0    690 1498
sh scenes_encode.sh research       scenes/research.webp       2220:1665:73:44    1000 750 0.996 0.996 0.996
sh scenes_encode.sh systems        scenes/systems.webp        2325:1743:48:34    1000 750 0.992 0.996 0.992
sh scenes_encode.sh infrastructure scenes/infrastructure.webp 2082:1561:111:138  1000 750
sh scenes_encode.sh sheets         scenes/sheets.webp         2069:1552:174:141  1000 750 0.992 0.996 0.996
sh scenes_encode.sh mcp            scenes/mcp.webp            2348:1761:10:0     1000 750 0.992 0.996 0.996
sh scenes_encode.sh slack          scenes/slack.webp          2085:1564:188:104  1000 750 1 1 1
sh scenes_encode.sh api            scenes/api.webp            2088:1566:197:130  1000 750 0.996 0.996 0.996
```

Every still is 1000 by 750 except `moment`, which is tall: the tower is the
point, and the cord has to reach the top of the frame.

On the page a still is an `<img>` with `mix-blend-multiply`, straight on
the white cell: no dotted stage, no brackets, no frame.

## Level pictures (homepage)

Since 2026-12-14 the homepage shows the pale set made from these: see
"Pale level pictures" at the end of this file. The three coloured stills
stay in place, because they are the references the pale set and the well's
clouds (`well_sume.md`) were rendered from.

`scene-research`, `scene-systems` and `scene-infrastructure`, the three
pictures in the "three levels" cards, are a simpler set of their own: one
object each, in solid glossy colour. The stills above (sheets, mcp, slack,
api) are the older, busier set and are no longer on the homepage.

Rules that hold across the three:

- One object, or two. No character unless the scene needs one
  (infrastructure keeps the helper in the hard hat).
- Indigo (#3B49E0) as the main colour, sunny yellow and coral red as
  accents, and white. No other colours.
- Every picture points the same way, from the upper left down to the lower
  right: the magnifying glass's handle, the conveyor belt, the pipe's
  outlet.

Tried and dropped, in this order: a needle-felted plush version (the look
of the films in `video-pipeline`), a version shown as a construction
drawing until hovered, and a frosted-glass version of these same three
scenes ("a visual regression").

### 1. Research: `fal-ai/nano-banana-pro`

Text only, `aspect_ratio: "4:3"`, `resolution: "2K"`, one render. It is
also the style reference for the other two.

> A simple, minimal 3D illustration, 4:3 composition. A small profile card
> lies on the floor, seen in three-quarter view: a white rounded rectangle
> with a simple round head-and-shoulders figure in indigo blue on its left
> side and three short rounded bars on its right side. A large magnifying
> glass lies across the upper right part of the card, its round lens over
> the bars, its straight handle pointing toward the lower right corner of
> the frame. Only these two objects and nothing else: no character, no
> face, no hands. Camera: three-quarter view from the front and slightly
> above; the scene's main direction runs from the upper left to the lower
> right. Material: smooth, hard, glossy plastic, like a premium designer
> toy or a product render for Apple marketing: perfectly even surfaces,
> crisp clean rounded edges, clear soft studio reflections. Chunky,
> simplified shapes with very few details. Colours: indigo blue (#3B49E0)
> as the main colour, with sunny yellow and coral red as accents, and
> white. Bright, clean and positive, never dark or dull. Pure seamless
> white background (#ffffff), a very soft small contact shadow, bright soft
> studio lighting, crisp detail. The objects sit in the middle of the frame
> with wide white margins on all sides. No text, no letters, no numbers, no
> logos.

### 2. Systems and infrastructure: `fal-ai/nano-banana-pro/edit`

`image_urls`: the research render. Two renders per scene. A shared
opening, the scene, a shared close.

> Create a new 3D illustration in exactly the style of the reference image:
> the same material, colours, lighting and camera angle. Everything is
> smooth, hard, glossy solid plastic, like a premium designer toy:
> perfectly even surfaces, crisp rounded edges, clear soft studio
> reflections. Nothing is glass, nothing is transparent. Simple and chunky,
> with very few parts. Colours: indigo blue (#3B49E0) as the main colour,
> sunny yellow and coral red as accents, and white. Seen in the same
> three-quarter view as the reference, from the front and slightly above,
> and the scene points the same way: its direction runs from the upper left
> to the lower right. Do not show the card or the magnifying glass from the
> reference.

> Bright, clean and positive. Pure seamless white background (#ffffff),
> only a very soft small contact shadow, bright soft studio lighting, crisp
> detail. The scene sits in the middle of the frame with wide white margins
> on all sides and nothing touches the edges. No text, no letters, no
> numbers, no logos.

- `systems`: one small machine and nothing else. Its housing is a rounded
  indigo blue box. On top sits a sunny yellow funnel. On its front are two
  round white dials, and on its side a coral red lever with a round knob. A
  short pale grey conveyor belt comes out of the front of the machine and
  runs toward the lower right corner of the frame, carrying a neat row of
  three small white envelopes, each closed with a coral red dot. No
  character, no face, no hands.
- `infrastructure`: one pipe and one small helper, nothing else. A single
  thick indigo blue pipe stands on a small round base at the left, rises,
  makes one smooth bend like an arched tap, and ends in an open outlet that
  points down toward the lower right. One coral red valve wheel sits on the
  pipe. Two small balls, one sunny yellow and one coral red, are dropping
  from the outlet into a small white bin that stands on the floor at the
  lower right. Beside the base of the pipe, at the lower left, stands a
  small round helper: a pale lavender glossy blob with two small dark eyes
  and a tiny smile, wearing a sunny yellow hard hat, looking toward the
  lower right.

### 3. Backdrop and encode

The backdrops come back off-white and uneven from corner to corner. Each
pick was flat-fielded before it was saved: a smooth surface fitted to the
backdrop and divided out, which leaves the objects, their shading and the
floor shadows alone. The corrected renders are in `scenes/levels/`.

White parts on a white backdrop (the card, the bin, the envelopes) are
almost as light as the backdrop itself, so two things differ from the older
set. The crop must be measured on everything that is not backdrop, the
palest parts included, or it cuts them off. And the encode uses a later,
shorter knee, or they lose their edges:

```sh
export KNEE="0.965/0.965 0.992/1"
sh scenes_encode.sh research       scenes/levels/research.webp       2104:1578:219:167 1000 750 1 1 1
sh scenes_encode.sh systems        scenes/levels/systems.webp        2080:1560:300:118 1000 750 1 1 1
sh scenes_encode.sh infrastructure scenes/levels/infrastructure.webp 2133:1600:206:120 1000 750 1 1 1
```

## Pale level pictures (Sume)

`scene-research-pale`, `scene-systems-pale` and
`scene-infrastructure-pale`: the three level pictures as the homepage shows
them (`landing-story.tsx`, `still`). The same scenes, cast in one pale
lavender plastic with no second colour and no face, "like something fresh
out of a mould" (Florian, 2026-12-14). The well's clouds set the palette
for everything rendered: their lavender, their saturation. The coloured
set above was far more saturated than they are.

Needs `SUME_KEY`; the call is described in `well_sume.md`.
`model: "nano-banana-pro"`, `aspect_ratio: "4:3"`, `resolution: "2K"`, and
as `image_urls` the coloured still of the same scene as it is live
(`https://pipe0.com/media/website/illustrations/scene-<name>.webp`). One
render each; the first of each was used. The renders are kept in
`scenes/pale/`.

The prompt is a shared opening, the scene, the material and a shared
close.

> Create a new premium 3D illustration that shows the same scene as the
> reference image: the same objects in the same positions, at the same
> sizes, seen from the same camera angle, with the same composition and
> framing. Change the material and the colour of everything.

Scenes:

- `research`:
  > The scene: a small profile card lies on the floor in three-quarter view, a
  > rounded rectangle with a simple round head-and-shoulders figure raised on
  > its left side and three short rounded bars raised on its right side. A
  > large magnifying glass lies across the upper right part of the card, its
  > round rim over the bars, its straight handle pointing toward the lower
  > right corner of the frame. The lens inside the rim is a thin disc of
  > clear, very pale lavender plastic, and the bars under it show through it,
  > slightly enlarged. Only these two objects and nothing else.
- `systems`:
  > The scene: one small machine and nothing else. Its housing is a rounded
  > box. On top sits a funnel. On its front are two plain round knobs: flat
  > discs with nothing on them, which must not look like eyes. On its side is
  > a lever with a round knob. A short conveyor belt comes out of the front of
  > the machine and runs toward the lower right corner of the frame, carrying
  > a neat row of three small envelopes, each closed with a small raised round
  > seal. Nothing is glass, nothing is transparent.
- `infrastructure` (the helper in the hard hat is left out: no
  characters in this set):
  > The scene: one pipe and one small bin, and nothing else. A single thick
  > pipe stands on a small round base at the left, rises, makes one smooth
  > bend like an arched tap, and ends in an open outlet that points down
  > toward the lower right. One valve wheel with spokes sits on the pipe. Two
  > small balls are dropping from the outlet into a small round bin that
  > stands on the floor at the lower right. Leave out the small character with
  > the hard hat that stands in the reference: there is no character in this
  > picture. Nothing is glass, nothing is transparent.

Material:

> Every object is cast in one single piece of pale lavender plastic
> (#cbc5f7), as if it had just come out of the mould and had never been
> painted. Smooth, hard, glossy solid plastic like a premium vinyl designer
> toy: perfectly even surfaces, soft rounded edges, clear soft studio
> reflections, a bright white highlight along the top of each shape and a
> deeper lavender indigo only where a shape lies in its own shade. One
> colour only, monochrome: no indigo blue, no yellow, no orange, no red, no
> white parts, no grey parts, no black, no colour accents of any kind. Parts
> that had a different colour in the reference are now the same pale
> lavender plastic and can be told apart only by their shape, as raised
> relief. Simple, chunky and a little abstract, with very few details, like
> an unpainted toy model. No faces, no eyes, no mouths, no characters.

Close:

> Pure seamless white background (#ffffff), no floor line, only a very soft,
> small, pale contact shadow under the objects. Bright soft studio lighting,
> crisp detail. The scene sits in the middle of the frame with wide white
> margins on all sides and nothing touches the edges. No text, no letters,
> no numbers, no logos.

### Encode

The renders come back a little deeper than the clouds and not equally
light, so each gets one point of a tone curve (`TONE`, its middle tone to
0.9) that brings the three to the clouds' lightness, and a step past it:
Florian asked for them paler still (2026-12-14; they were at 0.84 before). The machine and the
pipe fill the frame's height, so the renders are padded with white first
(to 2640 by 1980, the render at 120, 94) and cropped from that. The
backdrop reads 254.

```sh
for n in research systems infrastructure; do
  ffmpeg -i $n.png -vf "pad=2640:1980:120:94:color=white" $n-pad.png
done
export KNEE="0.965/0.965 0.992/1"
TONE="0.805/0.9" sh scenes_encode.sh research-pale       research-pad.png       2360:1770:119:103 1000 750 0.996 0.996 0.996
TONE="0.716/0.9" sh scenes_encode.sh systems-pale        systems-pad.png        2560:1920:49:55   1000 750 0.996 0.996 0.996
TONE="0.707/0.9" sh scenes_encode.sh infrastructure-pale infrastructure-pad.png 2560:1920:70:52   1000 750 0.996 0.996 0.996
```

## Level clips (Sume)

`scene-research-pale.mp4`, `scene-systems-pale.mp4` and
`scene-infrastructure-pale.mp4`: the three pale level pictures, moving for
five seconds. The glass passes over the card and comes back, the belt
turns out envelopes, the pipe drops balls into its bucket. About 100 to
130 KB each.

Florian, 2026-12-14: "can we run sort of a short video of each
illustration? [...] They should not run forever, since that's a bit
annoying when people want to read. [...] And then what we currently have
can be the freeze frame." So a clip runs once, and it starts and ends as
the still. The page (`landing-story.tsx`, `Clip`) shows the still, lays the
clip over it while it runs, and shows the still again.

Needs `SUME_KEY`. The calls go through the video pipeline
(`video-pipeline/scripts/film/animate.ts`), which reads the key from that
repo's `.env`.

### 1. The frame

The model is given the still itself, larger: the same render, crop, tone
and white, at 1440 by 1080. `scenes_encode.sh` writes it with `PNG` set
(the renders padded as under "Pale level pictures"):

```sh
export KNEE="0.965/0.965 0.992/1"
TONE="0.805/0.9" PNG=board/research.png       sh scenes_encode.sh research-pale       research-pad.png       2360:1770:119:103 1440 1080 0.996 0.996 0.996
TONE="0.716/0.9" PNG=board/systems.png        sh scenes_encode.sh systems-pale        systems-pad.png        2560:1920:49:55   1440 1080 0.996 0.996 0.996
TONE="0.707/0.9" PNG=board/infrastructure.png sh scenes_encode.sh infrastructure-pale infrastructure-pad.png 2560:1920:70:52   1440 1080 0.996 0.996 0.996
```

### 2. Motion: `kling-2.6` on Sume's video router

`image_url` and `end_image_url` are both the frame, so the take comes back
to where it started. `duration: 5`, `resolution: "1080p"`, no audio. A take
is 1660 by 1244 at 24 frames a second, 122 frames, and costs about 15
credits.

```sh
cd video-pipeline
npx tsx scripts/film/animate.ts film/levels/clips/anim.json
```

`film/levels/clips/anim.json` holds the frames' paths, the directions
below and every take that was made, picked or not; the takes lie beside
it.

The direction, per picture:

- `research`:
  > The magnifying glass slides slowly across the card toward the left side
  > of the picture, staying flat and close above the card, until its round
  > lens lies over the small round head-and-shoulders figure on the left
  > half of the card. It rests there for a moment. Then it slides back to
  > the right and stops exactly where it started, with its lens over the
  > short bars. Through the lens the raised shapes of the card look
  > slightly enlarged as the glass passes over them. The whole magnifying
  > glass, lens and handle, stays inside the picture all the time. The card
  > does not move.
- `systems`:
  > The little machine is running. Its conveyor belt moves steadily out of
  > the opening toward the lower right, and the small envelopes ride along
  > on it, always lying flat, evenly spaced, one behind the other, never
  > overlapping. Each envelope that reaches the end of the belt tips over
  > the roller, drops off and falls out of the bottom of the picture, while
  > a new envelope comes out of the opening in the machine behind the
  > others. The lever on the side of the machine rocks down and up again
  > once. The machine's body, the funnel and the two round knobs stay where
  > they are.
- `infrastructure`:
  > The valve wheel on the pipe turns slowly and steadily. Small balls drop
  > out of the pipe's open outlet one after another: each ball falls
  > straight down into the bucket and lands inside it with a tiny soft
  > bounce. The pipe and the bucket stand perfectly still on the floor.

Added to each:

> Locked-off static camera: no zoom, no pan, no camera movement, no cuts.
> The seamless pure white studio background stays pure white and empty,
> with the same very soft contact shadow. Every object keeps its exact
> shape, size, proportions and its one pale lavender glossy plastic
> material and colour. Nothing new enters the picture and nothing changes
> into something else. Premium 3D toy animation, smooth, calm and precise,
> like a looping product animation. The last frame is exactly the first
> frame again.

Negative prompt: `camera movement, zoom, pan, shake, cut, blur, distortion,
morphing, melting, colour change, new colours, new objects, extra parts,
hands, people, characters, faces, eyes, text, letters, numbers, logos,
smoke, sparks, liquid, water, dust`.

Picking. Look at every frame of a take, not at a few: a fault lasts four
or five of them.

- `research` (take c of four). A first direction ("slides to the left
  until its round lens is over the head-and-shoulders figure") sent the
  glass to the right, off the card, in both takes, once with the handle
  out of the frame. The direction above names the side of the picture. Of
  its two takes the one from `kling-3` hardly moves the glass.
- `systems` (take d of six). The envelopes are where takes fail: one
  curls up and vanishes on the belt, one crumples in the machine's
  opening, one lies on the floor as a ball of paper (`kling-3`), in one
  the belt runs empty. In the take used every envelope stays flat and the
  belt stays full. "Always lying flat, never overlapping" was added after
  the first two.
- `infrastructure` (take a of two). The other one drops two balls at once
  and rolls one along the bucket's rim. In the take used a ball comes up
  out of the bucket onto the rim in the last ten frames, because the still
  has one there; at the size shown it reads as a bounce.

### 3. Encode: `scenes_clip.sh`

Fits a take to its still: scales it, brings its white and its tone back to
the still's, and lets the take in and out over the first and the last
eight frames, so the clip's first and last frame are the still. What moves
toward the picture's edge dissolves before it: the envelopes leave over
the floor.

```sh
sh scenes_clip.sh research-pale       film/levels/clips/research-c.mp4
sh scenes_clip.sh systems-pale        film/levels/clips/systems-d.mp4
sh scenes_clip.sh infrastructure-pale film/levels/clips/infrastructure-a.mp4
```

Checked afterwards: the first and the last frame against the still (a mean
difference under 1 of 255, the encoder's own), the backdrop's luma (235 in
every frame, which a browser draws as white), and in Chrome the clip's last
frame against the still in the same place on the page (the card's white
255 in both, the objects within 2 of 255).

## Level pictures: dry, and with the liquid (Sume, `levels/liquid.py`)

The homepage's three cards since 2026-12-27. There is no video: the page
moves the liquid itself, with WebGL (`landing-liquid.tsx`), over stills.
About 180 KB for all three levels.

1. **With the liquid** (`levels/<n>.webp`) and **dry** (`levels/<n>-dry.webp`,
   the same picture edited: "Remove the liquid [...] only the pale lavender
   plastic", fitted back with `levels/dry.py`). Both `nano-banana-pro`
   through `scripts/film/keyframes.ts`.
2. **The empty belt** (`levels/systems-belt.png`), the dry machine edited:
   "Remove the three envelopes from the conveyor belt, with their seals and
   their shadows."
3. `levels/edges.py` holds the streams' two edges as matched pairs of
   points. The page has the same ones (`streams`): change both.
4. `levels/liquid.py` writes what the page loads: the dry picture, the wet
   one, `-when` (when the liquid gets to each place) and the belt.

```sh
O=../../../public/media/website/illustrations
R="uv run --with opencv-python-headless --with numpy --with scipy python liquid.py"
sh -c "$R research $O"
sh -c "$R infrastructure $O"
sh -c "$R systems $O systems-belt.png"
```

Prompts, renders and the two earlier versions are in `video-pipeline`:
the video in `film/levels/fuel/site-2026-12-26/`, the one where the objects
were switched on like lamps in `film/levels/versions/2026-12-27-switched-on/`.

## The cast pieces: people and icons (Sume, `cast/cast.py`)

The people and the icons in the homepage's drawings (`cast.webp`,
`cast-grey.webp`: quiff, curls, bun, beanie, envelope, phone, globe). They
are cast from the plastic of the level pictures: one colour, and every
detail only relief. No painted eyes, no darker hair, no second colour.

`nano-banana-pro` through `scripts/film/keyframes.ts`, 1K, with the dry
machine (`levels/systems-dry.webp`) as the reference for the material. The
renders are `cast/people.png` and `cast/icons.png`; prompts and runners-up
are in `video-pipeline/film/levels/cast/` (`a.json`, `b.json`). The
sentence that does it: "Every object is cast in one piece from one single
material [...] No second colour, no paint, no print, no dark parts, no
black. Details exist only as relief: raised or pressed into the form, seen
through soft shade alone." The grey set is made from the same pictures.

## The chapter lettering (Sume)

"Chapter 1" to "Chapter 7" over the headings of an essay told in chapters
(`<Chapter>` in `blog/explainers.tsx`, files in `public/media/blog/chapters/`).
`nano-banana-pro`, 16:9, 2K, with `cast.webp` and `well/cloud-1.webp` from
pipe0.com as references for the material only. The word and all seven
numerals come from one render, so they match. The render, the prompt, the
cutting and the runners-up are in `video-pipeline/film/covers/chapters/`.

## The ball

`ball-pale.webp`: the agent in the three drawings of the homepage's and
/mcp's point of view (`landing-kinds.tsx`, `Marble`). It was a coral
marble drawn in SVG until Florian asked for one in the same pale plastic
(2026-12-14).

Sume, `nano-banana-pro`, `aspect_ratio: "1:1"`, `resolution: "2K"`, and no
reference image: with a level picture as the reference the render came
back as that whole scene in stone. One render, used as it came. The
render is kept as `scenes/pale/ball.webp`.

> A premium 3D illustration of one single ball and nothing else: a perfectly round, smooth, hard, glossy solid plastic sphere, like a premium vinyl designer toy, cast in one pale lavender plastic (#cbc5f7) as if it had just come out of the mould. Perfectly even surface, one soft bright white studio highlight on its upper left, a slightly deeper lavender only on its lower right where it lies in its own shade. One colour only, monochrome: no other colours, no pattern, no seam, no face, no eyes. The ball fills about half of the frame and sits exactly in the middle. Seen straight from the front. Pure seamless white background (#ffffff), no floor, no cast shadow, no reflection under it. Bright soft studio lighting, crisp detail. No text, no letters, no numbers, no logos.

Cut off its ground with `film_cut` (the box around the ball), cropped to
the ball's own box and scaled to 192px:

```sh
cut ball.png ballcut.png 330 300 1400 1460
ffmpeg -i ballcut.png -vf "crop=1232:1302:74:88,scale=192:192:flags=lanczos" ball192.png
cwebp -q 90 -alpha_q 95 ball192.png -o public/media/website/illustrations/ball-pale.webp
```

## Docs icons

The small pictures in the catalog pages' playground
(`plastic-icon.tsx`, 2026-12-15): one for each kind of field (`text`,
`number`, `boolean`, `object`, `list`, `email`, `phone`, `globe`,
`person`, `currency`, `date`, `time`, `wait`) and one for each part of a
request (`providers`, `input`, `output`, `widgets`, `config`). Florian
asked for icons "in the same pale plastic color that the landing page
uses". They are shown at 20px, so every object is chunky and has no fine
detail.

Sume, `nano-banana-pro`, `aspect_ratio: "1:1"`, `resolution: "2K"`, no
reference image. Two renders, nine objects each, used as they came. The
renders are kept as `scenes/pale/icons-a.webp` and `icons-b.webp`.

Both prompts share the first and the last paragraph:

> A premium 3D illustration: a tidy grid of nine small separate objects, three rows of three, evenly spaced with wide gaps, each object centred in its own cell and all about the same size. Every object is a simple, chunky, rounded toy-like icon with thick parts and no fine detail, so it stays readable when shown very small. All nine are cast in the same smooth, hard, glossy solid plastic, like a premium vinyl designer toy, in one pale lavender (#cbc5f7), as if they had just come out of the mould: one soft bright white studio highlight on the upper left of each, a slightly deeper lavender only where a part lies in its own shade. One colour only, monochrome: no other colours, no pattern, no faces, no eyes.
>
> (the nine objects, row by row)
>
> Seen straight from the front. Pure seamless white background (#ffffff), no floor, no cast shadows, no reflections, no frame, no grid lines, no labels. Bright soft studio lighting, crisp detail. No text, no letters, no numbers, no logos.

Sheet A (`email`, `phone`, `globe` / `person`, `number`, `object` /
`list`, `boolean`, `text`):

> Top row, left to right: a closed envelope seen from the front; a classic telephone handset; a globe with a few thick raised latitude and longitude lines.
> Middle row, left to right: a chess pawn; a chunky hash symbol made of four thick rounded bars crossing; a cube with rounded edges seen slightly from above.
> Bottom row, left to right: a stack of three thick flat slabs with rounded corners; a pill-shaped toggle switch with a round knob at its right end; three thick horizontal rounded bars stacked with small gaps, the top one longest and the bottom one shortest, like lines of text.

Sheet B (`currency`, `time`, `date` / `wait`, `providers`, `config` /
`input`, `output`, `widgets`):

> Top row, left to right: a thick coin with a raised rim and a plain face; a round clock with two thick hands and no numbers; a desk calendar block with two rings on top and a plain front.
> Middle row, left to right: an hourglass; a database cylinder made of three thick stacked discs; a gear wheel with eight thick rounded teeth and a round hole in the middle.
> Bottom row, left to right: an open shallow tray with a chunky arrow above it pointing down into the tray; an open shallow tray with a chunky arrow above it pointing up and away from the tray; four rounded square tiles arranged two by two with small gaps.

Each cell (a third of the sheet) is cut off its ground with `film_cut`,
cropped to the object's own box (`cropdetect` on the alpha), fitted into
112px on a 128px square, lifted a little toward the pale ball's tone, and
scaled to 96px:

```sh
cut a.png email.png 0 0 682 682          # x y w h of the cell
ffmpeg -i email.png -vf "crop=460:346:110:168,scale=w=112:h=112:force_original_aspect_ratio=decrease:flags=lanczos,pad=128:128:(ow-iw)/2:(oh-ih)/2:color=0x00000000,curves=all='0/0 0.5/0.57 1/1',scale=96:96:flags=lanczos" email96.png
cwebp -q 90 -alpha_q 95 email96.png -o public/media/docs/icons/email.webp
```

`providers` loses its lowest disc when its cell is cut alone: cut the
whole sheet once (`cut b.png all.png 0 0 2048 2048`) and crop the cell
out of that.

## Menu and signal icons

The pictures in the header's Products menu and on the product pages
(`plastic-icon.tsx`, 2026-12-21): one for each product (`sheet`, `agent`,
`api`, `signal`, `records`, `workflow`) and one for each ready-made signal
on /sales-signals. Same recipe as the docs icons above: Sume,
`nano-banana-pro`, `1:1`, `2K`, no reference image, the same first and
last paragraph. Three renders, nine objects each, kept as
`scenes/pale/icons-menu.webp`, `icons-signals-a.webp` and
`icons-signals-b.webp`. They are shown at 28 to 40px, so each is encoded
at 160px.

Menu sheet (`sheet`, `agent`, `api` / unused, `records`, unused /
`signal`, unused, unused):

> Top row, left to right: a thick rounded square slab seen slightly from above, its top divided into a three by three grid of raised rounded square cells, like a small spreadsheet; a chunky rounded speech bubble with a small tail at the lower left and one raised four-pointed sparkle star in its middle; a pair of thick, chunky curly braces standing side by side like sculpted typography, with a wide gap between them.
> Middle row, left to right: a small chunky lighthouse with a round base, a short tapering tower and a rounded lamp room on top; a small open card index box seen from the front and slightly above, holding three thick upright index cards, each with a rounded tab; three rounded cubes in a row, joined to each other by short thick rods, like a chain of building blocks.
> Bottom row, left to right: a chunky bell with a round clapper; two thick curved arrows chasing each other in a circle, like a refresh symbol; a thick horseshoe magnet standing on its two ends.

The three cubes in a row were too wide to read at 40px; `workflow` is the
three discs from signal sheet B.

Signal sheet A (`job`, `title`, `move` / `funding`, `acquisition`, `news`
/ `headcount`, `hiring`, `meeting`):

> Top row, left to right: a chunky briefcase with a thick rounded handle; a thick round medal hanging from a short folded ribbon; a thick map pin, a teardrop shape with a round hole in it, standing on its point.
> Middle row, left to right: a short stack of three thick coins; two thick chain links hooked into each other; a thick folded newspaper with a few raised blank blocks on its front.
> Bottom row, left to right: three thick rounded bars of rising height standing side by side, like a small bar chart; a chunky megaphone; a thick calendar leaf with two rings at its top and one raised rounded square on its face.

Signal sheet B (`reply`, `inbox`, `webhook` / `mention`, `feed`, `search`
/ `workflow`, unused, unused):

> Top row, left to right: a chunky closed envelope; a thick open tray with one thick sheet lying in it, like an inbox; a thick, smooth hook with a round eye at its top, like a large fishing hook without a barb.
> Middle row, left to right: a chunky rounded speech bubble with three raised round dots in its middle; a ball with two thick curved arcs fanning out from it to the upper right, like a broadcast symbol; a chunky magnifying glass with a thick handle.
> Bottom row, left to right: three thick round discs arranged in a compact triangle, one on the left and two on the right one above the other, joined by short thick rods, about as tall as it is wide; a chunky satellite dish on a short stand; a thick round target of two rings with a chunky dart stuck in its middle.

Cut as the docs icons are, from the whole sheet, each fitted into 176px
on a 200px square and scaled to 160px. `film_cut` keeps one piece of an
object made of separate pieces: of `headcount` it keeps one bar, of `feed`
only the ball. Those two cells are cut by their ground instead, the white
that is connected to the cell's edge:

```sh
ffmpeg -i sheet.png -filter_complex "[0]crop=683:683:X:Y,format=rgb24,split[rgb][m];[m]format=gray,geq=lum='if(gt(lum(X,Y),247),255,0)',floodfill=x=0:y=0:s0=255:d0=128,geq=lum='if(eq(lum(X,Y),128),0,255)',erosion,gblur=sigma=0.8[a];[rgb][a]alphamerge" -frames:v 1 cell.png
```
