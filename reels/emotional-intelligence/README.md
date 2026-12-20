# Emotional intelligence — 45 s reel (HyperFrames)

1080×1920, 30 fps, 45 s. Built with HTML, CSS, SVG and GSAP only (GSAP is vendored in `assets/vendor/`).

## Pipeline
1. `tools/vo_lines.json`: the voice-over, split into one line per scene.
2. Voice: Kokoro-82M runs locally (`npx hyperframes tts … --voice bm_george`), so it costs no credits. Install it with `pip install kokoro-onnx soundfile`.
3. `python3 tools/assemble_vo.py`: stacks the lines with pauses into `assets/audio/voiceover.wav`, then gets word timestamps with faster-whisper and writes them to `voiceover-timing.json`.
4. `python3 tools/build.py`: the **kinetic** version (vivid colours, big words timed to the voice). It writes `index.html`, the 7 scenes and the grain layer. To change the text or the colours, edit the `PAGES` table at the top of the script.
   `python3 tools/build_dark.py`: the dark editorial version (3D room, captions). It also generates the ambience, clicks, whooshes and `grain.png`.
5. `npx hyperframes lint`, then `npx hyperframes render -o emotional-intelligence-reel.mp4`.

## Using another voice (ElevenLabs or your own recording)
Drop one file per line into `assets/audio/vo/s1.wav … s7.wav` (s5 is split into `s5a`/`s5b`). Then run `assemble_vo.py` and `build.py` again. The scenes and captions re-time themselves to the new voice.
