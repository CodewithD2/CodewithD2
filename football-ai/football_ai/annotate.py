"""Overlay renderer: boxes with IDs, ball marker + trail, live possession card."""
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT_DIRS = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/dejavu",
             "C:/Windows/Fonts", "/System/Library/Fonts", "/Library/Fonts"]
FONT_FILES = {"bold": ["Inter-Bold.otf", "DejaVuSans-Bold.ttf", "arialbd.ttf", "Arial Bold.ttf"],
              "regular": ["Inter-Medium.otf", "DejaVuSans.ttf", "arial.ttf", "Arial.ttf"]}


def font(size: int, weight: str = "regular"):
    for d in FONT_DIRS:
        for f in FONT_FILES[weight]:
            p = os.path.join(d, f)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.load_default()


OTHER_BGR = (0, 200, 255)  # referee / keepers


def rounded_rect(img, p1, p2, color, thickness, r):
    x1, y1 = map(int, p1)
    x2, y2 = map(int, p2)
    r = int(max(1, min(r, (x2 - x1) // 2, (y2 - y1) // 2)))
    for a, b in [((x1 + r, y1), (x2 - r, y1)), ((x1 + r, y2), (x2 - r, y2)),
                 ((x1, y1 + r), (x1, y2 - r)), ((x2, y1 + r), (x2, y2 - r))]:
        cv2.line(img, a, b, color, thickness, cv2.LINE_AA)
    for c, ang in [((x1 + r, y1 + r), 180), ((x2 - r, y1 + r), 270), ((x2 - r, y2 - r), 0), ((x1 + r, y2 - r), 90)]:
        cv2.ellipse(img, c, (r, r), ang, 0, 90, color, thickness, cv2.LINE_AA)


class Annotator:
    def __init__(self, frame_h: int, team_colors_bgr, team_names):
        self.s = frame_h / 1080.0
        self.team_colors = list(team_colors_bgr)
        self.team_names = list(team_names)
        self.f_label = font(int(22 * self.s))
        self.f_title = font(int(26 * self.s), "bold")
        self.f_card = font(int(22 * self.s), "bold")
        self.f_small = font(int(18 * self.s), "bold")

    def color(self, team):
        return self.team_colors[team] if team in (0, 1) else OTHER_BGR

    def draw(self, frame, players, ball_xy, owner_id, owner_team, trail, seconds, share, radius=None, card=True):
        s = self.s
        out = frame.copy()
        th = max(2, int(3 * s))
        labels = []
        for p in players:
            x1, y1, x2, y2 = p["xyxy"]
            col = self.color(p["team"])
            if p["id"] == owner_id:
                rounded_rect(out, (x1 - 3 * s, y1 - 3 * s), (x2 + 3 * s, y2 + 3 * s), (0, 0, 0), th + 3, 10 * s)
            rounded_rect(out, (x1, y1), (x2, y2), col, th, 8 * s)
            labels.append(((x2 + 4 * s, y1 - 26 * s), f"ID: {p['id']}", col))

        if len(trail) > 1:
            pts = np.array(trail, np.int32).reshape(-1, 1, 2)
            cv2.polylines(out, [pts], False, (255, 255, 255), max(2, int(3 * s)), cv2.LINE_AA)

        if ball_xy is not None:
            bx, by = int(ball_xy[0]), int(ball_xy[1])
            col = self.color(owner_team) if owner_team is not None else (60, 20, 220)
            tri = np.array([[bx - 12 * s, by - 34 * s], [bx + 12 * s, by - 34 * s], [bx, by - 14 * s]], np.int32)
            cv2.fillPoly(out, [tri], col, cv2.LINE_AA)
            cv2.polylines(out, [tri], True, (0, 0, 0), max(1, int(2 * s)), cv2.LINE_AA)
            if radius is not None:
                cv2.circle(out, (bx, by), int(radius), (0, 200, 255), 1, cv2.LINE_AA)

        img = Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))
        d = ImageDraw.Draw(img)
        for (x, y), text, col in labels:
            d.text((x, y), text, font=self.f_label, fill=col[::-1])
        if card:
            self._card(d, img.width, seconds, share)
        return cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)

    def draw_card(self, frame, seconds, share):
        img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        self._card(ImageDraw.Draw(img), img.width, seconds, share)
        return cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)

    def _card(self, d, width, seconds, share):
        s = self.s
        w, h = 430 * s, 150 * s
        x, y = (width - w) / 2, 24 * s
        d.rounded_rectangle([x, y, x + w, y + h], radius=14 * s, fill=(245, 245, 242))
        d.text((x + w / 2, y + 26 * s), "Ball Possession", font=self.f_title, fill=(25, 25, 25), anchor="mm")
        for i in (0, 1):
            cx = x + 24 * s + i * (w / 2)
            col = self.team_colors[i][::-1]
            tw = d.textlength(self.team_names[i], font=self.f_small) + 18 * s
            d.rounded_rectangle([cx, y + 52 * s, cx + tw, y + 82 * s], radius=6 * s, fill=col)
            d.text((cx + tw / 2, y + 67 * s), self.team_names[i], font=self.f_small, anchor="mm",
                   fill=(255, 255, 255) if sum(col) < 450 else (20, 20, 20))
            m, sec = divmod(int(seconds[i]), 60)
            d.text((cx + tw + 12 * s, y + 67 * s), f"{m:02d}:{sec:02d}", font=self.f_card, fill=(25, 25, 25), anchor="lm")
        bx1, bx2, by1, by2 = x + 24 * s, x + w - 24 * s, y + 100 * s, y + 132 * s
        split = bx1 + (bx2 - bx1) * share[0]
        d.rounded_rectangle([bx1, by1, bx2, by2], radius=16 * s, fill=self.team_colors[1][::-1],
                            outline=(170, 170, 170), width=max(1, int(2 * s)))
        if share[0] > 0:
            d.rounded_rectangle([bx1, by1, max(split, bx1 + 32 * s), by2], radius=16 * s, fill=self.team_colors[0][::-1])
        for i, (a, b) in enumerate([(bx1, split), (split, bx2)]):
            if b - a > 60 * s:
                col = self.team_colors[i][::-1]
                d.text(((a + b) / 2, (by1 + by2) / 2), f"{round(share[i] * 100)}%", font=self.f_small,
                       anchor="mm", fill=(255, 255, 255) if sum(col) < 450 else (20, 20, 20))
