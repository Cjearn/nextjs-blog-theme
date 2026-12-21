# REVIEW — Next.js Blog Theme launch film

Deliverable: `renders/nextjs-blog-theme-launch.mp4` — 1920×1080, 30 fps, H.264 yuv420p, AAC 48 kHz stereo,
32.5 s, 9.2 MB. Built with HyperFrames 0.10.58 (HTML + GSAP 3.15 compositions), rendered by its FFmpeg pipeline.

## Creative calls
- No brief was supplied, so the subject is the product in this repo. Storyline A, "One file in, a blog out",
  was built; B ("Five blogs, one folder") and C ("Raw to ready", one frame that rebuilds) are in `STORYLINES.md`.
- Every product screen is a real capture of this theme running locally (`next dev`, one build per
  `BLOG_THEME`), plus one demo post `my-first-post.mdx` added to a scratch copy, not to the repo.
  Element positions (H1, first card, Light/Dark toggle) were measured from the live DOM for cursor/camera targets.
- "Raw HTML" is the same post with every stylesheet removed, captured from the live page: real, not drawn.
- The end-card mark is the theme's own header avatar (conic-gradient #00FFF0 → #8785FF), performed in.
- Facts on screen all come from the repo: `BLOG_THEME` / `BLOG_FONT_HEADINGS` env vars, 5 colour themes and
  3 font stacks in `themes.js`, Next.js + Tailwind 3 + MDX, and the homepage URL from `package.json`.

## Sound
- Music: ElevenLabs music failed ("insufficient funds", nothing charged) and there's no HeyGen sign-in, so the bed is
  **MusicGen-small generated locally** (29.9 s, measured 120 BPM). It was trimmed 0.085 s so beats land on the film's
  0.5 s grid, and extended to 32.5 s by repeating bars 6–9 on a bar line.
- MusicGen gives a flat arc, so the arc is in the mix: a 900 Hz low-pass with the bed at −2.5 dB under the file and
  raw page, opening when the theme wipes on (6.5 s); a filter build into the drop at 21.0 s; and a −1 dB limiter.
- SFX (bundled Pixabay set): typing, key ticks, whooshes, two cursor clicks, pops on the first theme swaps,
  a riser into one impact at the drop, a pop on the mark. Each is placed from its measured onset.
- **Measured, not heard:** integrated −16 LUFS, true peak −1.0 dBTP, no clipping. Card click onset at 12.155 s
  (picture 12.12), toggle click 13.74 (13.72), impact transient 21.035 (21.0), mark 29.615 (29.6).

## What was checked
- `hyperframes check`: ok. Two warnings were kept on purpose: `line_unread` on the MDX body lines at 1.6–2.1 s.
  They're file texture; the same words are readable on the raw and styled pages that follow.
- Visual: `snapshot --review` (beats, cuts, phone width) plus targeted ranges. Frames were also pulled from the
  final MP4 at 16 instants and inspected.
- Fixed in review: double-spaced code lines (whitespace: pre on the container); small code (30→36 px);
  a blank dark frame at the s2→s3 seam (the first theme shot now arrives with the whip); an empty dark-void stretch
  at 16.3–17.5 s (the blog is on screen from the cut); and the slot roll overlapping two words (now moves as one strip).

## Weakest shot / next
- The carry at 8.5–9.2 s briefly double-exposes the post and its card. With more time I'd mask the post to the
  card's rounded rect as it shrinks.
- The music is a generated loop with no composed build. A catalog or composed track would lift the drop;
  to swap it, replace `assets/music/bed.wav` (keep 120 BPM with beat 1 at 0.0 s).
- Docker (deterministic) render wasn't used because Docker isn't running here. The local render used bundled fonts.
