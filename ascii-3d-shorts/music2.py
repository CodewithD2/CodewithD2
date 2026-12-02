# original maqam-hijaz tunes: oud-like plucks (Karplus-Strong), drone and darbuka
import numpy as np, wave, sys
SR, DUR = 44100, 25.0
rng = np.random.default_rng(1)
HIJAZ = [0, 1, 4, 5, 7, 8, 10, 12]                        # D Eb F# G A Bb C D

def freq(deg, base=293.66):
    o, d = divmod(deg, 7)
    return base * 2 ** ((HIJAZ[d] + 12 * o) / 12)

def pluck(f, length, amp):
    n = int(SR * length); per = int(SR / f)
    buf = rng.uniform(-1, 1, per); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % per]
        buf[i % per] = 0.996 * 0.5 * (buf[i % per] + buf[(i + 1) % per])
    return amp * out

def drum(kind, amp):
    n = int(SR * 0.3); x = np.arange(n) / SR
    if kind == "D":                                       # doum: low thump
        s = np.sin(2 * np.pi * (90 * x - 60 * x ** 2)) * np.exp(-x * 14)
    else:                                                 # tak: bright click
        s = rng.normal(size=n) * np.exp(-x * 60) * 0.6 + np.sin(2 * np.pi * 900 * x) * np.exp(-x * 40) * 0.3
    return amp * s

def put(out, s, t):
    i = int(SR * t)
    if i < len(out):
        out[i:i + len(s)] += s[:len(out) - i]

def song(melody, beat, start, rhythm=None, drone=True):
    out = np.zeros(int(SR * DUR)); t = start
    while t < DUR - 3.5:
        for deg, dur in melody:
            if t >= DUR - 3.5: break
            if deg is not None:
                put(out, pluck(freq(deg), dur * beat + 0.6, 0.35), t)
            t += dur * beat
    if drone:
        x = np.arange(len(out)) / SR
        out += 0.06 * (np.sin(2*np.pi*73.4*x) + 0.5*np.sin(2*np.pi*110*x)) * np.clip(x / 2, 0, 1)
    if rhythm:
        t = start
        while t < DUR - 3.5:
            for k, step in enumerate(rhythm):
                if step != "-": put(out, drum(step, 0.5), t + k * beat / 2)
            t += len(rhythm) * beat / 2
    fade = np.clip((DUR - 3.0 - np.arange(len(out)) / SR) / 1.5, 0, 1)
    out *= fade
    return out / np.abs(out).max() * 0.8

def save(name, out):
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()

# slow and wide for the desert
pyr = [(0,2),(1,1),(2,1),(3,2),(2,1),(1,1),(2,3),(None,1),
       (4,2),(3,1),(2,1),(3,1),(2,1),(1,1),(0,1),(1,3),(None,1),
       (2,1),(3,1),(4,2),(5,1),(4,1),(3,2),(2,1),(1,1),(0,4)]
save("music_pyramids.wav", song(pyr, 0.42, 0.5, rhythm="D---T---D-D-T---"))

# brighter, quicker for the city
cai = [(4,1),(5,1),(4,1),(3,1),(2,2),(3,1),(2,1),(1,1),(2,1),(3,2),(None,2),
       (7,1),(6,1),(5,1),(4,1),(5,2),(4,1),(3,1),(2,1),(1,1),(0,2),(None,2)]
save("music_cairo.wav", song(cai, 0.30, 0.4, rhythm="DT-TD-T-"))

# the Kaaba gets a soft, near-silent bed instead of music
x = np.arange(int(SR * DUR)) / SR
save("music_kaaba.wav", 0.0 * x)
print("ok")
