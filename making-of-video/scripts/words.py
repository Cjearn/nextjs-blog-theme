import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32)/32768
m = WhisperModel('small.en', compute_type='int8')
segs,_ = m.transcribe(a, word_timestamps=True)
out=[[w.word.strip(), round(w.start,3), round(w.end,3)] for s in segs for w in s.words]
json.dump(out, open(sys.argv[2],'w'), indent=0)
print(' '.join(f"{w}@{s}" for w,s,e in out))
