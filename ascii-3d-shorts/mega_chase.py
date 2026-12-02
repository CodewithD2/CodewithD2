# mega_chase.py — one minute of chaos in 3D ASCII:
# a getaway car, police cars, police bikes, a fuel tanker, a roadblock,
# crashes, explosions, slow motion, and a helicopter that never quite catches up.
# Code With D

import sys
import numpy as np
from PIL import ImageFont
from engine import Cloud, Camera, box, ellipsoid, run, TWINKLE, FIRE, ROWS, COLS

rng = np.random.default_rng(42)
DURATION = 60.0

# ---------------------------------------------------------------- time
# everything runs on "story time"; slow-motion windows stretch it
SLOWMO = [(17.9, 19.4), (32.2, 33.9), (40.9, 42.5)]
_grid = np.arange(0, DURATION + 1, 1 / 300)
_speed = np.ones_like(_grid)
for a, b in SLOWMO:
    _speed[(_grid >= a) & (_grid < b)] = 0.3
_story = np.concatenate([[0], np.cumsum(_speed[:-1]) / 300])


def story(t):
    return np.interp(t, _grid, _story)


def real(w):
    return np.interp(w, _story, _grid)


# timeline, in real seconds
T_CITY, T_HERO, T_COP1, T_TRAFFIC = 0.2, 2.0, 4.5, 6.0
T_BIKES, T_COP2, T_HELI, T_TANKER = 7.5, 11.5, 26.0, 27.5
CRASH_A, CRASH_B = 18.2, 23.0          # cop car into traffic / bike side-swiped
T_DODGE, T_BLOCK = 31.6, 41.1          # hero dodges the tanker / smashes the roadblock
T_ESCAPE, T_MSG, T_CTA, T_END = 46.5, 49.0, 52.5, 56.0
MESSAGE = "CATCH ME IF YOU CAN"

# ---------------------------------------------------------------- world
SPEED, FAR, LENGTH = 4.0, -7.0, 8.5
HERO_Z = -1.0
ASPHALT, LINE = (0.30, 0.31, 0.36), (0.95, 0.90, 0.60)
CONCRETE, WARM = (0.55, 0.56, 0.62), (1.00, 0.80, 0.40)
ORANGE, POLICE = (1.00, 0.55, 0.10), (0.85, 0.88, 0.95)
SIREN_R, SIREN_B = np.array((1.0, 0.15, 0.15)), np.array((0.20, 0.40, 1.0))
GLASS, TYRE, STEEL = (0.15, 0.25, 0.45), (0.10, 0.10, 0.10), (0.75, 0.78, 0.82)
MSG_COLOURS = [ORANGE, tuple(SIREN_R), tuple(SIREN_B)]

WORLD = 1
HERO, COP1, COP2, TRAFFIC_A, BIKE1, BIKE2 = 10, 11, 12, 13, 14, 15
TANKER, BLOCK_L, BLOCK_R, BARRIER = 16, 17, 18, 19
TRAFFIC = 30                                   # 30..33: background traffic
RED_LIGHT, BLUE_LIGHT = 1000, 2000             # + vehicle tag
BOOM = 5000                                    # + 10 * explosion + part

GROUND_STILL = {BLOCK_L, BLOCK_R, BARRIER}     # parked in the street


# ---------------------------------------------------------------- models
def parts(q, tag, t0, items):
    """items: (centre, size, colour, glyph) boxes; built bottom-up"""
    for i, (c, size, colour, glyph) in enumerate(items):
        n = int(26000 * np.prod(size) ** (2 / 3))
        p, nrm = box(rng, c, size, n)
        q.add(p, colour, t0 + 0.12 * i + 0.4 * p[:, 1] / 0.2, glyph=glyph, normal=nrm, tag=tag)


def sirens(q, tag, t0, y, z=0.03, w=0.08):
    for x, light in ((-w / 2, RED_LIGHT), (w / 2, BLUE_LIGHT)):
        p, nrm = box(rng, (x, y, z), (w, 0.03, 0.06), 220)
        q.add(p, (1, 1, 1), t0 + 1.0, glyph="#", normal=nrm, tag=light + tag)


