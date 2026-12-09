"""Step 2: YOLO finds every player and the ball."""
import numpy as np
import supervision as sv
from ultralytics import YOLO

from .scenes import grass_mask

PERSON, SPORTS_BALL = 0, 32  # COCO class ids


class Detector:
    """Player + ball detector.

    With a COCO model (default) players are `person` and the ball is `sports ball`.
    With a custom football model pass its class ids via `player_classes` / `ball_class`.
    """

    def __init__(self, model: str = "yolo11s.pt", ball_model: str | None = None,
                 imgsz: int = 1280, player_conf: float = 0.3, ball_conf: float = 0.1,
                 player_classes=(PERSON,), ball_class: int = SPORTS_BALL, device: str | None = None):
        self.model = YOLO(model)
        self.ball_model = YOLO(ball_model) if ball_model else self.model
        self.imgsz, self.player_conf, self.ball_conf = imgsz, player_conf, ball_conf
        self.player_classes, self.ball_class, self.device = list(player_classes), ball_class, device

    def _predict(self, model, frame, conf, classes):
        r = model.predict(frame, imgsz=self.imgsz, conf=conf, classes=classes,
                          device=self.device, verbose=False)[0]
        return sv.Detections.from_ultralytics(r)

    def __call__(self, frame: np.ndarray):
        h, w = frame.shape[:2]
        if self.ball_model is self.model:
            det = self._predict(self.model, frame, min(self.player_conf, self.ball_conf),
                                self.player_classes + [self.ball_class])
            players = det[np.isin(det.class_id, self.player_classes) & (det.confidence >= self.player_conf)]
            balls = det[det.class_id == self.ball_class]
        else:
            players = self._predict(self.model, frame, self.player_conf, self.player_classes)
            balls = self._predict(self.ball_model, frame, self.ball_conf, [self.ball_class])

        players = self._on_pitch(players, frame)
        ball = self._best_ball(balls, h)
        return players, ball

    @staticmethod
    def _on_pitch(players: sv.Detections, frame: np.ndarray) -> sv.Detections:
        """Drop people in the crowd / dugout: their feet must stand on grass."""
        if len(players) == 0:
            return players
        mask = grass_mask(frame)
        h, w = mask.shape
        keep = []
        for x1, y1, x2, y2 in players.xyxy:
            bh = y2 - y1
            fx1, fx2 = int(max(0, x1)), int(min(w, x2))
            fy1, fy2 = int(min(h - 1, y2 - 0.05 * bh)), int(min(h, y2 + 0.15 * bh + 2))
            patch = mask[fy1:fy2, fx1:fx2]
            keep.append(patch.size > 0 and (patch > 0).mean() > 0.15)
        return players[np.array(keep, bool)]

    @staticmethod
    def _best_ball(balls: sv.Detections, frame_h: int):
        """Return (cx, cy, size, conf) of the most confident plausible ball, or None."""
        if len(balls) == 0:
            return None
        sizes = np.maximum(balls.xyxy[:, 2] - balls.xyxy[:, 0], balls.xyxy[:, 3] - balls.xyxy[:, 1])
        ok = sizes < 0.06 * frame_h
        if not ok.any():
            return None
        i = int(np.argmax(np.where(ok, balls.confidence, -1)))
        x1, y1, x2, y2 = balls.xyxy[i]
        return ((x1 + x2) / 2, (y1 + y2) / 2, float(sizes[i]), float(balls.confidence[i]))
