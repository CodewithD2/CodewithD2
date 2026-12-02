# engine.py — renders a 3D point cloud as coloured ASCII, with the scene's own code below
# Code With D

import re
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
CW, CH = 12, 16
COLS, ROWS = W // CW, 1152 // CH
TAU = np.pi * 2
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
RAMP = " .:-=+*#%@"
WHITE = np.array((0.95, 0.97, 1.0))
HANDLE = "@codewithd"

# point kinds
SOLID, TWINKLE, ORBIT, WAVE, FIRE = 0, 1, 2, 3, 4


class Cloud:
    def __init__(self):
        self.parts = []

    def add(self, p, c, t0, kind=SOLID, glyph=0, normal=None, spin=0.0, tag=0):
        p = np.asarray(p, float).reshape(-1, 3)
        n = len(p)
        if normal is None:                        # default: away from the y axis
            normal = p * np.array([1, 0, 1])
            normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-9
        g = np.broadcast_to(np.asarray(glyph), (n,)).copy()
        if g.dtype.kind in "US":
            g = np.array([ord(ch) for ch in g])
        self.parts.append(dict(
            p=p, c=np.broadcast_to(np.asarray(c, float), (n, 3)),
            t0=np.broadcast_to(np.asarray(t0, float), (n,)),
            kind=np.full(n, kind), glyph=g.astype(int),
            n=np.broadcast_to(np.asarray(normal, float), (n, 3)),
            spin=np.broadcast_to(np.asarray(spin, float), (n,)),
            tag=np.full(n, tag)))

    def done(self):
        return {k: np.concatenate([q[k] for q in self.parts]) for k in self.parts[0]}


def box(rng, centre, size, n):
    """points on the six faces of a box, with outward normals"""
    p = rng.random((n, 3)) * 2 - 1
    axis = rng.choice(3, n, p=_face_weights(size))
    p[np.arange(n), axis] = np.sign(p[np.arange(n), axis])
    normal = np.zeros((n, 3))
    normal[np.arange(n), axis] = p[np.arange(n), axis]
    return p * np.asarray(size) / 2 + centre, normal


def _face_weights(size):
    sx, sy, sz = size
    w = np.array([sy * sz, sx * sz, sx * sy])
    return w / w.sum()


def ellipsoid(rng, centre, radii, n):
    v = rng.normal(size=(n, 3))
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    normal = v / np.asarray(radii)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    return v * radii + centre, normal


def _at(v, t):
    return v(t) if callable(v) else v


class Camera:
    """yaw, pitch, scale and center_row can each be a number or a function of time"""
    def __init__(self, scale, center_row, yaw, pitch=0.0, dist=4.0):
        self.scale, self.center_row = scale, center_row
        self.yaw, self.pitch, self.dist = yaw, pitch, dist

    def view(self, p, t):
        a = _at(self.yaw, t)
        c, s = np.cos(a), np.sin(a)
        x = p[:, 0] * c + p[:, 2] * s
        z = -p[:, 0] * s + p[:, 2] * c
        pitch = _at(self.pitch, t)
        cp, sp = np.cos(pitch), np.sin(pitch)
        y = p[:, 1] * cp - z * sp
        z = p[:, 1] * sp + z * cp
        return x, y, z

    def rotate_normals(self, n, t):
        x, y, z = self.view(n, t)
        return np.stack([x, y, z], 1)

    def project(self, p, t):
        x, y, z = self.view(p, t)
        k = self.dist / (self.dist - z)
        scale = _at(self.scale, t)
        col = COLS / 2 + x * k * scale / CW
        row = _at(self.center_row, t) - y * k * scale / CH
        return col, row, z


LIGHT = np.array([-0.45, 0.55, 0.70]) / np.linalg.norm([-0.45, 0.55, 0.70])


