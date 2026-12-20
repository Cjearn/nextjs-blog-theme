"""Builds the HyperFrames project (index.html, compositions/*, audio beds) from voiceover-timing.json.
Run from the project root after tools/assemble_vo.py:   python3 tools/build.py
Deterministic: no randomness at render time (positions below come from a seeded generator)."""
import json, os, re, wave
import numpy as np

W, H, DUR, XF = 1080, 1920, 45.0, 0.6
T = json.load(open("voiceover-timing.json"))
SEG = {s["id"]: s for s in T["segments"]}

# script tokens carry the punctuation; whisper gives the timing (same 101 words, same order)
TOK = " ".join(s["text"] for s in T["segments"]).split()
assert len(TOK) == len(T["words"]), (len(TOK), len(T["words"]))
WORDS = [{"text": tok, "start": w["start"], "end": w["end"], "i": i} for i, (tok, w) in enumerate(zip(TOK, T["words"]))]

# scene windows: each chapter opens just before its first voice line
SC_FIRST = {"s1": "s1", "s2": "s2", "s3": "s3", "s4": "s4", "s5": "s5a", "s6": "s6", "s7": "s7"}
IDS = list(SC_FIRST)
START = {sid: (0.0 if sid == "s1" else round(SEG[SC_FIRST[sid]]["start"] - 0.35, 2)) for sid in IDS}
END = {sid: (START[IDS[k + 1]] if k + 1 < len(IDS) else DUR) for k, sid in enumerate(IDS)}
for w in WORDS:
    w["scene"] = [s for s in IDS if START[s] <= w["start"] < END[s]][0]


def norm(s):
    return re.sub(r"[^a-z']", "", s.lower())


def at(sid, word, nth=0):
    """local time (s) of a word inside a scene"""
    hits = [w for w in WORDS if w["scene"] == sid and norm(w["text"]).startswith(word)]
    return round(hits[nth]["start"] - START[sid], 2)


def slot(sid):
    return round(END[sid] - START[sid] + (XF if sid != "s7" else 0), 2)


# ---------------------------------------------------------------------------
# shared look
# ---------------------------------------------------------------------------
rng = np.random.default_rng(7)
DUST = "".join(f'<i style="left:{x:.0f}px;top:{y:.0f}px;width:{s:.1f}px;height:{s:.1f}px;opacity:{o:.2f}"></i>'
               for x, y, s, o in zip(rng.uniform(0, W, 36), rng.uniform(0, H, 36), rng.uniform(2, 5, 36), rng.uniform(.15, .5, 36)))
BOKEH = "".join(f'<b style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;opacity:{o}"></b>'
                for x, y, s, o in [(-120, 1420, 360, .35), (860, 1500, 300, .28), (-60, 230, 220, .18), (900, 260, 260, .16), (780, 1760, 420, .3)])

BASE_CSS = """
#root{position:absolute;inset:0;overflow:hidden;font-family:Inter,sans-serif;color:#EFE8DA;background:#0A0D0C}
.cam{position:absolute;inset:0}
.room{position:absolute;inset:0;overflow:hidden;perspective-origin:50% 44%}
.world{position:absolute;left:50%;top:44%;width:0;height:0;transform-style:preserve-3d}
.pl{position:absolute;backface-visibility:hidden}
.back{left:-1300px;top:-1500px;width:2600px;height:2600px;transform:translateZ(-1500px);
  background:radial-gradient(60% 40% at 50% 46%,#1d3329 0%,#111a16 45%,#0b0f0d 100%)}
.back:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(239,232,218,.025) 0 2px,transparent 2px 260px)}
.win{left:-420px;top:-760px;width:840px;height:1040px;transform:translateZ(-1490px);border-radius:6px;
  background:linear-gradient(180deg,rgba(150,200,170,.16),rgba(150,200,170,.04));box-shadow:0 0 220px 60px rgba(110,160,130,.10)}
.win:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 49.6%,rgba(10,14,12,.9) 49.6% 50.4%,transparent 50.4%),linear-gradient(0deg,transparent 49.6%,rgba(10,14,12,.9) 49.6% 50.4%,transparent 50.4%)}
.floor{left:-1300px;top:-1500px;width:2600px;height:3000px;transform:translateY(620px) rotateX(90deg);
  background:linear-gradient(0deg,#0d1311,#141d19 60%,#0b0f0d),#0e1311}
.floor:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(143,179,154,.06) 0 2px,transparent 2px 200px),repeating-linear-gradient(0deg,rgba(143,179,154,.05) 0 2px,transparent 2px 200px)}
.ceil{left:-1300px;top:-1500px;width:2600px;height:3000px;transform:translateY(-980px) rotateX(-90deg);background:#080b0a}
.ceil:after{content:"";position:absolute;left:46%;width:8%;top:0;bottom:0;background:linear-gradient(90deg,transparent,rgba(239,232,218,.08),transparent)}
.lw{left:-1500px;top:-1300px;width:3000px;height:2600px;transform:translateX(-1300px) rotateY(90deg);
  background:linear-gradient(90deg,#0c110f,#121a16),#0c110f}
.rw{left:-1500px;top:-1300px;width:3000px;height:2600px;transform:translateX(1300px) rotateY(-90deg);
  background:linear-gradient(270deg,#0c110f,#121a16),#0c110f}
.lw:after,.rw:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.35) 0 3px,transparent 3px 120px)}
.plinth{left:-520px;top:-300px;width:1040px;height:600px;transform:translateY(619px) translateZ(-500px) rotateX(90deg);
  background:radial-gradient(closest-side,rgba(120,170,140,.20),transparent)}
.dust{position:absolute;inset:-40px}
.dust i{position:absolute;border-radius:50%;background:#EFE8DA}
.bokeh{position:absolute;inset:0}
.bokeh b{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(143,179,154,.55),rgba(143,179,154,0));filter:blur(6px)}
.stage{position:absolute;inset:0;perspective:1400px}
.dim{position:absolute;inset:0;background:#000;opacity:0}
.serif{font-family:'Playfair Display',serif}
.g{color:#9CC8AC}
.glow{text-shadow:0 0 28px rgba(156,200,172,.45)}
.panel{position:absolute;border-radius:28px;background:linear-gradient(160deg,rgba(26,40,34,.92),rgba(12,18,15,.92));
  border:1px solid rgba(156,200,172,.32);box-shadow:0 50px 120px rgba(0,0,0,.6),0 0 80px rgba(110,160,130,.10),inset 0 1px 0 rgba(255,255,255,.06)}
.chip{position:absolute;padding:14px 24px;border-radius:40px;font-family:Inter;font-weight:700;font-size:28px;letter-spacing:.5px;
  background:rgba(14,22,18,.85);border:1px solid rgba(156,200,172,.45);color:#EFE8DA;white-space:nowrap}
"""


