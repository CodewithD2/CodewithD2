# car_chase.py — a night car chase in 3D ASCII: one getaway car, two police cars, a helicopter
# Code With D

import sys
import numpy as np
from engine import Cloud, Camera, box, run, TWINKLE

rng = np.random.default_rng(9)

# timeline (seconds)
T_CITY, T_HERO, T_POLICE = 0.2, 2.0, 4.0
T_TRAFFIC, T_POLICE2, T_HELI = 5.5, 8.5, 11.0
T_MSG, T_END = 16.5, 22.0
MESSAGE = "CATCH ME IF YOU CAN"

ASPHALT = (0.30, 0.31, 0.36)
LINE = (0.95, 0.90, 0.60)
CONCRETE = (0.55, 0.56, 0.62)
WARM = (1.00, 0.80, 0.40)
ORANGE = (1.00, 0.55, 0.10)
POLICE = (0.85, 0.88, 0.95)
SIREN_R, SIREN_B = (1.0, 0.15, 0.15), (0.20, 0.40, 1.0)
GLASS = (0.15, 0.25, 0.45)
MSG_COLOURS = [ORANGE, SIREN_R, SIREN_B]

# the street scrolls towards the camera; the cars stay near the middle
SPEED, LENGTH, FAR = 3.2, 8.0, -7.0
WORLD, HERO, COP1, COP2, TRAFFIC, BAR_R, BAR_B = 1, 10, 11, 12, 20, 31, 32

CAMERA = Camera(scale=760, center_row=48, pitch=0.50, dist=3.0,
                yaw=lambda t: 0.30 * np.sin(t * 0.32 - 0.6))


def car(q, body, t0, tag, police=False):
    """a car at the origin, nose pointing to -z"""
    parts = [  # centre, size, colour, glyph
        ((0, 0.065, 0), (0.20, 0.07, 0.42), body, 0),          # body
        ((0, 0.125, 0.03), (0.15, 0.05, 0.17), GLASS, ord("=")),  # cabin
        ((0.105, 0.03, -0.13), (0.02, 0.06, 0.07), (0.1,) * 3, ord("O")),
        ((-0.105, 0.03, -0.13), (0.02, 0.06, 0.07), (0.1,) * 3, ord("O")),
        ((0.105, 0.03, 0.13), (0.02, 0.06, 0.07), (0.1,) * 3, ord("O")),
        ((-0.105, 0.03, 0.13), (0.02, 0.06, 0.07), (0.1,) * 3, ord("O")),
    ]
    for i, (c, size, colour, glyph) in enumerate(parts):
        n = int(26000 * np.prod(size) ** (2 / 3))
        p, nrm = box(rng, c, size, n)
        q.add(p, colour, t0 + 0.25 * i + 0.4 * p[:, 1] / 0.16, glyph=glyph, normal=nrm, tag=tag)
    # headlights at the front, tail lights at the back
    for x in (-0.07, 0.07):
        q.add([[x, 0.07, -0.215]], (1, 1, 0.9), t0 + 1.4, glyph="@", normal=(0, 0, -1), tag=tag)
        q.add([[x, 0.07, 0.215]], SIREN_R, t0 + 1.4, glyph="#", normal=(0, 0, 1), tag=tag)
    if police:
        for x, bar in ((-0.04, BAR_R), (0.04, BAR_B)):
            p, nrm = box(rng, (x, 0.165, 0.03), (0.08, 0.03, 0.06), 260)
            q.add(p, (1, 1, 1), t0 + 1.5, glyph="#", normal=nrm, tag=bar + 100 * (tag - COP1))