def car(q, tag, body, t0, police=False):
    """nose towards -z"""
    wheel = [((sx * 0.105, 0.03, sz * 0.13), (0.02, 0.06, 0.07), TYRE, ord("O"))
             for sx in (-1, 1) for sz in (-1, 1)]
    parts(q, tag, t0, [((0, 0.065, 0), (0.20, 0.07, 0.42), body, 0),
                       ((0, 0.125, 0.03), (0.15, 0.05, 0.17), GLASS, ord("="))] + wheel)
    for x in (-0.07, 0.07):
        q.add([[x, 0.07, -0.215]], (1, 1, 0.9), t0 + 1.2, glyph="@", normal=(0, 0, -1), tag=tag)
        q.add([[x, 0.07, 0.215]], tuple(SIREN_R), t0 + 1.2, glyph="#", normal=(0, 0, 1), tag=tag)
    if police:
        sirens(q, tag, t0, 0.165)


def bike(q, tag, t0):
    parts(q, tag, t0, [
        ((0, 0.06, 0), (0.04, 0.05, 0.20), POLICE, 0),                 # frame
        ((0, 0.04, -0.09), (0.02, 0.08, 0.08), TYRE, ord("O")),        # front wheel
        ((0, 0.04, 0.09), (0.02, 0.08, 0.08), TYRE, ord("O")),         # back wheel
        ((0, 0.14, 0.02), (0.07, 0.10, 0.06), (0.15, 0.22, 0.55), 0),  # rider
    ])
    p, nrm = ellipsoid(rng, (0, 0.215, 0.0), (0.03, 0.03, 0.03), 150)
    q.add(p, (1, 1, 1), t0 + 0.8, normal=nrm, tag=tag)                 # helmet
    sirens(q, tag, t0, 0.10, z=0.10, w=0.05)


def tanker(q, t0):
    parts(q, TANKER, t0, [((0, 0.11, -0.40), (0.24, 0.18, 0.18), (0.85, 0.15, 0.15), 0),
                          ((0, 0.05, 0.02), (0.22, 0.04, 0.70), TYRE, ord("="))])
    n = 6000
    a = rng.random(n) * np.pi * 2
    z = rng.uniform(-0.30, 0.34, n)
    p = np.stack([np.cos(a) * 0.12, 0.19 + np.sin(a) * 0.11, z], 1)
    nrm = np.stack([np.cos(a), np.sin(a), np.zeros(n)], 1)
    stripe = np.abs(np.sin(a) * 0.11) < 0.02
    colour = np.where(stripe[:, None], np.array((1.0, 0.8, 0.2)), np.array(STEEL))
    q.add(p, colour, t0 + 0.6 + 0.6 * rng.random(n), normal=nrm, tag=TANKER)


def roadblock(q, t0):
    car(q, BLOCK_L, POLICE, t0, police=True)
    car(q, BLOCK_R, POLICE, t0, police=True)
    n = 2600                                       # striped barrier boards
    x = rng.uniform(-0.25, 0.25, n)
    y = np.where(rng.random(n) < 0.5, 0.09, 0.17) + rng.uniform(-0.02, 0.02, n)
    p = np.stack([x, y, rng.uniform(-0.01, 0.01, n)], 1)
    colour = np.where(((x * 12) % 1 < 0.5)[:, None], np.array(tuple(SIREN_R)), np.array((1, 1, 1)))
    q.add(p, colour, t0, glyph="=", normal=(0, 0, 1), tag=BARRIER)


