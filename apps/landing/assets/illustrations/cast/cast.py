"""Cuts the four people and three icons out of their two renders into one
strip, lavender and grey (scenes_fal.md, "The cast pieces"). Run in this
folder:

    uv run --with opencv-python-headless --with numpy python cast.py <out folder>
"""
import sys
from pathlib import Path

import cv2
import numpy as np

OUT = Path(sys.argv[1])
S = 192  # one piece's square in the strip


def pieces(src, keep, fill):
    """The pieces of a render in reading order, at one scale."""
    a = cv2.imread(src).astype(np.float32)
    H, W = a.shape[:2]
    lab = cv2.cvtColor(a / 255, cv2.COLOR_BGR2LAB)
    m = (np.hypot(lab[..., 1], lab[..., 2]) > 7).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7)))
    found = sorted(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[-4:]
    mid = [(c[:, 0, 1].mean() > H / 2, c[:, 0, 0].mean()) for c in found]
    found = [found[i] for i in sorted(range(4), key=lambda i: mid[i])][:keep]
    boxes = [cv2.boundingRect(c) for c in found]
    s = (S - 6) * fill / max(max(w, h) for _, _, w, h in boxes)
    for c, (x, y, w, h) in zip(found, boxes):
        f = cv2.erode(cv2.drawContours(np.zeros((H, W), np.uint8), [c], -1, 1, -1), np.ones((3, 3)))
        al = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 0.9)
        im = cv2.GaussianBlur(np.dstack([a * al[..., None], al * 255]), (0, 0), max(0.1, 0.42 / s))
        # People stand on the square's foot, icons hang in its middle.
        top = S - 3 - h * s if keep == 4 else (S - h * s) / 2
        im = cv2.warpAffine(im, np.float32([[s, 0, S / 2 - (x + w / 2) * s], [0, s, top - y * s]]), (S, S))
        alpha = im[..., 3:] / 255
        im[..., :3] = np.where(alpha > 0.003, im[..., :3] / np.maximum(alpha, 0.003), 0)
        yield im


strip = np.clip(np.hstack([*pieces("people.png", 4, 1), *pieces("icons.png", 3, 1)]), 0, 255)
lab = cv2.cvtColor(strip[..., :3].astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
light = lab[..., 0]
# Lavender is the render as it is, the machine's own plastic. Grey is the
# same light in a cool grey as pale as that, with the relief a little deeper.
grey = np.clip(100 - (100 - light) * 1.1, 0, 100)
tones = {
    "cast": np.dstack([light, lab[..., 1], lab[..., 2]]),
    "cast-grey": np.dstack([grey, lab[..., 1] * 0.08, lab[..., 2] * 0.3]),
}
for name, tone in tones.items():
    bgr = np.clip(cv2.cvtColor(tone.astype(np.float32), cv2.COLOR_LAB2BGR) * 255, 0, 255)
    cv2.imwrite(str(OUT / f"{name}.webp"), np.dstack([bgr, strip[..., 3]]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
