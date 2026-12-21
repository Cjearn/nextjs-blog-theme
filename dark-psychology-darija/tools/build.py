#!/usr/bin/env python3
"""Dark psychology, Moroccan Darija Short (1080x1920), timed to the Ezzine voiceover.

Same animations as ../dark-psychology-short, set right-to-left in Arabic script.
Words stay inside the band TikTok, Reels and Shorts leave clear (x 120-880, y 288-1248).
Word times come from a transcript of the voiceover, which starts at 1.9 s.
The recording begins with its second line, so the first line is shown silent.
Run: python3 tools/build.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = 1.9
TOTAL = 86.0

SCENES = [
    ('s1-hook', 0.0, 6.7),
    ('s2-title', 6.7, 6.2),
    ('s3-triad', 12.9, 11.8),
    ('s4-narcisse', 24.7, 11.4),
    ('s5-machiavel', 36.1, 11.6),
    ('s6-psycho', 47.7, 11.4),
    ('s7-gaslight', 59.1, 16.8),
    ('s8-end', 75.9, 10.1),
]
START = {s: t for s, t, _ in SCENES}
DUR = {s: d for s, _, d in SCENES}


def L(scene, t):
    return round(t + VO - START[scene], 2)


AR_TITLE = "'Noto Kufi Arabic', sans-serif"
AR_TEXT = "'Cairo', sans-serif"
ROOTCSS = f"#root {{ position: absolute; inset: 0; overflow: hidden; background: #07070a; color: #f2f0ee; font-family: {AR_TEXT}; }}\n    .rtl {{ direction: rtl; }}"


def scene(cid, css, html, js):
    return f"""<template>
  <style>
    {ROOTCSS}{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">{html}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});{js}
      window.__timelines['{cid}'] = tl;
    }})();
  </script>
