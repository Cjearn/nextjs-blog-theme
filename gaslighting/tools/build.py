#!/usr/bin/env python3
"""Builds the Gaslighting episode in two formats from one source.

  python3 tools/build.py        -> writes compositions/ + index.html (1920x1080)
                                   and ../gaslighting-vertical/ (1080x1920)

Each scene has common CSS, a landscape block (H) and a vertical block (V).
In the scripts, __V__ becomes true or false.
"""
import os, shutil, json

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VERT = os.path.join(os.path.dirname(ROOT), 'gaslighting-vertical')

RED = '#d11a27'

# deterministic 4-frame glitch: offset, skew and a red/white channel split
GLITCH = """
      function glitch(sel, t, k = 1) {
        const f = 1 / 30, xs = [-16, 11, -6, 0], sk = [10, -7, 3, 0];
        xs.forEach((x, i) => tl.set(sel, {
          x: x * k, skewX: sk[i] * k,
          textShadow: i < 3 ? `${8 * k}px 0 rgba(209,26,39,.95), ${-7 * k}px 0 rgba(242,240,238,.35)` : 'none',
        }, t + i * f));
      }
      function slices(sel, t) {
        const f = 1 / 30;
        const g = [[-40, 'inset(0 0 55% 0)'], [36, 'inset(40% 0 0 0)'], [-22, 'inset(20% 0 30% 0)'], [60, 'inset(0 0 70% 0)'], [-80, 'inset(60% 0 0 0)']];
        g.forEach(([x, c], i) => tl.set(sel, { x, clipPath: c }, t + i * f));
        tl.set(sel, { opacity: 0 }, t + g.length * f);
      }
      function words(sel, times) {
        document.querySelectorAll(sel).forEach((w, i) => tl.fromTo(w, { opacity: 0, filter: 'blur(10px)', y: 14 },
          { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.18, ease: 'power4.out' }, times[i]));
      }
"""

BASE = """
    #root { position: absolute; inset: 0; overflow: hidden; background: #07070a; color: #f2f0ee; font-family: 'Inter', sans-serif; }
    .w { display: inline-block; }
    .red { color: #d11a27; }
    .tag { display: inline-block; background: #d11a27; color: #fff; font: 400 76px/1 'League Gothic', sans-serif;
      text-transform: uppercase; letter-spacing: 0.01em; padding: 14px 26px 10px; transform-origin: 0 50%; }
    .plate { position: absolute; overflow: hidden; }
    .plate img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
"""


def W(text, red_from=None):
    """Split a line into word spans; words at index >= red_from are red."""
    out = []
    for i, w in enumerate(text.split(' ')):
        cls = 'w red' if red_from is not None and i >= red_from else 'w'
        out.append(f'<span class="{cls}">{w}</span>')
    return ' '.join(out)


SCENES = []

# ---------------------------------------------------------------- 1. hook + title
SCENES.append(dict(id='s1-hook', start=0, dur=6.4, css=BASE + """
    #h-plate img { object-position: 50% 18%; }
    #h-text .ln { font: 900 96px/1.08 'Inter', sans-serif; letter-spacing: -0.04em; }
    #h-title-wrap { position: absolute; left: 0; width: 100%; text-align: center; }
    #h-title { position: relative; display: inline-block; font: 400 270px/0.9 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }
    #h-title .lm { display: inline-block; overflow: hidden; vertical-align: top; }
    #h-title .lt { display: inline-block; }
    #h-ghost { position: absolute; left: 0; top: 0; color: #d11a27; opacity: 0; }
    #h-sub { margin-top: 24px; font: 700 50px/1.2 'Inter', sans-serif; letter-spacing: -0.02em; }
    #h-sub .red { font-weight: 900; }
    #h-rule { width: 280px; height: 6px; background: #d11a27; margin: 26px auto 0; transform-origin: 50% 50%; }
""", H="""
    #h-plate { left: 820px; top: 0; width: 1100px; height: 1080px;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 320px); mask-image: linear-gradient(90deg, transparent 0, #000 320px); }
    #h-text { position: absolute; left: 120px; top: 360px; width: 1000px; }
    #h-title-wrap { top: 330px; }
""", V="""
    #h-plate { left: 0; top: 0; width: 1080px; height: 1060px;
      -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 96%); mask-image: linear-gradient(180deg, #000 55%, transparent 96%); }
    #h-text { position: absolute; left: 120px; top: 950px; width: 760px; }
    #h-text .ln { font-size: 80px; }
    #h-title-wrap { top: 560px; }
    #h-title { font-size: 160px; }
    #h-sub { font-size: 44px; padding: 0 160px; }
""", html=f"""
    <div id="h-all">
      <div class="plate" id="h-plate" data-layout-allow-overflow><img id="h-img" src="assets/img/ref-woman.jpg" alt="Femme désorientée, image de référence" /></div>
      <div id="h-text">
        <div class="ln" id="h-l1">{W('Et si le problème…')}</div>
        <div class="ln" id="h-l2">{W("ce n'était pas")}</div>
        <div class="ln" id="h-l3">{W('ta mémoire ?', 1)}</div>
      </div>
    </div>
    <div id="h-title-wrap">
      <div id="h-title" data-layout-allow-overflow>{''.join(f'<span class="lm"><span class="lt">{c}</span></span>' for c in 'GASLIGHTING')}<div id="h-ghost" aria-hidden="true" data-layout-ignore>GASLIGHTING</div></div>
      <div id="h-sub">{W("L'art de te faire")} <span class="w red">douter</span> {W('de ta propre réalité.')}</div>
      <div id="h-rule"></div>
    </div>
""", js="""
      tl.fromTo('#h-plate', { opacity: 0 }, { opacity: 0.9, duration: 1.0, ease: 'none' }, 0);
      tl.fromTo('#h-img', { scale: 1.18 }, { scale: 1.04, duration: 6.4, ease: 'power1.out' }, 0);
      words('#h-l1 .w', [0.45, 0.6, 0.72, 0.85]);
      words('#h-l2 .w', [1.55, 1.75, 1.95]);
      words('#h-l3 .w', [2.15, 2.35, 2.55]);
      glitch('#h-l3', 2.75, 0.8);
      glitch('#h-text', 3.1, 1.2);
      slices('#h-all', 3.2);
      // title: letters rise out of their masks, a red ghost splits off
      tl.fromTo('#h-title-wrap', { opacity: 0 }, { opacity: 1, duration: 0.02, ease: 'none' }, 3.28);
      tl.fromTo('#h-title .lt', { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: 'expo.out', stagger: 0.035 }, 3.3);
      tl.fromTo('#h-title', { scale: 1.12 }, { scale: 1.0, duration: 3.1, ease: 'power2.out' }, 3.3);
      [[3.8, 14, 0.8], [3.84, -9, 0.6], [3.88, 0, 0], [5.0, -12, 0.7], [5.04, 6, 0.5], [5.08, 0, 0]].forEach(([t, x, o]) => tl.set('#h-ghost', { x, opacity: o }, t));
      words('#h-sub .w', [3.5, 3.58, 3.66, 3.74, 3.82, 3.9, 3.98, 4.06, 4.14]);
      tl.fromTo('#h-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'expo.out' }, 3.9);
      glitch('#h-title-wrap', 6.05, 1.3);
      tl.to('#h-title-wrap', { opacity: 0, duration: 0.15, ease: 'none' }, 6.2);
"""))

