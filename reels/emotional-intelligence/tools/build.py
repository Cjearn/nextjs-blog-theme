"""Kinetic-typography version: vivid colour pages, huge words that land on the voice.
Run from the project root after tools/assemble_vo.py:   python3 tools/build.py
The dark editorial version is kept in tools/build_dark.py (it also writes the audio beds and grain.png reused here)."""
import json, os, re

W, H, DUR = 1080, 1920, 45.0
T = json.load(open("voiceover-timing.json"))
SEG = {s["id"]: s for s in T["segments"]}
TOK = " ".join(s["text"] for s in T["segments"]).split()
WORDS = [{"text": tok, "start": w["start"], "end": w["end"], "i": i} for i, (tok, w) in enumerate(zip(TOK, T["words"]))]
SC_FIRST = {"s1": "s1", "s2": "s2", "s3": "s3", "s4": "s4", "s5": "s5a", "s6": "s6", "s7": "s7"}
IDS = list(SC_FIRST)
START = {sid: (0.0 if sid == "s1" else round(SEG[SC_FIRST[sid]]["start"] - 0.35, 2)) for sid in IDS}
END = {sid: (START[IDS[k + 1]] if k + 1 < len(IDS) else DUR) for k, sid in enumerate(IDS)}
for w in WORDS:
    w["scene"] = [s for s in IDS if START[s] <= w["start"] < END[s]][0]


def norm(s):
    return re.sub(r"[^a-z]", "", s.lower())


C = dict(orange="#FF5A1F", cobalt="#2E3BFF", pink="#FF2E88", lime="#C8FF3D", violet="#7B2CFF", yellow="#FFD60A",
         red="#FF2D2D", teal="#00D4B4", ink="#0B0B10", cream="#FFF3E0")

# (bg, fg, accent, text, fx). "/" new line, *w* accent colour, [w] boxed word, {t=1.2} fixed local time for the next word.
PAGES = {
    "s1": [("ink", "cream", "orange", "{t=0.15}DO {t=0.4}YOUR / {t=0.7}[EMOTIONS] / {t=1.05}*CONTROL* / {t=1.3}YOU?", ""),
           ("orange", "ink", "cream", "OFTEN / [MISUNDER-] / STOOD.", "")],
    "s2": [("cobalt", "cream", "lime", "NOT / ABOUT / [HIDING] / YOUR EMOTIONS,", ""),
           ("pink", "ink", "cream", "NOT / ABOUT / ALWAYS / STAYING / [CALM.]", "calm")],
    "s3": [("lime", "ink", "violet", "THE ABILITY / TO [NOTICE] / WHAT YOU / FEEL,", ""),
           ("violet", "cream", "lime", "[UNDERSTAND] / WHY YOU / FEEL IT,", ""),
           ("yellow", "ink", "pink", "AND / [CHOOSE] / HOW YOU / RESPOND.", "")],
    "s4": [("cream", "ink", "red", "WHEN / SOMEONE / *CRITICIZES* / YOU,", ""),
           ("red", "cream", "ink", "YOUR FIRST / REACTION / MIGHT BE / [ANGER.]", "shake")],
    "s5": [("teal", "ink", "cream", "BUT IT / CREATES / A SMALL / [SPACE]", "spread"),
           ("ink", "cream", "teal", "BETWEEN / THE *EMOTION* / AND THE / *ACTION.*", ""),
           ("yellow", "ink", "cobalt", "THAT SPACE / GIVES YOU / A [CHOICE.]", "")],
    "s6": [("orange", "ink", "ink", "YOU CAN / [REACT] / AUTOMATI- / CALLY,", "shake"),
           ("teal", "ink", "cream", "OR / [RESPOND] / WITH / AWARENESS.", "calm")],
    "s7": [("violet", "cream", "yellow", "THE GOAL / IS NOT TO / FEEL [LESS.]", ""),
           ("pink", "cream", "ink", "UNDERSTAND / *YOURSELF* / BETTER,", ""),
           ("cobalt", "cream", "lime", "SO YOUR / EMOTIONS / CAN [GUIDE] / YOU", ""),
           ("lime", "ink", "pink", "WITHOUT / *CONTROLLING* / YOU.", ""),
           ("ink", "cream", "lime", "{t=8.35}FEEL / {t=8.6}[DEEPLY.] / {t=9.2}RESPOND / {t=9.45}*CONSCIOUSLY.*", "calm")],
}

BOX_L, BOX_W, TOP, BOTTOM = 120, 660, 300, 1240
CHAR = 0.74  # Inter 900 uppercase average advance (em)


POOL = {}