def city(q):
    up = (0, 1, 0)
    n = 9000
    p = np.stack([rng.uniform(-0.62, 0.62, n), np.zeros(n), rng.uniform(FAR, FAR + LENGTH, n)], 1)
    q.add(p, np.array(ASPHALT) * 0.6, T_CITY + rng.random(n), glyph=".", normal=up, tag=WORLD)
    for lane in (-0.31, 0, 0.31):
        z = np.arange(FAR, FAR + LENGTH, 0.02)
        z = z[(z % 0.5) < 0.25]
        q.add(np.stack([np.full(len(z), lane), np.full(len(z), 0.002), z], 1),
              LINE, T_CITY + 0.8, glyph="=", normal=up, tag=WORLD)
    for side in (-1, 1):
        p = np.stack([side * rng.uniform(0.62, 0.85, 3000), np.full(3000, 0.02),
                      rng.uniform(FAR, FAR + LENGTH, 3000)], 1)
        q.add(p, CONCRETE, T_CITY + 0.5, glyph=":", normal=up, tag=WORLD)
        z = FAR
        while z < FAR + LENGTH:
            depth, h, w = rng.uniform(0.5, 1.0), rng.uniform(0.4, 1.2), rng.uniform(0.5, 0.8)
            p, nrm = box(rng, (side * (0.95 + w / 2), h / 2, z + depth / 2),
                         (w, h, depth * 0.92), int(2600 * h * (w + depth)))
            win = ((p[:, 1] * 14) % 1 < 0.45) & ((p[:, 2] * 9 + p[:, 0] * 9) % 1 < 0.5) \
                & (rng.random(len(p)) < 0.55) & (nrm[:, 1] == 0)
            t0 = T_CITY + 0.3 + 1.5 * p[:, 1] / h
            q.add(p[~win], np.array(CONCRETE) * rng.uniform(0.4, 0.7), t0[~win],
                  glyph="#", normal=nrm[~win], tag=WORLD)
            q.add(p[win], rng.choice(np.array([WARM, (0.6, 0.8, 1.0)]), win.sum()),
                  t0[win] + 0.6, kind=TWINKLE, glyph="=", normal=nrm[win], tag=WORLD)
            z += depth
    for z in np.arange(FAR, FAR + LENGTH, 1.0):
        for side in (-1, 1):
            pole = np.stack([np.full(20, side * 0.72), np.linspace(0, 0.45, 20), np.full(20, z)], 1)
            q.add(pole, CONCRETE, T_CITY + 1.2, glyph="|", tag=WORLD)
            q.add([[side * 0.66, 0.46, z]], WARM, T_CITY + 1.5, glyph="@", tag=WORLD)


# ---------------------------------------------------------------- explosions
EXPLOSIONS = []        # (vehicle, story time, size)


def explosion(q, vehicle, t_real, size, debris_colour):
    e = len(EXPLOSIONS)
    EXPLOSIONS.append((vehicle, story(t_real), size))
    base = BOOM + 10 * e
    n = int(2200 * size)
    v = rng.normal(size=(n, 3)) * [1.0, 0.7, 1.0] + [0, 0.9, 0]      # fireball
    v *= rng.uniform(0.3, 1.0, (n, 1)) * 1.3 * size ** 0.5
    q.add(v, (1, 1, 1), t_real, kind=FIRE, normal=v, tag=base)
    m = int(900 * size)
    v = rng.normal(size=(m, 3)) * [0.25, 0.1, 0.25] + [0, 0.45, 0]    # smoke
    q.add(v, (0.4, 0.4, 0.4), t_real + 0.3, kind=FIRE, normal=v, tag=base + 1)
    m = int(500 * size)
    v = rng.normal(size=(m, 3)) * [1.4, 0.4, 1.4] + [0, 1.6, 0]       # debris
    q.add(v, debris_colour, t_real, glyph=rng.choice([ord(c) for c in "#%&=[]"], m),
          normal=v, tag=base + 2)
    m = 400
    a = rng.random(m) * np.pi * 2                                    # ground shockwave
    v = np.stack([np.cos(a), np.zeros(m), np.sin(a)], 1)
    q.add(v, (1, 1, 1), t_real, kind=FIRE, normal=v, tag=base + 3)
    m = 700
    v = rng.normal(size=(m, 3)) * [0.05, 0.1, 0.05]                  # the wreck keeps burning
    q.add(v, (1, 0.6, 0.2), t_real + 0.6, kind=FIRE, normal=v, tag=base + 4)


def _hash(v):
    return (np.sin(v @ np.array([12.9898, 78.233, 37.719])) * 43758.5453) % 1.0


def fire_colour(u):
    stops = np.array([[1, .95, .7], [1, .8, .2], [1, .45, .05], [.8, .15, .02], [.3, .08, .03]])
    x = np.clip(u, 0, 1) * (len(stops) - 1)
    i = np.minimum(x.astype(int), len(stops) - 2)
    f = (x - i)[:, None]
    return stops[i] * (1 - f) + stops[i + 1] * f


