# Jingle Bells chorus (public domain, 1857) as a soft music box
import numpy as np, wave
SR = 44100; BEAT = 0.34; START = 0.6; DUR = 25.0
N = dict(C=523.25, D=587.33, E=659.25, F=698.46, G=783.99)
half = ("E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5")
mel = (half + " E1 D1 D1 E1 D2 G2 " + half + " G1 G1 F1 D1 C4").split()
bass = "C C C C F C D G C C C C F C G C".split()
BF = dict(C=130.81, D=146.83, F=174.61, G=196.0)
out = np.zeros(int(SR * DUR))
def note(f, t, length, amp):
    n = int(SR * min(length + 1.2, DUR - t)); x = np.arange(n) / SR
    s = (np.sin(2*np.pi*f*x) + 0.35*np.sin(4*np.pi*f*x) + 0.12*np.sin(6*np.pi*f*x)) * np.exp(-x * 3.2)
    s *= np.minimum(1, x / 0.004)
    i = int(SR * t); out[i:i+n] += amp * s[:len(out)-i]
t = START
for tok in mel:
    note(N[tok[0]], t, float(tok[1:]) * BEAT, 0.28); t += float(tok[1:]) * BEAT
for i, b in enumerate(bass):
    note(BF[b], START + i * 4 * BEAT, 4 * BEAT, 0.22)
note(N["C"] * 2, t + 0.1, 2, 0.15)                   # final sparkle
fade = np.clip((DUR - np.arange(len(out)) / SR) / 1.5, 0, 1); out *= fade
out = out / np.abs(out).max() * 0.8
wave_out = wave.open("music.wav", "wb"); wave_out.setnchannels(1); wave_out.setsampwidth(2); wave_out.setframerate(SR)
wave_out.writeframes((out * 32767).astype(np.int16).tobytes()); wave_out.close()
print("melody ends at", round(t, 2))