# ---------------------------------------------------------------- 2. definition
SHARDS = [(-0.10, 0.10, 70, 12), (0.20, 0.04, 54, -20), (0.78, 0.08, 64, 30), (0.88, 0.40, 46, -12), (0.08, 0.52, 40, 24), (0.62, 0.02, 38, -34), (0.40, 0.70, 30, 8)]
shards_html = ''.join(
    f'<svg class="shard" id="d-sh{i}" style="left:{x*100:.0f}%;top:{y*100:.0f}%;width:{s}px;height:{s}px" viewBox="0 0 10 10"><polygon points="0,0 10,3 6,10" /></svg>'
    for i, (x, y, s, r) in enumerate(SHARDS))
SCENES.append(dict(id='s2-def', start=6.4, dur=8.6, css=BASE + """
    #d-plate img { object-position: 50% 30%; }
    #d-cracks { position: absolute; inset: 0; width: 100%; height: 100%; }
    #d-cracks path { fill: none; stroke: #ff4a55; stroke-width: 3px; vector-effect: non-scaling-stroke; filter: drop-shadow(0 0 6px rgba(209,26,39,.9)); }
    .shard { position: absolute; }
    .shard polygon { fill: rgba(242,240,238,.10); stroke: rgba(255,120,128,.55); stroke-width: .35; }
    #d-flash { position: absolute; inset: 0; background: #d11a27; opacity: 0; mix-blend-mode: screen; }
    .d-big { font: 900 70px/1.08 'Inter', sans-serif; letter-spacing: -0.035em; }
    #d-l3 { color: #d11a27; }
    #d-sub { margin-top: 40px; }
    .d-small { font: 500 44px/1.25 'Inter', sans-serif; color: #c9c4bf; letter-spacing: -0.01em; }
    #d-tagwrap { margin-bottom: 34px; }
""", H="""
    #d-plate { left: 980px; top: 0; width: 940px; height: 1080px;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 260px); mask-image: linear-gradient(90deg, transparent 0, #000 260px); }
    #d-text { position: absolute; left: 120px; top: 230px; width: 1000px; }
""", V="""
    #d-plate { left: 0; top: 0; width: 1080px; height: 960px;
      -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 96%); mask-image: linear-gradient(180deg, #000 55%, transparent 96%); }
    #d-text { position: absolute; left: 120px; top: 790px; width: 760px; }
    #d-tagwrap { margin-bottom: 22px; }
    .tag { font-size: 64px; }
    .d-big { font-size: 50px; }
    #d-sub { margin-top: 24px; }
    .d-small { font-size: 38px; }
""", html=f"""
    <div id="d-all">
      <div class="plate" id="d-plate" data-layout-allow-overflow>
        <img id="d-img" src="assets/img/ref-head.jpg" alt="Profil, cerveau fissuré, image de référence" />
        <svg id="d-cracks" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M55 28 L49 36 L52 41 L44 50 L46 57" />
          <path d="M55 28 L62 34 L60 40 L68 47" />
          <path d="M55 28 L57 20 L52 14 L55 7" />
          <path d="M49 36 L40 34 L35 39" />
        </svg>
        <div id="d-flash"></div>
      </div>
      <div id="d-shards" data-layout-ignore>{shards_html}</div>
      <div id="d-text">
        <div id="d-tagwrap"><span class="tag" id="d-tag">Le gaslighting</span></div>
        <div class="d-big" id="d-l1">{W("C'est manipuler quelqu'un")}</div>
        <div class="d-big" id="d-l2">{W("pour qu'il doute")}</div>
        <div class="d-big" id="d-l3">{W('de sa propre perception.')}</div>
        <div id="d-sub">
          <div class="d-small" id="d-s1">{W('Une violence psychologique')}</div>
          <div class="d-small" id="d-s2">{W('lente, et très subtile.', 2)}</div>
        </div>
      </div>
    </div>
""", js=f"""
      const SH = {json.dumps(SHARDS)};
      tl.fromTo('#d-plate', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.6, ease: 'none' }}, 0);
      tl.fromTo('#d-img', {{ scale: 1.0 }}, {{ scale: 1.12, duration: 8.6, ease: 'none' }}, 0);
      tl.fromTo('#d-tag', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.45, ease: 'expo.out' }}, 0.05);
      words('#d-l1 .w', [0.1, 0.4, 0.95]);
      words('#d-l2 .w', [1.5, 1.7, 1.95]);
      words('#d-l3 .w', [2.6, 2.8, 3.0, 3.35]);
      // the brain cracks on "doute": lines draw, a red flash, the plate jolts
      document.querySelectorAll('#d-cracks path').forEach((p, i) => {{
        tl.fromTo(p, {{ strokeDasharray: 60, strokeDashoffset: 60 }}, {{ strokeDashoffset: 0, duration: 0.35, ease: 'power3.out' }}, 2.0 + i * 0.05);
      }});
      [[2.0, 0.55], [2.07, 0.15], [2.13, 0.35]].forEach(([t, o]) => tl.set('#d-flash', {{ opacity: o }}, t));
      tl.to('#d-flash', {{ opacity: 0, duration: 0.4, ease: 'power2.out' }}, 2.2);
      [[2.0, -18], [2.04, 12], [2.08, -6], [2.12, 0]].forEach(([t, x]) => tl.set('#d-plate', {{ x }}, t));
      // floating glass shards turn in 3D
      SH.forEach(([x, y, s, r], i) => {{
        tl.fromTo('#d-sh' + i, {{ opacity: 0, rotation: r, rotationX: 0, rotationY: 0, x: 0, y: 0, transformPerspective: 700 }},
          {{ opacity: 0.9, rotation: r + 40, rotationX: 160 + i * 20, rotationY: 90 - i * 15, x: (i % 2 ? 1 : -1) * (40 + i * 6), y: -60 - i * 8, duration: 6.6, ease: 'none' }}, 2.0);
      }});
      words('#d-s1 .w', [4.7, 4.85, 5.1]);
      words('#d-s2 .w', [6.3, 6.6, 6.75, 6.95]);
      // exit: the camera dives into the head
      tl.to('#d-text', {{ opacity: 0, filter: 'blur(10px)', duration: 0.3, ease: 'power3.in' }}, 8.05);
      tl.to('#d-plate', {{ scale: 1.7, filter: 'blur(14px)', opacity: 0, duration: 0.5, ease: 'power3.in' }}, 8.1);
      tl.to('#d-shards', {{ opacity: 0, duration: 0.3 }}, 8.1);
"""))