# ---------------------------------------------------------------- paths
def keyframes(*pairs):
    """(real time, value) pairs, eased; returns f(story time)"""
    ts = story(np.array([p[0] for p in pairs]))
    vs = np.array([p[1] for p in pairs], float)

    def f(w):
        i = np.clip(np.searchsorted(ts, w) - 1, 0, len(ts) - 2)
        u = np.clip((w - ts[i]) / (ts[i + 1] - ts[i]), 0, 1)
        u = u * u * (3 - 2 * u)
        return vs[i] + (vs[i + 1] - vs[i]) * u
    return f


HERO_X = keyframes((0, 0), (6, 0.15), (9, -0.2), (12, 0.2), (15, -0.1), (17, -0.3),
                   (20, -0.3), (22.4, 0.05), (23.0, 0.20), (25, 0.1), (28, 0), (31, 0),
                   (T_DODGE, -0.42), (34.5, -0.42), (37, 0), (41, 0), (44, 0.1), (60, 0))
HERO_ZK = keyframes((0, HERO_Z), (T_ESCAPE, HERO_Z), (53, -2.4), (60, -2.6))
COP1_X = keyframes((0, 0), (6, 0.15), (9, -0.2), (12, 0.2), (15, -0.1), (17, -0.3),
                   (20, -0.3), (23, 0.05), (26, 0.1), (29, 0), (60, 0))
COP2_Z = keyframes((T_COP2, 1.6), (13.5, -0.25), (16.8, -0.25), (CRASH_A, -0.9), (60, -0.9))
BIKE1_X = keyframes((T_BIKES, 0.30), (20, 0.30), (22.6, 0.40), (60, 0.40))
BIKE2_X = keyframes((T_BIKES, -0.30), (39.5, -0.30), (40.6, -0.33), (60, -0.33))
BIKE_Z = keyframes((T_BIKES, 1.6), (10, -0.65), (60, -0.65))

W_A, W_B = story(CRASH_A), story(CRASH_B)
W_TANK = story(T_DODGE) + 0.15                    # tanker meets the hero here
V_TANK = 1.6
W_C = W_TANK + (-0.35 - HERO_Z) / V_TANK          # ...and the cop behind him
W_D = story(T_BLOCK)
W_E = W_D + (-0.65 - HERO_Z) / SPEED              # bike 2 reaches the roadblock car


def state(v, w):
    """(x, y, z, yaw, roll, pitch) of vehicle v at story time w"""
    if v == HERO:
        x = HERO_X(w) + 0.04 * np.sin(w * 2.3)
        dx = (HERO_X(w + 0.05) - HERO_X(w - 0.05)) / 0.1
        return x, 0, HERO_ZK(w), -0.35 * dx, 0, 0
    if v == COP1:
        if w >= W_C:
            return crashed(v, w, W_C, side=-0.6, roll=2.8, jump=1.2)
        return COP1_X(w), 0, -0.35 + 0.08 * np.sin(w * 0.5), 0, 0, 0
    if v == COP2:
        if w >= W_A:
            return crashed(v, w, W_A, side=0.5, roll=-3.2, jump=1.5)
        return 0.42, 0, COP2_Z(w), 0, 0, 0
    if v == TRAFFIC_A:
        if w >= W_A:
            return crashed(v, w, W_A, side=0.2, roll=0.6, jump=0.4)
        return 0.45, 0, -0.9 + 1.5 * (w - W_A), 0, 0, 0
    if v == BIKE1:
        if w >= W_B:
            return crashed(v, w, W_B, side=1.2, roll=-6.0, jump=0.8)
        return BIKE1_X(w), 0, BIKE_Z(w), 0, -0.6 * np.sin(w * 1.3) * 0.3, 0
    if v == BIKE2:
        if w >= W_E:
            return crashed(v, w, W_E, side=-0.3, roll=5.0, jump=2.0)
        return BIKE2_X(w), 0, BIKE_Z(w), 0, 0.15 * np.sin(w * 1.1), 0
    if v == TANKER:
        if w >= W_C:
            return crashed(v, w, W_C, side=0.1, roll=0.4, jump=0.3)
        return 0.0, 0, HERO_Z + V_TANK * (w - W_TANK), 0, 0, 0
    if v in GROUND_STILL:
        z = HERO_Z + SPEED * (w - W_D)
        if v == BLOCK_L:
            return -0.40, 0, z, np.pi / 2 + 0.3, 0, 0
        if v == BLOCK_R:
            return 0.40, 0, z, -np.pi / 2 - 0.3, 0, 0
        return 0, 0, z, 0, 0, 0
    return None