def render_chars(scene, t, pts, sky):
    char = np.zeros((ROWS, COLS), np.int32)
    tint = np.zeros((ROWS, COLS, 3))

    # night sky: fixed stars that twinkle
    on = np.sin(t * sky[:, 3] + sky[:, 2] * 9) > -0.2
    r, c = sky[on, 1].astype(int), sky[on, 0].astype(int)
    char[r, c] = np.where(sky[on, 2] > 0.85, ord("*"), ord("."))
    tint[r, c] = 0.25 + 0.35 * sky[on, 2:3]

    live = pts["t0"] <= t
    q = {k: v[live] for k, v in pts.items()}
    p = q["p"].copy()

    # scenes can move their own points (cars, scrolling streets...)
    if hasattr(scene, "move"):
        p = scene.move(t, p, q)

    # orbiting points (crowds, birds...) spin around the y axis
    sp = q["spin"] != 0
    if sp.any():
        a = q["spin"][sp] * (t - q["t0"][sp])
        x, z = p[sp, 0], p[sp, 2]
        p[sp, 0], p[sp, 2] = x * np.cos(a) - z * np.sin(a), x * np.sin(a) + z * np.cos(a)
    wv = q["kind"] == WAVE
    p[wv, 1] += 0.012 * np.sin(t * 2.5 + p[wv, 0] * 9 + p[wv, 2] * 5)

    cam = scene.CAMERA
    col, row, z = cam.project(p, t)
    nrm = cam.rotate_normals(q["n"], t)
    bright = np.clip(0.38 + 0.8 * np.clip(nrm @ LIGHT, 0, 1), 0.25, 1.25)
    bright += np.sin(np.arange(len(p)) * 12.9898) * 0.1

    tw = q["kind"] == TWINKLE
    bright[tw] = 0.5 + 0.7 * np.sin(t * 5 + np.arange(tw.sum()) * 1.7) ** 2
    rgb = q["c"] * bright[:, None] * 1.2
    if hasattr(scene, "recolor"):
        rgb = scene.recolor(t, p, rgb, q)
    fresh = np.clip(1 - (t - q["t0"]) / 0.35, 0, 1)    # new points flash white
    fresh[q["kind"] == FIRE] = 0
    rgb = rgb * (1 - fresh[:, None]) + WHITE * fresh[:, None]

    ri, ci = np.round(row).astype(int), np.round(col).astype(int)
    ok = (ri >= 0) & (ri < ROWS) & (ci >= 0) & (ci < COLS) & (z < cam.dist - 0.3)
    order = np.argsort(z[ok])                           # far first, near wins
    ri, ci = ri[ok][order], ci[ok][order]
    lv = np.clip(bright[ok][order] * 0.85 + fresh[ok][order], 0, 1)
    ramp = np.array([ord(ch) for ch in RAMP])
    glyph = ramp[np.clip((lv * 9).astype(int), 4, 9)]
    fire = q["kind"][ok][order] == FIRE                  # flames and smoke: glyph by heat
    heat = np.clip(rgb[ok][order][fire].max(1), 0, 1)
    glyph[fire] = ramp[np.clip((heat * 10).astype(int), 1, 9)]
    fixed = q["glyph"][ok][order]
    glyph = np.where(fixed > 0, fixed, glyph)
    char[ri, ci] = glyph
    tint[ri, ci] = rgb[ok][order]

    if hasattr(scene, "overlay"):
        scene.overlay(char, tint, t)
    typewriter(char, tint, t, scene)
    return char, tint


