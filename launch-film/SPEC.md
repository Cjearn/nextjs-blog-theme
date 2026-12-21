# SPEC — "One file in, a blog out"

GOAL:    the viewer leaves knowing: write one Markdown file, get a designed, themeable blog (Next.js Blog Theme).
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, MP4 (H.264, yuv420p, AAC).
TIME:    32.0 s x 30 = 960 frames. Music 120 BPM → 1 beat = 0.5 s = 15 frames, 1 bar = 2 s = 60 frames.
         Beat n lands at frame 15n (no accumulated rounding).

LOOK:
  Worlds: (1) DESK — ground #EEF0F3 flat, ink #0E1116, file sheet #FFFFFF, radius 22 px,
          shadow 0 40px 80px rgba(14,17,22,.14) + 0 4px 10px rgba(14,17,22,.06).
          (2) PRODUCT — the real captures, full-bleed, the theme's own ground #12151C.
          (3) FLOOD — a flat field in each theme's own `primary` (#7D7AFF, #FF8585, #00A354, #FF4D4D, #C78500).
  Accent: #7D7AFF (default theme primary), one word per shot max, plus the end-card mark.
  Display: Inter 900, 132 px (12.2% H) hero lines, tracking -0.045em, line-height 0.95.
  Secondary: Inter 700, 44 px, tracking -0.02em. Code: JetBrains Mono 500, 34 px, line-height 1.55.
  Mark: the theme's own header avatar — a circle, conic-gradient(from 180deg, #00FFF0, #8785FF).

OBJECTS:
  MDX file: white sheet with a tab "posts/my-first-post.mdx", front matter in mono, `---` fences grey #9AA1AD,
            keys #7D7AFF, values ink. Caret 4 x 40 px ink bar.
  Browser: real capture inside a frame with a 64 px chrome bar #1A1D24 / URL pill text "localhost:3000/…".
  Cursor: macOS-style arrow, 64 px tall (5.9% H), white fill, 3 px black stroke, drop shadow.
  Terminal line: `BLOG_THEME=` in JetBrains Mono 96 px, value word in a slot window that rolls.

MOTION:
  enter  expo.out 0.6–0.9 s;  move/camera power2.inOut 0.5–0.7 s;  exit power3.in 0.25–0.35 s (≈45% of entrance).
  Words per-word blur 8→0 px + opacity, 0.15 s, 0.07 s apart, no translate.
  Motion blur on: root data-motion-blur="on", shutter 240.
  Stagger list items 0.06 s. One hero move per shot; secondaries 60% travel, +0.15 s.

SHOTS:
  0.0–3.4   DESK. MDX sheet (left, 980 px wide) already 80% typed at f0; caret types `date: Dec 21 2026`.
            Right: "One Markdown file." per-word. Key ticks on typing.
  3.4–6.5   Sheet's "Preview" → camera pushes into sheet, it becomes a browser showing the REAL raw HTML
            (Times, blue links). Right type swaps: "Now it needs a design." Music near silent.
  6.5–8.5   Theme wipes on: the dark styled post sweeps left→right over the raw page (clip-path, 0.7 s
            power2.inOut) — impact on landing (beat 13). Whoosh.
  8.5–11.0  Carry: the post shrinks into its home-page card; pull back reveals home H1 "Next.js Blog Theme"
            (the product names itself). Card row "DEC 21 2026" highlights (pop).
 11.0–15.5  Light/dark: scroll the real post to its footer, big cursor enters, clicks the sun toggle at 13.0 s,
            iris opens the real light-mode post from the click point. Left type: "Light. Dark. Built in."
 15.5–17.5  Whip to a terminal line on the theme's dark ground: `BLOG_THEME=default` typed.
 17.5–26.5  PAYOFF (drop at 21.0): value word rolls reddie / netlify / … ; on each beat-pair the full-bleed
            real home capture swaps theme with a 0.35 s primary-colour flood. Order: default → bejamas →
            netlify → reddie(serif headings) → greenie(mono headings). Label "5 colour themes · 3 font stacks".
 26.5–29.0  CLAIM on DESK: "Write Markdown." / "Get a designed blog." (accent on "designed").
 29.0–32.0  END CARD: mark scales in with conic sweep (riser→impact at 29.5), wordmark wipes in beside it,
            CTA "Next.js · Tailwind 3 · MDX" and "github.com/netlify-templates/nextjs-blog-theme". Hold ≥2 s.

BANNED: dark void with small floating UI (product shots are full-bleed); glow/particles/orbs added by us
        (the gradient blobs are the product's own); glass cards; everything fading + sliding up; titles that drift
        after landing; corner labels/HUD; three cards in a row; logo docked in a corner; "Introducing" opener;
        "seamless/effortless/in seconds"; invented UI (every screen is a capture).

QA: f0 non-empty; t=2.0 file + title readable; t=5.5 raw page readable; t=7.2 mid-wipe; t=9.8 home H1;
    t=13.1 click + iris; t=16.8 terminal; t=21.0 drop swap; t=24 reddie serif; t=27.8 claim; t=31.5 end card.
