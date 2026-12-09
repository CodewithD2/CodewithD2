"""Step 4: read each shirt's colour and split the players into two teams."""
import cv2
import numpy as np
from sklearn.cluster import KMeans

from .scenes import GRASS_HI, GRASS_LO


def shirt_pixels(frame: np.ndarray, box) -> np.ndarray:
    """BGR pixels of the shirt (upper body, centre), with grass removed. Shape (N, 3)."""
    x1, y1, x2, y2 = box
    bw, bh = x2 - x1, y2 - y1
    cx1, cx2 = int(x1 + 0.25 * bw), int(x2 - 0.25 * bw)
    cy1, cy2 = int(y1 + 0.15 * bh), int(y1 + 0.5 * bh)
    h, w = frame.shape[:2]
    crop = frame[max(0, cy1):min(h, cy2), max(0, cx1):min(w, cx2)]
    if crop.size == 0:
        return np.empty((0, 3), np.uint8)
    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
    keep = cv2.inRange(hsv, GRASS_LO, GRASS_HI) == 0
    return crop[keep]


def shirt_feature(pixels_bgr: np.ndarray):
    """(Lab mean used for clustering, HSV mean kept for the visualisation) or None."""
    if len(pixels_bgr) < 10:
        return None
    px = pixels_bgr.reshape(-1, 1, 3)
    lab = cv2.cvtColor(px, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    hsv = cv2.cvtColor(px, cv2.COLOR_BGR2HSV).reshape(-1, 3).astype(np.float32)
    return np.median(lab, axis=0), np.median(hsv, axis=0)


class TeamClassifier:
    """Two-cluster KMeans on shirt colour; outliers (referee, keepers) become team -1.

    Team 0 is always the darker kit, team 1 the lighter kit, so team names can be
    passed in a stable order.
    """

    def __init__(self, outlier_sigma: float = 2.5):
        self.outlier_sigma = outlier_sigma
        self.kmeans = None
        self.limit = None

    def fit(self, features: np.ndarray):
        km = KMeans(n_clusters=2, n_init=10, random_state=0).fit(features)
        order = np.argsort(km.cluster_centers_[:, 0])  # sort by Lab lightness
        km.cluster_centers_ = km.cluster_centers_[order]
        self.kmeans = km
        d = self._dist(features).min(axis=1)
        self.limit = float(d.mean() + self.outlier_sigma * d.std())
        return self

    def _dist(self, x):
        return np.linalg.norm(x[:, None, :] - self.kmeans.cluster_centers_[None], axis=2)

    def predict(self, features: np.ndarray) -> np.ndarray:
        d = self._dist(features)
        team = d.argmin(axis=1)
        team[d.min(axis=1) > self.limit] = -1
        return team

    def centre_colours_bgr(self) -> list[tuple[int, int, int]]:
        lab = np.clip(self.kmeans.cluster_centers_, 0, 255).astype(np.uint8).reshape(-1, 1, 3)
        return [tuple(int(v) for v in c[0]) for c in cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)]
