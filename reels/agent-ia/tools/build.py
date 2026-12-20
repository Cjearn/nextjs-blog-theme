"""Generates the HyperFrames project: index.html, compositions/*.html, timing plan, captions, audio beds.
Run from the project root:  python3 tools/build.py
Everything is deterministic (no randomness at render time)."""
import json, math, os, re, wave
import numpy as np

W, H, FPS, DUR = 1080, 1920, 30, 60.0
XF = 0.6  # cross-dissolve between chapters (s)

# ---------------------------------------------------------------------------
# 1. Voice-over timing plan (placeholder estimate, ~2.6 words/s French narration)
# ---------------------------------------------------------------------------
SCENES = [
    ("s1", 0, 5, None, [
        "Un chatbot répond à tes questions.",
        "Mais un agent IA peut aller beaucoup plus loin."]),
    ("s2", 5, 13, "Objectif", [
        "Au lieu de simplement générer une réponse, il reçoit un objectif.",
        "Par exemple : créer une vidéo pour présenter une nouvelle marque."]),
    ("s3", 13, 22, "Objectif", [
        "Première étape : il comprend le brief.",
        "Il identifie le public, le ton, le format et le message principal."]),
    ("s4", 22, 31, "Plan", [
        "Ensuite, il construit un plan.",
        "Il imagine les scènes, écrit le texte et choisit le rythme de la vidéo."]),
    ("s5", 31, 41, "Outils", [
        "Puis il utilise différents outils :",
        "un générateur d’images, un système de voix, un éditeur de code et un moteur de rendu."]),
    ("s6", 41, 50, "Vérification", [
        "Enfin, il vérifie le résultat.",
        "Il détecte les erreurs, améliore les transitions et ajuste la vidéo."]),
    ("s7", 50, 60, "Résultat", [
        "La différence est simple :",
        "un chatbot te donne une réponse.",
        "Un agent IA transforme une intention en résultat."]),
]


def plan_words():
    words = []
    for sid, a, b, _, sents in SCENES:
        start, end = a + 0.35, b - (1.6 if sid == "s7" else 0.55)
        toks = []
        for si, s in enumerate(sents):
            ws = s.split()
            for wi, w in enumerate(ws):
                weight = len(w) + 3
                if wi == len(ws) - 1 and si < len(sents) - 1:
                    weight += 9  # pause at the sentence end
                elif w.endswith((",", ":")):
                    weight += 4
                toks.append((w, weight, si))
        total = sum(t[1] for t in toks)
        t = start
        for w, wt, si in toks:
            d = (end - start) * wt / total
            speak = d * (len(w) + 3) / wt
            words.append({"id": f"w{len(words)}", "text": w, "start": round(t, 2), "end": round(t + speak, 2), "scene": sid})
            t += d
    return words


WORDS = plan_words()
WT = {}  # helper: time of the first occurrence of a word inside a scene


def wt(scene, text, nth=0):
    hits = [w for w in WORDS if w["scene"] == scene and w["text"].strip(".,:;").lower().startswith(text.lower())]
    if not hits:
        hits = [w for w in WORDS if w["scene"] == scene and text.lower() in w["text"].lower()]
    return hits[nth]["start"]


# caption groups: calm explainer = up to 5 words, break on punctuation
groups = []
cur = []
for w in WORDS:
    cur.append(w)
    if len(cur) >= 5 or w["text"].endswith((".", ",", ":")) or (len(groups) and False):
        groups.append(cur); cur = []
if cur:
    groups.append(cur)
# never let a group cross a scene boundary
fixed = []
for g in groups:
    parts = [[]]
    for w in g:
        if parts[-1] and parts[-1][-1]["scene"] != w["scene"]:
            parts.append([])
        parts[-1].append(w)
    fixed += parts
groups = fixed

