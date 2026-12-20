#!/usr/bin/env python3
"""Procedural narrative score for the Titanic reel (royalty-free, made from scratch).

D minor, 72 bpm. Sections follow the story beats of the voiceover:
  0-27s   calm: piano arpeggios + soft string pad
  27-38s  tension: low pulse + rising pad (ice warnings, 11:40pm)
  38-60s  climax: full strings, timpani-like hits, darker chords (impact -> sinking)
  60-70s  grief: sparse piano, low drone
  70-81s  resolve: warm major chords, fade out
"""
import math
import wave
import sys
import numpy as np

SR = 44100
DUR = 81.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
BPM = 72
BEAT = 60 / BPM
t_all = np.arange(N) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = min(A, n); e[:A] = np.linspace(0, 1, A)
    D = min(D, n - A); e[A:A + D] = np.linspace(1, s, D)
    if R > 0 and n > R:
        e[-R:] *= np.linspace(1, 0, R)
    return e


def piano(m, dur, vel=0.5):
    n = int(SR * dur); t = np.arange(n) / SR; f = midi(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k * 0.9)) for k, a in [(1, 1), (2, .45), (3, .22), (4, .12), (5, .06)])
    x *= np.minimum(1, t / 0.004)
    return x * vel


def pad(m, dur, vel=0.3, bright=0.5):
    n = int(SR * dur); t = np.arange(n) / SR; f = midi(m)
    x = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):  # detuned "string section"
        ff = f * 2 ** (det / 12)
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + det * 9)
        ph = 2 * np.pi * ff * np.cumsum(vib) / SR
        for k in range(1, 7):
            x += np.sin(k * ph) / k * (bright ** (k - 1))
    return x / 3 * env_adsr(n, min(1.2, dur / 3), 0.5, 0.85, min(1.5, dur / 3)) * vel


def hit(dur=2.5, vel=0.8):
    n = int(SR * dur); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (55 * np.exp(-t * 0.6)) * t) * np.exp(-t * 2.2)
    noise = rng.normal(0, 1, n) * np.exp(-t * 30) * 0.08
    return (body + noise) * vel


def pulse(m, dur, vel=0.25):
    n = int(SR * dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * midi(m) * t) * np.exp(-t * 6) * np.minimum(1, t / 0.01) * vel


out = np.zeros(N + SR * 4)


def add(x, at):
    i = int(at * SR)
    j = min(len(out), i + len(x))
    out[i:j] += x[: j - i]


# chords (root midi, quality) per bar of 4 beats (3.33s)
Dm, Bb, F, C, Gm, A, Am = (50, 'm'), (46, 'M'), (53, 'M'), (48, 'M'), (55, 'm'), (45, 'M'), (57, 'm')
def notes(ch):
    r, q = ch
    return [r, r + (3 if q == 'm' else 4), r + 7]

BAR = 4 * BEAT
prog = [Dm, Bb, F, C] * 2 + [Dm, Bb, Gm, A] * 2 + [Dm, Gm, Bb, A] * 2 + [Dm, Bb, F, C] * 2 + [F, C, Dm, Bb] * 2
for b, ch in enumerate(prog):
    at = b * BAR
    if at >= DUR:
        break
    ns = notes(ch)
    sec = 'calm' if at < 27 else 'tension' if at < 38 else 'climax' if at < 60 else 'grief' if at < 70 else 'resolve'
    # pad
    pv = {'calm': .10, 'tension': .14, 'climax': .22, 'grief': .09, 'resolve': .13}[sec]
    br = {'calm': .35, 'tension': .45, 'climax': .6, 'grief': .3, 'resolve': .4}[sec]
    for k, m in enumerate(ns):
        add(pad(m + 12, BAR + 0.8, pv, br), at)
    add(pad(ns[0] - 12, BAR + 0.8, pv * (1.3 if sec in ('climax', 'tension') else .8), .25), at)
    # piano arpeggio (eighths) except in climax where it plays block chords
    if sec in ('calm', 'grief', 'resolve', 'tension'):
        arp = [ns[0] + 24, ns[1] + 24, ns[2] + 24, ns[1] + 24 + 12 if sec == 'resolve' else ns[2] + 24]
        step = BEAT / 2 if sec != 'grief' else BEAT
        k = 0
        tt = 0.0
        while tt < BAR - 0.01:
            add(piano(arp[k % len(arp)], 2.5, .16 if sec != 'grief' else .14), at + tt)
            k += 1; tt += step
    else:
        for bt in range(4):
            for m in ns:
                add(piano(m + 24, 2.0, .10), at + bt * BEAT)
    # low pulse in tension/climax
    if sec in ('tension', 'climax'):
        for e in range(8):
            add(pulse(ns[0] - 12, BEAT / 2, .22 if sec == 'climax' else .16), at + e * BEAT / 2)

# story accents
for at, v in [(38.0, .9), (42.3, .6), (55.4, 1.0), (57.0, .6)]:
    add(hit(3.0, v), at)

x = out[:N]
# simple stereo reverb: convolve with decaying noise IR via FFT
ir_n = int(SR * 2.8)
ir_t = np.arange(ir_n) / SR
def reverb(sig, seed):
    ir = np.random.default_rng(seed).normal(0, 1, ir_n) * np.exp(-ir_t * 2.4)
    ir[0] = 0
    L = 1 << int(math.ceil(math.log2(len(sig) + ir_n)))
    wet = np.fft.irfft(np.fft.rfft(sig, L) * np.fft.rfft(ir, L), L)[: len(sig)]
    return wet / (np.abs(wet).max() + 1e-9)
dry = x / (np.abs(x).max() + 1e-9)
L = 0.62 * dry + 0.38 * reverb(dry, 1)
R = 0.62 * dry + 0.38 * reverb(dry, 2)
# global fade in/out
fade = np.minimum(1, t_all / 1.5) * np.clip((DUR - t_all) / 4.0, 0, 1)
st = np.stack([L * fade, R * fade], axis=1)
st = st / (np.abs(st).max() + 1e-9) * 0.9
path = sys.argv[1] if len(sys.argv) > 1 else 'public/music.wav'
with wave.open(path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print('music ->', path, f'{DUR}s')