def crashed(v, w, wc, side, roll, jump):
    """a vehicle that stops dead: it slides, tumbles, and the road leaves it behind"""
    x0, _, z0, yaw0, _, _ = state_before(v, wc)
    dt = w - wc
    k = 3.0
    ease = (1 - np.exp(-k * dt)) / k
    y = max(0.0, jump * dt - 4.0 * dt * dt)
    return (x0 + side * ease, y, z0 + SPEED * (dt - ease),
            yaw0 + 1.5 * side * ease, roll * min(1, ease * k / 1.0) * 0.5, 0)


def state_before(v, wc):
    return {COP1: (COP1_X(wc), 0, -0.35 + 0.08 * np.sin(wc * 0.5), 0, 0, 0),
            COP2: (0.42, 0, COP2_Z(wc), 0, 0, 0),
            TRAFFIC_A: (0.45, 0, -0.9, 0, 0, 0),
            BIKE1: (BIKE1_X(wc), 0, BIKE_Z(wc), 0, 0, 0),
            BIKE2: (BIKE2_X(wc), 0, BIKE_Z(wc), 0, 0, 0),
            TANKER: (0.0, 0, HERO_Z + V_TANK * (wc - W_TANK), 0, 0, 0)}[v]


BLOCKED = [(story(12.0), story(19.6)), (story(26.0), story(36.0)),
           (story(36.5), story(44.0)), (story(44.5), 999)]


def traffic_state(i, w):
    period, v = 6.0, 1.6
    off = i * 1.5 + story(T_TRAFFIC)
    spawn = np.floor((w - off) / period) * period + off
    if w < story(T_TRAFFIC) or any(a - 5.5 < spawn < b for a, b in BLOCKED):
        return None
    return (-0.47, 0.47)[i % 2], 0, FAR + (w - spawn) * v, 0, 0, 0


# ---------------------------------------------------------------- build
def build():
    q = Cloud()
    city(q)
    car(q, HERO, ORANGE, T_HERO)
    car(q, COP1, POLICE, T_COP1, police=True)
    car(q, COP2, POLICE, T_COP2, police=True)
    car(q, TRAFFIC_A, (0.3, 0.75, 0.4), T_COP2)
    bike(q, BIKE1, T_BIKES)
    bike(q, BIKE2, T_BIKES + 0.6)
    tanker(q, T_TANKER)
    roadblock(q, T_BLOCK - 3.0)
    for i, c in enumerate([(0.7, 0.3, 0.8), (0.9, 0.9, 0.3), (0.4, 0.6, 0.9), (0.9, 0.5, 0.6)]):
        car(q, TRAFFIC + i, c, T_TRAFFIC)

    explosion(q, COP2, CRASH_A + 0.2, 1.4, POLICE)
    explosion(q, BIKE1, real(W_B + 0.3), 0.8, POLICE)
    explosion(q, TANKER, real(W_C + 0.05), 3.0, STEEL)
    explosion(q, BARRIER, T_BLOCK, 0.7, (1, 1, 1))
    explosion(q, BIKE2, real(W_E + 0.05), 1.2, POLICE)
    return q.done()


