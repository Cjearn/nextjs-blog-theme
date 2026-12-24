"""Génère la voix off d'un épisode avec Kokoro (modèle libre, Apache 2.0).

Usage : python scripts/generate-voice.py <voice.json> <dossier de sortie> <dossier du modèle>
Installation : voir « Voix off » dans README.md.
"""

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

script, out, model = map(Path, sys.argv[1:4])
only = set(sys.argv[4:])
config = json.loads(script.read_text(encoding="utf-8"))
RATE = 48000


def finish(audio, rate, effect):
    """Passe en 48 kHz et, pour l'effet « speaker », imite un petit haut-parleur."""
    spectrum = np.fft.rfft(audio)
    if effect == "speaker":
        hz = np.fft.rfftfreq(len(audio), 1 / rate)
        low, high = np.clip((hz - 300) / 250, 0, 1), np.clip((5200 - hz) / 1500, 0, 1)
        spectrum = spectrum * low * high
    size = len(audio) * RATE // rate
    return np.fft.irfft(spectrum, size) * RATE / rate


kokoro = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
out.mkdir(parents=True, exist_ok=True)

for line in config["lines"]:
    if only and line["id"] not in only:
        continue
    speaker = config["speakers"][line["speaker"]]
    audio, rate = kokoro.create(
        line["text"],
        voice=speaker["voice"],
        speed=line.get("speed", speaker["speed"]),
        lang="en-us",
    )
    audio, rate = finish(audio, rate, speaker.get("effect")), RATE
    # Retire les silences du début et de la fin : la phrase part à l'image près
    loud = np.flatnonzero(np.abs(audio) > 0.012)
    audio = audio[max(0, loud[0] - rate // 50) : loud[-1] + rate // 12]
    fade = np.linspace(0, 1, rate // 200)
    audio[: len(fade)] *= fade
    audio[-len(fade) :] *= fade[::-1]
    # Même niveau pour toutes les phrases
    voiced = audio[np.abs(audio) > 0.02]
    audio = audio * min(0.13 / np.sqrt(np.mean(voiced**2)), 0.95 / np.max(np.abs(audio)))
    sf.write(out / f"{line['id']}.wav", audio, rate, subtype="PCM_16")
    print(f"{line['id']:<10} {len(audio) / rate:5.2f} s  {line['text']}")