def room(sid, persp):
    return f"""<div class="room" id="{sid}-room" style="perspective:{persp}px">
      <div class="world" id="{sid}-world"><div class="pl back"></div><div class="pl win"></div><div class="pl floor"></div><div class="pl plinth"></div><div class="pl ceil"></div><div class="pl lw"></div><div class="pl rw"></div></div>
    </div>"""


def scene(sid, persp, z0, z1, ry0, ry1, html, css, js, first=False, dim0=0.0):
    d = slot(sid)
    entry = "" if first else f"""  tl.fromTo("#{sid}-cam", {{opacity: 0, filter: "blur(16px)", scale: 1.04}}, {{opacity: 1, filter: "blur(0px)", scale: 1, duration: {XF}, ease: "power3.out"}}, 0);\n"""
    return f"""<template>
  <style>{BASE_CSS}{css}
    #{sid}-dim{{opacity:{dim0}}}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}">
    <div class="cam" id="{sid}-cam" data-layout-allow-overflow data-layout-ignore>
    {room(sid, persp)}
    <div class="dust" id="{sid}-dust">{DUST}</div>
    <div class="stage" id="{sid}-stage" data-layout-allow-overflow>{html}</div>
    <div class="bokeh" id="{sid}-bokeh">{BOKEH}</div>
    <div class="dim" id="{sid}-dim"></div>
    </div>
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{entry}  tl.fromTo("#{sid}-world", {{z: {z0}, rotationY: {ry0}}}, {{z: {z1}, rotationY: {ry1}, duration: {d}, ease: "none"}}, 0);
  tl.fromTo("#{sid}-dust", {{y: 0}}, {{y: -60, duration: {d}, ease: "none"}}, 0);
  tl.fromTo("#{sid}-bokeh", {{x: 0, scale: 1}}, {{x: -40, scale: 1.06, duration: {d}, ease: "none"}}, 0);
{js}
  window.__timelines["{sid}"] = tl;
  </script>
</template>
"""


def words_in(spans):
    """kinetic text: [(text, cls)] -> spans with ids handled by caller"""
    return spans


S = {}
SFX = []  # (absolute time, file, volume)

# --- S1 hook ---------------------------------------------------------------
S["s1"] = dict(persp=560, z=(-420, -120), ry=(-3, 1), dim0=0.35, html="""
<div class="panel" id="s1-card" style="left:250px;top:610px;width:580px;height:250px">
  <div style="position:absolute;left:30px;top:24px;display:flex;gap:10px"><i class="dot"></i><i class="dot"></i><i class="dot"></i></div>
  <div class="serif" id="s1-q" style="position:absolute;left:40px;top:70px;width:500px;font-size:46px;line-height:1.18">
    <span id="s1-w0">Do</span> <span id="s1-w1">your</span> <span id="s1-w2">emotions</span><br><span id="s1-w3" class="g glow">control</span> <span id="s1-w4">you?</span><span id="s1-cur"></span></div>
</div>
<div id="s1-halo"></div>""", css="""
.dot{width:12px;height:12px;border-radius:50%;background:rgba(239,232,218,.25)}
#s1-q span{display:inline-block}
#s1-cur{display:inline-block;width:4px;height:44px;margin-left:8px;vertical-align:-6px;background:#9CC8AC}
#s1-halo{position:absolute;left:140px;top:430px;width:800px;height:600px;border-radius:50%;background:radial-gradient(closest-side,rgba(120,180,145,.22),transparent);pointer-events:none}
""", js="""
  tl.fromTo("#s1-halo", {opacity: 0, scale: 0.6}, {opacity: 1, scale: 1, duration: 2.2, ease: "power3.out"}, 0.1);
  tl.fromTo("#s1-card", {opacity: 0, scale: 0.72, filter: "blur(10px)"}, {opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "expo.out"}, 0.2);
  tl.fromTo(["#s1-w0","#s1-w1","#s1-w2","#s1-w3","#s1-w4"], {opacity: 0, y: 26, filter: "blur(8px)"}, {opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.16, ease: "expo.out"}, 0.6);
  tl.fromTo("#s1-w3", {scale: 1}, {scale: 1.08, duration: 0.5, yoyo: true, repeat: 1, ease: "power2.inOut"}, 2.0);
  tl.to("#s1-cur", {opacity: 0, duration: 0.01, repeat: 7, yoyo: true, repeatDelay: 0.4, ease: "none"}, 1.6);
  tl.to("#s1-dim", {opacity: 0, duration: 2.5, ease: "power2.out"}, 0.3);
""")
SFX += [(0.25, "click_a", 0.45)]

