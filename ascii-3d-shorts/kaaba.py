# kaaba.py — the Kaaba in 3D ASCII: mataf, walls, kiswa, and the tawaf around it
# Code With D

import sys
import numpy as np
from engine import Cloud, Camera, box, run, TAU, ORBIT, TWINKLE, COLS

rng = np.random.default_rng(11)

# timeline (seconds)
T_FLOOR, T_WALLS, T_KISWA = 0.3, (2.4, 6.6), 6.8
T_DOOR, T_HIJR, T_MAQAM = 8.4, 9.4, 11.0
T_TAWAF, T_MSG, T_END = 12.0, 16.5, 22.0
MESSAGE = "LABBAIK ALLAHUMMA LABBAIK"

BLACK = (0.36, 0.36, 0.42)
GOLD = (1.00, 0.78, 0.30)
MARBLE = (0.85, 0.86, 0.90)
SILVER = (0.80, 0.82, 0.88)
MSG_COLOURS = [GOLD, MARBLE, (0.35, 0.80, 0.45)]

# the Kaaba: 0.80 wide, 0.92 deep, 1.0 tall (about 11 x 13 x 13 m)
KW, KD, KH = 0.80, 0.92, 1.00

# orbit slowly, looking down at the mataf
CAMERA = Camera(scale=400, center_row=44, yaw=lambda t: 0.6 + t * 0.22, pitch=0.5)


def build():
    q = Cloud()
    up = (0, 1, 0)

    # mataf: white marble rings, laid from the walls outward
    n = 7000
    r = np.sqrt(rng.uniform(0.55 ** 2, 1.25 ** 2, n))
    a = rng.random(n) * TAU
    floor = np.stack([np.cos(a) * r, np.zeros(n), np.sin(a) * r], 1)
    q.add(floor, np.array(MARBLE) * 0.32, T_FLOOR + 1.8 * (r - 0.55) / 0.7,
          glyph=".", normal=up)

    # the walls, rising course by course
    p, nrm = box(rng, (0, KH / 2, 0), (KW, KH, KD), 9000)
    q.add(p, BLACK, T_WALLS[0] + (T_WALLS[1] - T_WALLS[0]) * p[:, 1] / KH,
          glyph="#", normal=nrm)

    # kiswa band: gold calligraphy sweeping around the walls
    p, nrm = box(rng, (0, 0.68, 0), (KW * 1.01, 0.10, KD * 1.01), 5000)
    side = nrm[:, 1] == 0
    p, nrm = p[side], nrm[side]
    sweep = (np.arctan2(p[:, 2], p[:, 0]) + np.pi) / TAU
    letters = np.array([ord(c) for c in "~{}()%&$=S"])
    q.add(p, GOLD, T_KISWA + 1.4 * sweep, glyph=rng.choice(letters, len(p)), normal=nrm)

    # the door: raised, gold, on the north-east wall
    m = 700
    y = rng.uniform(0.22, 0.56, m)
    z = rng.uniform(0.06, 0.30, m)
    door = np.stack([np.full(m, KW / 2 + 0.01), y, z], 1)
    q.add(door, GOLD, T_DOOR + 0.6 * (y - 0.22) / 0.34, glyph="=", normal=(1, 0, 0))

    # the black stone in its silver frame, at the eastern corner
    ang = rng.random(60) * TAU
    stone = np.stack([np.full(60, KW / 2 + 0.012), 0.14 + 0.035 * np.sin(ang),
                      KD / 2 - 0.04 + 0.03 * np.cos(ang)], 1)
    q.add(stone, SILVER, T_DOOR + 0.8, kind=TWINKLE, glyph="O", normal=(1, 0, 0))

    # hijr ismail: the low semicircular wall
    m = 1600
    u = rng.random(m)
    ang = np.pi + u * np.pi
    rr = 0.42 + rng.uniform(0, 0.04, m)
    hijr = np.stack([np.cos(ang) * rr, rng.uniform(0, 0.12, m),
                     -KD / 2 + np.sin(ang) * rr * 0.95], 1)
    q.add(hijr, MARBLE, T_HIJR + 1.4 * u, glyph="=")

    # maqam ibrahim: a small gold dome facing the door
    m = 400
    ang = rng.random(m) * TAU
    h = rng.random(m)
    rr = 0.045 * np.where(h < 0.7, 1, np.sqrt(np.clip(1 - ((h - 0.7) / 0.3) ** 2, 0, 1)))
    maqam = np.stack([0.78 + np.cos(ang) * rr, h * 0.14, 0.18 + np.sin(ang) * rr], 1)
    q.add(maqam, GOLD, T_MAQAM + 0.6 * h, glyph="o")

    # tawaf: the crowd walking anticlockwise, inner rings faster
    m = 4200
    r = rng.uniform(0.92, 1.22, m)
    a = rng.random(m) * TAU
    crowd = np.stack([np.cos(a) * r, rng.uniform(0, 0.03, m), np.sin(a) * r], 1)
    ihram = rng.random(m) < 0.8
    colour = np.where(ihram[:, None], np.array(MARBLE),
                      rng.choice(np.array([GOLD, (0.4, 0.7, 0.9), (0.9, 0.5, 0.4)]), m))
    speed = -(0.42 - 0.2 * (r - 0.92) / 0.3)
    q.add(crowd, colour, T_TAWAF + 3.0 * rng.random(m), kind=ORBIT,
          glyph=rng.choice([ord("."), ord(":"), ord("o")], m, p=[0.5, 0.35, 0.15]),
          normal=(0, 1, 0), spin=speed)

    return q.done()


def overlay(char, tint, t):
    # a thin crescent in the corner of the sky
    for dy, line in enumerate(["  ))", " ))", "))", "))", " ))", "  ))"]):
        for dx, ch in enumerate(line):
            char[4 + dy, 8 + dx] = ord(ch)
            tint[4 + dy, 8 + dx] = np.array(GOLD) * min(1, t / 2)


if __name__ == "__main__":
    run(sys.modules[__name__], __file__, sys.stdout.buffer)
