#!/usr/bin/env python3
"""Narcissism, one trait: the need for admiration. 9:16 Short in Darija.

Timed to the Ezzine voiceover (assets/vo/ezzine-narc.mp3), which starts at
VO seconds. Word times below are the voiceover's own times, taken from a
word-level transcript; G() turns them into scene-local times.
Images: Wikimedia Commons, public domain, 3840 px wide (sharp at 2160x3840).
Run: python3 tools/build.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = 0.4
TOTAL = 67.0
RED = '#d11a27'
AR_TITLE = "'Noto Kufi Arabic', sans-serif"
AR_TEXT = "'Cairo', sans-serif"
LATIN = "'League Gothic', sans-serif"

SCENES = [
    ('s1-hook', 0.0, 5.1),
    ('s2-title', 5.1, 4.6),
    ('s3-dsm', 9.7, 9.75),
    ('s4-fenichel', 19.45, 8.35),
    ('s5-supply', 27.8, 5.5),
    ('s6-kohut', 33.3, 6.5),
    ('s7-critique', 39.8, 8.1),
    ('s8-fragile', 47.9, 7.2),
    ('s9-trait', 55.1, 3.8),
    ('s10-end', 58.9, 8.1),
]
START = {s: t for s, t, _ in SCENES}


def G(scene, vo_t):
    """Scene-local time of a word spoken at vo_t in the voiceover file."""
    return round(vo_t + VO - START[scene], 2)


ROOTCSS = f"""#root {{ position: absolute; inset: 0; overflow: hidden; background: #07070a; color: #f2f0ee; font-family: {AR_TEXT}; }}
    .rtl {{ direction: rtl; }}
    .red {{ color: {RED}; }}
    .w {{ display: inline-block; }}
    .box {{ position: absolute; left: 140px; width: 640px; text-align: center; direction: rtl; }}
    .plate {{ position: absolute; overflow: hidden; }}
    .plate img {{ position: absolute; display: block; }}
    .cursor {{ position: absolute; width: 64px; height: 64px; z-index: 20; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }}"""

CURSOR = ('<svg class="cursor" id="{id}" viewBox="0 0 24 24" style="left:{x}px;top:{y}px" data-layout-allow-overflow>'
          '<path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.6 L11 13.8 L18 13.8 Z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>')
HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'


def cursor(cid, tip_x, tip_y):
    """A pointer whose tip sits at (tip_x, tip_y) of its positioned parent."""
    return CURSOR.format(id=cid, x=round(tip_x - 8), y=round(tip_y - 5))


def scene(cid, css, html, js):
    return f"""<template>
  <style>
    {ROOTCSS}{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">{html}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      function click(sel, t) {{
        tl.to(sel, {{ scale: 0.82, duration: 0.06, ease: 'power2.in' }}, t - 0.06);
        tl.to(sel, {{ scale: 1, duration: 0.12, ease: 'back.out(3)' }}, t);
      }}
      function count(sel, from, to, t, d, ease, fmt) {{
        const el = document.querySelector(sel), o = {{ v: from }};
        tl.fromTo(o, {{ v: from }}, {{ v: to, duration: d, ease: ease, onUpdate: () => {{ el.textContent = fmt(Math.round(o.v)); }} }}, t);
      }}{js}
      window.__timelines['{cid}'] = tl;
    }})();
  </script>
</template>
"""


def spans(words, cls='w', red=()):
    return ' '.join(f'<span class="{cls}{" red" if i in red else ""}">{w}</span>' for i, w in enumerate(words))


def reveal(sel, times, y=18):
    return '\n'.join(
        f"      tl.fromTo(document.querySelectorAll('{sel}')[{i}], {{ opacity: 0, y: {y}, filter: 'blur(12px)' }}, {{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.28, ease: 'power3.out' }}, {t});"
        for i, t in enumerate(times))


F = {}

# ------------------------------------------------------------------ 1. hook: the like button
s = 's1-hook'
F[s] = scene(s, f"""
    #h-plate {{ left: 0; top: 0; width: 1080px; height: 1308px;
      -webkit-mask-image: linear-gradient(180deg, #000 62%, transparent 99%); mask-image: linear-gradient(180deg, #000 62%, transparent 99%); }}
    #h-plate img {{ left: 0; top: 0; width: 1080px; height: 1308px; transform-origin: 50% 30%; }}
    #h-shade {{ position: absolute; left: 0; top: 520px; width: 1080px; height: 800px; background: linear-gradient(180deg, rgba(7,7,10,0) 0, rgba(7,7,10,.82) 45%, #07070a 100%); }}
    .h-line {{ top: 760px; font: 900 92px/1.35 {AR_TITLE}; text-shadow: 0 6px 30px rgba(0,0,0,.8); }}
    #h-l2 {{ font-size: 76px; }}
    #h-l3 {{ font-size: 124px; color: {RED}; }}
    #h-like {{ position: absolute; left: 290px; top: 1050px; width: 340px; height: 118px; border-radius: 59px;
      background: rgba(20,19,22,.82); border: 2px solid rgba(242,240,238,.14); box-shadow: 0 20px 60px rgba(0,0,0,.6);
      display: flex; align-items: center; gap: 26px; padding: 0 36px; direction: ltr; }}
    #h-heart-wrap {{ position: relative; width: 70px; height: 70px; flex: none; }}
    #h-heart {{ position: absolute; inset: 0; width: 70px; height: 70px; }}
    #h-heart path {{ fill: transparent; stroke: #f2f0ee; stroke-width: 1.8; }}
    #h-ring {{ position: absolute; left: -25px; top: -25px; width: 120px; height: 120px; border-radius: 50%; border: 4px solid {RED}; opacity: 0; }}
    #h-count {{ font: 400 92px/1 {LATIN}; letter-spacing: 0.02em; width: 190px; text-align: left; font-variant-numeric: tabular-nums; }}
    .h-fly {{ position: absolute; width: 46px; height: 46px; opacity: 0; }}
    .h-fly path {{ fill: {RED}; }}
""", f"""
    <div class="plate" id="h-plate"><img id="h-img" src="assets/img/caravage.jpg" alt="Le Caravage, Narcisse" /></div>
    <div id="h-shade"></div>
    <div class="box h-line" id="h-l1">{spans(['شوف', 'فيا.'])}</div>
    <div class="box h-line" id="h-l2">{spans(['قول', 'ليا', 'راني', 'واعر.'], red=(3,))}</div>
    <div class="box h-line" id="h-l3">{spans(['عاودها.'])}</div>
    <div id="h-like" data-layout-allow-overflow>
      <div id="h-heart-wrap"><div id="h-ring"></div><svg id="h-heart" viewBox="0 0 24 24"><path d="{HEART}"/></svg>
        {cursor('h-cur', 42, 40)}</div>
      <div id="h-count">0</div>
      {''.join(f'<svg class="h-fly" id="h-f{i}" viewBox="0 0 24 24" style="left:{x}px;top:-10px" data-layout-allow-overflow><path d="{HEART}"/></svg>' for i, x in enumerate([20, 70, 130, 200, 250, 40, 160, 280]))}
    </div>
