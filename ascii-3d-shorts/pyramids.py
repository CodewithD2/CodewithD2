# pyramids.py — Giza in 3D ASCII: three pyramids, the Sphinx, and a light show
# Code With D

import sys
import numpy as np
from engine import Cloud, Camera, box, ellipsoid, run, TAU, TWINKLE

rng = np.random.default_rng(5)

# timeline (seconds)
T_SAND = 0.2
T_MENKAURE, T_KHAFRE, T_KHUFU = (1.0, 3.4), (3.4, 6.4), (6.4, 9.6)
T_SPHINX, T_SHOW, T_MSG, T_END = 9.8, 14.0, 16.5, 22.0
MESSAGE = "PYRAMIDS OF GIZA"

SAND = (0.86, 0.68, 0.42)
LIMESTONE = (0.96, 0.92, 0.80)
DUNE = (0.55, 0.42, 0.25)
GOLD = (1.00, 0.78, 0.30)
MSG_COLOURS = [GOLD, LIMESTONE, (0.95, 0.55, 0.25)]

# x = east, z = south. the pyramids run on a diagonal, north-east to south-west
PYRAMIDS = [  # name,      x,     z,    half base, height, build window
    ("menkaure", -0.62,  0.50, 0.20, 0.27, T_MENKAURE),
    ("khafre",   -0.12, -0.02, 0.40, 0.56, T_KHAFRE),
    ("khufu",     0.38, -0.55, 0.42, 0.58, T_KHUFU),
]
SPHINX = np.array([0.66, 0.0, 0.55])        # east of Khafre, facing the sunrise
BIG = 1.2                                   # drawn larger than life so it reads

# the camera swings slowly, the Sphinx in front, pyramids behind
CAMERA = Camera(scale=560, center_row=47, pitch=0.24,
                yaw=lambda t: -0.78 + 0.32 * np.sin(t * 0.26 - 0.4))


def pyramid(q, x, z, half, h, window, name):
    # stone courses: area thins towards the top, so sample y on a triangle
    n = int(14000 * half * h / 0.24)
    y = h * (1 - np.sqrt(rng.random(n)))
    s = 1 - y / h
    side = rng.integers(0, 4, n)
    u = rng.uniform(-1, 1, n) * half * s
    out = half * s
    px = np.choose(side, [out, -out, u, u])
    pz = np.choose(side, [u, u, out, -out])
    dirs = np.array([[1, 0], [-1, 0], [0, 1], [0, -1]])[side]
    normal = np.stack([dirs[:, 0] * h, np.full(n, half), dirs[:, 1] * h], 1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)

    course = (y / h * 34).astype(int)
    glyph = np.where(course % 2, ord("="), ord("#"))
    shade = 0.85 + 0.15 * np.sin(course * 2.3)[:, None]
    colour = np.array(SAND) * shade
    if name == "khafre":                       # the casing stones still on top
        cap = y > 0.82 * h
        colour[cap] = LIMESTONE
    t0 = window[0] + (window[1] - window[0]) * y / h
    q.add(np.stack([px + x, y, pz + z], 1), colour, t0, glyph=glyph, normal=normal, tag=1)


def sphinx(q):
    stone = np.array((1.0, 0.92, 0.74))              # paler than the pyramids
    parts = [  # shape, centre (local, facing +x), size / radii, delay
        ("ell", (-0.08, 0.12, 0.00), (0.27, 0.085, 0.09), 0.4),  # body
        ("ell", (-0.25, 0.11, 0.00), (0.10, 0.08, 0.10), 0.7),   # haunch
        ("box", (0.22, 0.06, 0.055), (0.24, 0.045, 0.05), 1.0),  # left paw
        ("box", (0.22, 0.06, -0.055), (0.24, 0.045, 0.05), 1.0), # right paw
        ("ell", (0.11, 0.16, 0.00), (0.07, 0.10, 0.085), 1.3),   # chest
        ("box", (0.15, 0.31, 0.00), (0.11, 0.13, 0.10), 1.8),    # head
        ("box", (0.13, 0.27, 0.07), (0.08, 0.17, 0.03), 2.2),    # nemes, left
        ("box", (0.13, 0.27, -0.07), (0.08, 0.17, 0.03), 2.2),   # nemes, right
    ]
    for shape, c, size, delay in parts:
        c, size = np.array(c) * BIG, np.array(size) * BIG
        n = int(60000 * np.prod(size) ** (2 / 3))
        if shape == "box":
            p, nrm = box(rng, c, size, n)
        else:
            p, nrm = ellipsoid(rng, c, size, n)
        colour = np.tile(stone, (n, 1))
        if np.isclose(size[2], 0.03 * BIG):                       # the striped nemes headdress
            stripe = (p[:, 1] * 60).astype(int) % 2 == 0
            colour[stripe] = (0.65, 0.55, 0.40)
        q.add(p + SPHINX, colour, T_SPHINX + delay + 0.4 * rng.random(n), normal=nrm)

    # the face looks east: two dark eyes
    eyes = np.array([[0.206, 0.33, 0.025], [0.206, 0.33, -0.025]]) * BIG + SPHINX
    q.add(eyes, (0.25, 0.18, 0.1), T_SPHINX + 2.6, glyph="o", normal=(1, 0, 0))


def build():
    q = Cloud()

    # desert floor with low dunes
    n = 9000
    x, z = rng.uniform(-1.3, 1.3, (2, n))
    y = 0.015 * np.sin(x * 4 + z * 2) - 0.01
    q.add(np.stack([x, y, z], 1), np.array(DUNE) * 0.4,
          T_SAND + 0.8 * rng.random(n), glyph=rng.choice([ord("."), ord(",")], n),
          normal=(0, 1, 0))

    for name, x, z, half, h, window in PYRAMIDS:
        pyramid(q, x, z, half, h, window, name)
    sphinx(q)

    # far-off city lights on the horizon
    m = 160
    a = rng.uniform(0.3, 2.2, m)
    city = np.stack([np.cos(a) * 1.35, np.zeros(m), np.sin(a) * 1.35], 1)
    q.add(city, GOLD, T_SHOW - 2 + rng.random(m), kind=TWINKLE, glyph=".")
    return q.done()


def recolor(t, p, rgb, q):
    # sound & light show: coloured beams sweep across the stones
    if t < T_SHOW:
        return rgb
    k = np.clip((t - T_SHOW) / 1.5, 0, 1) * 0.45
    lit = q["tag"] == 1
    phase = (p[lit, 0] * 1.6 + p[lit, 1] * 2 - t * 0.8) % 3
    beams = np.array([(0.95, 0.35, 0.25), (0.35, 0.55, 1.0), (1.0, 0.8, 0.3)])
    colour = beams[phase.astype(int)] * (0.7 + 0.5 * rgb[lit].mean(1, keepdims=True))
    rgb[lit] = rgb[lit] * (1 - k) + colour * k
    return rgb


def overlay(char, tint, t):
    # a full moon over the desert
    for dy, line in enumerate([" ___ ", "(   )", " --- "]):
        for dx, ch in enumerate(line):
            if ch != " ":
                char[5 + dy, 74 + dx] = ord(ch)
                tint[5 + dy, 74 + dx] = np.array(LIMESTONE) * min(1, t / 2)


if __name__ == "__main__":
    run(sys.modules[__name__], __file__, sys.stdout.buffer)
