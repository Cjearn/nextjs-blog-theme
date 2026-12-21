import sys, numpy as np, soundfile as sf, torch
from transformers import AutoProcessor, MusicgenForConditionalGeneration
torch.manual_seed(7)
proc = AutoProcessor.from_pretrained("facebook/musicgen-small")
model = MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small")
prompt = ("modern tech product launch electronic track, 120 bpm, crisp four-on-the-floor kick, "
          "side-chained warm synth bass, bright arpeggiated plucks, wide pads, confident and uplifting, clean mix, no vocals")
inp = proc(text=[prompt], padding=True, return_tensors="pt")
sr = model.config.audio_encoder.sampling_rate
# 50 tokens per second; 1500 tokens = 30 s (model limit)
out = model.generate(**inp, do_sample=True, guidance_scale=3.0, max_new_tokens=1500)
a = out[0, 0].cpu().numpy()
sf.write(sys.argv[1], a, sr)
print("wrote", len(a)/sr, "s at", sr)