# ---------------------------------------------------------------- 3a. origin timeline
SCENES.append(dict(id='s3-origin', start=15.0, dur=6.4, css=BASE + """
    #o-head { font: 500 32px/1 'JetBrains Mono', monospace; color: #e0303c; letter-spacing: 0.08em; text-transform: uppercase; }
    #o-line { position: absolute; background: linear-gradient(90deg, #d11a27, rgba(209,26,39,.25)); }
    .o-node { position: absolute; }
    .o-dot { width: 26px; height: 26px; border-radius: 50%; background: #d11a27; box-shadow: 0 0 24px rgba(209,26,39,.9); margin-bottom: 18px; }
    .o-year { font: 400 190px/0.85 'League Gothic', sans-serif; }
    .o-lab { font: 700 42px/1.2 'Inter', sans-serif; letter-spacing: -0.02em; margin-top: 14px; }
    .o-lab .g { display: block; color: #a9a49f; font-weight: 500; font-size: 34px; margin-top: 6px; }
    #o-poster-wrap { position: absolute; }
    #o-poster { width: 100%; height: 100%; object-fit: cover; box-shadow: 0 40px 90px rgba(0,0,0,.8); }
""", H="""
    #o-head { position: absolute; left: 160px; top: 150px; }
    #o-line { left: 160px; top: 612px; width: 1100px; height: 4px; transform-origin: 0 50%; }
    #o-n1 { left: 150px; top: 300px; width: 560px; }
    #o-n2 { left: 760px; top: 300px; width: 560px; }
    .o-node .o-dot { position: absolute; top: 300px; }
    .o-node .o-lab { position: absolute; top: 352px; width: 520px; }
    #o-poster-wrap { left: 1380px; top: 150px; width: 430px; height: 650px; }
""", V="""
    #o-head { position: absolute; left: 130px; top: 300px; }
    #o-line { left: 130px; top: 390px; width: 4px; height: 760px; transform-origin: 50% 0; background: linear-gradient(180deg, #d11a27, rgba(209,26,39,.25)); }
    #o-n1 { left: 119px; top: 390px; width: 480px; }
    #o-n2 { left: 119px; top: 800px; width: 760px; }
    .o-node .o-dot { position: absolute; left: 0; top: 0; }
    .o-node .o-year, .o-node .o-lab { margin-left: 56px; }
    .o-year { font-size: 150px; }
    .o-lab { font-size: 40px; }
    .o-lab .g { font-size: 30px; }
    #o-poster-wrap { left: 620px; top: 390px; width: 260px; height: 393px; }
""", html=f"""
    <div id="o-all">
      <div id="o-head">D'où vient le mot ?</div>
      <div id="o-line"></div>
      <div class="o-node" id="o-n1"><div class="o-dot"></div><div class="o-year">1938</div>
        <div class="o-lab"><i>Gas Light</i><span class="g">pièce de théâtre, Patrick Hamilton</span></div></div>
      <div class="o-node" id="o-n2"><div class="o-dot"></div><div class="o-year red">1944</div>
        <div class="o-lab"><i>Gaslight</i><span class="g">adaptation au cinéma (MGM)</span></div></div>
      <div id="o-poster-wrap"><img id="o-poster" src="assets/img/gaslight-poster.jpg" alt="Affiche du film Gaslight, 1944" /></div>
    </div>
""", js="""
      const V = __V__;
      tl.fromTo('#o-head', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, ease: 'expo.out' }, 0.05);
      tl.fromTo('#o-line', V ? { scaleY: 0 } : { scaleX: 0 }, V ? { scaleY: 1, duration: 3.2, ease: 'power2.inOut' } : { scaleX: 1, duration: 3.2, ease: 'power2.inOut' }, 0.6);
      [['#o-n1', 1.6], ['#o-n2', 4.2]].forEach(([n, t]) => {
        tl.fromTo(n + ' .o-dot', { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, t);
        tl.fromTo(n + ' .o-year', { opacity: 0, yPercent: 40, filter: 'blur(12px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' }, t + 0.05);
        tl.fromTo(n + ' .o-lab', { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, t + 0.35);
      });
      // the poster swings in, turning in 3D
      tl.fromTo('#o-poster-wrap', { opacity: 0, rotationY: -55, x: 160, transformPerspective: 1200 },
        { opacity: 1, rotationY: -12, x: 0, duration: 0.9, ease: 'expo.out' }, 4.5);
      tl.to('#o-poster-wrap', { rotationY: 6, y: -20, duration: 1.0, ease: 'none' }, 5.4);
      // whip out
      tl.to('#o-all', { x: -260, filter: 'blur(16px)', opacity: 0, duration: 0.3, ease: 'power3.in' }, 6.1);
"""))

