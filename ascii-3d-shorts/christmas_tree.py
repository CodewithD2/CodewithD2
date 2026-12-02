# christmas_tree.py — a 3D ASCII christmas tree, built live
# Code With D

import sys, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
DURATION = 25.0
CW, CH = 12, 16                      # one character cell, in pixels
COLS, ROWS = W // CW, 1152 // CH     # the ASCII canvas on top
TAU = np.pi * 2
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
RAMP = " .:-=+*#%@"
MESSAGE = "MERRY CHRISTMAS 2026"
HANDLE = "@codewithd"

# timeline (seconds)
T_TRUNK, T_GROW = 0.4, (1.0, 7.0)
T_GARLAND, T_BAUBLES, T_LIGHTS = 7.0, 9.0, 11.0
T_GIFTS, T_STAR, T_MSG, T_END = 13.0, 15.0, 16.5, 22.0

GREEN = (0.10, 0.62, 0.20)
GOLD = (1.00, 0.78, 0.25)
RED = (0.90, 0.14, 0.16)
BLUE = (0.25, 0.42, 0.95)
WHITE = (0.95, 0.97, 1.00)
BROWN = (0.45, 0.27, 0.12)

rng = np.random.default_rng(7)


class Cloud:
    """every visible thing is a point: position, colour, birth time, kind"""
    def __init__(self):
        self.p, self.c, self.t0, self.kind = [], [], [], []

    def add(self, p, c, t0, kind=0):
        n = len(p)
        self.p.append(p)
        self.c.append(np.broadcast_to(np.array(c, float), (n, 3)))
        self.t0.append(np.broadcast_to(np.asarray(t0, float), (n,)))
        self.kind.append(np.full(n, kind))

    def done(self):
        return (np.concatenate(self.p), np.concatenate(self.c),
                np.concatenate(self.t0), np.concatenate(self.kind))


def envelope(y):
    # cone radius with drooping whorls, wider at the bottom
    tier = (y * 6.5) % 1.0
    return 0.46 * (1 - y) ** 0.95 * (0.78 + 0.22 * tier)


def build():
    q = Cloud()

    # needles: points on the surface of each whorl, born bottom → top
    n = 9000
    y = rng.random(n) ** 1.15
    a = rng.random(n) * TAU
    r = envelope(y) * (0.80 + 0.20 * rng.random(n))
    p = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)
    shade = 0.75 + 0.5 * rng.random((n, 1))
    green = np.array(GREEN) * shade
    snow = ((y * 6.5) % 1.0 > 0.9) & (rng.random(n) < 0.55)
    col = np.where(snow[:, None], np.array(WHITE), green)
    grow = T_GROW[0] + (T_GROW[1] - T_GROW[0]) * y
    q.add(p, col, grow, kind=0)

    # inner cone so nothing shows through the branches
    m = 2500
    y = rng.random(m)
    a = rng.random(m) * TAU
    r = envelope(y) * 0.55
    q.add(np.stack([np.cos(a) * r, y, np.sin(a) * r], 1),
          np.array(GREEN) * 0.45, T_GROW[0] + 6 * y, kind=0)

    # trunk
    m = 900
    a = rng.random(m) * TAU
    y = -0.10 + 0.12 * rng.random(m)
    q.add(np.stack([np.cos(a) * 0.06, y, np.sin(a) * 0.06], 1),
          BROWN, T_TRUNK, kind=0)

    # tinsel garland: a gold spiral, swagging between turns
    u = np.linspace(0, 1, 2600)
    turns = 3.6
    ang = TAU * turns * u
    yg = 0.12 + 0.72 * u - 0.025 * np.abs(np.sin(ang * 2.5))
    rg = envelope(yg) * 1.02
    q.add(np.stack([np.cos(ang) * rg, yg, np.sin(ang) * rg], 1),
          GOLD, T_GARLAND + 2.0 * u, kind=1)

    # baubles: small spheres stuck to the branches
    for k in range(34):
        yb = 0.08 + 0.74 * rng.random()
        ab = rng.random() * TAU
        rb = envelope(yb) * 1.04
        c = np.array([np.cos(ab) * rb, yb, np.sin(ab) * rb])
        s = fib_sphere(40) * 0.035
        colour = [RED, GOLD, BLUE][k % 3]
        q.add(c + s, colour, T_BAUBLES + k * 0.055, kind=2)

    # fairy lights on the branch tips — these twinkle
    m = 170
    yl = rng.random(m) * 0.9
    al = rng.random(m) * TAU
    rl = envelope(yl) * 1.05
    q.add(np.stack([np.cos(al) * rl, yl, np.sin(al) * rl], 1),
          GOLD, T_LIGHTS + 2.0 * rng.random(m), kind=3)

    # presents: boxes with a crossed ribbon
    gifts = [(0.34, 0.22, 0.075, RED, GOLD), (-0.33, 0.18, 0.065, BLUE, WHITE),
             (0.05, 0.36, 0.07, RED, WHITE), (-0.18, -0.32, 0.06, GOLD, RED),
             (0.30, -0.24, 0.055, WHITE, RED)]
    for i, (gx, gz, s, body, ribbon) in enumerate(gifts):
        pts = rng.random((600, 3)) * 2 - 1
        face = rng.integers(0, 3, 600)
        pts[np.arange(600), face] = np.sign(pts[np.arange(600), face])
        rib = (np.abs(pts[:, 0]) < 0.15) | (np.abs(pts[:, 2]) < 0.15)
        col = np.where(rib[:, None], np.array(ribbon), np.array(body))
        pos = pts * s + np.array([gx, s - 0.10, gz])
        q.add(pos, col, T_GIFTS + i * 0.35, kind=4)

    return q.done()


