# original 60 s chase score: driving beat, siren, booms on every explosion,
# and a heartbeat in slow motion
import numpy as np, wave
import mega_chase as M
SR, DUR, BPM = 44100, 60.0, 145
rng = np.random.default_rng(4)
b = 60 / BPM
out = np.zeros(int(SR * DUR))
def put(s, t, g=1.0):
    i = int(SR * t)
    if 0 <= i < len(out): out[i:i + len(s)] += g * s[:len(out) - i]
def slow(t): return any(a <= t < c for a, c in M.SLOWMO)
x = np.arange(int(SR * 0.4)) / SR
kick = np.sin(2 * np.pi * (52 * x + 140 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 9)
snare = rng.normal(size=len(x)) * np.exp(-x * 22) * 0.5 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * 0.3
hat = rng.normal(size=len(x)) * np.exp(-x * 90) * 0.13
roots = [55.0, 55.0, 43.65, 49.0, 55.0, 55.0, 41.2, 49.0]
t, bar = 2.0, 0
while t < M.T_END:
    root = roots[bar % 8]
    intense = 1.0 if t > M.T_COP1 else 0.6
    for k in range(8):
        tt = t + k * b / 2
        if slow(tt):
            if k % 4 == 0: put(kick * 0.6, tt)              # heartbeat
            continue
        if k % 2 == 0: put(kick, tt, 0.9)
        if k in (2, 6): put(snare, tt, 0.8 * intense)
        put(hat, tt + b / 4)
        n = np.arange(int(SR * b / 2)) / SR
        f = root * (2 if k % 4 == 3 else 1)
        put((2 * ((f * n) % 1) - 1) * np.exp(-n * 6), tt, 0.35 * intense)
        if t > 26 and k % 2 == 1:                           # lead stabs after the helicopter
            g = root * 4 * (1.5 if k == 5 else 1)
            put(np.sign(np.sin(2 * np.pi * g * n)) * np.exp(-n * 12), tt, 0.08)
    t += 4 * b; bar += 1
n = np.arange(int(SR * 2)) / SR
put(np.sin(2 * np.pi * 55 * n) * n / 2, 0, 0.3)
n = np.arange(int(SR * (M.T_ESCAPE + 2 - M.T_COP1))) / SR             # sirens
f = 700 + 250 * np.sign(np.sin(2 * np.pi * 1.5 * n))
put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(n / 1.5, 0, 1) * np.clip((n[-1] - n) / 2, 0, 1), M.T_COP1, 0.06)
booms = [(M.CRASH_A + 0.2, 1.4), (M.real(M.W_B + 0.3), 0.8), (M.real(M.W_C + 0.05), 3.0),
         (M.T_BLOCK, 0.7), (M.real(M.W_E + 0.05), 1.2)]
x = np.arange(int(SR * 3)) / SR
for tb, size in booms:
    noise = np.convolve(rng.normal(size=len(x)), np.ones(40) / 40, "same")
    boom = (noise * 3 + np.sin(2 * np.pi * (40 * x + 30 * np.exp(-x * 3)))) * np.exp(-x * (2.5 / size ** 0.5))
    put(boom, tb, 0.5 * min(size, 2))
# heli rotor thump
n = np.arange(int(SR * (M.T_END - M.T_HELI))) / SR
put(np.sin(2 * np.pi * 70 * n) * (np.sin(2 * np.pi * 9 * n) > 0.6) * 0.5, M.T_HELI, 0.08)
out *= np.clip((DUR - 3.5 - np.arange(len(out)) / SR) / 1.5, 0, 1)
out = np.tanh(out / np.abs(out).max() * 1.6) * 0.85
w = wave.open("music_mega.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print([round(float(a), 2) for a, _ in booms])