# ---------------------------------------------------------------------------
# 2. Shared studio set (each chapter carries its own copy so it can push in on its own)
# ---------------------------------------------------------------------------
STUDIO_CSS = """
#root{position:absolute;inset:0;overflow:hidden;font-family:Inter,sans-serif;color:var(--paper)}
.cam{position:absolute;inset:0;transform-origin:540px 760px}
.wall{position:absolute;inset:-60px;background:
  linear-gradient(180deg,#0d1713 0%,#0a120f 55%,#070b09 100%)}
.panels{position:absolute;inset:-60px;opacity:.55;background:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 2px,transparent 2px 180px)}
.shaft{position:absolute;left:-200px;top:-300px;width:760px;height:1700px;transform:rotate(-18deg);
  background:linear-gradient(90deg,transparent,rgba(120,170,140,.07) 40%,rgba(120,170,140,.03) 70%,transparent)}
.lamp{position:absolute;right:-180px;top:120px;width:760px;height:760px;border-radius:50%;
  background:radial-gradient(circle,rgba(236,226,205,.10),rgba(236,226,205,0) 65%)}
.desk{position:absolute;left:-60px;right:-60px;top:1290px;bottom:-60px;
  background:linear-gradient(180deg,#2a2119 0,#1c160f 12%,#120e0a 100%);box-shadow:0 -2px 0 rgba(236,226,205,.10)}
.desk:before{content:"";position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(178deg,rgba(255,255,255,.025) 0 3px,transparent 3px 26px)}
.stand{position:absolute;left:470px;top:1060px;width:140px;height:220px;background:linear-gradient(90deg,#141714,#20241f 50%,#121512)}
.foot{position:absolute;left:380px;top:1268px;width:320px;height:34px;border-radius:8px;background:linear-gradient(#262a24,#111310);box-shadow:0 18px 30px rgba(0,0,0,.6)}
.keyboard{position:absolute;left:250px;top:1420px;width:580px;height:120px;border-radius:14px;background:linear-gradient(#24271f,#151711);
  box-shadow:0 30px 40px rgba(0,0,0,.55);transform:perspective(900px) rotateX(48deg)}
.keyboard:after{content:"";position:absolute;inset:16px;border-radius:6px;background:repeating-linear-gradient(90deg,rgba(236,226,205,.07) 0 34px,transparent 34px 40px),repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 2px,transparent 2px 22px)}
.monitor{position:absolute;left:66px;top:420px;width:948px;height:656px;border-radius:26px;background:#0c0e0c;
  box-shadow:0 0 0 2px #1d211d inset,0 60px 90px rgba(0,0,0,.65),0 0 140px rgba(70,120,95,.10)}
.screen{position:absolute;left:24px;top:24px;right:24px;bottom:24px;border-radius:12px;overflow:hidden;
  background:radial-gradient(120% 90% at 50% 40%,#13211b 0%,#0b1410 70%,#080d0b 100%)}
.screen:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(160deg,rgba(255,255,255,.05),transparent 35%)}
.fg{position:absolute;inset:0;pointer-events:none}
.plant{position:absolute;left:-120px;top:1120px;width:460px;filter:blur(5px);opacity:.95}
.mug{position:absolute;right:-30px;top:1460px;width:230px;height:250px;border-radius:0 0 40px 40px;
  background:linear-gradient(90deg,#1d1f1b,#3a3c35 45%,#191a17);filter:blur(4px);box-shadow:0 40px 60px rgba(0,0,0,.6)}
.kw{position:absolute;left:120px;right:192px;top:300px;height:100px;text-align:center;font-family:'Playfair Display',serif;
  font-size:80px;line-height:100px;letter-spacing:-1px;color:var(--paper)}
.kw b{font-weight:400;color:var(--green)}
.dim{position:absolute;inset:0;background:#000;pointer-events:none;opacity:0}
#s1-dim{opacity:.35}
"""

PLANT_SVG = """<svg class="plant" viewBox="0 0 460 820"><g fill="#0f2a1e">
<path d="M220 820 C210 640 190 520 120 420 C170 470 205 520 232 600 C238 480 210 380 250 260 C250 380 262 470 250 600 C285 500 330 430 410 380 C350 460 300 540 270 820Z"/>
<path d="M120 420 C60 360 30 300 10 220 C80 260 120 320 140 400Z" fill="#13331f"/>
<path d="M250 260 C240 190 250 120 290 40 C310 120 300 190 262 270Z" fill="#163a26"/>
<path d="M410 380 C440 330 470 300 520 280 C490 330 460 370 420 395Z" fill="#12301f"/>
<path d="M170 560 C90 540 40 500 0 440 C80 450 140 490 185 540Z" fill="#0c2218"/></g></svg>"""


def studio(sid, keyword, screen_html):
    kw = f'<div class="kw" id="{sid}-kw"><b>{keyword}</b></div>' if keyword else ""
    return f"""
  <div class="cam" id="{sid}-cam" data-layout-allow-overflow data-layout-ignore>
    <div class="wall" id="{sid}-wall"><div class="panels"></div><div class="shaft"></div><div class="lamp"></div></div>
    <div class="desk"></div>
    <div class="stand"></div><div class="foot"></div>
    <div class="keyboard"></div>
    <div class="monitor" id="{sid}-mon"><div class="screen" id="{sid}-screen" data-layout-allow-overflow>{screen_html}</div></div>
    <div class="fg" id="{sid}-fg">{PLANT_SVG}<div class="mug"></div></div>
    <div class="dim" id="{sid}-dim"></div>
  </div>
  {kw}"""


def camera_js(sid, dur, first=False, push=0.045):
    """slow push-in + parallax, and the chapter's entrance (cross-dissolve with a soft blur)."""
    js = f"""
  tl.fromTo("#{sid}-cam", {{scale: 1}}, {{scale: {1 + push:.3f}, duration: {dur:.2f}, ease: "none"}}, 0);
  tl.fromTo("#{sid}-wall", {{x: 0}}, {{x: 14, duration: {dur:.2f}, ease: "none"}}, 0);
  tl.fromTo("#{sid}-fg", {{x: 0, scale: 1.02}}, {{x: -46, scale: 1.07, duration: {dur:.2f}, ease: "none"}}, 0);
"""
    if not first:
        js += f"""  tl.fromTo("#{sid}-cam", {{opacity: 0, filter: "blur(14px)"}}, {{opacity: 1, filter: "blur(0px)", duration: {XF}, ease: "power3.out"}}, 0);
"""
    if True:
        js += f"""  tl.fromTo("#{sid}-kw", {{opacity: 0, y: 26, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "expo.out"}}, KW_AT);
""" if sid != "s1" else ""
    return js


def scene_file(sid, dur, keyword, screen_html, css, js, kw_at=0.5, first=False, dim_from=0.0):
    head = camera_js(sid, dur, first).replace("KW_AT", f"{kw_at:.2f}")
    dimjs = ""
    return f"""<template>
  <style>
    {css}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}">
    {studio(sid, keyword, screen_html)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{dimjs}{head}{js}
  window.__timelines["{sid}"] = tl;
  </script>
</template>
"""


def local(sid, t):
    if isinstance(t, str):
        t = wt(sid, t)
    a = next(s[1] for s in SCENES if s[0] == sid)
    return round(t - a, 2)


scenes = {}