def parse(sid, text):
    """lines of tokens {txt, kind, t}; spoken words are matched in order to the voice timestamps"""
    if sid not in POOL:
        POOL[sid] = [w for w in WORDS if w["scene"] == sid]
    pool = POOL[sid]
    lines, fixed = [], None
    for raw in text.split("/"):
        line = []
        for tok in raw.split():
            m = re.match(r"\{t=([\d.]+)\}(.*)", tok)
            if m:
                fixed, tok = float(m.group(1)), m.group(2)
            kind = "box" if tok.startswith("[") else "acc" if tok.startswith("*") else ""
            txt = tok.strip("[]*")
            t = None
            if fixed is not None:
                t, fixed = START[sid] + fixed, None
            else:
                key = norm(txt)
                for k, w in enumerate(pool):
                    nw = norm(w["text"])
                    if key and (nw == key or (txt.endswith("-") and nw.startswith(key))):
                        t = w["start"]; pool = pool[k + 1:]; break
            line.append({"txt": txt, "kind": kind, "t": t})
        lines.append(line)
    POOL[sid] = pool
    last = None
    for line in lines:  # second half of a hyphenated word follows the first half
        for tk in line:
            if tk["t"] is None:
                tk["t"] = (last if last is not None else START[sid]) + 0.16
            last = tk["t"]
    return lines


def fit(line):
    n = len(" ".join(t["txt"] for t in line))
    return min(200, int(BOX_W / (n * CHAR)))


ALL = {sid: [(parse(sid, p[3]),) + p for p in PAGES[sid]] for sid in IDS}
page_starts = sorted(pg[0][0][0]["t"] - 0.22 for sid in IDS for pg in ALL[sid])


def page_end(t0):
    later = [t for t in page_starts if t > t0 + 0.01]
    return later[0] if later else DUR