def typewriter(char, tint, t, scene):
    if t < scene.T_MSG:
        return
    msg = scene.MESSAGE
    shown = min(len(msg), int((t - scene.T_MSG) * 10))
    row, x0 = ROWS - 7, (COLS - len(msg) * 2) // 2
    for i, ch in enumerate(msg[:shown]):
        char[row, x0 + i * 2] = ord(ch)
        tint[row, x0 + i * 2] = scene.MSG_COLOURS[(i // 2 + int(t * 3)) % len(scene.MSG_COLOURS)]


class CodePanel:
    KW = r"\b(?:def|class|for|in|if|return|import|from|while|else|and|or|not|self|with|as|lambda)\b"

    def __init__(self, path):
        self.name = path.split("/")[-1]
        self.lines = open(path).read().splitlines()
        self.f = ImageFont.truetype(MONO, 19)
        self.lh = 27
        self.sheet = Image.new("RGB", (W, len(self.lines) * self.lh + 900), (14, 17, 26))
        d = ImageDraw.Draw(self.sheet)
        for i, line in enumerate(self.lines):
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

    def window(self, t, t_end):
        cur = int(min(t / t_end, 1) * (len(self.lines) - 1))
        y0 = 40 + max(0, cur - 8) * self.lh - 8
        win = self.sheet.crop((0, y0, W, y0 + 770)).copy()
        d = ImageDraw.Draw(win, "RGBA")
        yy = 40 + cur * self.lh - y0
        d.rectangle((0, yy - 3, W, yy + self.lh - 3), (90, 110, 160, 45))
        d.rectangle((0, 0, W, 34), (22, 26, 38))
        d.text((18, 7), self.name, (160, 168, 190), self.f)
        d.text((W - 18, 7), "● running · 30 fps", (230, 190, 90), self.f, "ra")
        return win


class Renderer:
    def __init__(self, scene, path):
        font = ImageFont.truetype(MONO_B, 14)
        self.atlas = np.zeros((128, CH, CW), np.float32)
        for code in range(32, 127):
            g = Image.new("L", (CW, CH))
            ImageDraw.Draw(g).text((CW / 2, CH / 2), chr(code), 255, font, "mm")
            self.atlas[code] = np.asarray(g) / 255.0
        self.scene, self.code = scene, CodePanel(path)
        self.hud = ImageFont.truetype(MONO, 20)
        rng = np.random.default_rng(3)
        self.sky = np.stack([rng.random(260) * COLS, rng.random(260) * ROWS * 0.6,
                             rng.random(260), 1 + 3 * rng.random(260)], 1)
        self.pts = scene.build()

    def frame(self, t):
        s = self.scene
        if t >= s.T_END:
            card = end_card(t, s.T_END)
            if hasattr(s, "end_extra"):
                img = Image.fromarray(card)
                s.end_extra(img, ImageDraw.Draw(img), t)
                card = np.asarray(img)
            return card
        char, tint = render_chars(s, t, self.pts, self.sky)
        g = self.atlas[char][..., None] * np.clip(tint, 0, 1)[:, :, None, None, :]
        g = g.transpose(0, 2, 1, 3, 4).reshape(ROWS * CH, COLS * CW, 3)
        out = np.empty((H, W, 3), np.float32)
        out[:] = np.array([8, 10, 18]) / 255
        out[:ROWS * CH] += g
        img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
        d = ImageDraw.Draw(img)
        n = int((self.pts["t0"] <= t).sum())
        deg = np.degrees(_at(s.CAMERA.yaw, t)) % 360
        d.text((24, 1080), f"{HANDLE}   rotation {deg:6.1f}°   points {n}", (110, 120, 140), self.hud)
        d.text((W - 24, 24), f"t {t:05.2f}s", (230, 190, 90), self.hud, "ra")
        img.paste(self.code.window(t, s.T_END), (0, 1150))
        if hasattr(s, "hud"):
            s.hud(img, d, t)
        return np.asarray(img)


def end_card(t, t_end):
    a = float(np.clip((t - t_end) / 0.8, 0, 1))
    img = Image.new("RGB", (W, H), (8, 10, 18))
    d = ImageDraw.Draw(img)
    big = ImageFont.truetype(MONO_B, 230)
    mask = Image.new("L", (W, 640))
    md = ImageDraw.Draw(mask)
    md.text((W / 2, 170), "CODE", 255, big, "mm")
    md.text((W / 2, 470), "WITH D", 255, big, "mm")
    m = np.asarray(mask.resize((COLS, 640 // CH)))
    f = ImageFont.truetype(MONO_B, 14)
    for r, c in zip(*np.nonzero(m > 90)):
        g = 0.6 + 0.4 * np.sin(c * 0.3 + t * 4)
        d.text((c * CW, 520 + r * CH), "#@%*"[(r + c) % 4],
               (int(60 * a * g), int(230 * a * g), int(110 * a * g)), f)
    s = ImageFont.truetype(MONO, 40)
    d.text((W / 2, 1260), "> subscribe for more code art_",
           (int(230 * a), int(190 * a), int(90 * a)), s, "mm")
    return np.asarray(img)


def run(scene, path, out, duration=None):
    """renders the whole film, or one slice of it: python scene.py [start end]"""
    import sys
    duration = duration or getattr(scene, "DURATION", 25.0)
    a, b = (float(x) for x in sys.argv[1:3]) if len(sys.argv) > 2 else (0, duration)
    R = Renderer(scene, path)
    for i in range(int(round(a * FPS)), int(round(b * FPS))):
        out.write(R.frame(i / FPS).tobytes())