# ---------------------------------------------------------------- per frame
def move(t, p, q):
    w = story(t)
    p = p.copy()
    tag = q["tag"]
    world = tag == WORLD
    p[world, 2] = (p[world, 2] - FAR + SPEED * w) % LENGTH + FAR

    owner = np.where(tag < 3000, tag % 1000, -1)
    for v in list(range(HERO, BARRIER + 1)) + [TRAFFIC + i for i in range(4)]:
        sel = owner == v
        if not sel.any():
            continue
        s = state(v, w) if v < TRAFFIC else traffic_state(v - TRAFFIC, w)
        if s is None:
            p[sel, 1] = -99
            continue
        x, y, z, yaw, roll, pitch = s
        if v == BARRIER and w > W_D:                     # boards fly apart
            dt = w - W_D
            h = _hash(p[sel] * 7)[:, None]
            vel = np.c_[np.sign(p[sel, 0]) * (0.5 + h[:, 0]), 1.2 + h[:, 0], -0.4 - h[:, 0]]
            fly = vel * dt + [0, -3.0 * dt * dt, 0]
            p[sel] += fly
            p[sel, 1] = np.maximum(p[sel, 1], 0)
        pts = p[sel]
        cr, sr = np.cos(roll), np.sin(roll)
        pts[:, 0], pts[:, 1] = pts[:, 0] * cr - pts[:, 1] * sr, pts[:, 0] * sr + pts[:, 1] * cr
        cy, sy = np.cos(yaw), np.sin(yaw)
        pts[:, 0], pts[:, 2] = pts[:, 0] * cy + pts[:, 2] * sy, -pts[:, 0] * sy + pts[:, 2] * cy
        p[sel] = pts + [x, y + (0.1 if abs(roll) > 1.5 else 0), z]

    for e, (v, te, size) in enumerate(EXPLOSIONS):
        base = BOOM + 10 * e
        sel = (tag >= base) & (tag < base + 10)
        if not sel.any():
            continue
        dt = w - te
        o = np.array(state(v, te)[:3]) + [0, 0.08, 0]
        o[2] += SPEED * max(dt, 0)                         # left behind on the road
        vel = q["n"][sel]
        part = tag[sel] - base
        h = _hash(vel)
        life = np.choose(part, [0.5 + 0.9 * h, 3.0 + h, 2.5 + 0 * h, 0.6 + 0 * h, 1.0 + 0 * h])
        pos = o + vel * ((1 - np.exp(-3 * dt)) / 3)
        pos[part == 0, 1] += 0.25 * dt
        deb = part == 2
        pos[deb] = o + vel[deb] * dt * 0.5 + [0, -2.0 * dt * dt, 0]
        pos[deb, 1] = np.maximum(pos[deb, 1], 0.01)
        ring = part == 3
        pos[ring] = o * [1, 0, 1] + vel[ring] * 1.1 * size ** 0.5 * (1 - np.exp(-4 * dt)) + [0, 0.01, 0]
        burn = part == 4                                   # endless flames on the wreck
        if burn.any():
            ws = state(v, w)
            loop = (dt + h[burn] * 1.0) % 1.0
            pos[burn] = np.array(ws[:3], float) + vel[burn]
            pos[burn, 1] += 0.12 + 0.35 * loop
            pos[burn, 0] += 0.06 * np.sin(loop * 9 + h[burn] * 20)
        dead = (dt > life) & ~burn & ~deb
        pos[dead, 1] = -99
        p[sel] = pos

    # camera shake after big explosions
    shake = sum(size * 0.012 * np.exp(-(w - te) * 4) for _, te, size in EXPLOSIONS if w > te)
    if shake:
        p[:, 0] += shake * np.sin(t * 61)
        p[:, 1] += shake * np.sin(t * 47 + 1)
    return p


def recolor(t, p, rgb, q):
    w = story(t)
    tag = q["tag"]
    flip = int(t * 6) % 2
    red, blue = (tag >= RED_LIGHT) & (tag < BLUE_LIGHT), (tag >= BLUE_LIGHT) & (tag < 3000)
    rgb[red] = SIREN_R * (1.6 if flip else 0.2)
    rgb[blue] = SIREN_B * (0.2 if flip else 1.6)
    chasing = T_COP1 + 1.5 < t < T_ESCAPE + 2
    if chasing:
        rgb += (SIREN_R if flip else SIREN_B) * 0.10

    for e, (v, te, size) in enumerate(EXPLOSIONS):
        base = BOOM + 10 * e
        sel = (tag >= base) & (tag < base + 10)
        dt = w - te
        if dt < 0:
            continue
        part = tag[sel] - base
        h = _hash(q["n"][sel])
        life = np.choose(part, [0.5 + 0.9 * h, 3.0 + h, 2.5 + 0 * h, 0.6 + 0 * h, 1.0 + 0 * h])
        u = dt / life
        col = fire_colour(u)
        col[part == 1] = np.array((0.32, 0.30, 0.30))[None] * np.clip(1 - u[part == 1], 0, 1)[:, None]
        burn = part == 4
        col[burn] = fire_colour((dt + h[burn]) % 1.0) * 1.2
        deb = part == 2
        col[deb] = rgb[sel][deb] * (0.9 if dt < 1 else 0.5)
        rgb[sel] = col
        # the blast lights up everything around it
        o = np.array(state(v, te)[:3])
        o[2] += SPEED * dt
        d = np.hypot(p[:, 0] - o[0], p[:, 2] - o[2])
        glow = size * np.exp(-dt * 2.5) / (1 + (d / 0.35) ** 2) * 0.5 + 0.08 / (1 + (d / 0.3) ** 2)
        glow[sel] = 0
        rgb += np.array((1.0, 0.45, 0.1)) * glow[:, None]

    if t > T_HELI:                                         # searchlight on the hero
        hx, _, hz = state(HERO, w - 0.3)[:3]
        d = np.hypot(p[:, 0] - hx, p[:, 2] - hz)
        spot = np.clip(1 - d / 0.38, 0, 1) * min(1, (t - T_HELI) / 0.8)
        if t > T_ESCAPE:
            spot *= np.clip(1 - (t - T_ESCAPE) / 4, 0, 1)
        rgb = rgb * (1 + 1.3 * spot[:, None]) + 0.22 * spot[:, None]
    return rgb


