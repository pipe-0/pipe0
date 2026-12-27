"""Brings the clouds' dark undersides up to the shade of the level pictures
(well_sume.md, "The lift"). The light tones stay as they are.

    uv run --with opencv-python-headless --with numpy python lift.py <cloud.webp> ...
"""

import sys

import cv2
import numpy as np

SHADE = np.array([238, 186, 176], np.float32)  # blue, green, red
AMOUNT = 0.55

for path in sys.argv[1:]:
    image = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32)
    light = image[..., :3] @ np.array([0.114, 0.587, 0.299], np.float32) / 255
    w = np.clip((0.72 - light) / 0.5, 0, 1)
    w = (w * w * (3 - 2 * w) * AMOUNT)[..., None]
    image[..., :3] = image[..., :3] * (1 - w) + SHADE * w
    cv2.imwrite(path, np.clip(image, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