SFX = []
os.makedirs("compositions", exist_ok=True)
for sid in IDS:
    c0 = START[sid]
    sdur = round(END[sid] - c0 + (0.4 if sid != "s7" else 0), 2)
    html, js = [], []
    for pi, (lines, bg, fg, acc, text, fx) in enumerate(ALL[sid]):
        pid = f"{sid}p{pi}"
        t0 = 0.0 if (sid == "s1" and pi == 0) else lines[0][0]["t"] - 0.22
        t1 = page_end(t0) + 0.35
        sizes = [fit(l) for l in lines]
        total = sum(s * 0.95 for s in sizes) + 14 * (len(lines) - 1)
        k = min(1.0, (BOTTOM - TOP) / total)
        sizes = [int(s * k) for s in sizes]
        lh = [s * 0.95 for s in sizes]
        total = sum(lh) + 14 * (len(lines) - 1)
        y = TOP + (BOTTOM - TOP - total) / 2
        ghost = next((t["txt"] for l in lines for t in l if t["kind"]), lines[0][0]["txt"]).strip(".,?-")
        rows = []
        for li, line in enumerate(lines):
            spans = []
            for wi, tk in enumerate(line):
                wid = f"{pid}w{li}_{wi}"
                inner = tk["txt"]
                if fx == "spread" and tk["kind"] == "box":
                    inner = "".join(f'<span class="lt" id="{wid}c{j}">{ch}</span>' for j, ch in enumerate(tk["txt"]))
                if tk["kind"] == "box":
                    inner = f'<i class="bx" id="{wid}b"></i><span class="tx">{inner}</span>'
                cls = {"box": "box", "acc": "acc", "": ""}[tk["kind"]]
                spans.append(f'<span class="w {cls}" id="{wid}">{inner}</span>')
                lt = tk["t"] - c0
                js.append(f'  tl.fromTo("#{wid}", {{yPercent: 110, rotation: {(-6 if (li + wi) % 2 else 5)}}}, {{yPercent: 0, rotation: 0, duration: 0.42, ease: "expo.out"}}, {max(0, lt - 0.04):.2f});')
                if tk["kind"] == "box":
                    js.append(f'  tl.fromTo("#{wid}b", {{scaleX: 0}}, {{scaleX: 1, duration: 0.35, ease: "power3.out"}}, {lt + 0.05:.2f});')
                    js.append(f'  tl.fromTo("#{wid}", {{scale: 1}}, {{scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false}}, {lt + 0.12:.2f});')
                    SFX.append((tk["t"] + 0.05, "click_a" if (pi + li) % 2 else "click_b", 0.35))
                    if fx == "shake":
                        js.append(f'  tl.fromTo("#{wid}", {{x: -7}}, {{x: 7, duration: 0.05, repeat: 23, yoyo: true, ease: "steps(1)", immediateRender: false}}, {lt + 0.55:.2f});')
                    if fx == "calm":
                        js.append(f'  tl.to("#{wid}", {{scale: 1.05, duration: 1.4, yoyo: true, repeat: 1, ease: "sine.inOut"}}, {lt + 0.6:.2f});')
                    if fx == "spread":
                        n = len(tk["txt"])
                        for j in range(n):
                            js.append(f'  tl.fromTo("#{wid}c{j}", {{x: 0}}, {{x: {(j - (n - 1) / 2) * 16:.0f}, duration: 2.6, ease: "power2.inOut"}}, {lt + 0.6:.2f});')
            rows.append(f'<div class="ln" style="top:{y:.0f}px;height:{lh[li] + 8:.0f}px;font-size:{sizes[li]}px;line-height:{lh[li] + 8:.0f}px">{" ".join(spans)}</div>')
            y += lh[li] + 14
        lt0 = max(0.0, t0 - c0)
        lt1 = min(t1 - c0, sdur)
        html.append(f"""<div class="page" id="{pid}" style="--bg:{C[bg]};--fg:{C[fg]};--ac:{C[acc]};z-index:{pi + 1}">
  <div class="pbg" id="{pid}bg"></div>
  <div class="ghost" id="{pid}gh" data-layout-ignore>{ghost}</div>
  <div class="blk" id="{pid}blk">{''.join(rows)}</div>
</div>""")
        js.insert(0, f'  tl.set("#{pid}", {{visibility: "visible"}}, {lt0:.2f});')
        if not (sid == "s1" and pi == 0):
            js.append(f'  tl.fromTo("#{pid}bg", {{yPercent: 100}}, {{yPercent: 0, duration: 0.38, ease: "expo.out"}}, {lt0:.2f});')
            SFX.append((t0 - 0.05, "whoosh", 0.2))
        js.append(f'  tl.fromTo("#{pid}gh", {{x: 120, opacity: 0}}, {{x: -220, opacity: 1, duration: {lt1 - lt0:.2f}, ease: "none"}}, {lt0:.2f});')
        js.append(f'  tl.fromTo("#{pid}blk", {{scale: 1, rotation: 0}}, {{scale: 1.05, rotation: {(-1.5 if pi % 2 else 1.5)}, duration: {lt1 - lt0:.2f}, ease: "none"}}, {lt0:.2f});')
        if lt1 < sdur - 0.01:
            js.append(f'  tl.set("#{pid}", {{visibility: "hidden"}}, {lt1:.2f});')
    with open(f"compositions/{sid}.html", "w") as f:
        f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0;overflow:hidden}}
    .page{{position:absolute;inset:0;visibility:hidden;overflow:hidden}}
    .pbg{{position:absolute;inset:0;background:var(--bg)}}
    .ghost{{position:absolute;left:-40px;top:640px;white-space:nowrap;font-family:Inter,sans-serif;font-weight:900;font-size:520px;line-height:1;
      color:transparent;-webkit-text-stroke:3px var(--fg);letter-spacing:-10px}}
    .blk{{position:absolute;inset:0;transform-origin:450px 770px}}
    .ln{{position:absolute;left:{BOX_L}px;width:{BOX_W}px;overflow:hidden;white-space:nowrap;font-family:Inter,sans-serif;font-weight:900;
      letter-spacing:-.02em;color:var(--fg);text-transform:uppercase}}
    .w{{display:inline-block;position:relative;z-index:0;isolation:isolate}}
    .acc{{color:var(--ac)}}
    .box{{color:var(--bg);padding:0 .08em}}
    .bx{{position:absolute;left:0;top:.1em;bottom:.06em;width:100%;background:var(--ac);transform-origin:0 50%}}
    .tx{{position:relative}}
    .lt{{display:inline-block}}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}">
{chr(10).join(html)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
  window.__timelines["{sid}"] = tl;
  </script>
</template>
""")

with open("compositions/grain.html", "w") as f:
    f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0;pointer-events:none}}
    #grain-tex{{position:absolute;inset:0;background-image:url(assets/grain.png);background-size:256px 256px;opacity:.10;mix-blend-mode:overlay}}
  </style>
  <div id="root" data-composition-id="grain" data-width="{W}" data-height="{H}" data-layout-ignore><div id="grain-tex"></div></div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
  tl.fromTo("#grain-tex", {{backgroundPosition: "0px 0px"}}, {{backgroundPosition: "{int(DUR * 12) * 97}px {int(DUR * 12) * 61}px", duration: {DUR}, ease: "steps({int(DUR * 12)})"}}, 0);
  window.__timelines["grain"] = tl;
  </script>
</template>
""")
for old in os.listdir("compositions"):
    if old.startswith("cap-"):
        os.remove("compositions/" + old)

hosts = "\n".join(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{START[sid]}" data-duration="{round(END[sid] - START[sid] + (0.4 if sid != "s7" else 0), 2)}" data-track-index="{1 + k % 2}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:{10 + k}"></div>' for k, sid in enumerate(IDS))
SFX.sort()
sfx = "\n".join(f'      <audio id="sfx{k}" class="clip" src="assets/audio/{n}.wav" data-start="{t:.2f}" data-duration="{1.2 if n == "whoosh" else 0.25}" data-track-index="{8 if n == "whoosh" else 6}" data-volume="{v}"></audio>' for k, (t, n, v) in enumerate(SFX))
with open("index.html", "w") as f:
    f.write(f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #0B0B10; }}
      #main {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{DUR:.0f}" data-width="{W}" data-height="{H}">
{hosts}
      <div id="grain" data-composition-id="grain" data-composition-src="compositions/grain.html" data-start="0" data-duration="{DUR:.0f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:40"></div>
      <audio id="voiceover" class="clip" src="assets/audio/voiceover.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="5" data-volume="1"></audio>
      <audio id="ambience" class="clip" src="assets/audio/ambience.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="7" data-volume="0.5"></audio>
{sfx}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""")
print("pages", len(page_starts), "sfx", len(SFX))