# ---------------------------------------------------------------- 3b. the gas lamps
SCENES.append(dict(id='s3-lamp', start=21.4, dur=5.6, css=BASE + """
    #l-wrap { position: absolute; inset: 0; overflow: hidden; }
    #l-lamp { position: absolute; }
    #l-dim { position: absolute; inset: 0; background: #000; opacity: 0; }
    #l-shade { position: absolute; inset: 0; }
    .l-ln { font: 800 64px/1.15 'Inter', sans-serif; letter-spacing: -0.03em; }
    #l-quote-wrap { position: absolute; left: 0; width: 100%; text-align: center; }
    #l-quote { display: inline-block; font: 400 200px/0.95 'League Gothic', sans-serif; text-transform: uppercase; }
    .q { color: #a9a49f; }
""", H="""
    #l-lamp { left: 0; top: 0; width: 1920px; height: 2556px; }
    #l-shade { background: linear-gradient(180deg, rgba(7,7,10,.92) 0%, rgba(7,7,10,.45) 40%, rgba(7,7,10,.2) 70%, rgba(7,7,10,.85) 100%); }
    #l-text { position: absolute; left: 120px; top: 140px; width: 1700px; }
    #l-quote-wrap { top: 640px; }
""", V="""
    #l-lamp { left: -540px; top: 0; width: 2160px; height: 2876px; }
    #l-shade { background: linear-gradient(180deg, rgba(7,7,10,.92) 0%, rgba(7,7,10,.6) 35%, rgba(7,7,10,.25) 55%, rgba(7,7,10,.88) 100%); }
    #l-text { position: absolute; left: 120px; top: 300px; width: 760px; }
    .l-ln { font-size: 56px; }
    #l-quote-wrap { top: 980px; left: 120px; width: 760px; }
    #l-quote { font-size: 94px; }
""", html=f"""
    <div id="l-wrap" data-layout-allow-overflow>
      <img id="l-lamp" src="assets/img/lamp-mantles.jpg" alt="Manchons de lampe à gaz allumés" />
      <div id="l-dim"></div>
    </div>
    <div id="l-shade"></div>
    <div id="l-text">
      <div class="l-ln" id="l-a">{W('Un mari fait baisser les lampes à gaz…')}</div>
      <div class="l-ln" id="l-b">{W("puis jure à sa femme qu'elle imagine tout.", 5)}</div>
    </div>
    <div id="l-quote-wrap"><div id="l-quote"><span class="q">«&nbsp;</span>Tu imagines tout.<span class="q">&nbsp;»</span></div></div>
""", js="""
      const V = __V__;
      const ly = V ? -1180 : -1430;
      tl.fromTo('#l-lamp', { y: ly, opacity: 0 }, { y: ly, opacity: 1, duration: 0.5, ease: 'none' }, 0);
      tl.fromTo('#l-wrap', { scale: 1.0 }, { scale: 1.12, duration: 5.6, ease: 'none' }, 0);
      words('#l-a .w', [0.2, 0.35, 0.5, 0.75, 1.1, 1.3, 1.5, 1.65]);
      words('#l-b .w', [2.4, 2.6, 2.75, 2.85, 3.0, 3.3, 3.5, 3.7]);
      // the lamps dim, with a flicker, on "baisser"
      [[1.0, 0.35], [1.1, 0.1], [1.2, 0.5], [1.3, 0.25]].forEach(([t, v]) => tl.set('#l-dim', { opacity: v }, t));
      tl.to('#l-dim', { opacity: 0.66, duration: 0.8, ease: 'power2.inOut' }, 1.35);
      tl.fromTo('#l-quote', { opacity: 0, scale: 1.25, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' }, 3.0);
      glitch('#l-quote', 3.6, 1.2);
      glitch('#l-quote', 4.6, 0.8);
      tl.to('#l-dim', { opacity: 1, duration: 0.3, ease: 'power3.in' }, 5.25);
      tl.to(['#l-text', '#l-quote-wrap', '#l-shade'], { opacity: 0, duration: 0.25, ease: 'power3.in' }, 5.3);
"""))

