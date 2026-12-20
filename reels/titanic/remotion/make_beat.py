"""Beat-driven hybrid-orchestral track for the Mona Lisa reel (120 bpm, D minor).
Writes public/ml/music.wav and public/ml/beats.json (beat grid + accents for the animation)."""
import json
import numpy as np
from scipy.io import wavfile

SR = 48000
BPM = 120
BEAT = 60 / BPM
NBEATS = 84  # 42 s (voice-over is 40.2 s)
N = int(SR * (NBEATS * BEAT + 2.0))
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(s)] += s * np.sqrt(0.5 * (1 + pan))


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def kick(boom=False):
    n = int(SR * (1.2 if boom else 0.45))
    t = np.arange(n) / SR
    f = 45 + (120 if boom else 90) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(n, 0.001, 0.5 if boom else 0.16)
    return np.tanh(s * 1.6)


def snare():
    n = int(SR * 0.35)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.convolve(noise, np.ones(24) / 24, 'same')  # low-pass: no hiss
    s = noise * env(n, 0.002, 0.07) * 0.9 + np.sin(2 * np.pi * 165 * t) * env(n, 0.002, 0.09) * 0.8
    return s * 0.6


def hat():
    n = int(SR * 0.08)
    s = np.diff(rng.standard_normal(n + 1)) * env(n, 0.0005, 0.02)
    return s * 0.35


def gong():
    n = int(SR * 4.5)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, (f, a) in enumerate([(98, 1), (146.2, .6), (211, .5), (277, .35), (389, .25), (512, .18)]):
        s += a * np.sin(2 * np.pi * f * t * (1 + 0.002 * np.sin(2 * np.pi * 0.7 * t)) + k) * np.exp(-t / (2.4 - k * 0.25))
    return np.tanh(s * 0.8)


def pluck(f, d=0.22):
    n = int(SR * d * 2)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * h * t) / h ** 2.0 for h in range(1, 5))
    return s * env(n, 0.003, d) * 0.22


def pad(freqs, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.25, 0.0, 0.3):
            ff = f * (1 + det / 100)
            s += sum(np.sin(2 * np.pi * ff * h * t + rng.random() * 6) / h ** 1.6 for h in range(1, 7))
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return s * a / (len(freqs) * 9)


def riser(dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    k = (t / dur) ** 2
    out = np.zeros(n); y = 0.0
    for i in range(0, n, 64):  # crude sweeping low-pass
        a = 0.02 + 0.6 * k[i]
        for j in range(i, min(n, i + 64)):
            y += a * (noise[j] - y); out[j] = y
    return out * k * 0.6


hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# chords per bar (D minor: i - VI - III - VII)
prog = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]]
ost = [62, 65, 69, 65, 62, 65, 70, 65]

accents = []
DROP_T = (30.9, 32.05)  # seconds of silence before the payoff ("But…")
GONGS_T = [17.32, 32.08]  # "A Louvre handyman", "Before"
for b in range(NBEATS):
    t = b * BEAT
    bar = b // 4
    chord = prog[bar % 4]
    if DROP_T[0] - 0.01 <= t < DROP_T[1]:
        continue
    if b % 4 == 0:
        add(pad([hz(m) for m in chord], BEAT * 4), t, 0.5)
        add(pad([hz(chord[0] - 12)], BEAT * 4), t, 0.45)
    # kick: every beat from bar 2, boom on bar starts
    if b >= 4 and b < 80:
        add(kick(boom=(b % 8 == 0)), t, 0.9 if b % 8 == 0 else 0.7)
    elif b < 4 and b % 2 == 0:
        add(kick(), t, 0.6)
    if b >= 16 and b % 2 == 1 and b < 80:
        add(snare(), t, 0.55, 0.1)
    if b >= 8 and b < 88:
        pass  # hats removed (too harsh)
    # string-like ostinato on eighths
    if b >= 4 and b < 80:
        for k in range(2):
            m = ost[(b * 2 + k) % 8] + (chord[0] - 50)
            add(pluck(hz(m)), t + k * BEAT / 2, 0.8 if k == 0 else 0.55, 0.25 * (1 if k else -1))
    accents.append({'b': b, 't': round(t, 3), 'strong': b % 4 == 0})

add(gong(), GONGS_T[0], 0.9)
add(kick(boom=True), GONGS_T[0], 0.9)
add(gong(), GONGS_T[1], 1.0)
add(kick(boom=True), GONGS_T[1], 1.1)
add(riser(DROP_T[0] - 27.5), 27.5, 0.6)
# final hit + tail
add(kick(boom=True), 38.05, 1.0)
add(pad([hz(m) for m in prog[0]], 3.5), 39.5, 0.7)

# simple reverb (FFT conv with decaying noise IR)
ir_n = int(SR * 1.6)
ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45) * 0.04
from scipy.signal import fftconvolve
L2 = L + fftconvolve(L, ir)[:N]; R2 = R + fftconvolve(R, ir[::-1])[:N]
mix = np.stack([L2, R2], 1)
mix = mix / (np.abs(mix).max() + 1e-9)
mix = np.tanh(mix * 1.05) / np.tanh(1.05) * 0.89
wavfile.write('public/ml/music.wav', SR, (mix * 32767).astype(np.int16))
json.dump({'bpm': BPM, 'beat': BEAT, 'nbeats': NBEATS, 'gongs': GONGS_T, 'drop': DROP_T}, open('public/ml/beats.json', 'w'))
print('ok', N / SR)