# --- S2 quote card -----------------------------------------------------------
QL = [[("Emotional", ""), ("intelligence", "")],
      [("is", ""), ("not", ""), ("about", ""), ("controlling", "g")],
      [("your", ""), ("emotions.", "")],
      [("It", ""), ("is", ""), ("about", ""), ("understanding", "g glow")],
      [("them", ""), ("before", ""), ("they", "")],
      [("control", "g"), ("you.", "g")]]
ql_html = "".join('<div class="ql" id="s2-l%d">%s</div>' % (k, " ".join(f'<span class="{c}">{t}</span>' for t, c in line)) for k, line in enumerate(QL))
d2 = slot("s2")
S["s2"] = dict(persp=760, z=(-120, 140), ry=(2, -2), html=f"""
<div class="panel" id="s2-card" style="left:100px;top:380px;width:880px;height:780px">
  <div class="serif g" id="s2-mark" style="position:absolute;left:46px;top:-10px;font-size:180px;line-height:1">&ldquo;</div>
  <div id="s2-lines" style="position:absolute;left:56px;top:150px;width:620px">{ql_html}</div>
  <div id="s2-rule" style="position:absolute;left:56px;bottom:62px;width:120px;height:2px;background:#9CC8AC"></div>
</div>""", css="""
.ql{font-family:'Playfair Display',serif;font-size:50px;line-height:66px;white-space:nowrap}
.ql span{display:inline-block}
""", js=f"""
  tl.fromTo("#s2-card", {{opacity: 0, scale: 0.8, y: 80, rotationX: 10}}, {{opacity: 1, scale: 0.9, y: 30, rotationX: 5, duration: 1.0, ease: "expo.out"}}, 0.1);
  tl.to("#s2-card", {{scale: 1.0, y: -10, rotationX: 0, duration: {d2 - 1.1:.2f}, ease: "none"}}, 1.1);
  tl.fromTo("#s2-mark", {{opacity: 0, y: 20}}, {{opacity: 1, y: 0, duration: 0.8, ease: "power3.out"}}, 0.5);
""" + "".join(f"""  tl.fromTo("#s2-l{k} span", {{opacity: 0, y: 22, filter: "blur(8px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.07, ease: "expo.out"}}, {0.7 + k * 0.95:.2f});
""" for k in range(len(QL))) + f"""  tl.fromTo("#s2-rule", {{scaleX: 0, transformOrigin: "0 50%"}}, {{scaleX: 1, duration: 0.9, ease: "power3.out"}}, {0.7 + 6 * 0.95:.2f});
""")
SFX += [(START["s2"] + 0.12, "click_b", 0.35)]