def fib_sphere(n):
    i = np.arange(n) + 0.5
    phi = np.arccos(1 - 2 * i / n)
    th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([np.cos(th) * np.sin(phi), np.cos(phi),
                     np.sin(th) * np.sin(phi)], 1)


def project(p, ang):
    c, s = np.cos(ang), np.sin(ang)
    x = p[:, 0] * c + p[:, 2] * s
    z = -p[:, 0] * s + p[:, 2] * c
    k = 3.2 / (3.2 - z)                           # perspective
    col = COLS / 2 + x * k * 64
    row = ROWS * 0.76 - p[:, 1] * k * 48
    return col, row, z, x


def frame_chars(t, P, C, T0, K, snow):
    char = np.zeros((ROWS, COLS), np.int32)
    tint = np.zeros((ROWS, COLS, 3))

    # snow falls behind everything
    sy = (snow[:, 1] + t * snow[:, 2]) % ROWS
    sx = (snow[:, 0] + 2 * np.sin(t * 0.7 + snow[:, 3])) % COLS
    sr, sc = sy.astype(int), sx.astype(int)
    char[sr, sc] = np.where(snow[:, 2] > 3, ord("*"), ord("."))
    tint[sr, sc] = 0.55 * (snow[:, 2:3] / 6)

    live = T0 <= t
    p, c, t0, k = P[live], C[live], T0[live], K[live]
    ang = t * 0.55
    col, row, z, x = project(p, ang)

    # points facing the camera are brighter, a little noise for texture
    noise = np.sin(np.arange(len(p)) * 12.9898) * 0.15
    bright = np.clip(0.75 + 0.75 * z + noise, 0.3, 1.25)

    tw = k == 3                                       # twinkle
    bright[tw] = 0.6 + 0.6 * np.sin(t * 6 + np.arange(tw.sum()) * 1.7) ** 2
    fresh = np.clip(1 - (t - t0) / 0.35, 0, 1)        # new points flash white
    rgb = c * bright[:, None] * 1.25
    rgb = rgb * (1 - fresh[:, None]) + np.array(WHITE) * fresh[:, None]

    ri, ci = np.round(row).astype(int), np.round(col).astype(int)
    ok = (ri >= 0) & (ri < ROWS) & (ci >= 0) & (ci < COLS)
    order = np.argsort(z[ok])                         # far first, near wins
    ri, ci = ri[ok][order], ci[ok][order]
    lv = np.clip(bright[ok][order] * 0.85 + fresh[ok][order], 0, 1)
    ramp = np.array([ord(ch) for ch in RAMP])
    glyph = ramp[np.clip((lv * (len(RAMP) - 1)).astype(int), 5, 9)]
    glyph[k[ok][order] == 3] = ord("o")
    glyph[k[ok][order] == 1] = ord("~")
    char[ri, ci] = glyph
    tint[ri, ci] = rgb[ok][order]

    if t >= T_STAR:
        star(char, t, tint, ang)
    if t >= T_MSG:
        message(char, tint, t)
    return char, tint