def build():
    q = Cloud()
    up = (0, 1, 0)

    # the road, lane dashes and pavements
    n = 9000
    x = rng.uniform(-0.62, 0.62, n)
    z = rng.uniform(FAR, FAR + LENGTH, n)
    q.add(np.stack([x, np.zeros(n), z], 1), np.array(ASPHALT) * 0.6,
          T_CITY + rng.random(n), glyph=".", normal=up, tag=WORLD)
    for lane in (-0.31, 0, 0.31):
        z = np.arange(FAR, FAR + LENGTH, 0.02)
        dash = (z % 0.5) < 0.25
        q.add(np.stack([np.full(dash.sum(), lane), np.full(dash.sum(), 0.002), z[dash]], 1),
              LINE, T_CITY + 0.8, glyph="=", normal=up, tag=WORLD)
    for side in (-1, 1):
        n = 3000
        p = np.stack([side * rng.uniform(0.62, 0.85, n), np.full(n, 0.02),
                      rng.uniform(FAR, FAR + LENGTH, n)], 1)
        q.add(p, CONCRETE, T_CITY + 0.5, glyph=":", normal=up, tag=WORLD)

    # buildings on both sides, rising floor by floor, windows lit
    for side in (-1, 1):
        z = FAR
        while z < FAR + LENGTH:
            depth = rng.uniform(0.5, 1.0)
            h = rng.uniform(0.4, 1.2)
            w = rng.uniform(0.5, 0.8)
            c = (side * (0.95 + w / 2), h / 2, z + depth / 2)
            p, nrm = box(rng, c, (w, h, depth * 0.92), int(2600 * h * (w + depth)))
            shade = rng.uniform(0.6, 1.0)
            window = ((p[:, 1] * 14) % 1 < 0.45) & ((p[:, 2] * 9 + p[:, 0] * 9) % 1 < 0.5) \
                & (rng.random(len(p)) < 0.55) & (nrm[:, 1] == 0)
            t0 = T_CITY + 0.3 + 1.5 * p[:, 1] / h
            q.add(p[~window], np.array(CONCRETE) * shade * 0.7, t0[~window],
                  glyph="#", normal=nrm[~window], tag=WORLD)
            q.add(p[window], rng.choice(np.array([WARM, (0.6, 0.8, 1.0)]), window.sum()),
                  t0[window] + 0.6, kind=TWINKLE, glyph="=", normal=nrm[window], tag=WORLD)
            z += depth

    # street lamps every metre
    for z in np.arange(FAR, FAR + LENGTH, 1.0):
        for side in (-1, 1):
            pole = np.stack([np.full(20, side * 0.72), np.linspace(0, 0.45, 20), np.full(20, z)], 1)
            q.add(pole, CONCRETE, T_CITY + 1.2, glyph="|", tag=WORLD)
            q.add([[side * 0.66, 0.46, z]], WARM, T_CITY + 1.5, glyph="@", tag=WORLD)

    car(q, ORANGE, T_HERO, HERO)
    car(q, POLICE, T_POLICE, COP1, police=True)
    car(q, POLICE, T_POLICE2, COP2, police=True)
    for i, colour in enumerate([(0.3, 0.7, 0.4), (0.7, 0.3, 0.8), (0.9, 0.9, 0.3), (0.4, 0.6, 0.9)]):
        car(q, colour, T_TRAFFIC + i * 0.3, TRAFFIC + i)
    return q.done()


def path(t):
    """where each car is (x, z, yaw) at time t"""
    hero_x = 0.17 * np.sin(t * 0.9) + 0.12 * np.sin(t * 2.3)
    paths = {
        HERO: (hero_x, -1.0, -0.5 * (0.153 * np.cos(t * 0.9) + 0.276 * np.cos(t * 2.3))),
        COP1: (0.17 * np.sin((t - 0.6) * 0.9), -0.30 + 0.12 * np.sin(t * 0.5), 0.0),
        COP2: (0.28 + 0.05 * np.sin(t), 0.70 - 0.45 * np.clip(t - T_POLICE2, 0, 2) / 2, 0.0),
    }
    for i in range(4):
        # slower traffic in the outer lanes: it comes towards us as we overtake
        lane = (-0.47, 0.47)[i % 2]
        z = FAR + ((t - T_TRAFFIC) * 1.6 + i * 2.0) % (LENGTH - 1)
        paths[TRAFFIC + i] = (lane, z, 0.0)
    return paths


def move(t, p, q):
    p = p.copy()
    tag = q["tag"]
    world = tag == WORLD
    p[world, 2] = (p[world, 2] - FAR + SPEED * t) % LENGTH + FAR
    for car_tag, (x, z, yaw) in path(t).items():
        sel = (tag == car_tag) | (tag == BAR_R + 100 * (car_tag - COP1)) | \
              (tag == BAR_B + 100 * (car_tag - COP1))
        c, s = np.cos(yaw), np.sin(yaw)
        px, pz = p[sel, 0], p[sel, 2]
        p[sel, 0] = px * c + pz * s + x
        p[sel, 2] = -px * s + pz * c + z
    return p


def recolor(t, p, rgb, q):
    tag = q["tag"]
    # sirens: red and blue swapping six times a second
    flip = int(t * 6) % 2
    for k in (0, 100):
        red, blue = tag == BAR_R + k, tag == BAR_B + k
        rgb[red] = np.array(SIREN_R) * (1.6 if flip else 0.2)
        rgb[blue] = np.array(SIREN_B) * (0.2 if flip else 1.6)
    # the whole street catches the siren glow
    if t > T_POLICE + 1.5:
        rgb += np.array(SIREN_R if flip else SIREN_B) * 0.12
    # helicopter searchlight follows the getaway car
    if t > T_HELI:
        hx, hz, _ = path(t - 0.4)[HERO]
        d = np.hypot(p[:, 0] - hx, p[:, 2] - hz)
        spot = np.clip(1 - d / 0.38, 0, 1) * min(1, (t - T_HELI) / 0.8)
        rgb = rgb * (1 + 1.4 * spot[:, None]) + 0.25 * spot[:, None]
    return rgb


def overlay(char, tint, t):
    # the helicopter, rotor spinning, drifting across the sky
    if t < T_HELI:
        return
    x = int(30 + 8 * np.sin(t * 0.6))
    rotor = ["--+--", "  +  ", "-- --", "  |  "][int(t * 12) % 4]
    for dy, line in enumerate([rotor, " [=]>", "  ^  "]):
        for dx, ch in enumerate(line):
            if ch != " ":
                char[4 + dy, x + dx] = ord(ch)
                tint[4 + dy, x + dx] = (0.8, 0.85, 0.95)
    tint[5, x + 4] = SIREN_R if int(t * 3) % 2 else (0.2, 0.2, 0.2)


if __name__ == "__main__":
    run(sys.modules[__name__], __file__, sys.stdout.buffer)
