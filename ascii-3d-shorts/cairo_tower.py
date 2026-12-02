# cairo_tower.py — Cairo Tower in 3D ASCII: lattice shaft, lotus crown, the Nile at its feet
# Code With D

import sys
import numpy as np
from engine import Cloud, Camera, box, run, TAU, TWINKLE, WAVE

rng = np.random.default_rng(21)

# timeline (seconds)
T_GROUND, T_BASE, T_SHAFT = 0.2, 1.5, (2.4, 8.4)
T_CROWN, T_MAST, T_CITY = (8.4, 10.2), 10.4, 11.6
T_SHOW, T_MSG, T_END = 14.0, 16.5, 22.0
MESSAGE = "CAIRO TOWER  187m"

CONCRETE = (0.82, 0.76, 0.66)
NILE = (0.20, 0.45, 0.85)
GRASS = (0.20, 0.45, 0.22)
WARM = (1.00, 0.80, 0.40)
RED, WHITE, GOLD = (0.95, 0.20, 0.20), (0.95, 0.95, 0.95), (1.00, 0.78, 0.30)
MSG_COLOURS = [RED, WHITE, GOLD]

# heights, in tower units (1 unit ≈ 90 m), drawn a little wider than life
SHAFT_TOP, CROWN_TOP, MAST_TOP = 1.55, 1.78, 2.10

CAMERA = Camera(scale=380, center_row=62, yaw=lambda t: t * 0.42, pitch=0.16)


def shaft_radius(y):
    # gently narrowing as it rises
    return 0.125 - 0.02 * y / SHAFT_TOP


def build():
    q = Cloud()
    up = (0, 1, 0)

    # Gezira island, with the Nile running past on both sides
    n = 9000
    x, z = rng.uniform(-1.2, 1.2, (2, n))
    keep = x ** 2 + z ** 2 < 1.44
    x, z = x[keep], z[keep]
    river = (np.abs(x - 0.78 - 0.1 * np.sin(z * 2)) < 0.22) | (np.abs(x + 0.85) < 0.14)
    ground = np.stack([x, np.zeros(len(x)), z], 1)
    t0 = T_GROUND + 1.0 * rng.random(len(x))
    q.add(ground[river], NILE, t0[river], kind=WAVE, glyph="~", normal=up)
    q.add(ground[~river], np.array(GRASS) * 0.5, t0[~river], glyph=".", normal=up)

    # the base pavilion
    p, nrm = box(rng, (0, 0.05, 0), (0.42, 0.10, 0.42), 2500)
    q.add(p, CONCRETE, T_BASE + 0.8 * rng.random(len(p)), normal=nrm, tag=1)

    # the lattice shaft: two families of diagonals crossing on a cylinder
    n = 26000
    y = rng.uniform(0.10, SHAFT_TOP, n)
    a = rng.random(n) * TAU
    u = a / TAU * 14
    d1 = (u + y * 9) % 1 < 0.28
    d2 = (u - y * 9) % 1 < 0.28
    lattice = d1 | d2
    r = shaft_radius(y)
    p = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)
    glyph = np.where(d1 & d2, ord("X"), np.where(d1, ord("/"), ord("\\")))
    grow = T_SHAFT[0] + (T_SHAFT[1] - T_SHAFT[0]) * (y - 0.1) / (SHAFT_TOP - 0.1)
    q.add(p[lattice], CONCRETE, grow[lattice], glyph=glyph[lattice], tag=1)
    # dark core seen through the gaps
    q.add(p[~lattice] * [0.92, 1, 0.92], np.array(CONCRETE) * 0.3, grow[~lattice], glyph=":")

    # lotus crown: the shaft flares into petals around the restaurant
    n = 9000
    s = rng.random(n)
    a = rng.random(n) * TAU
    petal = np.abs(np.sin(a * 6))
    y = SHAFT_TOP + s * (CROWN_TOP - SHAFT_TOP) + 0.04 * s ** 3 * petal
    r = shaft_radius(SHAFT_TOP) + 0.11 * s ** 1.6 * (0.85 + 0.15 * petal)
    p = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)
    t0 = T_CROWN[0] + (T_CROWN[1] - T_CROWN[0]) * s
    windows = (s > 0.35) & (s < 0.55)
    q.add(p[~windows], CONCRETE, t0[~windows], tag=1)
    q.add(p[windows], WARM, t0[windows], kind=TWINKLE, glyph="=")

    # the mast, with a red light blinking on top
    m = 500
    y = rng.uniform(CROWN_TOP, MAST_TOP, m)
    a = rng.random(m) * TAU
    mast = np.stack([np.cos(a) * 0.012, y, np.sin(a) * 0.012], 1)
    q.add(mast, WHITE, T_MAST + 0.8 * (y - CROWN_TOP) / (MAST_TOP - CROWN_TOP), glyph="|")
    q.add([[0, MAST_TOP + 0.02, 0]], RED, T_MAST + 1.0, kind=TWINKLE, glyph="@")

    # city lights coming on across the river
    m = 500
    r = rng.uniform(0.5, 1.2, m)
    a = rng.random(m) * TAU
    city = np.stack([np.cos(a) * r, np.full(m, 0.01), np.sin(a) * r], 1)
    q.add(city, rng.choice(np.array([WARM, WHITE, GOLD]), m),
          T_CITY + 2.0 * rng.random(m), kind=TWINKLE, glyph=".", normal=up)
    return q.done()


def recolor(t, p, rgb, q):
    # at night the tower lights up in bands of red, white and gold, rising
    if t < T_SHOW:
        return rgb
    k = np.clip((t - T_SHOW) / 1.2, 0, 1) * 0.75
    lit = q["tag"] == 1
    band = ((p[lit, 1] * 5 - t * 1.5) % 3).astype(int)
    colour = np.array([RED, WHITE, GOLD])[band]
    rgb[lit] = rgb[lit] * (1 - k) + colour * k * 1.1
    return rgb


if __name__ == "__main__":
    run(sys.modules[__name__], __file__, sys.stdout.buffer)