def star(char, t, tint, ang):
    # five-point star on top, flashing when it lands
    c, r, _, _ = project(np.array([[0, 1.04, 0]]), ang)
    cx, cy = int(c[0]), int(r[0])
    flash = float(np.clip(1 - (t - T_STAR) / 1.0, 0, 1)) ** 2
    shape = ["  *  ", "*****", " *** ", "* * *"]
    for dy, line in enumerate(shape):
        for dx, ch in enumerate(line):
            y, x = cy - 2 + dy, cx - 2 + dx
            if ch != " " and 0 <= y < ROWS and 0 <= x < COLS:
                char[y, x] = ord("*")
                tint[y, x] = np.array(GOLD) * (1 + flash)
    reach = int(2 + 7 * flash)
    for a in range(8):                                # rays
        th = a * TAU / 8
        for s in range(3, reach):
            y, x = cy + int(round(np.sin(th) * s * 0.6)), cx + int(round(np.cos(th) * s))
            if 0 <= y < ROWS and 0 <= x < COLS:
                char[y, x] = ord("-|/\\"[a % 4])
                tint[y, x] = np.array(GOLD) * flash


def message(char, tint, t):
    shown = min(len(MESSAGE), int((t - T_MSG) * 10))
    row, x0 = ROWS - 7, (COLS - len(MESSAGE) * 2) // 2
    for i, ch in enumerate(MESSAGE[:shown]):
        char[row, x0 + i * 2] = ord(ch)
        tint[row, x0 + i * 2] = [RED, GOLD, GREEN][(i // 2 + int(t * 3)) % 3]


class Renderer:
    def __init__(self):
        font = ImageFont.truetype(MONO_B, 14)
        self.atlas = np.zeros((128, CH, CW), np.float32)
        for code in range(32, 127):
            g = Image.new("L", (CW, CH))
            ImageDraw.Draw(g).text((CW / 2, CH / 2), chr(code), 255, font, "mm")
            self.atlas[code] = np.asarray(g) / 255.0
        self.code = CodePanel(open(__file__).read().splitlines())

    def ascii(self, char, tint):
        g = self.atlas[char]                           # ROWS, COLS, CH, CW
        img = g[..., None] * np.clip(tint, 0, 1)[:, :, None, None, :]
        img = img.transpose(0, 2, 1, 3, 4).reshape(ROWS * CH, COLS * CW, 3)
        return img

    def frame(self, t, P, C, T0, K, snow):
        out = np.empty((H, W, 3), np.float32)
        out[:] = np.array([8, 10, 18]) / 255
        char, tint = frame_chars(t, P, C, T0, K, snow)
        out[:ROWS * CH] += self.ascii(char, tint)
        hud = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
        d = ImageDraw.Draw(hud)
        f = ImageFont.truetype(MONO, 20)
        n = int((T0 <= t).sum())
        d.text((24, 1080), f"{HANDLE}   rotation {np.degrees(t * 0.55) % 360:6.1f}°   points {n}",
               (110, 120, 140), f)
        d.text((W - 24, 24), f"t {t:05.2f}s", (230, 190, 90), f, "ra")
        hud.paste(self.code.window(t), (0, 1150))
        return np.asarray(hud)


class CodePanel:
    KW = r"\b(?:def|class|for|in|if|return|import|from|while|else|and|or|not|self|with|as|lambda)\b"

    def __init__(self, lines):
        self.f = ImageFont.truetype(MONO, 19)
        self.lh = 27
        self.lines = lines
        h = len(lines) * self.lh + 800
        self.sheet = Image.new("RGB", (W, h), (14, 17, 26))
        d = ImageDraw.Draw(self.sheet)
        for i, line in enumerate(lines):
            y = 40 + i * self.lh
            d.text((18, y), f"{i + 1:3d}", (70, 78, 98), self.f)
            self.paint(d, 78, y, line)

    def paint(self, d, x, y, line):
        cw = self.f.getlength("m")
        if line.strip().startswith("#"):
            d.text((x, y), line, (110, 118, 140), self.f)
            return
        tokens = re.split(r"(\"[^\"]*\"|#.*$|\b\d+\.?\d*\b|" + self.KW + r")", line)
        for tok in filter(None, tokens):
            if tok.startswith("#"):
                c = (110, 118, 140)
            elif tok.startswith('"'):
                c = (150, 210, 120)
            elif re.fullmatch(r"\d+\.?\d*", tok):
                c = (240, 160, 90)
            elif re.fullmatch(self.KW, tok):
                c = (200, 130, 240)
            else:
                c = (205, 212, 228)
            d.text((x, y), tok, c, self.f)
            x += cw * len(tok)

    def window(self, t):
        rows = 25
        cur = int(min(t / T_END, 1) * (len(self.lines) - 1))
        top = max(0, cur - 8)
        y0 = 40 + top * self.lh - 8
        win = self.sheet.crop((0, y0, W, y0 + 770)).copy()
        d = ImageDraw.Draw(win, "RGBA")
        yy = 40 + cur * self.lh - y0
        d.rectangle((0, yy - 3, W, yy + self.lh - 3), (90, 110, 160, 45))
        d.rectangle((0, 0, W, 34), (22, 26, 38))
        d.text((18, 7), "christmas_tree.py", (160, 168, 190), self.f)
        d.text((W - 18, 7), "● running · 30 fps", (230, 190, 90), self.f, "ra")
        return win


def end_card(t):
    # the handle, drawn in characters, fading in
    a = float(np.clip((t - T_END) / 0.8, 0, 1))
    img = Image.new("RGB", (W, H), (8, 10, 18))
    d = ImageDraw.Draw(img)
    big = ImageFont.truetype(MONO_B, 230)
    mask = Image.new("L", (W, 640))
    md = ImageDraw.Draw(mask)
    md.text((W / 2, 170), "CODE", 255, big, "mm")
    md.text((W / 2, 470), "WITH D", 255, big, "mm")
    m = np.asarray(mask.resize((COLS, 640 // CH)))
    f = ImageFont.truetype(MONO_B, 14)
    for r in range(m.shape[0]):
        for c in range(m.shape[1]):
            if m[r, c] > 90:
                g = 0.6 + 0.4 * np.sin(c * 0.3 + t * 4)
                d.text((c * CW, 520 + r * CH), "#@%*"[(r + c) % 4],
                       (int(60 * a * g), int(230 * a * g), int(110 * a * g)), f)
    s = ImageFont.truetype(MONO, 40)
    d.text((W / 2, 1260), "> subscribe for more code art_", (int(230 * a), int(190 * a), int(90 * a)), s, "mm")
    return np.asarray(img)


def main(out):
    P, C, T0, K = build()
    snow = np.stack([rng.random(420) * COLS, rng.random(420) * ROWS,
                     1.5 + 5 * rng.random(420), rng.random(420) * TAU], 1)
    R = Renderer()
    for i in range(int(DURATION * FPS)):
        t = i / FPS
        f = R.frame(t, P, C, T0, K, snow) if t < T_END else end_card(t)
        out.write(f.tobytes())


if __name__ == "__main__":
    main(sys.stdout.buffer)
