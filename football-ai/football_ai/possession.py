"""Step 5: the closest player within a radius of the ball gets possession."""
import numpy as np


def clean_ball_track(ball: list, max_jump_frac: float, frame_h: int, max_gap: int = 10) -> list:
    """Remove impossible jumps and linearly interpolate short gaps. Items are (x, y) or None."""
    pts = [None if b is None else (b[0], b[1]) for b in ball]
    max_jump = max_jump_frac * frame_h
    last, last_i = None, -1
    for i, p in enumerate(pts):
        if p is None:
            continue
        if last is not None and np.hypot(p[0] - last[0], p[1] - last[1]) > max_jump * max(1, i - last_i):
            pts[i] = None
            continue
        last, last_i = p, i
    known = [i for i, p in enumerate(pts) if p is not None]
    for a, b in zip(known, known[1:]):
        if 1 < b - a <= max_gap:
            for i in range(a + 1, b):
                t = (i - a) / (b - a)
                pts[i] = (pts[a][0] + t * (pts[b][0] - pts[a][0]), pts[a][1] + t * (pts[b][1] - pts[a][1]))
    return pts


class Possession:
    def __init__(self, fps: float, radius_frac: float = 0.045):
        self.fps, self.radius_frac = fps, radius_frac
        self.team = None          # team currently in possession
        self.seconds = [0.0, 0.0]

    def reset_holder(self):
        self.team = None

    def update(self, ball_xy, players: list[dict], frame_h: int):
        """players: dicts with 'id', 'team', 'xyxy'. Returns (owner_id or None, radius_px)."""
        radius = self.radius_frac * frame_h
        owner = None
        if ball_xy is not None and players:
            best = None
            for p in players:
                if p["team"] not in (0, 1):
                    continue
                x1, y1, x2, y2 = p["xyxy"]
                foot = np.array([(x1 + x2) / 2, y2])
                # distance from ball to the lower part of the body (feet / legs)
                d = min(np.linalg.norm(foot - ball_xy),
                        np.linalg.norm(np.array([np.clip(ball_xy[0], x1, x2), np.clip(ball_xy[1], (y1 + y2) / 2, y2)]) - ball_xy))
                if best is None or d < best[0]:
                    best = (d, p)
            if best and best[0] <= radius:
                owner = best[1]["id"]
                self.team = best[1]["team"]
        if self.team is not None:
            self.seconds[self.team] += 1.0 / self.fps
        return owner, radius

    def share(self):
        total = sum(self.seconds)
        return [s / total for s in self.seconds] if total else [0.5, 0.5]