# --- S1 hook: dark room, cursor, one line -----------------------------------
scenes["s1"] = dict(keyword=None, kw_at=0, css="""
#s1-q{position:absolute;left:70px;right:70px;top:150px;font-family:'Playfair Display',serif;font-size:76px;line-height:1.12;color:var(--paper)}
#s1-q .cur{display:inline-block;width:6px;height:70px;margin-left:8px;vertical-align:-8px;background:var(--green)}
#s1-a{position:absolute;left:70px;right:70px;top:360px;font-family:Inter;font-weight:700;font-size:64px;line-height:1.15;color:var(--green)}
#s1-a span{display:inline-block}
#s1-bar{position:absolute;left:60px;right:60px;bottom:60px;height:84px;border-radius:42px;border:2px solid rgba(236,226,205,.18);
  font-family:Inter;font-size:30px;color:rgba(236,226,205,.45);line-height:80px;padding-left:36px}
""", screen=f"""
<div id="s1-q">Un chatbot répond.<span class="cur" id="s1-cur"></span></div>
<div id="s1-a"><span id="s1-a1">Un agent IA</span> <span id="s1-a2">agit.</span></div>
<div id="s1-bar">Écris ta question…</div>""", js=f"""
  tl.to("#s1-cur", {{opacity: 0, duration: 0.01, repeat: 8, yoyo: true, repeatDelay: 0.42, ease: "none"}}, 0.3);
  tl.to("#s1-dim", {{opacity: 0, duration: 1.4, ease: "power3.out"}}, {local('s1', wt('s1','Mais'))});
  tl.fromTo("#s1-a1", {{opacity: 0, y: 30, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out"}}, {local('s1', wt('s1','agent'))});
  tl.fromTo("#s1-a2", {{opacity: 0, y: 30, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out"}}, {local('s1', wt('s1','beaucoup'))});
  tl.to("#s1-q", {{opacity: 0.38, duration: 0.8, ease: "power3.out"}}, {local('s1', wt('s1','agent'))});
""")

# --- S2 chatbot vs agent split ---------------------------------------------
scenes["s2"] = dict(keyword="Objectif", kw_at=local("s2", wt("s2", "objectif")), css="""
.s2-col{position:absolute;top:40px;bottom:40px;width:400px;border-radius:18px;padding:34px 30px}
#s2-l{left:36px;background:rgba(236,226,205,.04);border:1px solid rgba(236,226,205,.10)}
#s2-r{right:36px;background:rgba(120,170,140,.08);border:1px solid rgba(120,170,140,.35)}
.s2-h{font-family:Inter;font-weight:700;font-size:34px;letter-spacing:.5px;color:var(--paper);margin-bottom:28px}
#s2-r .s2-h{color:var(--green)}
.bub{font-family:Inter;font-size:28px;line-height:1.3;padding:18px 22px;border-radius:16px;margin-bottom:18px;color:var(--paper)}
.q{background:rgba(236,226,205,.10);margin-left:60px}
.a{background:rgba(236,226,205,.05)}
.line{height:14px;border-radius:7px;background:rgba(236,226,205,.18);margin:12px 0}
#s2-goal{font-family:'Playfair Display',serif;font-size:36px;line-height:1.22;color:var(--paper);padding:22px;border-radius:16px;background:rgba(10,18,14,.7);border:1px solid rgba(120,170,140,.45)}
#s2-goal small{display:block;font-family:Inter;font-weight:700;font-size:22px;letter-spacing:2px;color:var(--green);margin-bottom:12px}
#s2-steps{margin-top:26px}
.st{display:flex;align-items:center;gap:14px;font-family:Inter;font-size:26px;color:rgba(236,226,205,.75);margin:14px 0}
.st i{width:18px;height:18px;border-radius:50%;border:2px solid var(--green)}
""", screen="""
<div class="s2-col" id="s2-l"><div class="s2-h">Chatbot</div>
  <div class="bub q" id="s2-q">Une idée de vidéo ?</div>
  <div class="bub a" id="s2-a"><div class="line" style="width:92%"></div><div class="line" style="width:70%"></div><div class="line" style="width:80%"></div></div>
</div>
<div class="s2-col" id="s2-r"><div class="s2-h">Agent IA</div>
  <div id="s2-goal"><small>OBJECTIF</small>Créer une vidéo pour présenter une nouvelle marque</div>
  <div id="s2-steps"><div class="st" id="s2-st1"><i></i>Comprendre</div><div class="st" id="s2-st2"><i></i>Planifier</div><div class="st" id="s2-st3"><i></i>Produire</div><div class="st" id="s2-st4"><i></i>Vérifier</div></div>
</div>""", js=f"""
  tl.fromTo("#s2-l", {{opacity: 0, x: -40}}, {{opacity: 1, x: 0, duration: 0.8, ease: "power3.out"}}, 0.35);
  tl.fromTo("#s2-q", {{opacity: 0, y: 16}}, {{opacity: 1, y: 0, duration: 0.5, ease: "power3.out"}}, 0.7);
  tl.fromTo("#s2-a", {{opacity: 0, y: 16}}, {{opacity: 1, y: 0, duration: 0.5, ease: "power3.out"}}, {local('s2','réponse')});
  tl.fromTo("#s2-r", {{opacity: 0, x: 40}}, {{opacity: 1, x: 0, duration: 0.8, ease: "power3.out"}}, {local('s2','reçoit')});
  tl.fromTo("#s2-goal", {{opacity: 0, scale: 0.96, filter: "blur(8px)"}}, {{opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out"}}, {local('s2','créer')});
  tl.fromTo(["#s2-st1","#s2-st2","#s2-st3","#s2-st4"], {{opacity: 0, x: 20}}, {{opacity: 1, x: 0, duration: 0.5, stagger: 0.18, ease: "power3.out"}}, {local('s2','présenter')});
  tl.to("#s2-l", {{opacity: 0.45, duration: 0.8, ease: "power3.out"}}, {local('s2','créer')});
""")

