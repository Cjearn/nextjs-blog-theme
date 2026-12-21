#!/usr/bin/env python3
"""140 BPM techno loop for the pause challenge, made from scratch (no samples).

Everything before T_STAR is low-passed (muffled). At T_STAR, the exact time of
the perfect frame, a strong kick and a short click hit and the filter opens.
No riser, fill or accent before T_STAR, so the sound never gives the answer
away early. Writes assets/music/techno-140.wav (48 kHz stereo).
Run with a Python that has numpy and scipy.
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
T_STAR = 4.5            # frame 135 at 30 fps
TOTAL = 8.8
BEAT = 60 / 140
T0 = T_STAR - 10 * BEAT  # beat grid placed so beat 10 lands on T_STAR
rng = np.random.default_rng(140)
N = int(TOTAL * SR)


def env(n, decay):
    return np.exp(-np.arange(n) / SR * decay)


def place(buf, sig, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += gain * sig[: j - i]


def kick(length=0.38, f_hi=120, f_lo=44, drop=26, decay=7.5):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f_lo + (f_hi - f_lo) * np.exp(-t * drop)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * env(n, decay)
    click = rng.standard_normal(n) * env(n, 400) * 0.25
    return np.tanh((body + click) * 1.6)


def hat(length=0.05, decay=90):
    n = int(length * SR)
    s = sosfilt(butter(4, 7000, 'hp', fs=SR, output='sos'), rng.standard_normal(n))
    return s * env(n, decay)


def clap(length=0.18):
    n = int(length * SR)
    s = sosfilt(butter(2, [900, 2600], 'bp', fs=SR, output='sos'), rng.standard_normal(n))
    e = env(n, 22)
    for d in (0.0, 0.011, 0.022):       # three quick hits, like hands
        k = int(d * SR)
        e[k:k + int(0.006 * SR)] += 0.6
    return s * e * 0.8


def bass_note(freq, length=0.1):
    n = int(length * SR)
    t = np.arange(n) / SR
    saw = 2 * ((t * freq) % 1) - 1
    s = sosfilt(butter(2, 420, 'lp', fs=SR, output='sos'), saw)
    return s * env(n, 18)


def stab(freqs, length=0.5):
    n = int(length * SR)
    t = np.arange(n) / SR
    s = sum(2 * ((t * f * (1 + dt)) % 1) - 1 for f in freqs for dt in (-0.004, 0.004))
    s = sosfilt(butter(2, 1800, 'lp', fs=SR, output='sos'), s / (2 * len(freqs)))
    return s * env(n, 6)


drums = np.zeros(N)
music = np.zeros(N)
k_beats = int((TOTAL - T0) / BEAT) + 1
for k in range(-1, k_beats):
    t = T0 + k * BEAT
    if t < 0:
        continue
    if k != 10:                      # beat 10 is the hit, laid on its own below
        place(drums, kick(), t, 0.9)
    place(drums, hat(0.07, 60), t + BEAT / 2, 0.35)        # open-ish offbeat hat
    for q in (0.25, 0.75):
        place(drums, hat(), t + BEAT * q, 0.14)            # quiet 16ths
    if k % 2 == 1:
        place(drums, clap(), t, 0.42)
    for q, f in ((0.25, 55.0), (0.5, 55.0), (0.75, 65.41)):  # rolling A / C bass
        place(music, bass_note(f), t + BEAT * q, 0.55)
    if k % 8 == 0:
        place(music, stab([220.0, 261.63, 329.63]), t + BEAT * 0.5, 0.18)

# a dark drone under it all, so the muffled part never sounds empty
t = np.arange(N) / SR
drone = sum(np.sin(2 * np.pi * f * t + p) for f, p in ((55, 0), (110.3, 1), (164.8, 2))) / 3
music += drone * 0.12

mix = drums + music
# muffled before T_STAR, open after
i_star = int(round(T_STAR * SR))
lp = sosfilt(butter(4, 520, 'lp', fs=SR, output='sos'), mix)
out = mix.copy()
out[:i_star] = lp[:i_star] * 1.25

# the hit: a strong kick plus a short bright click, exactly on T_STAR
hit = kick(0.75, f_hi=160, f_lo=40, drop=20, decay=4.2) * 1.3
n_click = int(0.012 * SR)
click = sosfilt(butter(2, 3500, 'hp', fs=SR, output='sos'), rng.standard_normal(n_click)) * env(n_click, 500)
place(out, hit, T_STAR, 1.0)
place(out, click, T_STAR, 0.7)

# fade out over the last 0.7 s
f = int(0.7 * SR)
out[-f:] *= np.linspace(1, 0, f)
out = out / np.max(np.abs(out)) * 0.89
st = np.stack([out, out], axis=1)
# a touch of width on the hats and stab: delay the right channel by 7 ms after T_STAR
d = int(0.007 * SR)
st[i_star + d:, 1] = 0.85 * out[i_star + d:] + 0.15 * out[i_star:-d]
os.makedirs(os.path.join(ROOT, 'assets', 'music'), exist_ok=True)
wavfile.write(os.path.join(ROOT, 'assets', 'music', 'techno-140.wav'), SR, (st * 32767).astype(np.int16))
print('T0 %.4f  beat %.4f  hit at %.3f s' % (T0, BEAT, T_STAR))