# --- S3 silhouette, signals, colour fields ---------------------------------
RINGS = "".join(f'<circle class="ring" id="s3-r{k}" cx="540" cy="600" r="300" />' for k in range(5))
WAVES = "".join(f'<path class="wave" id="s3-v{k}" d="M-600 {700 + k * 60} ' + " ".join(f"q 60 {(-1) ** j * (40 - k * 8)} 120 0" for j in range(20)) + '"/>' for k in range(3))
S["s3"] = dict(persp=620, z=(-200, 60), ry=(-5, 5), html=f"""
<div class="field" id="s3-f0" style="left:60px;top:300px"></div>
<div class="field" id="s3-f1" style="left:420px;top:520px"></div>
<div class="field" id="s3-f2" style="left:180px;top:760px"></div>
<svg id="s3-svg" width="1080" height="1300" viewBox="0 0 1080 1300" style="position:absolute;left:0;top:160px;overflow:visible">
  <defs><linearGradient id="s3-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22362d"/><stop offset="1" stop-color="#0c1310"/></linearGradient>
  <radialGradient id="s3-core"><stop offset="0" stop-color="#cfe9d8" stop-opacity=".9"/><stop offset="1" stop-color="#9CC8AC" stop-opacity="0"/></radialGradient></defs>
  <g id="s3-rings">{RINGS}</g>
  <g id="s3-waves">{WAVES}</g>
  <g id="s3-fig"><g id="s3-float">
    <path d="M540 260 C470 260 430 315 432 385 C434 440 462 482 500 500 L498 545 C420 560 330 600 300 690 L280 900 L800 900 L780 690 C750 600 660 560 582 545 L580 500 C618 482 646 440 648 385 C650 315 610 260 540 260 Z" fill="url(#s3-body)" stroke="#9CC8AC" stroke-opacity=".55" stroke-width="3"/>
    <circle id="s3-core" cx="540" cy="390" r="120" fill="url(#s3-core)"/>
  </g></g>
</svg>
<div class="chip" id="s3-c0" style="left:130px;top:470px">what you feel</div>
<div class="chip" id="s3-c1" style="left:640px;top:650px">why you feel it</div>
<div class="chip" id="s3-c2" style="left:300px;top:930px">how you respond</div>""", css="""
.field{position:absolute;width:620px;height:620px;border-radius:50%;filter:blur(70px);opacity:.55;background:#2f6b4f}
.ring{fill:none;stroke:#9CC8AC;stroke-width:2;transform-origin:540px 600px}
.wave{fill:none;stroke:rgba(239,232,218,.28);stroke-width:2}
#s3-core{transform-origin:540px 390px}
""", js=f"""
  tl.fromTo("#s3-fig", {{opacity: 0, y: 40}}, {{opacity: 1, y: 0, duration: 1.2, ease: "expo.out"}}, 0.2);
  tl.fromTo("#s3-float", {{y: 0}}, {{y: -18, duration: 2.4, yoyo: true, repeat: 2, ease: "sine.inOut"}}, 1.4);
  tl.fromTo(".ring", {{scale: 0.3, opacity: 0.7}}, {{scale: 1.7, opacity: 0, duration: 3.2, stagger: {{each: 0.64, repeat: 1}}, ease: "power2.out"}}, 0.4);
  tl.fromTo("#s3-waves", {{x: 0}}, {{x: 480, duration: {slot('s3'):.2f}, ease: "none"}}, 0);
  tl.fromTo("#s3-core", {{scale: 0.7, opacity: 0.6}}, {{scale: 1.15, opacity: 1, duration: 1.2, yoyo: true, repeat: 4, ease: "sine.inOut"}}, 0.3);
  tl.to(["#s3-f0","#s3-f1","#s3-f2"], {{backgroundColor: "#8a6a3a", duration: 1.2, stagger: 0.2, ease: "power2.inOut"}}, {at('s3', 'notice') - 0.2});
  tl.to(["#s3-f0","#s3-f1","#s3-f2"], {{backgroundColor: "#6a3f45", duration: 1.2, stagger: 0.2, ease: "power2.inOut"}}, {at('s3', 'understand') - 0.2});
  tl.to(["#s3-f0","#s3-f1","#s3-f2"], {{backgroundColor: "#2f6b4f", duration: 1.4, stagger: 0.2, ease: "power2.inOut"}}, {at('s3', 'choose') - 0.2});
  tl.fromTo("#s3-c0", {{opacity: 0, y: 20, scale: 0.9}}, {{opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out"}}, {at('s3', 'feel'):.2f});
  tl.fromTo("#s3-c1", {{opacity: 0, y: 20, scale: 0.9}}, {{opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out"}}, {at('s3', 'why'):.2f});
  tl.fromTo("#s3-c2", {{opacity: 0, y: 20, scale: 0.9}}, {{opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out"}}, {at('s3', 'respond'):.2f});
""")
SFX += [(START["s3"] + at("s3", k2), "click_a" if j % 2 == 0 else "click_b", 0.3) for j, k2 in enumerate(["feel", "why", "respond"])]

