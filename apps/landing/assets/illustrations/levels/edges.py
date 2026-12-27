"""The streams' two edges, matched in pairs (left x, y, right x, y) from the
card's edge inward, in units of a 600 by 800 plate."""
import numpy as np
from scipy.interpolate import CubicSpline, LinearNDInterpolator

W, H, K = 900, 1200, 1.5
E = {
    "research": [
        [(252, 840, 474, 840), (262, 800, 475, 800), (275, 765, 478, 770), (300, 726, 487, 745),
         (340, 696, 502, 722), (390, 670, 522, 698), (440, 652, 543, 672), (475, 638, 554, 648),
         (502, 619, 561, 625), (515, 602, 562, 603), (517, 588, 559, 583), (507, 573, 547, 546),
         (450, 524, 493, 488), (402, 479, 446, 443), (380, 458, 424, 422)],
    ],
    "systems": [
        [(640, 368, 640, 470), (600, 364, 600, 466), (572, 362, 565, 459), (548, 353, 528, 440),
         (530, 338, 497, 414), (518, 318, 474, 386), (508, 293, 456, 354), (498, 263, 440, 317),
         (485, 232, 427, 282), (468, 200, 412, 248), (446, 169, 391, 216), (415, 142, 366, 195),
         (378, 126, 340, 185), (332, 119, 317, 183), (290, 127, 292, 187), (254, 146, 266, 198),
         (222, 174, 243, 218), (202, 204, 230, 240), (193, 235, 222, 262), (187, 265, 217, 285),
         (182, 290, 208, 304)],
    ],
    "infrastructure": [
        [(168, 840, 428, 840), (170, 800, 413, 800), (170, 770, 402, 768), (163, 742, 385, 740),
         (150, 718, 360, 712), (128, 692, 325, 684), (106, 668, 285, 663), (90, 646, 245, 647),
         (79, 622, 205, 637), (75, 600, 165, 620), (76, 580, 140, 602), (82, 562, 132, 586),
         (94, 545, 139, 576), (114, 526, 152, 571), (146, 503, 165, 560)],
        [(375, 366, 442, 366), (377, 378, 439, 378), (386, 405, 436, 405), (395, 435, 432, 435),
         (400, 465, 431, 465), (401, 495, 431, 495), (399, 520, 433, 520)],
    ],
}


class Stream:
    def __init__(self, ribs):
        r = np.array(ribs, float)
        mid = (r[:, :2] + r[:, 2:]) / 2
        t = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]
        self.t = np.linspace(0, t[-1], 700)
        q = CubicSpline(t, r)(self.t)
        self.L, self.R = q[:, :2], q[:, 2:]
        half = np.hypot(*(self.R - self.L).T) / 2
        c = (self.L + self.R) / 2
        # Length counted in the stream's own width: waves are long where it
        # is wide and near.
        self.u = np.cumsum(np.r_[0, np.hypot(*np.diff(c, axis=0).T)] * (40 / half) ** 0.5)
        across = np.linspace(-1, 1, 25)
        grid = (self.L[::4, None] * (1 - across[:, None]) + self.R[::4, None] * (1 + across[:, None])) / 2
        yy, xx = np.mgrid[0:H, 0:W] / K
        n = len(self.t[::4])
        values = np.c_[np.repeat(self.t[::4], 25), np.tile(across, n)]
        o = LinearNDInterpolator(grid.reshape(-1, 2), values)(np.c_[xx.ravel(), yy.ravel()]).reshape(H, W, 2)
        s, v = o[..., 0], o[..., 1]
        # The triangulation also fills the hollow of a bend: keep only what
        # maps back onto itself.
        px, py = self.at(np.nan_to_num(s), np.nan_to_num(v))
        self.m = ~np.isnan(s) & (np.hypot(px - xx, py - yy) < 1.5)
        self.s = np.nan_to_num(s).astype(np.float32)
        self.v = np.nan_to_num(v).astype(np.float32)
        self.U = np.interp(self.s, self.t, self.u).astype(np.float32)

    def at(self, s, v):
        f = lambda a: np.interp(s, self.t, a)
        x = (f(self.L[:, 0]) * (1 - v) + f(self.R[:, 0]) * (1 + v)) / 2
        y = (f(self.L[:, 1]) * (1 - v) + f(self.R[:, 1]) * (1 + v)) / 2
        return x, y
