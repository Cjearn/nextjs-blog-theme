"""Génère voices.js (voix Kokoro, licence Apache 2.0) depuis voices.json.

Usage : python generate-voices.py <dossier du modèle>   (ffmpeg requis)
"""

import base64
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

here, model = Path(__file__).parent, Path(sys.argv[1])
kokoro = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
clips = {}
for code, speaker in json.loads((here / "voices.json").read_text("utf-8")).items():
    for key, text in speaker["lines"].items():
        audio, rate = kokoro.create(text, voice=speaker["voice"], speed=0.9, lang=speaker["lang"])
        loud = np.flatnonzero(np.abs(audio) > 0.012)
        audio = audio[max(0, loud[0] - rate // 50) : loud[-1] + rate // 10]
        audio = audio * min(0.13 / np.sqrt(np.mean(audio[np.abs(audio) > 0.02] ** 2)), 0.95 / np.max(np.abs(audio)))
        mp3 = subprocess.run(
            ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "56k", "-f", "mp3", "-"],
            input=audio.astype("<f4").tobytes(), capture_output=True, check=True,
        ).stdout
        clips[f"{code}-{key}"] = base64.b64encode(mp3).decode()
        print(f"{code}-{key:<9} {len(audio) / rate:4.1f} s  {text}")
rows = ",\n".join(f'"{key}":"{data}"' for key, data in clips.items())
(here / "voices.js").write_text(f"// Voix en MP3, base64. Généré par generate-voices.py\nwindow.VOICES = {{\n{rows}\n}};\n", "utf-8")