def overlay(char, tint, t):
    w = story(t)
    # white flash when something big goes up
    flash = sum(size * 0.12 * np.exp(-(w - te) * 10) for _, te, size in EXPLOSIONS if w > te)
    if flash > 0.02:
        tint += np.array((1.0, 0.7, 0.4)) * min(flash, 0.45)
    # slow motion tag
    if any(a <= t < b for a, b in SLOWMO):
        for i, ch in enumerate("[ SLOW-MO x0.3 ]"):
            char[3, 3 + i] = ord(ch)
            tint[3, 3 + i] = (1, 0.3, 0.3) if int(t * 4) % 2 else (1, 1, 1)
    # the helicopter
    if t < T_HELI:
        return
    x = int(36 + 14 * np.sin(t * 0.4))
    rotor = ["--+--", "  +  ", "-- --", "  |  "][int(t * 12) % 4]
    for dy, line in enumerate([rotor, " [=]>", "  ^  "]):
        for dx, ch in enumerate(line):
            if ch != " ":
                char[5 + dy, x + dx] = ord(ch)
                tint[5 + dy, x + dx] = (0.8, 0.85, 0.95)


# ---------------------------------------------------------------- camera
YAW = keyframes((0, 0), (17.6, 0), (18.0, 0.65), (19.6, 0.65), (20.6, 0), (22.5, 0),
                (23.0, -0.45), (24.5, -0.45), (25.5, 0), (32.0, 0), (32.4, -0.8),
                (34.0, -0.8), (35.5, 0), (40.8, 0), (41.1, 0.5), (42.6, 0.5), (43.6, 0),
                (T_ESCAPE, 0), (53, 0.35), (60, 0.35))
PITCH = keyframes((0, 0.5), (T_ESCAPE, 0.5), (53, 0.75), (60, 0.75))
SCALE = keyframes((0, 760), (17.8, 760), (18.2, 900), (19.6, 900), (20.4, 760),
                  (T_ESCAPE, 760), (53, 700), (60, 700))
CAMERA = Camera(scale=lambda t: SCALE(story(t)), center_row=48, dist=3.0,
                pitch=lambda t: PITCH(story(t)),
                yaw=lambda t: YAW(story(t)) + 0.12 * np.sin(t * 0.35))


# ---------------------------------------------------------------- call to action
AR = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def hud(img, d, t):
    teaser = 28.0 <= t < 31.0
    if not (teaser or T_CTA <= t < T_END):
        return
    big = T_CTA <= t
    f = ImageFont.truetype(AR, 46 if big else 32)
    y = 930 if big else 70
    pulse = 0.85 + 0.15 * np.sin(t * 8)
    box_ = (60, y - 50, 1020, y + 50) if big else (150, y - 34, 930, y + 34)
    d.rounded_rectangle(box_, 22, fill=(20, 24, 36), outline=(int(255 * pulse), 140, 40), width=4)
    d.text((540, y), "اكتب «كود» في الكومنت وخد الكود \u2066:D\u2069", (255, 200, 90), f, "mm")


def end_extra(img, d, t):
    f = ImageFont.truetype(AR, 50)
    d.text((540, 1420), "عايز الكود؟", (230, 230, 240), f, "mm")
    d.text((540, 1500), "اكتب «كود» في الكومنت \u2066:D\u2069", (255, 170, 60), f, "mm")


if __name__ == "__main__":
    run(sys.modules[__name__], __file__, sys.stdout.buffer)