# --- S4 REACT | RESPOND -------------------------------------------------------
ZIG = "M0 40 " + " ".join(f"L{18 * (j + 1)} {40 + (-1) ** j * 26}" for j in range(20))
RESP = "".join(f'<span class="lt" id="s4-c{k}">{ch}</span>' for k, ch in enumerate("RESPOND"))
RESP_JS = "".join(f'  tl.fromTo("#s4-c{k}", {{x: {(3 - k) * 5}}}, {{x: 0, duration: 1.6, ease: "power3.out"}}, ANCHOR);\n' for k in range(7))
SMOOTH = "M0 40 " + " ".join("q 45 -30 90 0 q 45 30 90 0" for _ in range(2))
S["s4"] = dict(persp=700, z=(-80, 120), ry=(0, 0), html=f"""
<div class="panel" id="s4-crit" style="left:250px;top:300px;width:580px;height:120px"><div class="serif" style="position:absolute;inset:0;text-align:center;line-height:120px;font-size:40px;color:rgba(239,232,218,.85)">&ldquo;This isn&rsquo;t good enough.&rdquo;</div></div>
<div id="s4-div" style="position:absolute;left:539px;top:480px;width:2px;height:520px;background:linear-gradient(transparent,rgba(239,232,218,.4),transparent)"></div>
<div id="s4-hot" style="position:absolute;left:40px;top:470px;width:480px;height:520px;border-radius:30px;background:radial-gradient(closest-side,rgba(200,100,74,.35),transparent)"></div>
<div id="s4-cool" style="position:absolute;left:560px;top:470px;width:480px;height:520px;border-radius:30px;background:radial-gradient(closest-side,rgba(110,170,135,.25),transparent)"></div>
<div id="s4-react" class="side" style="left:120px;width:400px;font-weight:900;font-size:96px;letter-spacing:-2px;color:#E07E62">REACT</div>
<svg id="s4-zig" width="380" height="80" style="position:absolute;left:130px;top:720px"><path d="{ZIG}" fill="none" stroke="#E07E62" stroke-width="4" stroke-linejoin="miter"/></svg>
<div id="s4-resp" class="side" style="left:560px;width:328px;font-weight:400;font-size:52px;letter-spacing:8px">{RESP}</div>
<svg id="s4-smooth" width="380" height="80" style="position:absolute;left:540px;top:720px"><path d="{SMOOTH}" fill="none" stroke="#9CC8AC" stroke-width="3" stroke-linecap="round"/></svg>""", css="""
.lt{display:inline-block}
.side{position:absolute;top:590px;height:110px;line-height:110px;text-align:center;font-family:Inter}
#s4-zig path,#s4-smooth path{stroke-dasharray:2000;stroke-dashoffset:2000}
""", js=f"""
  tl.fromTo("#s4-crit", {{opacity: 0, y: -30, scale: 0.92}}, {{opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "expo.out"}}, {at('s4', 'criticizes') - 0.1:.2f});
  tl.fromTo("#s4-div", {{scaleY: 0}}, {{scaleY: 1, duration: 0.8, ease: "power3.out"}}, 0.4);
  tl.fromTo("#s4-react", {{opacity: 0, scale: 1.25}}, {{opacity: 1, scale: 1, duration: 0.25, ease: "power4.out"}}, {at('s4', 'first') - 0.1:.2f});
  tl.to("#s4-zig path", {{strokeDashoffset: 0, duration: 0.35, ease: "power4.out"}}, {at('s4', 'first'):.2f});
  tl.fromTo("#s4-react", {{x: -5, rotation: -1.5}}, {{x: 5, rotation: 1.5, duration: 0.06, repeat: 31, yoyo: true, ease: "steps(1)"}}, {at('s4', 'reaction'):.2f});
  tl.fromTo("#s4-hot", {{opacity: 0.2}}, {{opacity: 1, duration: 0.12, repeat: 5, yoyo: true, ease: "none"}}, {at('s4', 'anger') - 0.05:.2f});
  tl.fromTo("#s4-resp", {{opacity: 0, filter: "blur(8px)"}}, {{opacity: 1, filter: "blur(0px)", duration: 1.6, ease: "power3.out"}}, {at('s4', 'might') - 0.2:.2f});
{RESP_JS.replace("ANCHOR", f"{at('s4', 'might') - 0.2:.2f}")}
  tl.to("#s4-smooth path", {{strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut"}}, {at('s4', 'might'):.2f});
  tl.fromTo("#s4-resp", {{scale: 1}}, {{scale: 1.03, duration: 1.4, yoyo: true, repeat: 1, ease: "sine.inOut"}}, {at('s4', 'might') + 1.4:.2f});
  tl.fromTo("#s4-cool", {{opacity: 0}}, {{opacity: 1, duration: 1.6, ease: "power2.out"}}, {at('s4', 'might'):.2f});
""")