# --- S3 brief -> cards ------------------------------------------------------
CARDS = [("Public", "Jeunes actifs urbains"), ("Ton", "Chaleureux, premium"), ("Format", "Vertical · 30 s"), ("Message", "« Fait ici, pour toi »")]
card_html = "".join(f'<div class="card" id="s3-c{i}"><small>{k}</small>{v}</div>' for i, (k, v) in enumerate(CARDS))
scenes["s3"] = dict(keyword="Objectif", kw_at=0.4, css="""
#s3-brief{position:absolute;left:50px;right:50px;top:44px;font-family:Inter;font-size:30px;line-height:1.45;color:rgba(236,226,205,.82);
  padding:26px 30px;border-radius:16px;background:rgba(236,226,205,.04);border:1px solid rgba(236,226,205,.10)}
#s3-brief em{font-style:normal;color:var(--green);background:rgba(120,170,140,.0);border-radius:6px;padding:0 4px}
.card{position:absolute;width:396px;height:138px;border-radius:16px;padding:22px 26px;background:#0f1b16;border:1px solid rgba(120,170,140,.4);
  font-family:'Playfair Display',serif;font-size:34px;line-height:1.15;color:var(--paper);box-shadow:0 18px 30px rgba(0,0,0,.35)}
.card small{display:block;font-family:Inter;font-weight:700;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:var(--green);margin-bottom:10px}
#s3-c0{left:40px;top:270px}#s3-c1{left:464px;top:270px}#s3-c2{left:40px;top:432px}#s3-c3{left:464px;top:432px}
#s3-cursor{position:absolute;left:0;top:0;width:34px;height:44px}
""", screen=f"""
<div id="s3-brief">Brief : une vidéo de lancement pour <em id="s3-e1">une jeune marque de café</em>, <em id="s3-e2">ton chaleureux</em>, <em id="s3-e3">format Reels</em>, <em id="s3-e4">message local</em>.</div>
{card_html}
<svg id="s3-cursor" viewBox="0 0 34 44"><path d="M2 2 L2 36 L11 28 L18 42 L24 39 L17 25 L30 25 Z" fill="#ECE2CD" stroke="#0b1410" stroke-width="2"/></svg>""", js="".join(
    f"""  tl.to("#s3-e{i+1}", {{backgroundColor: "rgba(120,170,140,.22)", duration: 0.3, ease: "power3.out"}}, {local('s3', wt('s3', key)) - 0.15:.2f});
  tl.fromTo("#s3-c{i}", {{opacity: 0, y: -60, scale: 0.92, filter: "blur(8px)"}}, {{opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out"}}, {local('s3', wt('s3', key)):.2f});
""" for i, key in enumerate(["public", "ton", "format", "message"])) + f"""
  tl.fromTo("#s3-brief", {{opacity: 0, y: 20}}, {{opacity: 1, y: 0, duration: 0.8, ease: "power3.out"}}, 0.3);
  tl.fromTo("#s3-cursor", {{x: 760, y: 560, opacity: 0}}, {{x: 330, y: 90, opacity: 1, duration: 1.1, ease: "power3.inOut"}}, 1.0);
  tl.to("#s3-cursor", {{x: 520, y: 100, duration: 0.9, ease: "power3.inOut"}}, {local('s3','public') - 0.9:.2f});
  tl.to("#s3-cursor", {{x: 260, y: 330, duration: 0.8, ease: "power3.inOut"}}, {local('s3','message') + 0.5:.2f});
  tl.to("#s3-cursor", {{scale: 0.82, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.out"}}, {local('s3','message') + 1.35:.2f});
  tl.to("#s3-c0", {{borderColor: "rgba(120,170,140,.95)", duration: 0.2}}, {local('s3','message') + 1.4:.2f});
""")

