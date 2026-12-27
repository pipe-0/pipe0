"""Fits a picture without its liquid onto the one with it (scenes_fal.md,
"The dry pictures"): the model moves things by a pixel or two.

    uv run --with opencv-python-headless --with numpy \\
      python dry.py <research|systems|infrastructure> <render.png>
"""

import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
W, H = 1350, 1800
n, render = sys.argv[1:3]
wet = cv2.resize(cv2.imread(str(HERE / f"{n}.webp")), (W, H), interpolation=cv2.INTER_AREA)
dry = cv2.resize(cv2.imread(render), (W, H), interpolation=cv2.INTER_AREA)
g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 2)
# Only the plastic is compared: where the wet picture is warm there is liquid.
warm = cv2.GaussianBlur((wet[..., 2].astype(np.float32) - wet[..., 0] > -14).astype(np.float32) * (wet.min(2) < 245), (0, 0), 6)
m = np.eye(2, 3, dtype=np.float32)
score, m = cv2.findTransformECC(g(wet), g(dry), m, cv2.MOTION_AFFINE,
                                (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6),
                                (255 * (warm < 0.1)).astype(np.uint8), 5)
dry = cv2.warpAffine(dry, m, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
print(n, "match", round(score, 4), np.round(m, 3).tolist())
cv2.imwrite(str(HERE / f"{n}-dry.webp"), dry, [cv2.IMWRITE_WEBP_QUALITY, 96])
