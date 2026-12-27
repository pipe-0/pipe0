"""The pictures the level cards' liquid is drawn from (scenes_fal.md, "Level
pictures"). The page moves them itself, with WebGL (landing-liquid.ts).

    uv run --with opencv-python-headless --with numpy --with scipy \\
      python liquid.py <research|systems|infrastructure> <out folder> [empty belt.png]

level-<n>.webp       the object, dry
level-<n>-wet.webp   the same with the liquid in it
level-<n>-when.webp  when the liquid gets to each place: red is the moment,
                     green how long the place takes to change
level-systems-belt.webp  the machine's empty belt and, under it, one envelope.
                     Needs the spare render: the dry machine with nothing on
                     its belt.
"""

import sys
from pathlib import Path

import cv2
import numpy as np

from edges import E, H, K, W, Stream

HERE = Path(__file__).parent
n, out = sys.argv[1], Path(sys.argv[2])
read = lambda p: cv2.resize(cv2.imread(str(p)), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
white = lambda a, top: np.where(a > 240, 240 + (a - 240) * (15 / (top - 240)), a)
soft = lambda a, r: cv2.GaussianBlur(a.astype(np.float32), (0, 0), r)
yy, xx = (np.mgrid[0:H, 0:W] / K).astype(np.float32)


def ease(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save(name, img, q=88):
    cv2.imwrite(str(out / f"level-{n}{name}.webp"), np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])


def onto(ref, img, skip):
    """The model moves things by a pixel or two: `img` laid onto `ref`."""
    g = lambda a: soft(cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY), 2)
    _, m = cv2.findTransformECC(g(ref), g(img), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE,
                                (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6),
                                (255 * (skip < 0.1)).astype(np.uint8), 5)
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)


wet, dry = read(HERE / f"{n}.webp"), read(HERE / f"{n}-dry.webp")
wet, dry = white(wet, 251), white(dry, 251)
save("", dry)
save("-wet", wet)

# ---- When the liquid gets there
TIMES = {"research": [(0.0, 0.62)], "systems": [(0.0, 0.7)], "infrastructure": [(0.0, 0.5), (0.6, 0.74)]}[n]
due = np.full((H, W), 0.8, np.float32)
hard = np.full((H, W), 0.2, np.float32)
flows = np.zeros((H, W), np.float32)
for r, (a, b) in zip(E[n], TIMES):
    q = Stream(r)
    s01 = q.s / q.t[-1]
    here = a + (b - a) * (s01 + 0.075 * (1 - np.sqrt(np.clip(1 - q.v**2, 0, 1))))
    inside = q.m.astype(np.uint8)
    far, label = cv2.distanceTransformWithLabels(1 - inside, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros(label.max() + 1, np.float32)
    table[label[inside > 0]] = (a + (b - a) * s01)[inside > 0]
    beside = np.clip(1 - far / 60, 0, 1) * (1 - inside)
    k = ease(beside, 0, 0.6)
    due = np.where(inside > 0, here, due * (1 - k) + (table[label] + 0.05) * k)
    hard = np.where(inside > 0, 0.03, hard * (1 - k) + 0.1 * k)
    flows = np.maximum(flows, q.m)
if n == "research":
    a = np.arctan2((yy - 365) / 87, (xx - 318) / 93)
    a0 = np.arctan2((428 - 365) / 87, (403 - 318) / 93)
    da = np.abs(np.angle(np.exp(1j * (a - a0))))
    ring = ease(1.5 - np.abs((np.hypot((xx - 318) / 93, (yy - 365) / 87) - 1) * 90 / 16), 0, 0.5)
    due = due * (1 - ring) + (0.6 + 0.26 * da / np.pi) * ring
    hard = hard * (1 - ring) + 0.06 * ring
if n == "systems":
    fr = np.hypot((xx - 175) / 84, (yy - 322) / 38)
    coil = soft((fr < 0.98) & (yy > 292), 9)
    due = np.where(flows > 0.3, due, due * (1 - coil) + (0.66 + 0.16 * fr) * coil)
if n == "infrastructure":
    pail = soft((yy > 500) & (yy < 572) & (xx > 350) & (xx < 480), 5)
    due = np.where(flows > 0.3, due, due * (1 - pail) + 0.76 * pail)
    hard = np.where(flows > 0.3, hard, hard * (1 - pail) + 0.18 * pail)
when = np.dstack([np.zeros_like(due), hard, due])
when = cv2.resize(soft(when, 0.8), (450, 600), interpolation=cv2.INTER_AREA)
save("-when", when * 255, 92)

# ---- The machine's belt: what is under the envelopes, and one of them
if n == "systems":
    x0, y0, x1, y1 = 220, 530, 500, 730  # BELT in landing-liquid.ts
    crop = lambda a: a[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)]
    hide = soft((xx > x0) & (xx < x1) & (yy > y0) & (yy < y1), 6)
    spare = white(onto(dry, read(sys.argv[3]), hide), 254)
    # The one in the middle: nothing hides it. Its shadow on the belt goes
    # with it, as a share of the light that is left.
    quad = np.zeros((H, W), np.uint8)
    cv2.fillPoly(quad, [(np.array([(278, 630.5), (345.5, 595), (388, 623), (388, 628), (323, 664.5), (278, 636)]) * K).astype(np.int32)], 1)
    solid = soft(quad, 1.1)
    save("-belt", np.vstack([np.dstack([crop(spare), np.full(crop(solid).shape, 255.0)]),
                             crop(np.dstack([wet, 255 * solid]))]), 92)