# ---------------------------------------------------------------- 4. today: the phrases
BUBBLES = ["Je n'ai jamais dit ça.", 'Tu es trop sensible.', "C'est toi qui as un problème."]
SCENES.append(dict(id='s4-phrases', start=27.0, dur=9.0, css=BASE + """
    #p-bg { inset: 0; }
    #p-bg img { filter: blur(14px) brightness(.5); }
    #p-head { position: absolute; left: 0; width: 100%; text-align: center; font: 900 84px/1.1 'Inter', sans-serif; letter-spacing: -0.04em; }
    #p-head .g { color: #a9a49f; font-weight: 500; }
    .bub { position: absolute; background: rgba(23,23,28,.92); border: 1px solid rgba(255,255,255,.08); border-left: 8px solid #d11a27;
      border-radius: 10px 28px 28px 28px; padding: 26px 40px 24px 36px; box-shadow: 0 30px 80px rgba(0,0,0,.6); }
    .bub .msg { font: 700 60px/1.15 'Inter', sans-serif; letter-spacing: -0.025em; }
    .bub .meta { font: 500 28px/1 'JetBrains Mono', monospace; color: #8e8a86; margin-top: 14px; }
    .dots { position: absolute; display: flex; gap: 12px; padding: 22px 28px; background: rgba(23,23,28,.92); border-radius: 28px; }
    .dots i { display: block; width: 16px; height: 16px; border-radius: 50%; background: #a9a49f; }
""", H="""
    #p-head { top: 120px; }
    #b0, #d0 { left: 420px; top: 330px; }
    #b1, #d1 { left: 560px; top: 540px; }
    #b2, #d2 { left: 700px; top: 750px; }
""", V="""
    #p-head { top: 300px; font-size: 62px; padding: 0 190px; }
    #b0, #d0 { left: 120px; top: 560px; }
    #b1, #d1 { left: 128px; top: 780px; }
    #b2, #d2 { left: 120px; top: 1000px; }
    .bub { max-width: 760px; padding: 22px 30px 20px 30px; }
    .bub .msg { font-size: 46px; }
""", html=f"""
    <div class="plate" id="p-bg" data-layout-allow-overflow><img id="p-img" src="assets/img/ref-puppet.jpg" alt="" /></div>
    <div id="p-all">
      <div id="p-head"><span class="w g">Aujourd'hui,</span> {W('ça ressemble à ça.')}</div>
      {''.join(f'<div class="dots" id="d{i}"><i></i><i></i><i></i></div><div class="bub" id="b{i}"><div class="msg">{t}</div><div class="meta">Message reçu · 23:4{i + 1}</div></div>' for i, t in enumerate(BUBBLES))}
    </div>
""", js="""
      tl.fromTo('#p-bg', { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0);
      tl.fromTo('#p-img', { scale: 1.1 }, { scale: 1.25, duration: 9, ease: 'none' }, 0);
      words('#p-head .w', [0.1, 0.9, 1.1, 1.25, 1.4]);
      const T = [3.0, 4.9, 6.7];
      T.forEach((t, i) => {
        // typing dots, then the message lands with a glitch
        tl.fromTo('#d' + i, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.15, ease: 'back.out(2)' }, t - 0.4);
        tl.fromTo('#d' + i + ' i', { y: 0 }, { y: -8, duration: 0.12, ease: 'sine.inOut', stagger: 0.06, yoyo: true, repeat: 1 }, t - 0.3);
        tl.set('#d' + i, { opacity: 0 }, t);
        tl.fromTo('#b' + i, { opacity: 0, scale: 0.85, y: 30, transformOrigin: '0% 0%' }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'expo.out' }, t);
        glitch('#b' + i + ' .msg', t + 0.05, 0.9);
      });
      // older messages sink back as new ones arrive
      tl.to('#b0', { opacity: 0.55, filter: 'blur(2px)', duration: 0.4 }, 4.9);
      tl.to(['#b0', '#b1'], { opacity: 0.55, filter: 'blur(2px)', duration: 0.4 }, 6.7);
      glitch('#b2 .msg', 7.9, 1.2);
      slices('#p-all', 8.7);
      tl.to('#p-bg', { opacity: 0, duration: 0.15 }, 8.8);
"""))

# ---------------------------------------------------------------- 5. how it works
ITEMS = ['On remet en cause|tes souvenirs.', 'On minimise|tes émotions.', 'On retourne la situation|contre toi.']
CHECK = '<svg class="chk" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" /><path d="M17 31 L26 40 L44 20" /></svg>'
SCENES.append(dict(id='s5-how', start=36.0, dur=8.0, css=BASE + """
    #m-head { font: 400 150px/0.88 'League Gothic', sans-serif; text-transform: uppercase; }
    .it { display: flex; align-items: flex-start; gap: 28px; margin-top: 38px; }
    .chk { width: 64px; height: 64px; flex: none; margin-top: 2px; }
    .chk circle { fill: none; stroke: rgba(209,26,39,.45); stroke-width: 3; }
    .chk path { fill: none; stroke: #ff3341; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 6px rgba(209,26,39,.9)); }
    .it .tx { font: 700 50px/1.15 'Inter', sans-serif; letter-spacing: -0.02em; }
    .it .tx span { display: block; color: #c9c4bf; font-weight: 500; }
    #m-glow { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, rgba(209,26,39,.55), rgba(209,26,39,0) 60%); opacity: 0; mix-blend-mode: screen; }
    #m-wipe { position: absolute; inset: 0; background: #8f0f18; transform-origin: 50% 100%; }
""", H="""
    #m-plate { left: 940px; top: 0; width: 980px; height: 1080px;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 260px); mask-image: linear-gradient(90deg, transparent 0, #000 260px); }
    #m-text { position: absolute; left: 120px; top: 170px; width: 900px; }
""", V="""
    #m-plate { left: 0; top: 0; width: 1080px; height: 1200px;
      -webkit-mask-image: linear-gradient(180deg, #000 40%, transparent 92%); mask-image: linear-gradient(180deg, #000 40%, transparent 92%); }
    #m-text { position: absolute; left: 120px; top: 560px; width: 760px; }
    #m-head { font-size: 110px; }
    .it { margin-top: 26px; gap: 22px; }
    .it .tx { font-size: 42px; }
    .chk { width: 54px; height: 54px; }
""", html=f"""
    <div class="plate" id="m-plate" data-layout-allow-overflow>
      <img id="m-img" src="assets/img/ref-puppet.jpg" alt="Main de marionnettiste tirant des fils rouges, image de référence" />
      <div id="m-glow"></div>
    </div>
    <div id="m-text">
      <div id="m-head"><div id="m-h1">Comment</div><div id="m-h2" class="red">ça marche ?</div></div>
      {''.join(f'<div class="it" id="i{i}">{CHECK}<div class="tx">{a}<span>{b}</span></div></div>' for i, (a, b) in ((i, s.split('|')) for i, s in enumerate(ITEMS)))}
    </div>
    <div id="m-wipe"></div>
""", js="""
      tl.set('#m-wipe', { scaleY: 0 }, 0);
      tl.fromTo('#m-plate', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 0);
      tl.fromTo('#m-img', { scale: 1.05, y: 0 }, { scale: 1.2, y: 20, duration: 8, ease: 'power1.inOut' }, 0);
      tl.fromTo('#m-h1', { opacity: 0, yPercent: 50, filter: 'blur(10px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' }, 0.0);
      tl.fromTo('#m-h2', { opacity: 0, yPercent: 50, filter: 'blur(10px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' }, 0.12);
      [0.25, 2.7, 5.0].forEach((t, i) => {
        const it = '#i' + i;
        tl.fromTo(it + ' .chk circle', { strokeDasharray: 164, strokeDashoffset: 164 }, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, t);
        tl.fromTo(it + ' .chk path', { strokeDasharray: 50, strokeDashoffset: 50 }, { strokeDashoffset: 0, duration: 0.25, ease: 'power3.out' }, t + 0.18);
        tl.fromTo(it + ' .tx', { opacity: 0, x: -24, filter: 'blur(8px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.35, ease: 'expo.out' }, t + 0.05);
        // the puppeteer tugs the strings on every point
        tl.fromTo('#m-plate', { y: 0 }, { y: -16, duration: 0.12, ease: 'power2.out' }, t + 0.1);
        tl.to('#m-plate', { y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, t + 0.22);
        tl.fromTo('#m-glow', { opacity: 0.9 }, { opacity: 0, duration: 0.8, ease: 'power2.out', immediateRender: false }, t + 0.1);
      });
      tl.to('#m-wipe', { scaleY: 1, duration: 0.35, ease: 'power3.in' }, 7.65);
"""))

