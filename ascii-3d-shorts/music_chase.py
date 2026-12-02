# original chase beat: kick, snare, hats, driving bass, and a siren from 4 s
import numpy as np, wave
SR, DUR, BPM = 44100, 25.0, 140
rng = np.random.default_rng(2)
b = 60 / BPM
out = np.zeros(int(SR * DUR))
def put(s, t):
    i = int(SR * t)
    if i < len(out): out[i:i + len(s)] += s[:len(out) - i]
x = np.arange(int(SR * 0.4)) / SR
kick = np.sin(2 * np.pi * (55 * x + 120 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 9)
snare = rng.normal(size=len(x)) * np.exp(-x * 22) * 0.5 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * 0.3
hat = rng.normal(size=len(x)) * np.exp(-x * 90) * 0.15
roots = [55.0, 55.0, 43.65, 49.0]                       # A, A, F, G
t, bar = 2.0, 0
while t < DUR - 3:
    root = roots[bar % 4]
    for k in range(8):
        tt = t + k * b / 2
        if k % 2 == 0: put(kick * 0.9, tt)
        if k in (2, 6): put(snare * 0.8, tt)
        put(hat, tt + b / 4)
        n = np.arange(int(SR * b / 2)) / SR
        f = root * (2 if k % 4 == 3 else 1)
        saw = 2 * ((f * n) % 1) - 1
        put(saw * np.exp(-n * 6) * 0.35, tt)
    t += 4 * b; bar += 1
# build-up hum in the first 2 seconds
n = np.arange(int(SR * 2)) / SR
put(np.sin(2 * np.pi * 55 * n) * n / 2 * 0.3, 0)
# siren from 4 s, softly
n = np.arange(int(SR * (DUR - 7))) / SR
f = 700 + 250 * np.sign(np.sin(2 * np.pi * 1.5 * n))
put(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.07 * np.clip(n / 1.5, 0, 1), 4.0)
out *= np.clip((DUR - 3.0 - np.arange(len(out)) / SR) / 1.0, 0, 1)
out = out / np.abs(out).max() * 0.8
w = wave.open("music_chase.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