# --- S4 plan: cards connect into a workflow --------------------------------
NODES = [("s4-n0", "Brief", 60, 40), ("s4-n1", "Scènes", 470, 40), ("s4-n2", "Texte", 470, 250), ("s4-n3", "Rythme", 470, 460)]
node_html = "".join(f'<div class="node" id="{i}" style="left:{x}px;top:{y}px">{t}</div>' for i, t, x, y in NODES)
scenes["s4"] = dict(keyword="Plan", kw_at=local("s4", wt("s4", "plan")), css="""
.node{position:absolute;width:360px;height:120px;border-radius:16px;background:#0f1b16;border:1px solid rgba(120,170,140,.45);
  font-family:'Playfair Display',serif;font-size:40px;line-height:120px;text-align:center;color:var(--paper);box-shadow:0 18px 30px rgba(0,0,0,.35)}
#s4-n0{border-color:rgba(236,226,205,.35)}
#s4-wires path{fill:none;stroke:#78AA8C;stroke-width:4;stroke-linecap:round;stroke-dasharray:100 120;stroke-dashoffset:110}
#s4-strip{position:absolute;left:60px;top:320px;width:360px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.fr{height:150px;border-radius:10px;background:linear-gradient(160deg,rgba(120,170,140,.25),rgba(236,226,205,.06));border:1px solid rgba(236,226,205,.14)}
#s4-beat{position:absolute;left:60px;top:500px;width:360px;height:60px;display:flex;align-items:flex-end;gap:8px}
#s4-beat i{flex:1;background:rgba(120,170,140,.7);border-radius:3px}
""", screen=f"""
<svg id="s4-wires" width="900" height="610" viewBox="0 0 900 610" style="position:absolute;left:0;top:0">
  <path id="s4-p1" pathLength="100" d="M420 100 C445 100 445 100 470 100"/>
  <path id="s4-p2" pathLength="100" d="M420 100 C445 100 440 310 470 310"/>
  <path id="s4-p3" pathLength="100" d="M420 100 C450 100 440 520 470 520"/>
</svg>
{node_html}
<div id="s4-strip"><div class="fr" id="s4-f0"></div><div class="fr" id="s4-f1"></div><div class="fr" id="s4-f2"></div></div>
<div id="s4-beat">{''.join(f'<i id="s4-b{i}" style="height:{[30,60,22,48,60,18,40,56,26][i]}px"></i>' for i in range(9))}</div>""", js=f"""
  tl.fromTo("#s4-n0", {{opacity: 0, scale: 0.94}}, {{opacity: 1, scale: 1, duration: 0.7, ease: "expo.out"}}, 0.3);
  tl.to("#s4-p1", {{strokeDashoffset: 0, duration: 0.6, ease: "power3.out", autoRound: false}}, {local('s4','scènes') - 0.3:.2f});
  tl.fromTo("#s4-n1", {{opacity: 0, x: 30}}, {{opacity: 1, x: 0, duration: 0.7, ease: "expo.out"}}, {local('s4','scènes'):.2f});
  tl.fromTo(["#s4-f0","#s4-f1","#s4-f2"], {{opacity: 0, y: 20}}, {{opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power3.out"}}, {local('s4','scènes') + 0.2:.2f});
  tl.to("#s4-p2", {{strokeDashoffset: 0, duration: 0.6, ease: "power3.out", autoRound: false}}, {local('s4','écrit') - 0.3:.2f});
  tl.fromTo("#s4-n2", {{opacity: 0, x: 30}}, {{opacity: 1, x: 0, duration: 0.7, ease: "expo.out"}}, {local('s4','écrit'):.2f});
  tl.to("#s4-p3", {{strokeDashoffset: 0, duration: 0.6, ease: "power3.out", autoRound: false}}, {local('s4','rythme') - 0.3:.2f});
  tl.fromTo("#s4-n3", {{opacity: 0, x: 30}}, {{opacity: 1, x: 0, duration: 0.7, ease: "expo.out"}}, {local('s4','rythme'):.2f});
  tl.fromTo("#s4-beat i", {{scaleY: 0, transformOrigin: "50% 100%"}}, {{scaleY: 1, duration: 0.5, stagger: 0.06, ease: "power3.out"}}, {local('s4','rythme') + 0.2:.2f});
""")

# --- S5 tools appear one by one --------------------------------------------
TOOLS = [("s5-t0", "Images", "images"), ("s5-t1", "Voix", "voix"), ("s5-t2", "Code", "code"), ("s5-t3", "Rendu", "rendu")]
pos = [(40, 40), (464, 40), (40, 330), (464, 330)]
tool_inner = {
    "s5-t0": '<svg viewBox="0 0 160 110" class="ic"><rect x="3" y="3" width="154" height="104" rx="10" fill="none" stroke="#ECE2CD" stroke-width="4"/><path d="M10 96 L60 46 L92 78 L112 58 L150 96Z" fill="#78AA8C"/><circle cx="118" cy="30" r="12" fill="#ECE2CD"/></svg>',
    "s5-t1": '<div class="wave">' + "".join(f'<i id="s5-v{i}" style="height:{h}px"></i>' for i, h in enumerate([20, 46, 70, 38, 84, 52, 28, 64, 40, 18, 56, 34])) + '</div>',
    "s5-t2": '<div class="code"><div id="s5-l0" style="width:70%"></div><div id="s5-l1" style="width:52%;margin-left:30px"></div><div id="s5-l2" style="width:62%;margin-left:30px"></div><div id="s5-l3" style="width:40%"></div></div>',
    "s5-t3": '<div class="rbar"><div id="s5-prog"></div></div><div class="rpct" id="s5-pct">rendu…</div>',
}
tool_html = "".join(f'<div class="tool" id="{tid}" style="left:{pos[i][0]}px;top:{pos[i][1]}px"><small>{name}</small>{tool_inner[tid]}</div>' for i, (tid, name, _) in enumerate(TOOLS))
s5_keys = ["images", "voix", "code", "rendu"]
scenes["s5"] = dict(keyword="Outils", kw_at=local("s5", wt("s5", "outils")), css="""
.tool{position:absolute;width:396px;height:270px;border-radius:18px;padding:24px 28px;background:#0f1b16;border:1px solid rgba(120,170,140,.4);box-shadow:0 18px 30px rgba(0,0,0,.35)}
.tool small{display:block;font-family:Inter;font-weight:700;font-size:24px;letter-spacing:2px;text-transform:uppercase;color:var(--green);margin-bottom:20px}
.ic{width:200px}
.wave{display:flex;align-items:center;gap:10px;height:150px}
.wave i{width:16px;border-radius:8px;background:#ECE2CD}
.code div{height:16px;border-radius:8px;background:rgba(236,226,205,.55);margin:16px 0;transform-origin:0 50%}
.code div:nth-child(2),.code div:nth-child(3){background:rgba(120,170,140,.8)}
.rbar{margin-top:46px;height:22px;border-radius:11px;background:rgba(236,226,205,.12);overflow:hidden}
#s5-prog{height:100%;width:100%;background:#78AA8C;transform-origin:0 50%}
.rpct{margin-top:22px;font-family:Inter;font-size:30px;color:rgba(236,226,205,.75)}
""", screen=tool_html, js="".join(
    f"""  tl.fromTo("#{tid}", {{opacity: 0, y: 40, scale: 0.94, filter: "blur(8px)"}}, {{opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out"}}, {local('s5', wt('s5', key)) - 0.1:.2f});
""" for (tid, _, _), key in zip(TOOLS, s5_keys)) + f"""
  tl.fromTo("#s5-v0,#s5-v1,#s5-v2,#s5-v3,#s5-v4,#s5-v5,#s5-v6,#s5-v7,#s5-v8,#s5-v9,#s5-v10,#s5-v11", {{scaleY: 0.25}}, {{scaleY: 1, duration: 0.35, stagger: {{each: 0.05, yoyo: true, repeat: 7}}, ease: "sine.inOut"}}, {local('s5','voix') + 0.2:.2f});
  tl.fromTo(["#s5-l0","#s5-l1","#s5-l2","#s5-l3"], {{scaleX: 0}}, {{scaleX: 1, duration: 0.5, stagger: 0.25, ease: "power3.out"}}, {local('s5','code') + 0.2:.2f});
  tl.fromTo("#s5-prog", {{scaleX: 0}}, {{scaleX: 1, duration: {max(1.2, 10 - local('s5','rendu') - 1.2):.2f}, ease: "power2.inOut"}}, {local('s5','rendu') + 0.2:.2f});
""")

