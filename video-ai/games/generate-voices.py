"""Génère voices.js (voix Kokoro, licence Apache 2.0) depuis voices.json.

Usage : python generate-voices.py <dossier du modèle> <dossier du jeu>   (ffmpeg requis)
Dans voices.json, le texte placé avant « | » est dit puis coupé : un mot isolé
(« Six! ») sort plus net à la suite d'une phrase.
"""

import base64
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

model, here = map(Path, sys.argv[1:3])
kokoro = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
clips = {}
for code, speaker in json.loads((here / "voices.json").read_text("utf-8")).items():
    for key, text in speaker["lines"].items():
        # « A is for… » : le nom de la lettre, pas l'article « a »
        phonemes = kokoro.tokenizer.phonemize(text.replace("| ", ""), speaker["lang"]).replace("ɐ ɪz", "ˈeɪ ɪz")
        audio, rate = kokoro.create(phonemes, voice=speaker["voice"], speed=0.9, is_phonemes=True)
        loud = np.flatnonzero(np.abs(audio) > 0.012)
        if "|" in text:
            pause = np.argmax(np.diff(loud))
            assert loud[pause + 1] - loud[pause] > rate // 10, f"pas de pause dans {key}"
            loud = loud[pause + 1 :]
        audio = audio[max(0, loud[0] - rate // 50) : loud[-1] + rate // 10]
        audio = audio * min(0.13 / np.sqrt(np.mean(audio[np.abs(audio) > 0.02] ** 2)), 0.95 / np.max(np.abs(audio)))
        mp3 = subprocess.run(
            ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "48k", "-f", "mp3", "-"],
            input=audio.astype("<f4").tobytes(), capture_output=True, check=True,
        ).stdout
        clips[f"{code}-{key}"] = base64.b64encode(mp3).decode()
        print(f"{code}-{key:<9} {len(audio) / rate:4.1f} s  {text}")
rows = ",\n".join(f'"{key}":"{data}"' for key, data in clips.items())
(here / "voices.js").write_text(f"// Voix en MP3, base64. Généré par generate-voices.py\nwindow.VOICES = {{\n{rows}\n}};\n", "utf-8")