# ---------------------------------------------------------------- 6. warning signs
ICONS = [
    # head profile with a question mark
    '<path d="M38 76 L38 64 C28 60 22 52 22 41 C22 27 33 18 47 18 C61 18 72 28 72 41 L78 52 L72 54 L72 62 C72 66 68 68 64 67 L58 66 L58 76" /><text x="47" y="50" text-anchor="middle">?</text>',
    # broken heart
    '<path d="M50 80 L22 52 C12 42 16 24 30 22 C40 21 46 27 50 33 C54 27 60 21 70 22 C84 24 88 42 78 52 Z" class="fill" /><path d="M50 33 L44 46 L54 54 L46 66 L50 80" class="crack" />',
    # spiral of confusion
    '<path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16 a20 20 0 1 1 -20 -20 a24 24 0 1 1 24 24" />',
]
SIGNS = ['Doute|permanent', 'Culpabilité|injustifiée', 'Confusion|fréquente']
SCENES.append(dict(id='s6-signs', start=44.0, dur=10.6, css=BASE + """
    #g-wipe { position: absolute; inset: 0; background: #8f0f18; transform-origin: 50% 0; }
    .sg { position: absolute; }
    .ring { position: relative; width: 270px; height: 270px; }
    .ring svg.r { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ring svg.r circle { fill: rgba(209,26,39,.06); stroke: #d11a27; stroke-width: 4; filter: drop-shadow(0 0 10px rgba(209,26,39,.85)); }
    .ring svg.ic { position: absolute; left: 50px; top: 50px; width: 170px; height: 170px; }
    .ic path { fill: none; stroke: #f2f0ee; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
    .ic path.fill { fill: #d11a27; stroke: #d11a27; }
    .ic path.crack { stroke: #07070a; stroke-width: 5; }
    .ic text { font: 900 34px 'Inter', sans-serif; fill: #f2f0ee; }
    .lab { font: 700 46px/1.12 'Inter', sans-serif; letter-spacing: -0.02em; }
    .lab span { display: block; color: #c9c4bf; font-weight: 500; }
    #g-note { position: absolute; font: 500 30px/1.4 'Inter', sans-serif; color: #a9a49f; }
    #g-note b { color: #f2f0ee; font-weight: 700; }
    #g-note i { font: 500 28px/1.4 'JetBrains Mono', monospace; font-style: normal; color: #8e8a86; display: block; margin-top: 6px; }
""", H="""
    #g-tag { position: absolute; left: 0; width: 100%; top: 140px; text-align: center; }
    #g-tag .tag { transform-origin: 50% 50%; }
    #g0 { left: 280px; } #g1 { left: 825px; } #g2 { left: 1370px; }
    .sg { top: 330px; width: 270px; text-align: center; }
    .lab { margin-top: 34px; width: 420px; margin-left: -75px; }
    #g-note { left: 0; width: 100%; top: 880px; text-align: center; }
""", V="""
    #g-tag { position: absolute; left: 120px; top: 300px; }
    .tag { font-size: 64px; }
    .sg { left: 120px; display: flex; align-items: center; gap: 40px; width: 760px; }
    #g0 { top: 410px; } #g1 { top: 650px; } #g2 { top: 890px; }
    .ring { flex: none; width: 210px; height: 210px; }
    .ring svg.ic { left: 39px; top: 39px; width: 132px; height: 132px; }
    .lab { font-size: 48px; }
    #g-note { left: 120px; width: 740px; top: 1105px; font-size: 28px; }
""", html=f"""
    <div id="g-all">
      <div id="g-tag"><span class="tag">Les signes d'alerte</span></div>
      {''.join(f'<div class="sg" id="g{i}"><div class="ring"><svg class="r" viewBox="0 0 270 270"><circle cx="135" cy="135" r="128" /></svg><svg class="ic" viewBox="0 0 100 100">{ic}</svg></div><div class="lab">{a}<span>{b}</span></div></div>' for i, (ic, (a, b)) in enumerate(zip(ICONS, (s.split('|') for s in SIGNS))))}
      <div id="g-note">Un désaccord n'est pas du gaslighting : <b>c'est la répétition qui alerte.</b><i>d'après Robin Stern (2007)</i></div>
    </div>
    <div id="g-wipe"></div>
""", js="""
      tl.fromTo('#g-wipe', { scaleY: 1 }, { scaleY: 0, duration: 0.4, ease: 'power3.out' }, 0);
      tl.fromTo('#g-tag .tag', { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'expo.out' }, 0.25);
      [2.0, 4.35, 7.25].forEach((t, i) => {
        const g = '#g' + i;
        tl.fromTo(g + ' .ring', { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, t);
        tl.fromTo(g + ' svg.r circle', { strokeDasharray: 805, strokeDashoffset: 805 }, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' }, t);
        tl.fromTo(g + ' .ic', { opacity: 0, scale: 0.4, rotation: -20 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.2)' }, t + 0.1);
        tl.fromTo(g + ' .lab', { opacity: 0, y: 20, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'expo.out' }, t + 0.2);
        tl.fromTo(g + ' .ring', { scale: 1 }, { scale: 1.08, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1 }, t + 0.1);
      });
      // the confusion spiral keeps turning
      tl.fromTo('#g2 .ic', { rotation: 0 }, { rotation: 300, duration: 3.2, ease: 'none', immediateRender: false }, 7.35);
      tl.fromTo('#g-note', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 4.8);
      glitch('#g-all', 10.15, 1.2);
      tl.to('#g-all', { scaleY: 0.01, opacity: 0, duration: 0.2, ease: 'power4.in' }, 10.3);
"""))