# --- S6 timeline with errors corrected -------------------------------------
scenes["s6"] = dict(keyword="Vérification", kw_at=local("s6", wt("s6", "vérifie")), css="""
#s6-tl{position:absolute;left:40px;right:40px;top:70px;height:420px}
.trk{position:absolute;left:0;right:0;height:96px;border-radius:12px;background:rgba(236,226,205,.04)}
#s6-v{top:0}#s6-a{top:120px}#s6-c{top:240px}
.blk{position:absolute;top:10px;height:76px;border-radius:9px;background:rgba(120,170,140,.32);border:1px solid rgba(120,170,140,.6)}
.cap{position:absolute;top:22px;height:52px;border-radius:9px;background:rgba(236,226,205,.18)}
#s6-wave{position:absolute;left:14px;right:14px;top:18px;height:60px;display:flex;align-items:center;gap:5px}
#s6-wave i{flex:1;background:rgba(236,226,205,.5);border-radius:2px}
#s6-head{position:absolute;top:-16px;width:4px;height:372px;background:#ECE2CD;left:0}
.err{position:absolute;width:56px;height:56px;border-radius:50%;background:#B5553F;color:#fff;font-family:Inter;font-weight:900;font-size:34px;line-height:56px;text-align:center}
.ok{position:absolute;width:56px;height:56px;border-radius:50%;background:#78AA8C;color:#0b1410;font-family:Inter;font-weight:900;font-size:34px;line-height:56px;text-align:center}
#s6-l1,#s6-l2{position:absolute;font-family:Inter;font-size:26px;color:rgba(236,226,205,.85)}
#s6-stat{position:absolute;left:40px;top:470px;font-family:'Playfair Display',serif;font-size:44px;color:var(--paper)}
#s6-stat b{font-weight:400;color:var(--green)}
""", screen="""
<div id="s6-tl">
  <div class="trk" id="s6-v"><div class="blk" style="left:14px;width:220px"></div><div class="blk" id="s6-b2" style="left:250px;width:250px"></div><div class="blk" style="left:516px;width:290px"></div></div>
  <div class="trk" id="s6-a"><div id="s6-wave">""" + "".join(f'<i style="height:{h}px"></i>' for h in [12, 30, 44, 20, 52, 36, 16, 48, 28, 40, 22, 54, 30, 14, 46, 34, 24, 50, 18, 42, 26, 38, 12, 32]) + """</div></div>
  <div class="trk" id="s6-c"><div class="cap" style="left:14px;width:200px"></div><div class="cap" id="s6-cap2" style="left:300px;width:230px"></div><div class="cap" style="left:560px;width:240px"></div></div>
  <div id="s6-head"></div>
  <div class="err" id="s6-e1" style="left:222px;top:30px">!</div><div class="ok" id="s6-k1" style="left:222px;top:30px">✓</div>
  <div class="err" id="s6-e2" style="left:270px;top:262px">!</div><div class="ok" id="s6-k2" style="left:236px;top:262px">✓</div>
</div>
<div id="s6-stat"><span id="s6-s1">2 erreurs détectées</span> <b id="s6-s2">→ corrigées</b></div>""", js=f"""
  tl.fromTo("#s6-tl", {{opacity: 0, y: 24}}, {{opacity: 1, y: 0, duration: 0.8, ease: "power3.out"}}, 0.3);
  tl.fromTo("#s6-head", {{x: 0}}, {{x: 800, duration: 8.0, ease: "none"}}, 0.4);
  tl.set(["#s6-k1","#s6-k2","#s6-e1","#s6-e2","#s6-s1","#s6-s2"], {{opacity: 0}}, 0);
  tl.fromTo(["#s6-e1","#s6-e2"], {{opacity: 0, scale: 0.4}}, {{opacity: 1, scale: 1, duration: 0.5, stagger: 0.35, ease: "back.out(2)"}}, {local('s6','erreurs') - 0.1:.2f});
  tl.to("#s6-s1", {{opacity: 1, duration: 0.4}}, {local('s6','erreurs') + 0.3:.2f});
  tl.to("#s6-e1", {{opacity: 0, scale: 0.4, duration: 0.25}}, {local('s6','transitions'):.2f});
  tl.fromTo("#s6-k1", {{opacity: 0, scale: 0.4}}, {{opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)"}}, {local('s6','transitions') + 0.15:.2f});
  tl.to("#s6-b2", {{x: -12, duration: 0.5, ease: "power3.inOut"}}, {local('s6','transitions'):.2f});
  tl.to("#s6-cap2", {{x: -64, duration: 0.6, ease: "power3.inOut"}}, {local('s6','ajuste'):.2f});
  tl.to("#s6-e2", {{opacity: 0, scale: 0.4, duration: 0.25}}, {local('s6','ajuste'):.2f});
  tl.fromTo("#s6-k2", {{opacity: 0, scale: 0.4}}, {{opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)"}}, {local('s6','ajuste') + 0.2:.2f});
  tl.to("#s6-s2", {{opacity: 1, duration: 0.5}}, {local('s6','ajuste') + 0.4:.2f});
""")