# --- S5 the space -------------------------------------------------------------
S["s5"] = dict(persp=760, z=(-60, 160), ry=(2, -2), html="""
<div id="s5-title" class="serif" style="position:absolute;left:120px;width:768px;top:330px;text-align:center;font-size:62px;line-height:1.18">
  <span id="s5-t0">The</span> <span id="s5-t1" class="g glow">space</span> <span id="s5-t2">between</span><br><span id="s5-t3">emotion</span> <span id="s5-t4">and</span> <span id="s5-t5">action.</span></div>
<div class="panel pan" id="s5-pl" style="left:150px"><small>EMOTION</small><div class="bar" style="width:70%"></div><div class="bar" style="width:46%"></div></div>
<div class="panel pan" id="s5-pr" style="left:578px"><small>ACTION</small><div class="bar" style="width:58%"></div><div class="bar" style="width:76%"></div></div>
<div id="s5-line"></div><div id="s5-flare"></div>
<div id="s5-choice" class="serif g glow" style="position:absolute;left:120px;width:768px;top:800px;text-align:center;font-size:44px;font-style:italic">a choice</div>""", css="""
#s5-title span{display:inline-block}
.pan{top:540px;width:310px;height:200px;padding:28px}
.pan small{display:block;font-family:Inter;font-weight:700;font-size:24px;letter-spacing:3px;color:#9CC8AC;margin-bottom:26px}
.pan .bar{height:12px;border-radius:6px;background:rgba(239,232,218,.25);margin:16px 0}
#s5-line{position:absolute;left:460px;top:639px;width:118px;height:3px;border-radius:2px;background:#cfe9d8;box-shadow:0 0 18px 4px rgba(156,200,172,.65),0 0 60px 12px rgba(156,200,172,.25)}
#s5-flare{position:absolute;left:419px;top:540px;width:200px;height:200px;border-radius:50%;background:radial-gradient(closest-side,rgba(207,233,216,.45),transparent)}
""", js=f"""
  tl.fromTo("#s5-pl", {{opacity: 0, x: 60}}, {{opacity: 1, x: 40, duration: 0.9, ease: "expo.out"}}, 0.3);
  tl.fromTo("#s5-pr", {{opacity: 0, x: -60}}, {{opacity: 1, x: -40, duration: 0.9, ease: "expo.out"}}, 0.4);
  tl.to("#s5-pl", {{x: -10, duration: 2.6, ease: "power3.inOut"}}, {at('s5', 'small') - 0.2:.2f});
  tl.to("#s5-pr", {{x: 10, duration: 2.6, ease: "power3.inOut"}}, {at('s5', 'small') - 0.2:.2f});
  tl.fromTo("#s5-line", {{scaleX: 0, opacity: 0}}, {{scaleX: 1, opacity: 1, duration: 2.6, ease: "power3.inOut"}}, {at('s5', 'small') - 0.2:.2f});
  tl.fromTo("#s5-flare", {{opacity: 0, scale: 0.4}}, {{opacity: 1, scale: 1, duration: 1.4, ease: "power2.out"}}, {at('s5', 'space'):.2f});
  tl.fromTo(["#s5-t0","#s5-t1","#s5-t2"], {{opacity: 0, y: 24, filter: "blur(8px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.18, ease: "expo.out"}}, {at('s5', 'space') - 0.3:.2f});
  tl.fromTo(["#s5-t3","#s5-t4","#s5-t5"], {{opacity: 0, y: 24, filter: "blur(8px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.18, ease: "expo.out"}}, {at('s5', 'emotion', 1) - 0.2:.2f});
  tl.to("#s5-line", {{scaleY: 2.2, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut"}}, {at('s5', 'that') - 0.1:.2f});
  tl.fromTo("#s5-choice", {{opacity: 0, y: 16, filter: "blur(8px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 1.0, ease: "expo.out"}}, {at('s5', 'choice') - 0.1:.2f});
""")
SFX += [(START["s5"] + at("s5", "small") - 0.2, "click_b", 0.3)]

# --- S6 Notice -> Understand -> Choose ---------------------------------------
NOISE = [("anger", 140, 380), ("stress", 610, 330), ("habit", 700, 560), ("doubt", 170, 640), ("impulse", 430, 470), ("noise", 300, 790), ("fear", 640, 780)]
noise_html = "".join(f'<div class="chip nz" id="s6-n{k}" style="left:{x}px;top:{y}px">{t}</div>' for k, (t, x, y) in enumerate(NOISE))
STEPS = ["Notice", "Understand", "Choose"]
step_html = "".join(f'<div class="panel step" id="s6-s{k}" style="top:{380 + k * 170}px"><span class="num">0{k + 1}</span><span class="serif">{t}</span></div>' for k, t in enumerate(STEPS))
arrows = "".join(f'<div class="arr" id="s6-a{k}" style="top:{380 + k * 170 + 118}px"></div>' for k in range(2))
S["s6"] = dict(persp=720, z=(-100, 120), ry=(-2, 2), html=noise_html + arrows + step_html, css="""
.nz{opacity:.8;color:rgba(239,232,218,.75);border-color:rgba(224,126,98,.45)}
.step{left:254px;width:500px;height:118px;display:flex;align-items:center;gap:28px;padding:0 40px}
.step .num{font-family:Inter;font-weight:700;font-size:24px;letter-spacing:2px;color:#9CC8AC}
.step .serif{font-size:54px}
#s6-s2{border-color:rgba(156,200,172,.8);box-shadow:0 50px 120px rgba(0,0,0,.6),0 0 90px rgba(156,200,172,.25)}
.arr{position:absolute;left:503px;width:2px;height:52px;background:linear-gradient(#9CC8AC,rgba(156,200,172,.2))}
""", js=f"""
  tl.fromTo(".nz", {{opacity: 0, scale: 0.8}}, {{opacity: 0.85, scale: 1, duration: 0.5, stagger: 0.09, ease: "power3.out"}}, 0.25);
  tl.fromTo(".nz", {{x: -6}}, {{x: 6, duration: 0.35, yoyo: true, repeat: 1, stagger: 0.07, ease: "sine.inOut"}}, 0.8);
  tl.to(".nz", {{opacity: 0, scale: 0.6, x: 0, filter: "blur(10px)", duration: 0.6, stagger: 0.05, ease: "power3.in"}}, {at('s6', 'or') - 0.2:.2f});
  tl.fromTo(["#s6-s0","#s6-s1","#s6-s2"], {{opacity: 0, y: 40, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.32, ease: "expo.out"}}, {at('s6', 'respond') - 0.2:.2f});
  tl.fromTo(["#s6-a0","#s6-a1"], {{scaleY: 0, transformOrigin: "50% 0"}}, {{scaleY: 1, duration: 0.5, stagger: 0.32, ease: "power3.out"}}, {at('s6', 'respond') + 0.3:.2f});
""")
SFX += [(START["s6"] + at("s6", "respond") - 0.2 + k * 0.32, "click_a" if k % 2 == 0 else "click_b", 0.28) for k in range(3)]