# ---------------------------------------------------------------- 7. final line
SCENES.append(dict(id='s7-end', start=54.6, dur=8.9, css=BASE + """
    #e-plate img { object-position: 60% 50%; }
    #e-cracks { position: absolute; inset: 0; width: 100%; height: 100%; }
    #e-cracks path { fill: none; stroke: rgba(255,255,255,.85); stroke-width: 2.5px; vector-effect: non-scaling-stroke; filter: drop-shadow(0 0 4px rgba(209,26,39,.9)); }
    #e-a { font: 400 110px/0.95 'League Gothic', sans-serif; text-transform: uppercase; }
    #e-b { font: 400 190px/0.9 'League Gothic', sans-serif; text-transform: uppercase; color: #d11a27; }
    #e-c { margin-top: 44px; font: 700 52px/1.2 'Inter', sans-serif; letter-spacing: -0.02em; }
    #e-credits { position: absolute; font: 500 28px/1.45 'JetBrains Mono', monospace; color: #8e8a86; }
    #e-black { position: absolute; inset: 0; background: #000; opacity: 0; }
""", H="""
    #e-plate { left: 900px; top: 0; width: 1020px; height: 1080px;
      -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 280px); mask-image: linear-gradient(90deg, transparent 0, #000 280px); }
    #e-text { position: absolute; left: 110px; top: 240px; width: 1000px; }
    #e-credits { left: 110px; top: 890px; width: 780px; }
""", V="""
    #e-plate { left: 0; top: 0; width: 1080px; height: 1080px;
      -webkit-mask-image: linear-gradient(180deg, #000 22%, rgba(0,0,0,.3) 50%, transparent 80%); mask-image: linear-gradient(180deg, #000 22%, rgba(0,0,0,.3) 50%, transparent 80%); }
    #e-b { color: #e8202e; }
    #e-text { position: absolute; left: 120px; top: 560px; width: 760px; }
    #e-a { font-size: 92px; }
    #e-b { font-size: 124px; }
    #e-c { margin-top: 26px; font-size: 42px; }
    #e-credits { left: 120px; top: 1080px; width: 740px; }
""", html=f"""
    <div class="plate" id="e-plate" data-layout-allow-overflow>
      <img id="e-img" src="assets/img/ref-eye.jpg" alt="Œil derrière un verre brisé, image de référence" />
      <svg id="e-cracks" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M58 48 L40 30 L32 8" /><path d="M58 48 L78 26 L92 4" /><path d="M58 48 L86 60 L100 72" />
        <path d="M58 48 L52 76 L46 100" /><path d="M58 48 L30 58 L6 64" /><path d="M40 30 L48 22" /><path d="M52 76 L66 84" />
      </svg>
    </div>
    <div id="e-text">
      <div id="e-a">{W('Ne laisse personne')}</div>
      <div id="e-b">{W('détruire ta réalité.')}</div>
      <div id="e-c"><div id="e-c1">{W('Reconnaître le gaslighting,')}</div><div id="e-c2">{W("c'est déjà se protéger.", 2)}</div></div>
    </div>
    <div id="e-credits">Sources : Wikipédia (Gaslighting) · R. Stern (2007). Images : affiche Gaslight 1944 (DP) · A. Morane, CC BY 3.0 · visuels de référence.</div>
    <div id="e-black"></div>
""", js="""
      tl.fromTo('#e-plate', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, 0);
      tl.fromTo('#e-img', { scale: 1.05 }, { scale: 1.22, duration: 8.9, ease: 'none' }, 0);
      // the glass breaks over the eye
      document.querySelectorAll('#e-cracks path').forEach((p, i) => {
        tl.fromTo(p, { strokeDasharray: 70, strokeDashoffset: 70 }, { strokeDashoffset: 0, duration: 0.22, ease: 'power4.out' }, 0.05 + (i % 5) * 0.025);
      });
      [[0.05, -14], [0.09, 10], [0.13, -5], [0.17, 0]].forEach(([t, x]) => tl.set('#e-plate', { x }, t));
      words('#e-a .w', [0.2, 0.45, 0.65]);
      words('#e-b .w', [1.0, 1.35, 1.55]);
      glitch('#e-b', 1.9, 1.1);
      words('#e-c1 .w', [3.1, 3.55, 3.65]);
      words('#e-c2 .w', [4.65, 4.8, 4.95, 5.1]);
      tl.fromTo('#e-credits', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 3.3);
      tl.to('#e-black', { opacity: 1, duration: 0.5, ease: 'power2.in' }, 8.4);
"""))

DUST = """<template>
  <style>
    #root { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .dust { position: absolute; border-radius: 50%; background: #f2f0ee; }
    .ember { position: absolute; border-radius: 50%; background: #ff3341; box-shadow: 0 0 8px #d11a27; }
    #dust-vignette { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%); }
  </style>
  <div id="root" data-composition-id="fx-dust" data-width="{W}" data-height="{H}" data-motion-blur="off">
    <div id="dust-field" data-layout-ignore></div>
    <div id="dust-vignette" data-layout-ignore></div>
  </div>
  <script>
    (function () {
      // seeded particles: every position is a pure function of the seed and timeline time
      let seed = 4242;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const field = document.getElementById('dust-field');
      const W = {W}, H = {H}, DUR = {DUR};
      const tl = gsap.timeline({ paused: true });
      for (let i = 0; i < 64; i++) {
        const d = document.createElement('div');
        const ember = i % 6 === 0;
        d.className = ember ? 'ember' : 'dust';
        const size = ember ? 2 + rnd() * 3 : 1.5 + rnd() * 3.5;
        Object.assign(d.style, { width: size + 'px', height: size + 'px', left: rnd() * W + 'px', top: rnd() * H + 'px' });
        field.appendChild(d);
        const drift = 40 + rnd() * 90;
        const op = ember ? 0.35 + rnd() * 0.3 : 0.08 + rnd() * 0.22;
        tl.fromTo(d, { x: 0, y: 0, opacity: op }, { x: (rnd() - 0.5) * drift, y: -drift * (ember ? 2 : 1), opacity: op, duration: DUR, ease: 'none' }, 0);
      }
      window.__timelines['fx-dust'] = tl;
    })();
  </script>
</template>
"""