# --- S7 final statement -----------------------------------------------------
scenes["s7"] = dict(keyword="Résultat", kw_at=local("s7", wt("s7", "résultat")), css="""
#s7-a{position:absolute;left:60px;right:60px;top:120px;font-family:Inter;font-size:40px;line-height:1.3;color:rgba(236,226,205,.6)}
#s7-b{position:absolute;left:60px;right:60px;top:250px;font-family:'Playfair Display',serif;font-size:64px;line-height:1.14;color:var(--paper)}
#s7-b b{font-weight:400;color:var(--green)}
#s7-b span{display:inline-block}
""", screen="""
<div id="s7-a">Un chatbot te donne une réponse.</div>
<div id="s7-b"><span id="s7-w0">Un agent IA transforme</span> <span id="s7-w1">une intention</span> <span id="s7-w2">en <b>résultat.</b></span></div>""", js=f"""
  tl.fromTo("#s7-a", {{opacity: 0, y: 20}}, {{opacity: 1, y: 0, duration: 0.8, ease: "power3.out"}}, {local('s7','chatbot') - 0.2:.2f});
  tl.fromTo("#s7-w0", {{opacity: 0, y: 30, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "expo.out"}}, {local('s7','agent') - 0.2:.2f});
  tl.fromTo("#s7-w1", {{opacity: 0, y: 30, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "expo.out"}}, {local('s7','intention') - 0.1:.2f});
  tl.fromTo("#s7-w2", {{opacity: 0, y: 30, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "expo.out"}}, {local('s7','résultat') - 0.2:.2f});
  tl.to("#s7-dim", {{opacity: 0.35, duration: 2.0, ease: "power2.inOut"}}, 7.4);
""")

# ---------------------------------------------------------------------------
# 3. Write scene files
# ---------------------------------------------------------------------------
os.makedirs("compositions", exist_ok=True)
for i, (sid, a, b, kw, _) in enumerate(SCENES):
    sc = scenes[sid]
    slot = (b - a) + (XF if i < len(SCENES) - 1 else 0)
    with open(f"compositions/{sid}.html", "w") as f:
        f.write(scene_file(sid, slot, sc["keyword"], sc["screen"], STUDIO_CSS + sc["css"], sc["js"], sc["kw_at"], first=(i == 0)))

# captions: two sub-compositions (0-30 s and 30-60 s) so each timeline stays small
CAP_PARTS = [(f"cap-{sc[0]}", float(sc[1]), float(sc[2])) for sc in SCENES]
for cid, c0, c1 in CAP_PARTS:
    cap_items, cap_js = [], []
    for gi, g in enumerate(groups):
        if not (c0 <= g[0]["start"] < c1):
            continue
        s = max(0.15, g[0]["start"] - 0.08)
        e = g[-1]["end"] + 0.25
        if gi + 1 < len(groups):
            e = min(e, groups[gi + 1][0]["start"] - 0.1)
        e = min(max(e, s + 0.6), c1)
        ls, le = s - c0, e - c0
        spans = " ".join(f'<span id="cw{w["id"][1:]}">{w["text"]}</span>' for w in g)
        cap_items.append(f'    <div class="grp" id="cg{gi}"><p id="cgt{gi}">{spans}</p></div>')
        cap_js.append(f'  tl.set("#cg{gi}", {{opacity: 1, visibility: "visible"}}, {ls:.2f});')
        cap_js.append(f'  tl.fromTo("#cgt{gi}", {{opacity: 0, y: 10}}, {{opacity: 1, y: 0, duration: 0.25, ease: "power3.out"}}, {ls:.2f});')
        cap_js.append(f'  tl.to("#cgt{gi}", {{opacity: 0, duration: 0.12, ease: "power2.in"}}, {le - 0.12:.2f});')
        cap_js.append(f'  tl.set("#cg{gi}", {{opacity: 0, visibility: "hidden"}}, {le:.2f});')
        for w in g:
            ws = w["start"] - c0
            cap_js.append(f'  tl.fromTo("#cw{w["id"][1:]}", {{color: "#ECE2CD"}}, {{color: "#9CC8AC", duration: 0.12}}, {ws:.2f});')
            rs = min(w["end"] - c0, le - 0.3)
            if rs > ws + 0.12:
                cap_js.append(f'  tl.to("#cw{w["id"][1:]}", {{color: "#ECE2CD", duration: 0.15}}, {rs:.2f});')
    with open(f"compositions/{cid}.html", "w") as f:
        f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0}}
    .grp{{position:absolute;left:120px;width:660px;top:1116px;height:128px;display:flex;align-items:center;justify-content:center;overflow:visible;opacity:0;visibility:hidden}}
    .grp p{{max-width:640px;text-align:center;font-family:Inter,sans-serif;font-weight:700;font-size:40px;line-height:1.25;color:#ECE2CD;
      padding:10px 22px;border-radius:14px;background:rgba(6,10,8,.42)}}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="{W}" data-height="{H}">
{chr(10).join(cap_items)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(cap_js)}
  window.__timelines["{cid}"] = tl;
  </script>