</template>
"""


def reveal(sel, times):
    return '\n'.join(
        f"      tl.fromTo(document.querySelectorAll('{sel}')[{i}], {{ opacity: 0, filter: 'blur(10px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.16, ease: 'power4.out' }}, {t});"
        for i, t in enumerate(times))


def spans(words, cls, red=()):
    return ' '.join(f'<span class="{cls}{" red" if i in red else ""}">{w}</span>' for i, w in enumerate(words))


GLITCH = """
      function glitch(sel, t, k = 1) {
        const f = 1 / 30, xs = [-16, 11, -6, 0], sk = [10, -7, 3, 0];
        xs.forEach((x, i) => tl.set(sel, {
          x: x * k, skewX: sk[i] * k,
          textShadow: i < 3 ? `${8 * k}px 0 rgba(209,26,39,.95), ${-7 * k}px 0 rgba(242,240,238,.35)` : 'none',
        }, t + i * f));
      }"""

F = {}

# ------------------------------------------------------------------ 1. hook
s = 's1-hook'
C = [('هاد', 2.24), ('الكلام', 2.8), ('عندو', 3.3), ('سمية.', 3.8)]
F[s] = scene(s, f"""
    .h1-line {{ position: absolute; left: 120px; width: 760px; top: 620px; text-align: center; direction: rtl;
      font: 900 100px/1.3 {AR_TEXT}; }}
    .h1-q {{ color: #bdb7b1; font-weight: 400; }}
    #h1-c .red {{ color: #d11a27; }}
    .h1-w {{ display: inline-block; }}
    #h1-bar {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; background: #d11a27; opacity: 0; }}""", f"""
    <div class="h1-line" id="h1-a">كلشي جبتيه من راسك.</div>
    <div class="h1-line" id="h1-b" style="opacity:0">هادشي عمرو ما وقع.</div>
    <div class="h1-line" id="h1-c">{spans([w for w, _ in C], 'h1-w', red=(3,))}</div>
    <div id="h1-bar"></div>""", GLITCH + f"""
      gsap.set('#h1-c .h1-w', {{ opacity: 0 }});
      tl.fromTo('#h1-a', {{ scale: 1.0 }}, {{ scale: 1.06, duration: 1.9, ease: 'power1.inOut' }}, 0);
      glitch('#h1-a', 0.55, 0.6);
      glitch('#h1-a', 1.75);
      tl.set('#h1-a', {{ opacity: 0 }}, 1.9);
      tl.set('#h1-b', {{ opacity: 1 }}, 1.9);
      glitch('#h1-b', 1.9);
      tl.fromTo('#h1-b', {{ scale: 1.06 }}, {{ scale: 1.0, duration: 1.6, ease: 'expo.out' }}, 1.9);
      glitch('#h1-b', 3.75);
      tl.set('#h1-b', {{ opacity: 0 }}, 3.95);
      tl.set('#h1-bar', {{ opacity: 0.85 }}, 3.95);
      tl.to('#h1-bar', {{ opacity: 0, duration: 0.25, ease: 'power2.out' }}, 3.95 + 1 / 30);
{reveal('#h1-c .h1-w', [L(s, t) for _, t in C])}
      glitch('#h1-c', 6.35, 1.2);""")

# ------------------------------------------------------------------ 2. title
s = 's2-title'
S1 = [('كلمة', 6.86), ('منتشرة', 7.42), ('بين', 8.08), ('الناس.', 8.34)]
S2 = [('ماشي', 8.94), ('تخصص', 9.44), ('علمي.', 10.0)]
F[s] = scene(s, f"""
    #t2-cam {{ position: absolute; inset: 0; transform-origin: 540px 700px; }}
    .t2-row {{ position: absolute; left: 0; width: 1080px; text-align: center; white-space: nowrap; font-family: 'League Gothic', sans-serif; text-transform: uppercase; }}
    #t2-dark {{ top: 430px; font-size: 250px; line-height: 250px; letter-spacing: 0.02em; color: transparent; -webkit-text-stroke: 3px #d11a27; }}
    #t2-psy {{ top: 660px; font-size: 168px; line-height: 168px; letter-spacing: 0.01em; color: #f2f0ee; }}
    .t2-mask {{ display: inline-block; overflow: hidden; vertical-align: top; }}
    .t2-l {{ display: inline-block; }}
    .t2-sub {{ position: absolute; left: 120px; width: 760px; text-align: center; direction: rtl; font: 700 52px/1.4 {AR_TEXT}; }}
    #t2-s1 {{ top: 880px; color: #a9a49f; }}
    #t2-s2 {{ top: 960px; color: #f2f0ee; }}
    #t2-s2 .red {{ color: #d11a27; }}
    .t2-w {{ display: inline-block; }}""", f"""
    <div id="t2-cam">
      <div class="t2-row" id="t2-dark"></div>
      <div class="t2-row" id="t2-psy"></div>
      <div class="t2-sub" id="t2-s1">{spans([w for w, _ in S1], 't2-w')}</div>
      <div class="t2-sub" id="t2-s2">{spans([w for w, _ in S2], 't2-w', red=(0,))}</div>
    </div>""", f"""
      function build(id, word) {{
        const row = document.getElementById(id);
        [...word].forEach((c) => {{
          const m = document.createElement('span'); m.className = 't2-mask';
          const l = document.createElement('span'); l.className = 't2-l'; l.textContent = c;
          m.appendChild(l); row.appendChild(m);
        }});
        return row.querySelectorAll('.t2-l');
      }}
      const dark = build('t2-dark', 'Dark');
      const psy = build('t2-psy', 'Psychology');
      tl.fromTo(dark, {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.55, ease: 'expo.out', stagger: 0.07 }}, 0.1);
      tl.fromTo(psy, {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.55, ease: 'expo.out', stagger: 0.05 }}, 0.4);
      tl.fromTo('#t2-cam', {{ scale: 1 }}, {{ scale: 1.05, duration: 5.5, ease: 'none' }}, 0);
{reveal('#t2-s1 .t2-w', [L(s, t) for _, t in S1])}
{reveal('#t2-s2 .t2-w', [L(s, t) for _, t in S2])}
      tl.to('#t2-cam', {{ scale: 9, duration: 0.6, ease: 'power3.in' }}, 5.55);
      tl.to('#t2-cam', {{ opacity: 0, duration: 0.2, ease: 'none' }}, 5.95);""")

# ------------------------------------------------------------------ 3. triad
s = 's3-triad'
TOP, BL, BR = (520, 935), (300, 1150), (740, 1150)
D3 = [('تلاتة', 14.66), ('ديال', 15.08), ('الصفات', 15.26), ('فالشخصية،', 15.64), ('كيقراوهم', 16.38), ('الباحثين.', 17.32)]
F[s] = scene(s, f"""
    #tr-cam {{ position: absolute; inset: 0; transform-origin: 0 0; }}
    #tr-head {{ position: absolute; left: 120px; top: 335px; width: 760px; direction: rtl; text-align: right; }}
    #tr-title {{ font: 900 110px/1.25 {AR_TITLE}; }}
    #tr-title span {{ display: block; }}
    #tr-title .red {{ color: #d11a27; }}
    #tr-cite {{ margin-top: 6px; font: 600 30px/1.3 {AR_TEXT}; color: #9a9590; }}
    #tr-desc {{ margin-top: 18px; font: 700 40px/1.4 {AR_TEXT}; color: #d8d4d0; }}
    .tr-w {{ display: inline-block; }}
    #tr-svg {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; }}
    .tr-edge {{ fill: none; stroke: #d11a27; stroke-width: 3; stroke-dasharray: 100 120; stroke-dashoffset: 110; }}
    .tr-dot {{ fill: #d11a27; }}
    .tr-lab {{ position: absolute; width: 400px; margin-left: -200px; text-align: center; direction: rtl; font: 700 38px/1.2 {AR_TEXT}; }}
    #tr-fill {{ fill: #d11a27; opacity: 0; }}""", f"""
    <div id="tr-cam">
      <div id="tr-head">
        <div id="tr-title"><span class="tr-t">الثالوث</span><span class="tr-t red">المظلم</span></div>
        <div id="tr-cite"><bdi>Paulhus</bdi> و <bdi>Williams</bdi>، 2002</div>
        <div id="tr-desc">{spans([w for w, _ in D3], 'tr-w')}</div>
      </div>
      <svg id="tr-svg" viewBox="0 0 1080 1920">
        <polygon id="tr-fill" points="{TOP[0]},{TOP[1]} {BL[0]},{BL[1]} {BR[0]},{BR[1]}" />
        <path class="tr-edge" id="tr-e1" pathLength="100" d="M{TOP[0]} {TOP[1]} L{BL[0]} {BL[1]}" />
        <path class="tr-edge" id="tr-e2" pathLength="100" d="M{BL[0]} {BL[1]} L{BR[0]} {BR[1]}" />
        <path class="tr-edge" id="tr-e3" pathLength="100" d="M{BR[0]} {BR[1]} L{TOP[0]} {TOP[1]}" />
        <circle class="tr-dot" id="tr-d1" cx="{TOP[0]}" cy="{TOP[1]}" r="13" />
        <circle class="tr-dot" id="tr-d2" cx="{BL[0]}" cy="{BL[1]}" r="13" />
        <circle class="tr-dot" id="tr-d3" cx="{BR[0]}" cy="{BR[1]}" r="13" />
      </svg>
      <div class="tr-lab" id="tr-l1" style="left:{TOP[0]}px; top:{TOP[1] - 66}px">النرجسية</div>
      <div class="tr-lab" id="tr-l2" style="left:{BL[0]}px; top:{BL[1] + 24}px">الميكيافيلية</div>
      <div class="tr-lab" id="tr-l3" style="left:{BR[0]}px; top:{BR[1] + 24}px">السيكوباتية</div>
    </div>""", f"""
      tl.fromTo('.tr-t', {{ opacity: 0, filter: 'blur(10px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out', stagger: 0.35 }}, {L(s, 11.1)});
      tl.fromTo('#tr-cite', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: 'none' }}, {L(s, 12.04)});
{reveal('#tr-desc .tr-w', [L(s, t) for _, t in D3])}
      const corners = [['#tr-e1', '#tr-d1', '#tr-l1', {L(s, 18.42)}], ['#tr-e2', '#tr-d2', '#tr-l2', {L(s, 19.44)}], ['#tr-e3', '#tr-d3', '#tr-l3', {L(s, 20.9)}]];
      corners.forEach(([e, d, l, t]) => {{
        tl.fromTo(d, {{ scale: 0, transformOrigin: '50% 50%' }}, {{ scale: 1, duration: 0.35, ease: 'back.out(2)' }}, t);
        tl.fromTo(l, {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out' }}, t + 0.05);
        tl.to(e, {{ strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', autoRound: false }}, t + 0.1);
      }});
      tl.fromTo('#tr-fill', {{ opacity: 0 }}, {{ opacity: 0.12, duration: 0.5, ease: 'none' }}, 10.6);
      tl.fromTo('#tr-cam', {{ scale: 1, x: 0, y: 0 }}, {{ scale: 6, x: 540 - 6 * {TOP[0]}, y: 960 - 6 * {TOP[1] - 45}, duration: 0.75, ease: 'power3.in' }}, 11.05);
      tl.to('#tr-cam', {{ opacity: 0, duration: 0.15, ease: 'none' }}, 11.65);""")


# ------------------------------------------------------------------ 4/5. portraits
def portrait(sid, p, img, alt, img_css, title, l1, l2, trait, cite, js_open, js_close, t_title, t_trait):
    words = [t for _, t in l1] + [t for _, t in l2]
    return scene(sid, f"""
    #{p}-plate {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1320px; overflow: hidden;
      -webkit-mask-image: linear-gradient(180deg, #000 30%, rgba(0,0,0,.45) 60%, transparent 94%);
      mask-image: linear-gradient(180deg, #000 30%, rgba(0,0,0,.45) 60%, transparent 94%); }}
    #{p}-img {{ position: absolute; {img_css} }}
    #{p}-text {{ position: absolute; left: 140px; top: 660px; width: 620px; direction: rtl; text-align: right; }}
    #{p}-title {{ font: 900 104px/1.3 {AR_TITLE}; }}
    #{p}-rule {{ width: 220px; height: 6px; background: #d11a27; margin: 6px 0 16px auto; transform-origin: 100% 50%; }}
    .{p}-line {{ font: 700 42px/1.35 {AR_TEXT}; }}
    #{p}-trait {{ margin-top: 16px; font: 500 36px/1.4 {AR_TEXT}; color: #d8d4d0; }}
    #{p}-cite {{ margin-top: 16px; font: 500 28px/1.45 {AR_TEXT}; color: #a39e99; }}
    .{p}-w {{ display: inline-block; }}
    #{p}-wipe {{ position: absolute; inset: 0; background: #8f0f18; }}""", f"""
    <div id="{p}-all">
      <div id="{p}-plate" data-layout-allow-overflow><img id="{p}-img" src="assets/img/{img}" alt="{alt}" /></div>
      <div id="{p}-text">
        <div id="{p}-title">{title}</div>
        <div id="{p}-rule"></div>
        <div class="{p}-line">{spans([w for w, _ in l1], p + '-w')}</div>
        <div class="{p}-line">{spans([w for w, _ in l2], p + '-w')}</div>
        <div id="{p}-trait">{trait}</div>
        <div id="{p}-cite">{cite}</div>
      </div>
    </div>
    <div id="{p}-wipe"></div>""", f"""{js_open}
      tl.fromTo('#{p}-title', {{ opacity: 0, scaleX: 1.35, transformOrigin: '100% 50%', filter: 'blur(12px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, {t_title});
      tl.fromTo('#{p}-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5, ease: 'expo.out' }}, {t_title + 0.35});
{reveal('.' + p + '-w', [L(sid, t) for t in words])}
      tl.fromTo('#{p}-trait', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {t_trait});
      tl.fromTo('#{p}-cite', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'none' }}, {round(t_trait + 0.6, 2)});{js_close}""")


s = 's4-narcisse'
D = DUR[s]
F[s] = portrait(s, 'n4', 'narcisse.jpg', 'كارافاجيو، نرسيس',
    'left: -110px; top: 0; width: 1300px; height: 1574px; transform-origin: 50% 0;',
    'النرجسية',
    [('جاية', 23.76), ('من', 24.1), ('الأسطورة', 24.42), ('ديال', 25.1), ('نرسيس،', 25.24)],
    [('اللي', 25.88), ('طاح', 26.3), ('فالغرام', 26.78), ('ديال', 27.24), ('الخيال', 27.44), ('ديالو.', 27.9)],
    'الصفة: محتاج ديما الناس يعجبو بيه،<br />وكيحس براسو فوق الناس.',
    'أوفيد، «التحولات»<br />كارافاجيو، «نرسيس» (حوالي 1597-1599)',
    f"""
      tl.set('#n4-wipe', {{ scaleY: 0, transformOrigin: '50% 100%' }}, 0);
      tl.fromTo('#n4-img', {{ y: 0, scale: 1.12 }}, {{ y: -260, scale: 1.0, duration: {D}, ease: 'power1.inOut' }}, 0);
      tl.fromTo('#n4-text', {{ y: -14 }}, {{ y: 14, duration: {D}, ease: 'none' }}, 0);
      tl.fromTo('#n4-plate', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, ease: 'none' }}, 0);""",
    f"""
      tl.to('#n4-wipe', {{ scaleY: 1, duration: 0.35, ease: 'power3.in' }}, {round(D - 0.35, 2)});""",
    0.2, L(s, 28.64))

s = 's5-machiavel'
D = DUR[s]
F[s] = portrait(s, 'm5', 'machiavel.jpg', 'سانتي دي تيتو، صورة ميكيافيلي',
    'left: 0; top: -60px; width: 1080px; height: 1389px; transform-origin: 505px 290px;',
    'الميكيافيلية',
    [('جاية', 35.38), ('من', 36.1), ('ميكيافيلي،', 36.18), ('اللي', 36.86), ('كتب', 37.2)],
    [('كتاب', 37.62), ('«الأمير»', 38.0), ('(1532).', 38.7)],
    'الصفة: كيتلاعب بالناس بدم بارد<br />باش يوصل للي بغا.',
    'سانتي دي تيتو، صورة نيكولو ميكيافيلي<br />(القرن 16)',
    f"""
      tl.set('#m5-wipe', {{ transformOrigin: '50% 0%' }}, 0);
      tl.fromTo('#m5-wipe', {{ scaleY: 1 }}, {{ scaleY: 0, duration: 0.4, ease: 'power3.out' }}, 0);
      tl.fromTo('#m5-img', {{ scale: 1.0, y: -40 }}, {{ scale: 1.38, y: 0, duration: {D}, ease: 'power1.inOut' }}, 0);
      tl.fromTo('#m5-text', {{ y: 14 }}, {{ y: -14, duration: {D}, ease: 'none' }}, 0);""",
    f"""
      const f = 1 / 30;
      const g = [[-40, 'inset(0 0 55% 0)'], [36, 'inset(40% 0 0 0)'], [-22, 'inset(20% 0 30% 0)'], [60, 'inset(0 0 70% 0)'], [-80, 'inset(60% 0 0 0)']];
      g.forEach(([x, c], i) => tl.set('#m5-all', {{ x, clipPath: c }}, {round(D - 0.25, 2)} + i * f));
      tl.set('#m5-all', {{ opacity: 0 }}, {round(D - 0.25, 2)} + g.length * f);""",
    0.25, L(s, 41.08))

# ------------------------------------------------------------------ 6. psychopathie
s = 's6-psycho'
D = DUR[s]
A6 = [('الصفة:', 47.24), ('ما', 48.5), ('كيحسش', 48.86), ('بالآخرين،', 49.22), ('وكيتصرف', 49.92), ('بلا', 50.8), ('ما', 51.1), ('يفكر.', 51.46)]
N = 8
strips = ''.join(
    f'<div class="p6-word p6-strip" style="clip-path: inset(0 {100 - (i + 1) * 100 / N:.2f}% 0 {i * 100 / N:.2f}%)" data-layout-allow-overlap>السيكوباتية</div>'
    for i in range(N))
F[s] = scene(s, f"""
    #p6-all {{ position: absolute; inset: 0; }}
    #p6-mainwrap {{ position: absolute; inset: 0; }}
    .p6-word {{ position: absolute; left: 0; width: 1080px; top: 470px; text-align: center; white-space: nowrap; direction: rtl;
      font: 900 104px/1.3 {AR_TITLE}; }}
    #p6-ghost {{ color: #d11a27; opacity: 0.85; }}
    #p6-lines {{ position: absolute; left: 140px; width: 620px; top: 760px; text-align: center; direction: rtl; }}
    #p6-a {{ font: 700 46px/1.4 {AR_TEXT}; }}
    #p6-a .red {{ color: #d11a27; }}
    #p6-b {{ margin-top: 22px; font: 500 38px/1.45 {AR_TEXT}; color: #b9b4af; }}
    .p6-w {{ display: inline-block; }}""", f"""
    <div id="p6-all">
      <div class="p6-word" id="p6-ghost" data-layout-allow-overlap>السيكوباتية</div>
      <div id="p6-mainwrap" data-layout-allow-overlap>{strips}</div>
      <div id="p6-lines">
        <div id="p6-a">{spans([w for w, _ in A6], 'p6-w', red=(1, 2, 3))}</div>
        <div id="p6-b">ماشي تشخيص: صفة كتقاس بالدرجات، من القليل للكثير.</div>
      </div>
    </div>""", f"""
      let seed = 42;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      // the word is cut into vertical strips so the Arabic letters stay joined;
      // each strip arrives displaced, stretched and blurred, like the letters of the 16:9 film
      document.querySelectorAll('.p6-strip').forEach((sp, i) => {{
        const y = (rnd() - 0.5) * 220, sy = 0.4 + rnd() * 1.6, r = (rnd() - 0.5) * 16;
        tl.fromTo(sp, {{ y, scaleY: sy, rotation: r, opacity: 0, filter: 'blur(14px)' }},
          {{ y: 0, scaleY: 1, rotation: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, 0.05 + i * 0.05);
      }});
      tl.fromTo('#p6-ghost', {{ x: 30, opacity: 0 }}, {{ x: 5, opacity: 0.85, duration: 0.9, ease: 'expo.out' }}, 0.15);
      const f = 1 / 30;
      [[3.6, 1], [7.5, 0.7], [9.5, 1.3]].forEach(([t, k]) => {{
        [[-14, 20], [11, -8], [-5, 5], [0, 5]].forEach(([x, gx], i) => {{
          tl.set('#p6-mainwrap', {{ x: x * k }}, t + i * f);
          tl.set('#p6-ghost', {{ x: gx * k }}, t + i * f);
        }});
      }});
{reveal('#p6-a .p6-w', [L(s, t) for _, t in A6])}
      tl.fromTo('#p6-b', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {L(s, 51.8)});
      tl.to('#p6-all', {{ scaleY: 0.01, duration: 0.25, ease: 'power3.in' }}, {round(D - 0.35, 2)});
      tl.set('#p6-all', {{ opacity: 0 }}, {round(D - 0.08, 2)});""")

# ------------------------------------------------------------------ 7. gaslighting
s = 's7-gaslight'
D = DUR[s]
F[s] = scene(s, f"""
    #g7-lampwrap {{ position: absolute; inset: 0; overflow: hidden; }}
    #g7-lamp {{ position: absolute; left: -540px; top: 0; width: 2160px; height: 2876px; transform-origin: 50% 75%; }}
    #g7-dim {{ position: absolute; inset: 0; background: #000; opacity: 0; }}
    #g7-shade {{ position: absolute; inset: 0; background: linear-gradient(180deg, #07070a 0%, #07070a 30%, rgba(7,7,10,.88) 48%, rgba(7,7,10,.3) 64%, rgba(7,7,10,.75) 100%); }}
    #g7-poster {{ position: absolute; left: 360px; top: 1300px; width: 360px; height: 544px; object-fit: cover; box-shadow: 0 40px 90px rgba(0,0,0,.75); }}
    #g7-text {{ position: absolute; left: 120px; top: 330px; width: 760px; direction: rtl; text-align: right; }}
    #g7-title {{ font: 900 104px/1.3 {AR_TITLE}; }}
    #g7-title .red {{ color: #d11a27; }}
    #g7-rule {{ width: 220px; height: 6px; background: #d11a27; margin: 4px 0 16px auto; transform-origin: 100% 50%; }}
    .g7-l {{ font: 700 40px/1.4 {AR_TEXT}; margin-bottom: 8px; }}
    .g7-grey {{ color: #b4afaa; font-weight: 500; }}
    .g7-l .red {{ color: #e0303c; }}""", """
    <div id="g7-lampwrap" data-layout-allow-overflow>
      <img id="g7-lamp" src="assets/img/lamp-mantles.jpg" alt="مصابيح غاز مشعولة" />
      <div id="g7-dim"></div>
    </div>
    <div id="g7-shade"></div>
    <img id="g7-poster" src="assets/img/gaslight-poster.jpg" alt="ملصق فيلم Gaslight، 1944" />
    <div id="g7-text">
      <div id="g7-title">الغاز<span class="red">لايتينغ</span></div>
      <div id="g7-rule"></div>
      <div class="g7-l g7-grey" id="g7-a">تقنية، ماشي صفة.</div>
      <div class="g7-l" id="g7-b">الكلمة جاية من الفيلم <bdi>«Gaslight»</bdi> (1944).</div>
      <div class="g7-l" id="g7-c">الضو ديال لامبات الغاز كينقص…</div>
      <div class="g7-l" id="g7-d">…وراجلها كيقول ليها راكي غير كتخيلي.</div>
      <div class="g7-l" id="g7-e">الهدف: يخليك <span class="red">تشك</span> فالواقع ديالك.</div>
    </div>""", f"""
      tl.fromTo('#g7-lamp', {{ y: -1060, opacity: 0 }}, {{ y: -1060, opacity: 1, duration: 0.5, ease: 'none' }}, 0);
      tl.fromTo('#g7-lampwrap', {{ scale: 1.0 }}, {{ scale: 1.12, duration: {D}, ease: 'none' }}, 0);
      tl.fromTo('#g7-title', {{ opacity: 0, scaleX: 1.35, transformOrigin: '100% 50%', filter: 'blur(12px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, 0.15);
      tl.fromTo('#g7-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5, ease: 'expo.out' }}, 0.5);
      tl.fromTo('#g7-poster', {{ y: 200, opacity: 0, filter: 'blur(10px)' }}, {{ y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }}, {L(s, 62.62)});
      tl.fromTo('#g7-poster', {{ x: 0 }}, {{ x: -20, duration: 10, ease: 'none' }}, {L(s, 62.62)});
      const lines = [['#g7-a', {L(s, 58.92)}], ['#g7-b', {L(s, 61.06)}], ['#g7-c', {L(s, 65.18)}], ['#g7-d', {L(s, 67.5)}], ['#g7-e', {L(s, 70.74)}]];
      lines.forEach(([sel, t]) => tl.fromTo(sel, {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out' }}, t));
      const tf = {L(s, 66.96)};
      [[0, 0.35], [0.1, 0.1], [0.2, 0.45], [0.3, 0.25]].forEach(([d, v]) => tl.set('#g7-dim', {{ opacity: v }}, tf + d));
      tl.to('#g7-dim', {{ opacity: 0.62, duration: 0.8, ease: 'power2.inOut' }}, tf + 0.35);
      tl.to('#g7-dim', {{ opacity: 1, duration: 0.35, ease: 'power3.in' }}, {round(D - 0.4, 2)});
      tl.to(['#g7-text', '#g7-poster', '#g7-shade'], {{ opacity: 0, duration: 0.3, ease: 'power3.in' }}, {round(D - 0.35, 2)});""")

# ------------------------------------------------------------------ 8. end
s = 's8-end'
claim = [('ملي', 74.18), ('كتعطي', 74.6), ('سمية', 75.18), ('للتلاعب،', 75.7), ('راك', 76.46), ('ديجا', 76.96),
         ('كتحمي', 77.28), ('راسك', 77.68), ('منو.', 77.94)]
F[s] = scene(s, f"""
    #e8-claim {{ position: absolute; left: 120px; width: 760px; top: 560px; text-align: center; direction: rtl; font: 900 80px/1.35 {AR_TEXT}; }}
    #e8-claim .red {{ color: #d11a27; }}
    .e8-w {{ display: inline-block; }}
    #e8-sign {{ position: absolute; left: 0; width: 1080px; top: 600px; text-align: center; }}
    #e8-name {{ font: 400 108px/1 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.03em; }}
    #e8-tag {{ margin-top: 22px; font: 800 50px/1.35 {AR_TEXT}; color: #d11a27; direction: rtl; padding: 0 230px; }}
    #e8-credits {{ position: absolute; left: 140px; width: 620px; top: 1000px; text-align: center; direction: rtl; font: 500 28px/1.5 {AR_TEXT}; color: #9a9590; }}""", f"""
    <div id="e8-claim">{spans([w for w, _ in claim], 'e8-w', red=(6, 7, 8))}</div>
    <div id="e8-sign">
      <div id="e8-name">Dark psychology</div>
      <div id="e8-tag">باش تعرفها، ماشي باش تخدم بيها.</div>
    </div>
    <div id="e8-credits">الصور: ويكيميديا كومنز · كارافاجيو، «نرسيس» (ملك عام) · سانتي دي تيتو، ميكيافيلي (ملك عام) · ملصق <bdi>Gaslight</bdi> 1944 (ملك عام) · <bdi>«Glühstrümpfe», Abenteurer Morane, CC BY 3.0</bdi>، مقصوصة</div>""", f"""
{reveal('.e8-w', [L(s, t) for _, t in claim])}
      tl.to('.e8-w', {{ opacity: 0, filter: 'blur(10px)', duration: 0.18, ease: 'power3.in', stagger: 0.03 }}, 4.0);
      tl.fromTo('#e8-name', {{ opacity: 0, scaleX: 1.4, filter: 'blur(14px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }}, {L(s, 78.32) - 0.1});
      tl.fromTo('#e8-tag', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {L(s, 79.98)});
      tl.fromTo('#e8-credits', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'none' }}, 1.1);""")

# ------------------------------------------------------------------ dust (unchanged, longer)
DUST = open(os.path.join(ROOT, 'compositions', 'fx-dust.html')).read()
import re
DUST = re.sub(r'const DUR = \d+;', 'const DUR = 86;', DUST)


def sfx(i, f, at, onset, dur, vol, extra=''):
    return (i, f, round(at + 0.033 - onset, 2), dur, vol, extra)


ON = {'glitch-1.mp3': 0.095, 'glitch-2.mp3': 0.02, 'glitch-3.mp3': 0.24, 'impact-bass-1.mp3': 0.045,
      'impact-bass-2.mp3': 0.015, 'whoosh-short.mp3': 0.065, 'key-press.mp3': 0.07}
S = START
SFX = [
    sfx('fx-g1', 'glitch-3.mp3', 0.55, ON['glitch-3.mp3'], 0.5, 0.2),
    sfx('fx-g2', 'glitch-1.mp3', 1.75, ON['glitch-1.mp3'], 0.6, 0.32),
    sfx('fx-g3', 'glitch-2.mp3', 3.75, ON['glitch-2.mp3'], 0.5, 0.25),
    sfx('fx-hit1', 'impact-bass-2.mp3', 3.95, ON['impact-bass-2.mp3'], 2, 0.45, ' data-fade-out="0.6"'),
    sfx('fx-g4', 'glitch-3.mp3', 6.35, ON['glitch-3.mp3'], 0.5, 0.25),
    sfx('fx-title', 'whoosh-short.mp3', S['s2-title'] + 0.1, ON['whoosh-short.mp3'], 0.57, 0.35),
    ('fx-zoom1', 'whoosh-cinematic.mp3', round(S['s2-title'] + 6.05 - 0.503, 2), 1.0, 0.4, ' data-media-start="2.0" data-fade-out="0.3"'),
    sfx('fx-k1', 'key-press.mp3', 18.42 + VO, ON['key-press.mp3'], 0.3, 0.4),
    sfx('fx-k2', 'key-press.mp3', 19.44 + VO, ON['key-press.mp3'], 0.3, 0.4),
    sfx('fx-k3', 'key-press.mp3', 20.9 + VO, ON['key-press.mp3'], 0.3, 0.4),
    ('fx-dive', 'whoosh-short.mp3', round(S['s3-triad'] + 11.4, 2), 0.57, 0.45, ''),
    sfx('fx-hit2', 'impact-bass-1.mp3', S['s4-narcisse'], ON['impact-bass-1.mp3'], 2, 0.35, ' data-fade-out="0.6"'),
    ('fx-wipe', 'whoosh-short.mp3', round(S['s5-machiavel'] - 0.33, 2), 0.57, 0.4, ''),
    sfx('fx-g5', 'glitch-1.mp3', S['s6-psycho'] - 0.25, ON['glitch-1.mp3'], 0.6, 0.4),
    sfx('fx-hit3', 'impact-bass-2.mp3', S['s6-psycho'], ON['impact-bass-2.mp3'], 2, 0.45, ' data-fade-out="0.6"'),
    sfx('fx-g6', 'glitch-3.mp3', S['s6-psycho'] + 3.6, ON['glitch-3.mp3'], 0.5, 0.25),
    sfx('fx-g7', 'glitch-2.mp3', S['s6-psycho'] + 7.5, ON['glitch-2.mp3'], 0.5, 0.25),
    sfx('fx-g8', 'glitch-3.mp3', S['s6-psycho'] + 9.5, ON['glitch-3.mp3'], 0.5, 0.25),
    ('fx-collapse', 'whoosh-short.mp3', round(S['s7-gaslight'] - 0.38, 2), 0.57, 0.3, ''),
    sfx('fx-flicker', 'glitch-2.mp3', 66.96 + VO, ON['glitch-2.mp3'], 0.45, 0.22),
    ('fx-riser', 'riser.mp3', round(78.32 + VO - 0.1 - 3.472 + 0.033, 2), 3.48, 0.22, ' data-fade-in="1"'),
    sfx('fx-hit4', 'impact-bass-2.mp3', 78.32 + VO - 0.1, ON['impact-bass-2.mp3'], 2.3, 0.45, ' data-fade-out="0.8"'),
]

hosts = '\n'.join(
    f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{t}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>'
    for i, t, d in SCENES)
audio = '\n'.join(
    f'      <audio id="{i}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{d}" data-track-index="{5 + n % 3}" data-volume="{v}"{x}></audio>'
    for n, (i, f, t, d, v, x) in enumerate(SFX))
INDEX = f"""<!doctype html>
<html lang="ar">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face {{ font-family: 'Cairo'; src: url('assets/fonts/Cairo.ttf') format('truetype'); font-weight: 200 1000; }}
      @font-face {{ font-family: 'Noto Kufi Arabic'; src: url('assets/fonts/NotoKufiArabic.ttf') format('truetype'); font-weight: 100 900; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #07070a; }}
      #root {{ width: 100%; height: 100%; position: relative; font-family: 'Cairo', sans-serif; }}
      #dust {{ z-index: 50; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920"
      data-fps="30" data-motion-blur="on" data-motion-blur-shutter="240">
{hosts}
      <div id="dust" data-composition-id="fx-dust" data-composition-src="compositions/fx-dust.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>

      <audio id="vo" class="clip" src="assets/vo/ezzine-darija.mp3" data-start="{VO}" data-duration="82.6" data-track-index="3" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/music/bed-86.wav" data-start="0" data-duration="{TOTAL}" data-track-index="4" data-volume="0.3" data-fade-in="0.5" data-fade-out="4"></audio>
{audio}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines['main'] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

if __name__ == '__main__':
    for k, v in F.items():
        open(os.path.join(ROOT, 'compositions', k + '.html'), 'w').write(v)
    open(os.path.join(ROOT, 'compositions', 'fx-dust.html'), 'w').write(DUST)
    open(os.path.join(ROOT, 'index.html'), 'w').write(INDEX)
    print('built', len(F), 'scenes')