TOTAL = 63.5
# (id, file, start, dur, volume, media_start, extra)
SFX = [
    ('fx-g0', 'glitch-2.mp3', 2.76, 0.5, 0.3),
    ('fx-g1', 'glitch-1.mp3', 3.11, 0.6, 0.4),
    ('fx-hit1', 'impact-bass-2.mp3', 3.32, 2.0, 0.55),
    ('fx-g2', 'glitch-3.mp3', 5.84, 0.5, 0.3),
    ('fx-tag', 'whoosh-short.mp3', 6.42, 0.57, 0.35),
    ('fx-crack', 'impact-bass-1.mp3', 8.39, 1.6, 0.5),
    ('fx-g3', 'glitch-2.mp3', 8.41, 0.5, 0.3),
    ('fx-key1', 'key-press.mp3', 16.56, 0.3, 0.45),
    ('fx-key2', 'key-press.mp3', 19.16, 0.3, 0.45),
    ('fx-poster', 'whoosh-short.mp3', 19.47, 0.57, 0.35),
    ('fx-whip', 'whoosh-short.mp3', 21.07, 0.57, 0.4),
    ('fx-flick', 'glitch-3.mp3', 22.19, 0.5, 0.3),
    ('fx-hit2', 'impact-bass-2.mp3', 24.42, 2.0, 0.45),
    ('fx-b0', 'glitch-2.mp3', 30.06, 0.4, 0.22),
    ('fx-b1', 'glitch-2.mp3', 31.96, 0.4, 0.22),
    ('fx-b2', 'glitch-2.mp3', 33.76, 0.4, 0.22),
    ('fx-slice', 'glitch-1.mp3', 35.64, 0.6, 0.4),
    ('fx-c0', 'impact-bass-1.mp3', 36.33, 1.2, 0.3),
    ('fx-c1', 'impact-bass-1.mp3', 38.78, 1.2, 0.3),
    ('fx-c2', 'impact-bass-1.mp3', 41.08, 1.2, 0.3),
    ('fx-wipe', 'whoosh-short.mp3', 43.62, 0.57, 0.4),
    ('fx-s0', 'impact-bass-2.mp3', 46.12, 1.5, 0.35),
    ('fx-s1', 'impact-bass-2.mp3', 48.47, 1.5, 0.35),
    ('fx-s2', 'impact-bass-2.mp3', 51.37, 1.5, 0.35),
    ('fx-g4', 'glitch-1.mp3', 54.09, 0.6, 0.4),
    ('fx-glass', 'glitch-3.mp3', 54.48, 0.5, 0.35),
    ('fx-hit3', 'impact-bass-1.mp3', 54.64, 2.0, 0.6),
    ('fx-hit4', 'impact-bass-2.mp3', 55.62, 2.0, 0.45),
    ('fx-g5', 'glitch-2.mp3', 56.51, 0.5, 0.3),
]


def scene_file(s, V, Wd, Ht):
    css = s['css'] + (s['V'] if V else s['H'])
    js = GLITCH + s['js'].replace('__V__', 'true' if V else 'false')
    return f"""<template>
  <style>{css}  </style>
  <div id="root" data-composition-id="{s['id']}" data-width="{Wd}" data-height="{Ht}">{s['html']}  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});{js}
      window.__timelines['{s['id']}'] = tl;
    }})();
  </script>
</template>
"""


def index_file(Wd, Ht):
    hosts = '\n'.join(
        f'      <div id="{s["id"]}" data-composition-id="{s["id"]}" data-composition-src="compositions/{s["id"]}.html" data-start="{s["start"]}" data-duration="{s["dur"]}" data-track-index="1" data-track-kind="graphics" data-width="{Wd}" data-height="{Ht}"></div>'
        for s in SCENES)
    sfx = '\n'.join(
        f'      <audio id="{i}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{d}" data-track-index="{5 + n % 3}" data-volume="{v}"></audio>'
        for n, (i, f, t, d, v) in enumerate(SFX))
    return f"""<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={Wd}, height={Ht}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {Wd}px; height: {Ht}px; overflow: hidden; background: #07070a; }}
      #root {{ width: 100%; height: 100%; position: relative; font-family: 'Inter', sans-serif; }}
      #dust {{ z-index: 50; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{Wd}" data-height="{Ht}"
      data-fps="30" data-motion-blur="on" data-motion-blur-shutter="240">
{hosts}
      <div id="dust" data-composition-id="fx-dust" data-composition-src="compositions/fx-dust.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="{Wd}" data-height="{Ht}"></div>

      <audio id="vo" class="clip" src="assets/vo/vo.wav" data-start="0" data-duration="62.5" data-track-index="3" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/music/bed.wav" data-start="0" data-duration="{TOTAL}" data-track-index="4" data-volume="0.32" data-fade-in="0.5" data-fade-out="3"></audio>
{sfx}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines['main'] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


def write(proj, Wd, Ht, V):
    os.makedirs(os.path.join(proj, 'compositions'), exist_ok=True)
    for s in SCENES:
        with open(os.path.join(proj, 'compositions', s['id'] + '.html'), 'w') as f:
            f.write(scene_file(s, V, Wd, Ht))
    with open(os.path.join(proj, 'compositions', 'fx-dust.html'), 'w') as f:
        f.write(DUST.replace('{W}', str(Wd)).replace('{H}', str(Ht)).replace('{DUR}', str(TOTAL)))
    with open(os.path.join(proj, 'index.html'), 'w') as f:
        f.write(index_file(Wd, Ht))


if __name__ == '__main__':
    write(ROOT, 1920, 1080, False)
    if not os.path.isdir(VERT):
        shutil.copytree(ROOT, VERT, ignore=shutil.ignore_patterns('renders', '.hyperframes', 'tools', 'compositions', 'index.html'))
    write(VERT, 1080, 1920, True)
    print('built', len(SCENES), 'scenes in both formats')