</template>
""")
for old in ("captions.html", "captions-a.html", "captions-b.html"):
    if os.path.exists("compositions/" + old):
        os.remove("compositions/" + old)

# grain overlay composition (deterministic: stepped offsets)
with open("compositions/grain.html", "w") as f:
    f.write(f"""<template>
  <style>
    #root{{position:absolute;inset:0;pointer-events:none}}
    #grain-tex{{position:absolute;inset:0;background-image:url(assets/grain.png);background-size:256px 256px;opacity:.07;mix-blend-mode:screen}}
    #grain-vig{{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 42%,transparent 55%,rgba(0,0,0,.55) 100%)}}
  </style>
  <div id="root" data-composition-id="grain" data-width="{W}" data-height="{H}" data-layout-ignore>
    <div id="grain-tex"></div><div id="grain-vig"></div>
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
  tl.fromTo("#grain-tex", {{backgroundPosition: "0px 0px"}}, {{backgroundPosition: "{int(DUR*12)*97}px {int(DUR*12)*61}px", duration: {DUR}, ease: "steps({int(DUR * 12)})"}}, 0);
  window.__timelines["grain"] = tl;
  </script>
</template>
""")

# ---------------------------------------------------------------------------
# 4. Root composition
# ---------------------------------------------------------------------------
hosts = []
for i, (sid, a, b, _, _) in enumerate(SCENES):
    slot = (b - a) + (XF if i < len(SCENES) - 1 else 0)
    hosts.append(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{a}" data-duration="{slot:.1f}" '
                 f'data-track-index="{1 + (i % 2)}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:{10 + i}"></div>')

clicks = []
def click(t, n):
    clicks.append((t, n))
# typing ticks in the hook (once per word of the line on screen), real cursor clicks elsewhere
s3a = 13
click(s3a + local('s3', 'message') + 1.38, "click_a")
for k, key in enumerate(s5_keys):
    click(31 + local('s5', wt('s5', key)) - 0.05, "click_b" if k % 2 else "click_a")
click(41 + local('s6', 'transitions') + 0.15, "click_a")
click(41 + local('s6', 'ajuste') + 0.2, "click_b")
audio_tags = []
for k, (t, n) in enumerate(clicks):
    audio_tags.append(f'      <audio id="sfx{k}" class="clip" src="assets/audio/{n}.wav" data-start="{t:.2f}" data-duration="0.25" data-track-index="6" data-volume="0.5"></audio>')

CAP_HOSTS = "\n".join(f'      <div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{c0:g}" data-duration="{c1 - c0:g}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:50"></div>' for cid, c0, c1 in CAP_PARTS)
index = f"""<!doctype html>
<html lang="fr" data-composition-variables='[]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      :root {{ --paper: #ECE2CD; --green: #78AA8C; --ground: #070b09; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: var(--ground); }}
      #main {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; --paper: #ECE2CD; --green: #78AA8C; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{DUR:.0f}" data-width="{W}" data-height="{H}">
{chr(10).join(hosts)}
      <div id="grain" data-composition-id="grain" data-composition-src="compositions/grain.html" data-start="0" data-duration="{DUR:.0f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:40"></div>
{CAP_HOSTS}
      <audio id="voiceover" class="clip" src="assets/audio/voiceover.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="5" data-volume="1"></audio>
      <audio id="ambience" class="clip" src="assets/audio/ambience.wav" data-start="0" data-duration="{DUR:.0f}" data-track-index="7" data-volume="0.6"></audio>
{chr(10).join(audio_tags)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
with open("index.html", "w") as f:
    f.write(index)

# ---------------------------------------------------------------------------
# 5. Timing plan + audio beds (room tone, clicks, silent voice placeholder)
# ---------------------------------------------------------------------------
json.dump({"note": "Estimated timing for the placeholder voice-over. Replace with real word timestamps after recording (see README).",
           "scenes": [{"id": s[0], "start": s[1], "end": s[2], "keyword": s[3], "text": " ".join(s[4])} for s in SCENES],
           "words": WORDS}, open("voiceover-timing.json", "w"), ensure_ascii=False, indent=1)

SR = 48000
rng = np.random.default_rng(3)


def wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


n = int(SR * DUR)
# room tone: brown noise, low-passed, slow swell; fades in/out
b = np.cumsum(rng.standard_normal(n)); b -= np.convolve(b, np.ones(4800) / 4800, "same")
b = np.convolve(b, np.ones(60) / 60, "same"); b /= np.abs(b).max()
t = np.arange(n) / SR
amb = b * (0.85 + 0.15 * np.sin(2 * np.pi * t / 17)) * np.minimum(1, t / 2) * np.minimum(1, (DUR - t) / 2.5) * 0.12
wav("assets/audio/ambience.wav", amb)


def mk_click(seed, f):
    r = np.random.default_rng(seed)
    m = int(SR * 0.25); tt = np.arange(m) / SR
    s = r.standard_normal(m) * np.exp(-tt / 0.004)
    s = np.convolve(s, np.ones(f) / f, "same")
    s += 0.4 * r.standard_normal(m) * np.exp(-(tt - 0.035).clip(0) / 0.003) * (tt > 0.035)
    return s / np.abs(s).max() * 0.5


wav("assets/audio/click_a.wav", mk_click(11, 6))
wav("assets/audio/click_b.wav", mk_click(12, 9))
wav("assets/audio/voiceover.wav", np.zeros(n))  # placeholder: replace with the recorded French voice-over

# grain texture (static, seeded)
from PIL import Image
g = (rng.random((256, 256)) * 255).astype(np.uint8)
Image.fromarray(g, "L").save("assets/grain.png")

print("scenes", [s[0] for s in SCENES], "caption groups", len(groups), "clicks", len(clicks))
