"""Step 1: keep only wide broadcast shots (lots of grass, small players)."""
import cv2
import numpy as np

# HSV range for pitch grass (OpenCV hue is 0-179).
GRASS_LO = np.array([30, 40, 40], np.uint8)
GRASS_HI = np.array([90, 255, 255], np.uint8)


def grass_mask(frame_bgr: np.ndarray) -> np.ndarray:
    hsv = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, GRASS_LO, GRASS_HI)
    return cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))


def grass_ratio(frame_bgr: np.ndarray) -> float:
    small = cv2.resize(frame_bgr, (320, int(320 * frame_bgr.shape[0] / frame_bgr.shape[1])))
    return float((grass_mask(small) > 0).mean())


def is_wide_shot(grass: float, player_heights: list[float], frame_h: int,
                 min_grass: float = 0.5, max_player_frac: float = 0.15) -> bool:
    """A shot passes if at least half the frame is grass and the players are small."""
    if grass < min_grass:
        return False
    if not player_heights:
        return True
    return float(np.median(player_heights)) / frame_h <= max_player_frac


class CutDetector:
    """Detects hard cuts between shots with a colour-histogram distance."""

    def __init__(self, threshold: float = 0.45):
        self.threshold = threshold
        self.prev = None

    def __call__(self, frame_bgr: np.ndarray) -> bool:
        hsv = cv2.cvtColor(cv2.resize(frame_bgr, (160, 90)), cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [32, 16], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        cut = self.prev is not None and cv2.compareHist(self.prev, hist, cv2.HISTCMP_BHATTACHARYYA) > self.threshold
        self.prev = hist
        return cut