""", f"""
      tl.fromTo('#h-plate', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.8, ease: 'none' }}, 0);
      tl.fromTo('#h-img', {{ scale: 1.14 }}, {{ scale: 1.0, duration: 5.1, ease: 'power1.out' }}, 0);
{reveal('#h-l1 .w', [G(s, 0.0), G(s, 0.32)])}
      tl.to('#h-l1', {{ opacity: 0, y: -40, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }}, {G(s, 1.0)});
{reveal('#h-l2 .w', [G(s, 0.84), G(s, 1.1), G(s, 1.4), G(s, 1.66)])}
      tl.to('#h-l2', {{ opacity: 0, y: -40, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }}, {G(s, 2.75)});
      tl.fromTo('#h-l3 .w', {{ opacity: 0, scale: 1.6, filter: 'blur(14px)' }}, {{ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.35, ease: 'expo.out' }}, {G(s, 3.07)});
      // like button rises, the pointer comes in and clicks
      tl.fromTo('#h-like', {{ opacity: 0, y: 60, scale: 0.9 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' }}, 0.9);
      tl.fromTo('#h-cur', {{ x: 360, y: 420, opacity: 0 }}, {{ x: 0, y: 0, opacity: 1, duration: 0.9, ease: 'power3.inOut' }}, 1.4);
      [[{G(s, 2.06)}, 1], [{G(s, 3.07)}, 2]].forEach(([t, n]) => {{
        click('#h-cur', t);
        tl.set('#h-count', {{ textContent: String(n) }}, t);
        tl.fromTo('#h-heart', {{ scale: 1.45 }}, {{ scale: 1, duration: 0.45, ease: 'elastic.out(1.2, 0.4)', immediateRender: false }}, t);
        tl.fromTo('#h-ring', {{ scale: 0.4, opacity: 1 }}, {{ scale: 1.5, opacity: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }}, t);
      }});
      tl.set('#h-heart path', {{ fill: '{RED}', stroke: '{RED}' }}, {G(s, 2.06)});
      // "again": the count runs away, hearts float up
      count('#h-count', 2, 9999, {G(s, 3.25)}, 1.35, 'power2.in', n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n));
      [3.35, 3.55, 3.75, 3.95, 4.15].forEach((t, i) => click('#h-cur', t + 0.06));
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => tl.fromTo('#h-f' + i, {{ y: 0, opacity: 0, scale: 0.6 }},
        {{ y: -260 - 40 * (i % 3), x: (i % 2 ? 1 : -1) * (14 + 6 * i), opacity: 0.95, scale: 1, duration: 0.8, ease: 'power2.out' }}, 3.35 + i * 0.12));
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => tl.to('#h-f' + i, {{ opacity: 0, duration: 0.35 }}, 4.15 + i * 0.12));
      tl.to('#h-cur', {{ opacity: 0, duration: 0.25 }}, 4.5);
      tl.to(['#h-like', '#h-l3'], {{ opacity: 0, scale: 1.08, filter: 'blur(10px)', duration: 0.35, ease: 'power2.in' }}, 4.72);
      tl.to('#h-plate', {{ opacity: 0, duration: 0.4 }}, 4.7);