# --- S7 conclusion -------------------------------------------------------------
d7 = slot("s7")
S["s7"] = dict(persp=560, z=(-160, -340), ry=(1, -1), dim0=0.0, html="""
<div id="s7-warm" style="position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 40%,rgba(236,220,190,.20),rgba(156,200,172,.06) 60%,transparent 80%)"></div>
<div id="s7-txt" class="serif" style="text-shadow:0 4px 30px rgba(0,0,0,.55);position:absolute;left:120px;width:768px;top:420px;text-align:center;font-size:96px;line-height:112px">
  <div id="s7-l0">Feel <span class="g glow">deeply.</span></div><div id="s7-l1">Respond</div><div id="s7-l2"><span class="g glow">consciously.</span></div></div>
<div id="s7-rule" style="position:absolute;left:444px;top:800px;width:120px;height:2px;background:#9CC8AC"></div>""", css="""
#s7-world .win:after{opacity:.2}
""", js=f"""
  tl.fromTo("#s7-warm", {{opacity: 0}}, {{opacity: 1, duration: {d7 - 1:.2f}, ease: "power1.inOut"}}, 0.5);
  tl.fromTo("#s7-room", {{filter: "brightness(1)"}}, {{filter: "brightness(1.55)", duration: {d7 - 1:.2f}, ease: "power1.inOut"}}, 0.5);
  tl.fromTo("#s7-l0", {{opacity: 0, y: 30, filter: "blur(12px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, ease: "expo.out"}}, {at('s7', 'guide') - 0.2:.2f});
  tl.fromTo("#s7-l1", {{opacity: 0, y: 30, filter: "blur(12px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, ease: "expo.out"}}, {at('s7', 'without') - 0.1:.2f});
  tl.fromTo("#s7-l2", {{opacity: 0, y: 30, filter: "blur(12px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, ease: "expo.out"}}, {at('s7', 'controlling'):.2f});
  tl.fromTo("#s7-rule", {{scaleX: 0}}, {{scaleX: 1, duration: 1.0, ease: "power3.out"}}, {at('s7', 'controlling') + 0.8:.2f});
""")

# ---------------------------------------------------------------------------
# write scenes
# ---------------------------------------------------------------------------
os.makedirs("compositions", exist_ok=True)
for k, sid in enumerate(IDS):
    c = S[sid]
    with open(f"compositions/{sid}.html", "w") as f:
        f.write(scene(sid, c["persp"], c["z"][0], c["z"][1], c["ry"][0], c["ry"][1], c["html"], c["css"], c["js"], first=(k == 0), dim0=c.get("dim0", 0)))
    if k:
        SFX.append((START[sid] - 0.15, "whoosh", 0.32))

# captions: one composition per chapter, groups of up to 5 words, hard kill at the end of each group
groups, cur = [], []
for w in WORDS:
    if cur and (cur[-1]["scene"] != w["scene"]):
        groups.append(cur); cur = []
    cur.append(w)
    if len(cur) >= 5 or w["text"].endswith((".", ",", "?")):
        groups.append(cur); cur = []
if cur:
    groups.append(cur)
for sid in IDS:
    c0, c1 = START[sid], END[sid]
    items, js = [], []
    for gi, g in enumerate(groups):
        if g[0]["scene"] != sid:
            continue
        s = max(0.1, g[0]["start"] - 0.06)
        e = g[-1]["end"] + 0.3
        if gi + 1 < len(groups):
            e = min(e, groups[gi + 1][0]["start"] - 0.06)
        e = min(max(e, s + 0.5), c1 if sid != "s7" else DUR)
        ls, le = s - c0, e - c0
        items.append(f'    <div class="grp" id="cg{gi}"><p id="cgt{gi}">' + " ".join(f'<span id="cw{w["i"]}">{w["text"]}</span>' for w in g) + "</p></div>")
        js.append(f'  tl.set("#cg{gi}", {{opacity: 1, visibility: "visible"}}, {ls:.2f});')
        js.append(f'  tl.fromTo("#cgt{gi}", {{opacity: 0, y: 10}}, {{opacity: 1, y: 0, duration: 0.22, ease: "power3.out"}}, {ls:.2f});')
        for w in g:
            ws = w["start"] - c0
            js.append(f'  tl.fromTo("#cw{w["i"]}", {{color: "#EFE8DA"}}, {{color: "#9CC8AC", duration: 0.1}}, {ws:.2f});')
            rs = min(w["end"] - c0, le - 0.3)
            if rs > ws + 0.1:
                js.append(f'  tl.to("#cw{w["i"]}", {{color: "#EFE8DA", duration: 0.15}}, {rs:.2f});')
        js.append(f'  tl.set("#cg{gi}", {{opacity: 0, visibility: "hidden"}}, {le:.2f});')
    with open(f"compositions/cap-{sid}.html", "w") as f:
        f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0}}
    .grp{{position:absolute;left:120px;width:660px;top:1116px;height:128px;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden}}
    .grp p{{max-width:640px;text-align:center;font-family:Inter,sans-serif;font-weight:700;font-size:40px;line-height:1.25;color:#EFE8DA;
      padding:10px 22px;border-radius:14px;background:rgba(6,9,8,.45)}}
  </style>
  <div id="root" data-composition-id="cap-{sid}" data-width="{W}" data-height="{H}">
{chr(10).join(items)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
  window.__timelines["cap-{sid}"] = tl;
  </script>
</template>
""")

# grain + vignette + soft bloom of highlights
with open("compositions/grain.html", "w") as f:
    f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0;pointer-events:none}}
    #grain-tex{{position:absolute;inset:0;background-image:url(assets/grain.png);background-size:256px 256px;opacity:.075;mix-blend-mode:screen}}
    #grain-vig{{position:absolute;inset:0;background:radial-gradient(115% 75% at 50% 44%,transparent 52%,rgba(0,0,0,.62) 100%)}}
  </style>
  <div id="root" data-composition-id="grain" data-width="{W}" data-height="{H}" data-layout-ignore>
    <div id="grain-tex"></div><div id="grain-vig"></div>
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
  tl.fromTo("#grain-tex", {{backgroundPosition: "0px 0px"}}, {{backgroundPosition: "{int(DUR * 12) * 97}px {int(DUR * 12) * 61}px", duration: {DUR}, ease: "steps({int(DUR * 12)})"}}, 0);
  window.__timelines["grain"] = tl;
  </script>
</template>
""")

