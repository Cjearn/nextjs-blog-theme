"""Stack the Kokoro chunks into one 45 s voice track and write word timestamps (faster-whisper)."""
import json, subprocess, numpy as np, soundfile as sf
SR = 48000
L = json.load(open("tools/vo_lines.json"))
GAP_AFTER = {"s1": 0.5, "s2": 0.6, "s3": 0.5, "s4": 0.45, "s5a": 0.9, "s5b": 0.45, "s6": 0.45, "s7": 0}
t = 0.5
track = np.zeros(int(SR * 45))
segs = []
for sid, text in L:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"assets/audio/vo/{sid}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    i = int(t * SR)
    track[i:i + len(x)] += x[: len(track) - i]
    segs.append({"id": sid, "text": text, "start": round(t, 3), "end": round(t + len(x) / SR, 3)})
    t += len(x) / SR + GAP_AFTER[sid]
track *= 0.89 / max(1e-9, np.abs(track).max())
sf.write("assets/audio/voiceover.wav", track.astype(np.float32), SR)
# word timestamps
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
a = subprocess.run(["ffmpeg", "-v", "error", "-i", "assets/audio/voiceover.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
res, _ = m.transcribe(np.frombuffer(a, np.float32), word_timestamps=True, language="en", beam_size=5)
words = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in res for w in s.words]
json.dump({"segments": segs, "words": words}, open("voiceover-timing.json", "w"), indent=1)
print(segs[-1]["end"], len(words))
print(" ".join(w["text"] for w in words))
