"""Step 3b: estimate camera pan so player motion is measured on the pitch, not on screen."""
import cv2
import numpy as np


class CameraMotion:
    def __init__(self, max_corners: int = 300):
        self.prev = None
        self.params = dict(maxCorners=max_corners, qualityLevel=0.01, minDistance=8, blockSize=7)

    def reset(self):
        self.prev = None

    def __call__(self, frame: np.ndarray, boxes: np.ndarray) -> tuple[float, float]:
        """Return the (dx, dy) image shift of the background since the previous frame."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        if self.prev is None:
            self.prev = gray
            return 0.0, 0.0
        mask = np.full(gray.shape, 255, np.uint8)
        for x1, y1, x2, y2 in boxes.astype(int):  # players move on their own: ignore them
            mask[max(0, y1 - 5):y2 + 5, max(0, x1 - 5):x2 + 5] = 0
        p0 = cv2.goodFeaturesToTrack(self.prev, mask=mask, **self.params)
        shift = (0.0, 0.0)
        if p0 is not None and len(p0) >= 8:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(self.prev, gray, p0, None, winSize=(21, 21), maxLevel=3)
            good = st.ravel() == 1
            if good.sum() >= 8:
                d = (p1[good] - p0[good]).reshape(-1, 2)
                shift = (float(np.median(d[:, 0])), float(np.median(d[:, 1])))
        self.prev = gray
        return shift