# root
hosts = "\n".join(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{START[sid]}" data-duration="{slot(sid)}" data-track-index="{1 + k % 2}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:{10 + k}"></div>' for k, sid in enumerate(IDS))
caps = "\n".join(f'      <div id="cap-{sid}" data-composition-id="cap-{sid}" data-composition-src="compositions/cap-{sid}.html" data-start="{START[sid]}" data-duration="{round((END[sid] if sid != "s7" else DUR) - START[sid], 2)}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:50"></div>' for sid in IDS)
sfx = "\n".join(f'      <audio id="sfx{k}" class="clip" src="assets/audio/{n}.wav" data-start="{t:.2f}" data-duration="{1.2 if n == "whoosh" else 0.25}" data-track-index="{8 if n == 'whoosh' else 6}" data-volume="{v}"></audio>' for k, (t, n, v) in enumerate(sorted(SFX)))
with open("index.html", "w") as f:
    f.write(f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #0A0D0C; }}
      #main {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{DUR:.0f}" data-width="{W}" data-height="{H}">
{hosts}
      <div id="grain" data-composition-id="grain" data-composition-src="compositions/grain.html" data-start="0" data-duration="{DUR:.0f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:40"></div>
{caps}
      <audio id="voiceover" class="clip" src="assets/audio/voiceover.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="5" data-volume="1"></audio>
      <audio id="ambience" class="clip" src="assets/audio/ambience.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="7" data-volume="0.55"></audio>
{sfx}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""")

# ---------------------------------------------------------------------------
# audio beds (noise-based, no tones)
# ---------------------------------------------------------------------------
SR = 48000
ar = np.random.default_rng(5)


def wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)


n = int(SR * DUR); t = np.arange(n) / SR
from scipy.signal import butter, sosfilt
room_tone = lowpass(lowpass(ar.standard_normal(n), 180), 180)
air = sosfilt(butter(2, [300, 1400], "bandpass", fs=SR, output="sos"), ar.standard_normal(n))
body = sosfilt(butter(2, [70, 160], "bandpass", fs=SR, output="sos"), ar.standard_normal(n))
amb = room_tone / np.abs(room_tone).max() * 0.5 + air / np.abs(air).max() * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 13)) + body / np.abs(body).max() * 0.25
amb *= np.minimum(1, t / 3) * np.minimum(1, (DUR - t) / 3) * (1 + 0.5 * np.clip((t - 37) / 6, 0, 1))  # opens up in the conclusion
wav("assets/audio/ambience.wav", amb / np.abs(amb).max() * 0.22)


def click(seed, f):
    r = np.random.default_rng(seed); m = int(SR * 0.25); tt = np.arange(m) / SR
    s = r.standard_normal(m) * np.exp(-tt / 0.0035)
    s = np.convolve(s, np.ones(f) / f, "same")
    return s / np.abs(s).max() * 0.45


wav("assets/audio/click_a.wav", click(21, 7))
wav("assets/audio/click_b.wav", click(22, 11))
m = int(SR * 1.2); tt = np.arange(m) / SR
env = np.sin(np.pi * np.clip(tt / 1.1, 0, 1)) ** 2
nz = ar.standard_normal(m)
out = np.zeros(m); y = 0.0
fc = 300 + 2200 * env
a = np.exp(-2 * np.pi * fc / SR)
for i in range(m):
    y = (1 - a[i]) * nz[i] + a[i] * y; out[i] = y
wh = out * env
wav("assets/audio/whoosh.wav", wh / np.abs(wh).max() * 0.5)

from PIL import Image
Image.fromarray((ar.random((256, 256)) * 255).astype(np.uint8), "L").save("assets/grain.png")
print({s: (START[s], END[s]) for s in IDS}, "groups", len(groups), "sfx", len(SFX))