""")

# ------------------------------------------------------------------ 2. title
s = 's2-title'
F[s] = scene(s, f"""
    #t-glow {{ position: absolute; left: -200px; top: 380px; width: 1480px; height: 900px;
      background: radial-gradient(ellipse at 50% 50%, rgba(209,26,39,.22), rgba(209,26,39,0) 60%); }}
    #t-wrap {{ top: 540px; }}
    .t-mask {{ overflow: hidden; padding: 10px 0 30px; }}
    .t-ln {{ display: block; font: 900 150px/1.25 {AR_TITLE};
      background: linear-gradient(100deg, #f2f0ee 0%, #f2f0ee 40%, #ffffff 48%, #ffd6d9 50%, #ffffff 52%, #f2f0ee 60%, #f2f0ee 100%);
      background-size: 300% 100%; background-position: 100% 0; -webkit-background-clip: text; background-clip: text; color: transparent; }}
    #t-rule {{ width: 300px; height: 8px; background: {RED}; margin: 18px auto 0; transform-origin: 100% 50%; }}
    #t-sub {{ margin-top: 30px; font: 800 54px/1.4 {AR_TEXT}; }}
""", f"""
    <div id="t-glow"></div>
    <div class="box" id="t-wrap">
      <div class="t-mask"><span class="t-ln" id="t-a">الحاجة</span></div>
      <div class="t-mask"><span class="t-ln" id="t-b">للإعجاب</span></div>
      <div id="t-rule"></div>
      <div id="t-sub">{spans(['صفة', 'من', 'صفات', 'النرجسي'], red=(3,))}</div>
    </div>
""", f"""
      tl.fromTo('#t-glow', {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }}, 0);
      tl.fromTo('#t-a', {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.7, ease: 'expo.out' }}, 0.05);
      tl.fromTo('#t-b', {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.7, ease: 'expo.out' }}, {G(s, 5.78)});
      tl.fromTo('#t-wrap', {{ scale: 1.1 }}, {{ scale: 1, duration: 4.2, ease: 'power2.out' }}, 0);
      tl.fromTo('.t-ln', {{ backgroundPosition: '100% 0' }}, {{ backgroundPosition: '0% 0', duration: 1.2, ease: 'power2.inOut' }}, 1.95);
      tl.fromTo('#t-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: 'expo.out' }}, 2.1);
{reveal('#t-sub .w', [G(s, 6.8), G(s, 7.72), G(s, 7.86), G(s, 8.26)])}
      tl.to('#t-wrap', {{ opacity: 0, scale: 0.94, filter: 'blur(10px)', duration: 0.35, ease: 'power2.in' }}, 4.2);
      tl.to('#t-glow', {{ opacity: 0, duration: 0.4 }}, 4.15);
""")

# ------------------------------------------------------------------ 3. DSM-5 card, one box gets ticked
CRIT = ['كيحس براسو مهم بزاف', 'غارق فأحلام النجاح والقوة', 'كيشوف راسو خاص وفريد', 'كيبغي الناس يعجبو بيه بزاف',
        'كيحس بلي كلشي حق ليه', 'كيستغل الناس', 'ما كيحسش بالآخرين', 'كيحسد الناس ولا كيظن أنهم كيحسدوه', 'متكبر']
HI = 3
STAMP = '<div id="d-stamp">كثر من اللازم</div>'
rows = ''.join(
    f'<div class="d-row" id="d-r{i}"><div class="d-hl" id="d-hl{i}"></div><div class="d-box" id="d-b{i}">'
    f'<svg viewBox="0 0 24 24"><path class="d-tick" id="d-t{i}" d="M5 12.5 L10 17.5 L19 7"/></svg>'
    f'{cursor("d-cur", 17, 17) if i == HI else ""}</div><div class="d-txt">{c}</div>{STAMP if i == HI else ""}</div>'
    for i, c in enumerate(CRIT))
s = 's3-dsm'
F[s] = scene(s, f"""
    #d-card {{ position: absolute; left: 140px; top: 296px; width: 640px; padding: 34px 34px 30px; direction: rtl;
      background: linear-gradient(180deg, #141317, #0e0d10); border: 1px solid #2b282b; border-radius: 22px; box-shadow: 0 40px 90px rgba(0,0,0,.7); }}
    #d-head {{ display: flex; align-items: baseline; gap: 22px; }}
    #d-dsm {{ white-space: nowrap; font: 400 112px/0.9 {LATIN}; color: {RED}; direction: ltr; letter-spacing: 0.01em; }}
    #d-sub {{ font: 600 30px/1.3 {AR_TEXT}; color: #a9a39d; }}
    #d-div {{ height: 2px; background: #2f2b2e; margin: 22px 0 18px; transform-origin: 100% 50%; }}
    #d-h2 {{ font: 800 40px/1.35 {AR_TEXT}; margin-bottom: 12px; }}
    #d-h2 .hl {{ color: {RED}; }}
    .d-row {{ position: relative; display: flex; align-items: center; gap: 18px; height: 60px; }}
    .d-hl {{ position: absolute; right: -14px; left: -14px; top: 6px; bottom: 6px; border-radius: 10px; background: rgba(209,26,39,.22); transform: scaleX(0); transform-origin: 100% 50%; }}
    .d-box {{ position: relative; flex: none; width: 34px; height: 34px; border: 2.5px solid #57514d; border-radius: 8px; }}
    .d-box svg {{ position: absolute; inset: 2px; width: 26px; height: 26px; overflow: visible; }}
    .d-tick {{ fill: none; stroke: #fff; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 24; stroke-dashoffset: 24; }}
    .d-txt {{ position: relative; font: 600 29px/1.2 {AR_TEXT}; color: #8d8781; white-space: nowrap; }}
    #d-stamp {{ position: absolute; left: -6px; top: 112px; font: 900 34px/1 {AR_TEXT}; color: {RED}; border: 3px solid {RED};
      padding: 10px 16px 12px; border-radius: 8px; transform: rotate(-7deg); background: rgba(7,7,10,.85); white-space: nowrap; }}
""", f"""
    <div id="d-card" data-layout-allow-overflow>
      <div id="d-head"><div id="d-dsm">DSM-5</div><div id="d-sub">{spans(['الكتاب', 'ديال', 'الأمراض', 'النفسية'])}</div></div>
      <div id="d-div"></div>
      <div id="d-h2">{spans(['العلامات', 'ديال'])} <span class="hl">{spans(['الشخصية', 'النرجسية'])}</span></div>
      <div id="d-rows" data-layout-allow-overflow>{rows}</div>
    </div>
""", f"""
      tl.fromTo('#d-card', {{ opacity: 0, y: 80, rotationX: 18, transformPerspective: 1400 }}, {{ opacity: 1, y: 0, rotationX: 0, duration: 0.8, ease: 'expo.out' }}, 0);
      tl.fromTo('#d-dsm', {{ opacity: 0, scale: 1.5 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: 'expo.out' }}, {G(s, 9.76)});
{reveal('#d-sub .w', [G(s, 10.58), G(s, 11.42), G(s, 11.76), G(s, 12.12)])}
      tl.fromTo('#d-div', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: 'expo.out' }}, {G(s, 12.5)});
{reveal('#d-h2 .w', [G(s, 13.74), G(s, 14.34), G(s, 14.42), G(s, 14.94)])}
      tl.fromTo('.d-row', {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', stagger: 0.09 }}, {G(s, 13.24)});
      // pointer to criterion 4, click, tick
      tl.fromTo('#d-cur', {{ x: -260, y: 420, opacity: 0 }}, {{ x: 0, y: 0, opacity: 1, duration: 1.0, ease: 'power3.inOut' }}, {G(s, 15.68)});
      click('#d-cur', {G(s, 16.92)});
      tl.to('#d-b{HI}', {{ backgroundColor: '{RED}', borderColor: '{RED}', duration: 0.12 }}, {G(s, 16.92)});
      tl.to('#d-t{HI}', {{ strokeDashoffset: 0, duration: 0.25, ease: 'power2.out' }}, {G(s, 16.95)});
      tl.fromTo('#d-b{HI}', {{ scale: 1.35 }}, {{ scale: 1, duration: 0.4, ease: 'back.out(3)', immediateRender: false }}, {G(s, 16.92)});
      tl.to('#d-hl{HI}', {{ scaleX: 1, duration: 0.45, ease: 'power3.out' }}, {G(s, 17.0)});
      tl.to('#d-r{HI} .d-txt', {{ color: '#ffffff', fontWeight: 800, duration: 0.2 }}, {G(s, 17.0)});
      tl.to('.d-row:not(#d-r{HI})', {{ opacity: 0.32, duration: 0.5 }}, {G(s, 17.1)});
      tl.to('#d-cur', {{ opacity: 0, duration: 0.3 }}, {G(s, 17.7)});
      tl.fromTo('#d-stamp', {{ opacity: 0, scale: 1.7 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }}, {G(s, 17.64)});
      tl.fromTo('#d-r{HI}', {{ scale: 1 }}, {{ scale: 1.05, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }}, {G(s, 17.97)});
      tl.to('#d-card', {{ opacity: 0, y: -60, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' }}, 9.45);
""")

# ------------------------------------------------------------------ 4. 1938, Otto Fenichel, Waterhouse
s = 's4-fenichel'
F[s] = scene(s, f"""
    #f-plate {{ left: 0; top: 0; width: 1080px; height: 1320px;
      -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 98%); mask-image: linear-gradient(180deg, #000 55%, transparent 98%); }}
    #f-plate img {{ left: 0; top: 0; height: 1320px; width: 2313px; }}
    #f-shade {{ position: absolute; left: 0; top: 560px; width: 1080px; height: 800px; background: linear-gradient(180deg, rgba(7,7,10,0), rgba(7,7,10,.88) 50%, #07070a); }}
    #f-a {{ top: 760px; }}
    #f-year {{ font: 400 230px/0.9 {LATIN}; letter-spacing: 0.02em; text-shadow: 0 10px 40px rgba(0,0,0,.7); }}
    #f-who {{ margin-top: 16px; font: 600 36px/1.4 {AR_TEXT}; color: #c9c4bf; }}
    #f-name {{ font: 900 70px/1.4 {AR_TITLE}; }}
    #f-b {{ top: 840px; }}
    #f-say {{ font: 600 40px/1.4 {AR_TEXT}; color: #c9c4bf; }}
    #f-term {{ font: 900 84px/1.45 {AR_TITLE}; color: {RED}; text-shadow: 0 8px 40px rgba(209,26,39,.35); }}
    #f-en {{ font: italic 500 34px/1.3 'Inter', sans-serif; color: #9a9590; direction: ltr; margin-top: 4px; }}
""", f"""
    <div class="plate" id="f-plate"><img id="f-img" src="assets/img/waterhouse.jpg" alt="Waterhouse, Écho et Narcisse" /></div>
    <div id="f-shade"></div>
    <div class="box" id="f-a">
      <div id="f-year">1900</div>
      <div id="f-who">{spans(['واحد', 'المحلل', 'النفسي'])}</div>
      <div id="f-name">{spans(['أوتو', 'فينيكل'])}</div>
    </div>
    <div class="box" id="f-b">
      <div id="f-say">{spans(['عطا', 'لهاد', 'الحاجة', 'سمية:'])}</div>
      <div id="f-term">{spans(['«الإمداد', 'النرجسي»'])}</div>
      <div id="f-en">narcissistic supply</div>
    </div>
""", f"""
      tl.fromTo('#f-plate', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.6, ease: 'none' }}, 0);
      tl.fromTo('#f-img', {{ x: 0, scale: 1.06 }}, {{ x: -1233, scale: 1.0, duration: 8.5, ease: 'sine.inOut' }}, 0);
      tl.fromTo('#f-year', {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }}, {G(s, 19.0)});
      count('#f-year', 1900, 1938, {G(s, 19.0)}, 0.9, 'expo.out', n => String(n));
{reveal('#f-who .w', [G(s, 20.8), G(s, 21.64), G(s, 22.06)])}
      tl.fromTo('#f-name .w', {{ opacity: 0, y: 30, filter: 'blur(12px)' }}, {{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'power3.out', stagger: 0.3 }}, {G(s, 22.98)});
      tl.to('#f-a', {{ opacity: 0, y: -80, filter: 'blur(10px)', duration: 0.45, ease: 'power2.in' }}, {G(s, 23.6)});
{reveal('#f-say .w', [G(s, 23.76), G(s, 24.4), G(s, 24.58), G(s, 24.96)])}
      tl.fromTo('#f-term .w', {{ opacity: 0, scale: 1.4, filter: 'blur(16px)' }}, {{ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out', stagger: 0.56 }}, {G(s, 26.0)});
      tl.fromTo('#f-en', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, {G(s, 26.3)});
      tl.to(['#f-b', '#f-plate'], {{ opacity: 0, duration: 0.35, ease: 'power2.in' }}, 8.15);
""")

# ------------------------------------------------------------------ 5/6. the gauge: fills, drains, breaks
R, C = 210, 2 * 3.14159265 * 210
SEGS = 12


def arc(i, n=SEGS, r=R, cx=280, cy=280, gap=3.5):
    import math
    a0 = math.radians(-90 + i * 360 / n + gap / 2)
    a1 = math.radians(-90 + (i + 1) * 360 / n - gap / 2)
    x0, y0, x1, y1 = cx + r * math.cos(a0), cy + r * math.sin(a0), cx + r * math.cos(a1), cy + r * math.sin(a1)
    return f'M{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f}'


GAUGE_CSS = f"""
    #g-wrap {{ position: absolute; left: 180px; top: 430px; width: 560px; height: 560px; }}
    #g-svg {{ position: absolute; inset: 0; width: 560px; height: 560px; overflow: visible; }}
    #g-track {{ fill: none; stroke: #1d1b1f; stroke-width: 24; }}
    #g-fill {{ fill: none; stroke: #f2f0ee; stroke-width: 24; stroke-linecap: round; stroke-dasharray: {C:.1f}; transform: rotate(-90deg); transform-origin: 280px 280px; filter: drop-shadow(0 0 18px rgba(242,240,238,.45)); }}
    #g-pct {{ position: absolute; left: 0; top: 168px; width: 560px; text-align: center; font: 400 170px/1 {LATIN}; direction: ltr; }}
    #g-lbl {{ position: absolute; left: 0; top: 352px; width: 560px; text-align: center; font: 700 36px/1.3 {AR_TEXT}; color: #a9a39d; direction: rtl; }}
    .g-seg {{ fill: none; stroke: #4a1418; stroke-width: 24; opacity: 0; }}
"""


def gauge_html(pct):
    segs = ''.join(f'<path class="g-seg" id="g-s{i}" d="{arc(i)}"/>' for i in range(SEGS))
    return f"""
    <div id="g-wrap" data-layout-allow-overflow>
      <svg id="g-svg" viewBox="0 0 560 560"><circle id="g-track" cx="280" cy="280" r="{R}"/>
        <circle id="g-fill" cx="280" cy="280" r="{R}" style="stroke-dashoffset:{C * (1 - pct / 100):.1f}"/>{segs}</svg>
      <div id="g-pct">{pct}%</div>
      <div id="g-lbl">قيمة الذات</div>
    </div>"""


s = 's5-supply'
F[s] = scene(s, GAUGE_CSS + f"""
    .pill {{ position: absolute; top: 300px; height: 92px; padding: 0 36px; border-radius: 46px; font: 800 46px/92px {AR_TEXT};
      background: #f2f0ee; color: #07070a; direction: rtl; white-space: nowrap; box-shadow: 0 14px 40px rgba(0,0,0,.5); }}
    #p-a {{ left: 470px; }}
    #p-b {{ left: 160px; }}
    #p-txt {{ top: 1050px; font: 800 50px/1.45 {AR_TEXT}; }}
""", gauge_html(0) + f"""
    <div class="pill" id="p-a" data-layout-ignore>الاهتمام</div>
    <div class="pill" id="p-b" data-layout-ignore>الإعجاب</div>
    <div class="box" id="p-txt">{spans(['بلا', 'بيهم…', 'ما', 'كيحسش', 'بقيمتو'], red=(4,))}</div>
""", f"""
      tl.fromTo('#g-wrap', {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' }}, 0);
      [['#p-a', {G(s, 28.12)}, 0, 46], ['#p-b', {G(s, 28.88)}, 46, 100]].forEach(([p, t, a, b]) => {{
        tl.fromTo(p, {{ opacity: 0, y: -60, scale: 0.7 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2.5)' }}, t);
        tl.to(p, {{ x: p === '#p-a' ? -160 : 150, y: 300, scale: 0.15, opacity: 0, duration: 0.5, ease: 'power3.in' }}, t + 0.45);
        tl.fromTo('#g-fill', {{ strokeDashoffset: {C:.1f} * (1 - a / 100) }}, {{ strokeDashoffset: {C:.1f} * (1 - b / 100), duration: 0.7, ease: 'expo.out', immediateRender: false }}, t + 0.95);
        count('#g-pct', a, b, t + 0.95, 0.7, 'expo.out', n => n + '%');
        tl.fromTo('#g-wrap', {{ scale: 1.06 }}, {{ scale: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }}, t + 0.95);
      }});
{reveal('#p-txt .w', [G(s, 30.12), G(s, 30.7), G(s, 31.08), G(s, 31.52), G(s, 32.1)])}
      tl.fromTo('#g-fill', {{ filter: 'drop-shadow(0 0 18px rgba(242,240,238,.45))' }}, {{ filter: 'drop-shadow(0 0 40px rgba(242,240,238,.9))', duration: 0.3, yoyo: true, repeat: 1, immediateRender: false }}, {G(s, 32.1)});
      tl.to('#p-txt', {{ opacity: 0, duration: 0.3 }}, 5.2);
""")

s = 's6-kohut'
F[s] = scene(s, GAUGE_CSS + f"""
    #k-tag {{ top: 300px; }}
    #k-name {{ font: 900 66px/1.4 {AR_TITLE}; }}
    #k-role {{ font: 600 32px/1.3 {AR_TEXT}; color: #a9a39d; }}
    #k-txt {{ top: 1050px; font: 800 50px/1.45 {AR_TEXT}; }}
    #k-big {{ top: 1010px; font: 900 112px/1.3 {AR_TITLE}; color: {RED}; }}
    #k-in {{ font-size: 70px; color: #f2f0ee; display: block; }}
""", gauge_html(100) + f"""
    <div class="box" id="k-tag"><div id="k-name">{spans(['هاينز', 'كوهوت'])}</div><div id="k-role">محلل نفسي</div></div>
    <div class="box" id="k-txt">{spans(['إلا', 'تقطع', 'الإمداد…'], red=(1,))}</div>
    <div class="box" id="k-big"><span class="w">يتهرّس</span> <span class="w" id="k-in">من الداخل</span></div>
""", f"""
      tl.fromTo('#k-name .w', {{ opacity: 0, y: 30, filter: 'blur(12px)' }}, {{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'power3.out', stagger: 0.34 }}, {G(s, 33.72)});
      tl.fromTo('#k-role', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {G(s, 34.3)});
{reveal('#k-txt .w', [G(s, 34.5), G(s, 35.0), G(s, 35.94)])}
      // supply cut: the gauge drains and turns red
      const dr = {G(s, 35.1)}, dd = {round(G(s, 37.6) - G(s, 35.1), 2)};
      tl.fromTo('#g-fill', {{ strokeDashoffset: 0, stroke: '#f2f0ee' }}, {{ strokeDashoffset: {C * 0.93:.1f}, stroke: '{RED}', duration: dd, ease: 'power2.in' }}, dr);
      count('#g-pct', 100, 7, dr, dd, 'power2.in', n => n + '%');
      tl.to('#g-pct', {{ color: '{RED}', duration: dd, ease: 'power2.in' }}, dr);
      [0, 0.45, 0.9, 1.3, 1.65, 1.95, 2.2].forEach((o, i) => tl.fromTo('#g-wrap', {{ scale: 1.035 }}, {{ scale: 1, duration: 0.22, ease: 'power2.out', immediateRender: false }}, dr + o));
      // collapse: the ring breaks into pieces that fall
      const br = {G(s, 37.76)};
      tl.to(['#k-tag', '#k-txt'], {{ opacity: 0, duration: 0.25 }}, br - 0.2);
      tl.set('.g-seg', {{ opacity: 1 }}, br);
      tl.set(['#g-track', '#g-fill'], {{ opacity: 0 }}, br);
      for (let i = 0; i < {SEGS}; i++) {{
        const side = Math.cos((i / {SEGS}) * 6.283 - 1.571);
        tl.to('#g-s' + i, {{ y: 900 + (i % 4) * 90, x: side * (80 + (i * 37) % 70), rotation: (i % 2 ? 1 : -1) * (40 + (i * 23) % 60), opacity: 0,
          transformOrigin: '50% 50%', duration: 1.3 + (i % 3) * 0.15, ease: 'power2.in' }}, br + (i % 5) * 0.03);
      }}
      tl.to(['#g-pct', '#g-lbl'], {{ y: 500, rotation: 8, opacity: 0, duration: 1.0, ease: 'power2.in' }}, br + 0.05);
      tl.fromTo('#g-wrap', {{ x: -12 }}, {{ x: 0, duration: 0.3, ease: 'elastic.out(1, 0.3)', immediateRender: false }}, br);
      tl.fromTo('#k-big .w:first-child', {{ opacity: 0, scale: 1.5, filter: 'blur(14px)' }}, {{ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.4, ease: 'expo.out' }}, br + 0.15);
      tl.fromTo('#k-in', {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }}, {G(s, 38.36)});
      tl.to('#k-big', {{ opacity: 0, filter: 'blur(10px)', duration: 0.3 }}, 6.2);
""")



def pfx(text, n):
    for a, b in (('#g-', f'#g{n}-'), ('.g-seg', f'.g{n}-seg'), ('id="g-', f'id="g{n}-'), ('class="g-', f'class="g{n}-'), ('url(#g-', f'url(#g{n}-')):
        text = text.replace(a, b)
    return text


F['s5-supply'] = pfx(F['s5-supply'], 5)
F['s6-kohut'] = pfx(F['s6-kohut'], 6)

# ------------------------------------------------------------------ 7. critique: the Arnolfini mirror cracks
MX, MY = 554, 433       # the convex mirror in the painting, at 1080 px wide
CRACKS = ['M0 0 L38 -22 L70 -30 L112 -64', 'M0 0 L-30 -34 L-44 -80 L-80 -118', 'M0 0 L46 18 L88 12 L130 40',
          'M0 0 L-40 14 L-86 6 L-128 30', 'M0 0 L8 46 L-6 92 L12 134', 'M0 0 L-18 -42 L4 -88', 'M38 -22 L52 6',
          'M-40 14 L-52 52', 'M8 46 L42 68', 'M0 0 L30 -48 L22 -100']
s = 's7-critique'
F[s] = scene(s, f"""
    #c-plate {{ left: 0; top: 0; width: 1080px; height: 1340px;
      -webkit-mask-image: linear-gradient(180deg, #000 60%, transparent 98%); mask-image: linear-gradient(180deg, #000 60%, transparent 98%); }}
    #c-plate img {{ left: 0; top: 0; width: 1080px; height: 1477px; transform-origin: {MX}px {MY}px; }}
    #c-cracks {{ position: absolute; left: {MX - 200}px; top: {MY - 200}px; width: 400px; height: 400px; overflow: visible; transform-origin: 200px 200px; }}
    #c-cracks path {{ fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; filter: drop-shadow(0 0 5px rgba(255,255,255,.9)); }}
    #c-flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; }}
    #c-shade {{ position: absolute; left: 0; top: 700px; width: 1080px; height: 700px; background: linear-gradient(180deg, rgba(7,7,10,0), rgba(7,7,10,.9) 45%, #07070a); }}
    #c-dark {{ position: absolute; inset: 0; background: #07070a; opacity: 0; }}
    #c-vig {{ position: absolute; inset: 0; box-shadow: inset 0 0 260px 40px rgba(209,26,39,.85); opacity: 0; }}
    .c-t {{ top: 860px; }}
    #c-q {{ font: 900 116px/1.35 {AR_TITLE}; }}
    #c-w {{ font: 900 120px/1.35 {AR_TITLE}; color: {RED}; }}
    #c-w2 {{ display: block; font-size: 76px; color: #f2f0ee; }}
    #c-ask {{ top: 560px; font: 700 50px/1.4 {AR_TEXT}; color: #a9a39d; }}
    #c-def {{ top: 700px; font: 900 96px/1.35 {AR_TITLE}; }}
    #c-att {{ top: 860px; font: 900 150px/1.3 {AR_TITLE}; color: {RED}; text-shadow: 0 10px 60px rgba(209,26,39,.5); }}
""", f"""
    <div class="plate" id="c-plate"><img id="c-img" src="assets/img/arnolfini.jpg" alt="Van Eyck, Les Époux Arnolfini" />
      <svg id="c-cracks" viewBox="-200 -200 400 400">{''.join(f'<path d="{d}" pathLength="1"/>' for d in CRACKS)}</svg></div>
    <div id="c-shade"></div>
    <div id="c-flash"></div>
    <div id="c-dark"></div>
    <div id="c-vig"></div>
    <div class="box c-t" id="c-q">والنقد؟</div>
    <div class="box c-t" id="c-w"><span class="w" id="c-w1">جرح…</span><span class="w" id="c-w2">جرح نرجسي</span></div>
    <div class="box" id="c-ask">{spans(['وشنو', 'كيدير؟'])}</div>
    <div class="box" id="c-def">{spans(['كيدافع', 'على', 'راسو…'])}</div>
    <div class="box" id="c-att"><span class="w">وكيهجم!</span></div>
""", f"""
      const hit = {G(s, 41.4)};
      tl.fromTo('#c-plate', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, ease: 'none' }}, 0);
      tl.fromTo('#c-img', {{ scale: 1.0 }}, {{ scale: 1.75, duration: hit, ease: 'power2.inOut' }}, 0);
      tl.to('#c-img', {{ scale: 1.85, duration: 8.1 - hit, ease: 'none' }}, hit);
      tl.set('#c-cracks', {{ scale: 1.75 }}, 0);
      tl.fromTo('#c-q', {{ opacity: 0, y: 30, filter: 'blur(12px)' }}, {{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'power3.out' }}, {G(s, 39.4)});
      tl.to('#c-q', {{ opacity: 0, duration: 0.2 }}, hit - 0.25);
      // the mirror cracks
      tl.fromTo('#c-cracks path', {{ strokeDashoffset: 1, strokeDasharray: 1 }}, {{ strokeDashoffset: 0, duration: 0.22, ease: 'power3.out', stagger: 0.015 }}, hit);
      tl.fromTo('#c-flash', {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }}, hit);
      [[10, -6], [-8, 5], [5, -3], [0, 0]].forEach(([x, y], i) => tl.set('#c-plate', {{ x, y }}, hit + i / 30));
      tl.fromTo('#c-w1', {{ opacity: 0, scale: 1.5 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }}, hit);
      tl.fromTo('#c-w2', {{ opacity: 0, y: 24, filter: 'blur(10px)' }}, {{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power3.out' }}, {G(s, 41.82)});
      tl.to('#c-w', {{ opacity: 0, y: -40, duration: 0.3, ease: 'power2.in' }}, {G(s, 43.5)});
      tl.to('#c-dark', {{ opacity: 0.72, duration: 0.5 }}, {G(s, 43.5)});
{reveal('#c-ask .w', [G(s, 43.68), G(s, 44.06)])}
      tl.fromTo('#c-def .w', {{ opacity: 0, scale: 1.25, filter: 'blur(12px)' }}, {{ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.3, ease: 'expo.out', stagger: 0.3 }}, {G(s, 44.44)});
      tl.to(['#c-ask', '#c-def'], {{ opacity: 0, y: -140, duration: 0.4, ease: 'power2.inOut' }}, {G(s, 46.3)});
      tl.fromTo('#c-att .w', {{ opacity: 0, scale: 2.2 }}, {{ opacity: 1, scale: 1, duration: 0.28, ease: 'expo.out' }}, {G(s, 46.82)});
      tl.fromTo('#c-vig', {{ opacity: 1 }}, {{ opacity: 0.25, duration: 0.55, ease: 'power2.out', immediateRender: false }}, {G(s, 46.82)});
      [[14, 0], [-10, 0], [6, 0], [0, 0]].forEach(([x], i) => tl.set('#c-att', {{ x }}, {G(s, 46.82)} + 0.28 + i / 30));
      tl.to(['#c-plate', '#c-shade', '#c-dark', '#c-vig', '#c-att', '#c-ask', '#c-def'], {{ opacity: 0, duration: 0.3 }}, 7.8);
""")

# ------------------------------------------------------------------ 8. the fragile narcissist: what is under the water
s = 's8-fragile'
F[s] = scene(s, f"""
    #v-plate {{ left: 0; top: 0; width: 1080px; height: 1308px; opacity: 0.5;
      -webkit-mask-image: linear-gradient(180deg, #000 60%, transparent 98%); mask-image: linear-gradient(180deg, #000 60%, transparent 98%); }}
    #v-plate img {{ left: 0; top: 0; width: 1080px; height: 1308px; }}
    #v-tag {{ top: 300px; font: 800 48px/1.4 {AR_TEXT}; }}
    #v-tag .q {{ color: {RED}; }}
    #v-line {{ position: absolute; left: 140px; top: 760px; width: 640px; height: 3px; background: linear-gradient(90deg, transparent, rgba(242,240,238,.8), transparent); transform-origin: 50% 50%; }}
    #v-top {{ top: 650px; font: 900 76px/1.4 {AR_TITLE}; white-space: nowrap; }}
    #v-ref {{ top: 772px; height: 220px; }}
    #v-mir {{ white-space: nowrap; font: 900 76px/1.4 {AR_TITLE}; transform: scaleY(-1); opacity: 0.32;
      -webkit-mask-image: linear-gradient(0deg, #000 30%, transparent 100%); mask-image: linear-gradient(0deg, #000 30%, transparent 100%); filter: url(#v-rip); }}
    #v-arrow {{ position: absolute; left: 448px; top: 1000px; width: 24px; height: 90px; }}
    #v-arrow path {{ fill: none; stroke: #a9a39d; stroke-width: 3; }}
    #v-low {{ top: 1080px; font: 900 72px/1.4 {AR_TITLE}; color: {RED}; }}
""", f"""
    <svg width="0" height="0" style="position:absolute"><filter id="v-rip" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence id="v-turb" type="fractalNoise" baseFrequency="0.010 0.09" numOctaves="2" seed="4"/>
      <feDisplacementMap in="SourceGraphic" scale="16"/></filter></svg>
    <div class="plate" id="v-plate"><img id="v-img" src="assets/img/caravage.jpg" alt="Le Caravage, Narcisse" /></div>
    <div class="box" id="v-tag">{spans(['النرجسي', 'اللي', 'كيسميوه'])} <span class="w q">«الهش»</span></div>
    <div class="box" id="v-top">{spans(['الحاجة', 'للإعجاب'])}</div>
    <div id="v-line"></div>
    <div class="box" id="v-ref"><div id="v-mir">الحاجة للإعجاب</div></div>
    <svg id="v-arrow" viewBox="0 0 24 90"><path d="M12 0 L12 84 M3 74 L12 86 L21 74" pathLength="1"/></svg>
    <div class="box" id="v-low">{spans(['ما', 'كيقدّرش', 'راسو', 'مزيان'])}</div>
""", f"""
      tl.fromTo('#v-plate', {{ opacity: 0 }}, {{ opacity: 0.5, duration: 0.8, ease: 'none' }}, 0);
      tl.fromTo('#v-img', {{ scale: 1.0, y: 0 }}, {{ scale: 1.12, y: -60, duration: 7.2, ease: 'sine.inOut' }}, 0);
{reveal('#v-tag .w', [G(s, 47.66), G(s, 48.94), G(s, 49.08)])}
      tl.fromTo('#v-tag .q', {{ opacity: 0, scale: 1.4 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'expo.out' }}, {G(s, 49.58)});
      tl.fromTo('#v-line', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.8, ease: 'expo.out' }}, {G(s, 50.0)});
{reveal('#v-top .w', [G(s, 50.08), G(s, 51.2)])}
      tl.fromTo('#v-mir', {{ opacity: 0 }}, {{ opacity: 0.32, duration: 0.8, ease: 'power2.out' }}, {G(s, 50.3)});
      tl.fromTo('#v-turb', {{ attr: {{ baseFrequency: '0.010 0.09' }} }}, {{ attr: {{ baseFrequency: '0.014 0.05' }}, duration: 7.2 - {G(s, 50.3)}, ease: 'sine.inOut' }}, {G(s, 50.3)});
      tl.fromTo('#v-arrow path', {{ strokeDasharray: 1, strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }}, {G(s, 51.76)});
      // under the surface
      tl.fromTo('#v-low .w', {{ opacity: 0, rotationX: -90, transformPerspective: 800, transformOrigin: '50% 0%' }}, {{ opacity: 1, rotationX: 0, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.28 }}, {G(s, 52.5)});
      tl.to('#v-top', {{ opacity: 0.45, duration: 0.6 }}, {G(s, 52.5)});
      tl.to(['#v-plate', '#v-tag', '#v-top', '#v-line', '#v-ref', '#v-arrow', '#v-low'], {{ opacity: 0, duration: 0.3 }}, 6.9);
""")

# ------------------------------------------------------------------ 9. one trait is not a diagnosis
s = 's9-trait'
F[s] = scene(s, f"""
    #x-top {{ top: 320px; font: 700 50px/1.4 {AR_TEXT}; color: #c9c4bf; }}
    #x-grid {{ position: absolute; left: 290px; top: 470px; width: 340px; display: grid; grid-template-columns: repeat(3, 90px); gap: 35px; direction: rtl; }}
    .x-b {{ width: 90px; height: 90px; border: 4px solid #3a3538; border-radius: 16px; position: relative; }}
    .x-b.on {{ border-color: {RED}; background: {RED}; }}
    .x-b svg {{ position: absolute; inset: 10px; width: 62px; height: 62px; }}
    .x-b path {{ fill: none; stroke: #fff; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; }}
    #x-n {{ top: 846px; font: 400 96px/1 {LATIN}; direction: ltr; color: #a9a39d; }}
    #x-n b {{ color: {RED}; font-weight: 400; }}
    #x-stamp {{ position: absolute; left: 170px; top: 1000px; width: 580px; white-space: nowrap; text-align: center; font: 900 68px/1.3 {AR_TITLE}; color: {RED};
      border: 6px solid {RED}; border-radius: 14px; padding: 8px 0 18px; transform: rotate(-6deg); direction: rtl; background: rgba(7,7,10,.6); }}
    #x-note {{ top: 1196px; font: 600 28px/1.3 {AR_TEXT}; color: #8d8781; }}
""", f"""
    <div class="box" id="x-top">{spans(['ولكن', 'رد', 'البال:', 'صفة', 'وحدة'], red=(3, 4))}</div>
    <div id="x-grid">{''.join(f'<div class="x-b{" on" if i == HI else ""}">' + ('<svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7"/></svg>' if i == HI else '') + '</div>' for i in range(9))}</div>
    <div class="box" id="x-n"><b>1</b> / 9</div>
    <div id="x-stamp" data-layout-allow-overlap>ماشي تشخيص</div>
    <div class="box" id="x-note">خاص 5 علامات على الأقل حسب DSM-5</div>
""", f"""
{reveal('#x-top .w', [G(s, 54.89), G(s, 55.18), G(s, 55.42), G(s, 55.86), G(s, 56.7)])}
      tl.fromTo('.x-b', {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', stagger: 0.04 }}, 0.15);
      tl.fromTo('.x-b.on', {{ scale: 1 }}, {{ scale: 1.18, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }}, {G(s, 56.7)});
      tl.fromTo('#x-n', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {G(s, 56.7)});
      tl.fromTo('#x-stamp', {{ opacity: 0, scale: 2.2 }}, {{ opacity: 1, scale: 1, duration: 0.25, ease: 'power4.in' }}, {G(s, 57.26) - 0.25});
      [[8, -4], [-6, 3], [3, -2], [0, 0]].forEach(([x, y], i) => tl.set(['#x-grid', '#x-n'], {{ x, y }}, {G(s, 57.26)} + i / 30));
      tl.fromTo('#x-note', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {G(s, 55.86)});
      tl.to(['#x-top', '#x-grid', '#x-n', '#x-stamp', '#x-note'], {{ opacity: 0, duration: 0.25 }}, 3.55);
""")

# ------------------------------------------------------------------ 10. end
s = 's10-end'
F[s] = scene(s, f"""
    #e-wrap {{ top: 460px; }}
    #e-title {{ font: 400 156px/0.95 {LATIN}; letter-spacing: 0.02em; direction: ltr; }}
    #e-title span {{ display: inline-block; }}
    #e-rule {{ width: 320px; height: 7px; background: {RED}; margin: 26px auto 0; }}
    #e-tag {{ margin-top: 30px; font: 800 52px/1.45 {AR_TEXT}; color: {RED}; padding: 0 40px; }}
    #e-cred {{ top: 1010px; font: 500 28px/1.5 {AR_TEXT}; color: #8d8781; }}
""", f"""
    <div class="box" id="e-wrap">
      <div id="e-title"><span id="e-d">DARK</span><br><span id="e-p">PSYCHOLOGY</span></div>
      <div id="e-rule"></div>
      <div id="e-tag">{spans(['باش', 'تفهم،', 'ماشي', 'باش', 'تحكم', 'على', 'الناس.'])}</div>
    </div>
    <div class="box" id="e-cred">الصور: ويكيميديا كومنز (ملك عام)<br>كارافاجيو، «نرسيس» · ووترهاوس، «إيكو ونرسيس» (1903)<br>فان آيك، «زوجان أرنولفيني» (1434)<br>المصادر: ويكيبيديا</div>
""", f"""
      tl.fromTo('#e-d', {{ opacity: 0, scaleX: 1.6, filter: 'blur(14px)' }}, {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' }}, {G(s, 58.69)});
      tl.fromTo('#e-p', {{ opacity: 0, scaleX: 1.6, filter: 'blur(14px)' }}, {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' }}, {G(s, 59.12)});
      tl.fromTo('#e-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.7, ease: 'expo.out' }}, {G(s, 59.5)});
{reveal('#e-tag .w', [G(s, 60.18), G(s, 60.3), G(s, 60.72), G(s, 61.46), G(s, 61.62), G(s, 61.92), G(s, 62.08)])}
      tl.fromTo('#e-cred', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.8 }}, 2.6);
      tl.fromTo('#e-wrap', {{ scale: 1.04 }}, {{ scale: 1, duration: 8.1, ease: 'power1.out' }}, 0);
      tl.to(['#e-wrap', '#e-cred'], {{ opacity: 0, duration: 0.6, ease: 'none' }}, 7.5);
""")

# ------------------------------------------------------------------ dust
DUST = open(os.path.join(ROOT, 'compositions', 'fx-dust.html')).read()
DUST = DUST.replace('const DUR = 75;', f'const DUR = {int(TOTAL)};')


# ------------------------------------------------------------------ sound
def sfx(i, f, at, onset, dur, vol, extra=''):
    """Place a sound so its first strong onset lands one frame after the picture."""
    return (i, f, round(at + 0.033 - onset, 2), dur, vol, extra)


ON = {'impact-bass-1.mp3': 0.045, 'impact-bass-2.mp3': 0.015, 'whoosh-short.mp3': 0.065, 'key-press.mp3': 0.07}
g = lambda vo_t: vo_t + VO
K = 'key-press.mp3'
SFX = [
    sfx('fx-c1', K, g(2.06), ON[K], 0.3, 0.55),
    sfx('fx-c2', K, g(3.07), ON[K], 0.3, 0.55),
    *[sfx(f'fx-cr{i}', K, 3.41 + 0.2 * i, ON[K], 0.3, 0.3) for i in range(5)],
    sfx('fx-t', 'whoosh-short.mp3', 5.12, ON['whoosh-short.mp3'], 0.57, 0.35),
    sfx('fx-th', 'impact-bass-1.mp3', 5.15, ON['impact-bass-1.mp3'], 1.8, 0.15, ' data-fade-out="0.6"'),
    sfx('fx-dsm', K, g(9.76), ON[K], 0.3, 0.45),
    sfx('fx-tick', K, g(16.92), ON[K], 0.3, 0.6),
    sfx('fx-stamp', 'impact-bass-2.mp3', g(17.97), ON['impact-bass-2.mp3'], 1.2, 0.12, ' data-fade-out="0.5"'),
    sfx('fx-f', 'whoosh-short.mp3', 19.32, ON['whoosh-short.mp3'], 0.57, 0.3),
    sfx('fx-year', K, g(19.0) + 0.55, ON[K], 0.3, 0.45),
    sfx('fx-term', 'impact-bass-1.mp3', g(26.0), ON['impact-bass-1.mp3'], 1.8, 0.09, ' data-fade-out="0.6"'),
    sfx('fx-p1', K, g(28.12), ON[K], 0.3, 0.5),
    sfx('fx-p2', K, g(28.88), ON[K], 0.3, 0.5),
    sfx('fx-break', 'impact-bass-2.mp3', g(37.76), ON['impact-bass-2.mp3'], 2.2, 0.1, ' data-fade-out="0.8"'),
    ('fx-zoom', 'whoosh-cinematic.mp3', round(g(41.4) - 0.503 + 0.033, 2), 1.0, 0.12, ' data-media-start="2.0" data-fade-out="0.3"'),
    sfx('fx-crack', 'impact-bass-1.mp3', g(41.4), ON['impact-bass-1.mp3'], 2.0, 0.08, ' data-fade-out="0.6"'),
    sfx('fx-att', 'impact-bass-2.mp3', g(46.82), ON['impact-bass-2.mp3'], 2.0, 0.12, ' data-fade-out="0.7"'),
    sfx('fx-v', 'whoosh-short.mp3', 47.92, ON['whoosh-short.mp3'], 0.57, 0.28),
    sfx('fx-x', K, g(57.26), ON[K], 0.3, 0.5),
    sfx('fx-xh', 'impact-bass-1.mp3', g(57.26), ON['impact-bass-1.mp3'], 1.6, 0.12, ' data-fade-out="0.5"'),
    sfx('fx-end', 'impact-bass-2.mp3', g(58.69), ON['impact-bass-2.mp3'], 2.4, 0.1, ' data-fade-out="0.9"'),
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
      data-fps="60" data-motion-blur="on" data-motion-blur-shutter="180">
{hosts}
      <div id="dust" data-composition-id="fx-dust" data-composition-src="compositions/fx-dust.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>

      <audio id="vo" class="clip" src="assets/vo/ezzine-narc.mp3" data-start="{VO}" data-duration="62.93" data-track-index="3" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/music/bed-long.wav" data-start="0" data-duration="{TOTAL}" data-track-index="4" data-volume="0.26" data-fade-in="0.5" data-fade-out="4"></audio>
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
