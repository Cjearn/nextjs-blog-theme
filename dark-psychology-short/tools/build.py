#!/usr/bin/env python3
"""Dark psychology, 9:16 Short (1080x1920), timed to the Paul K voiceover.

Same animations as the 16:9 film in ../dark-psychology, re-laid out for vertical:
every word sits inside the band TikTok, Reels and Shorts all leave clear
(x 120-880, y 288-1248). Scene times come from a word-level transcript of the
voiceover (VO starts at 0.3 s). Run: python3 tools/build.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = 0.3          # the voiceover starts 0.3 s in
TOTAL = 75.0

# (id, start, duration)
SCENES = [
    ('s1-hook', 0.0, 6.2),
    ('s2-title', 6.2, 5.7),
    ('s3-triad', 11.9, 11.8),
    ('s4-narcisse', 23.7, 9.6),
    ('s5-machiavel', 33.3, 9.0),
    ('s6-psycho', 42.3, 8.8),
    ('s7-gaslight', 51.1, 13.8),
    ('s8-end', 64.9, 10.1),
]
START = {s: t for s, t, _ in SCENES}


def L(scene, word_t):
    """Local scene time of a word that starts at word_t in the voiceover file."""
    return round(word_t + VO - START[scene], 2)


ROOTCSS = "#root { position: absolute; inset: 0; overflow: hidden; background: #07070a; color: #f2f0ee; font-family: 'Inter', sans-serif; }"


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


def words_at(sel, times):
    return '\n'.join(
        f"      tl.fromTo(document.querySelectorAll('{sel}')[{i}], {{ opacity: 0, filter: 'blur(10px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.16, ease: 'power4.out' }}, {t});"
        for i, t in enumerate(times))


def spans(text, cls, red=()):
    return ' '.join(f'<span class="{cls}{" red" if i in red else ""}">{w}</span>' for i, w in enumerate(text.split(' ')))


F = {}

# ------------------------------------------------------------------ 1. hook
s = 's1-hook'
F[s] = scene(s, """
    .h1-line { position: absolute; left: 120px; width: 760px; top: 640px; text-align: center;
      font: 900 96px/1.05 'Inter', sans-serif; letter-spacing: -0.045em; }
    .h1-q { color: #bdb7b1; font-weight: 400; }
    #h1-c { top: 660px; font-size: 88px; }
    #h1-c .red { color: #d11a27; }
    .h1-w { display: inline-block; }
    #h1-bar { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; background: #d11a27; opacity: 0; }""", """
    <div class="h1-line" id="h1-a"><span class="h1-q">«&nbsp;</span>Tu as tout inventé.<span class="h1-q">&nbsp;»</span></div>
    <div class="h1-line" id="h1-b" style="opacity:0"><span class="h1-q">«&nbsp;</span>Ça n'est jamais arrivé.<span class="h1-q">&nbsp;»</span></div>
    <div class="h1-line" id="h1-c"><span class="h1-w">Ces</span> <span class="h1-w">phrases</span> <span class="h1-w">ont</span> <span class="h1-w red">un&nbsp;nom.</span></div>
    <div id="h1-bar"></div>""", f"""
      function glitch(sel, t, k = 1) {{
        const f = 1 / 30, xs = [-16, 11, -6, 0], sk = [10, -7, 3, 0];
        xs.forEach((x, i) => tl.set(sel, {{
          x: x * k, skewX: sk[i] * k,
          textShadow: i < 3 ? `${{8 * k}}px 0 rgba(209,26,39,.95), ${{-7 * k}}px 0 rgba(242,240,238,.35)` : 'none',
        }}, t + i * f));
      }}
      gsap.set('#h1-c .h1-w', {{ opacity: 0 }});
      tl.fromTo('#h1-a', {{ scale: 1.0 }}, {{ scale: 1.06, duration: 2.2, ease: 'power1.inOut' }}, 0);
      glitch('#h1-a', 0.55, 0.6);
      glitch('#h1-a', 2.05);
      tl.set('#h1-a', {{ opacity: 0 }}, 2.2);
      tl.set('#h1-b', {{ opacity: 1 }}, 2.2);
      glitch('#h1-b', 2.2);
      tl.fromTo('#h1-b', {{ scale: 1.06 }}, {{ scale: 1.0, duration: 1.6, ease: 'expo.out' }}, 2.2);
      glitch('#h1-b', 3.9);
      tl.set('#h1-b', {{ opacity: 0 }}, 4.05);
      tl.set('#h1-bar', {{ opacity: 0.85 }}, 4.05);
      tl.to('#h1-bar', {{ opacity: 0, duration: 0.25, ease: 'power2.out' }}, 4.05 + 1 / 30);
{words_at('#h1-c .h1-w', [L(s, 4.06), L(s, 4.42), L(s, 4.7), L(s, 5.08)])}
      glitch('#h1-c', 5.95, 1.2);""")

# ------------------------------------------------------------------ 2. title
s = 's2-title'
F[s] = scene(s, """
    #t2-cam { position: absolute; inset: 0; transform-origin: 540px 700px; }
    .t2-row { position: absolute; left: 0; width: 1080px; text-align: center; white-space: nowrap; font-family: 'League Gothic', sans-serif; text-transform: uppercase; }
    #t2-dark { top: 430px; font-size: 250px; line-height: 250px; letter-spacing: 0.02em; color: transparent; -webkit-text-stroke: 3px #d11a27; }
    #t2-psy { top: 660px; font-size: 168px; line-height: 168px; letter-spacing: 0.01em; color: #f2f0ee; }
    .t2-mask { display: inline-block; overflow: hidden; vertical-align: top; }
    .t2-l { display: inline-block; }
    .t2-sub { position: absolute; left: 120px; width: 760px; text-align: center; font: 700 48px/1.15 'Inter', sans-serif; letter-spacing: -0.02em; }
    #t2-s1 { top: 900px; color: #8e8a86; }
    #t2-s2 { top: 970px; color: #f2f0ee; }
    #t2-s2 b { color: #d11a27; }
    .t2-w { display: inline-block; }""", """
    <div id="t2-cam">
      <div class="t2-row" id="t2-dark"></div>
      <div class="t2-row" id="t2-psy"></div>
      <div class="t2-sub" id="t2-s1"><span class="t2-w">Un</span> <span class="t2-w">terme</span> <span class="t2-w">populaire.</span></div>
      <div class="t2-sub" id="t2-s2"><span class="t2-w"><b>Pas</b></span> <span class="t2-w">une</span> <span class="t2-w">discipline</span> <span class="t2-w">scientifique.</span></div>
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
      tl.fromTo(dark, {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.55, ease: 'expo.out', stagger: 0.07 }}, 0.05);
      tl.fromTo(psy, {{ yPercent: 105 }}, {{ yPercent: 0, duration: 0.55, ease: 'expo.out', stagger: 0.05 }}, 0.3);
      tl.fromTo('#t2-cam', {{ scale: 1 }}, {{ scale: 1.05, duration: 5.0, ease: 'none' }}, 0);
{words_at('#t2-s1 .t2-w', [L(s, 7.54), L(s, 7.76), L(s, 7.98)])}
{words_at('#t2-s2 .t2-w', [L(s, 9.16), L(s, 9.78), L(s, 10.0), L(s, 10.42)])}
      tl.to('#t2-cam', {{ scale: 9, duration: 0.6, ease: 'power3.in' }}, 5.05);
      tl.to('#t2-cam', {{ opacity: 0, duration: 0.2, ease: 'none' }}, 5.45);""")

# ------------------------------------------------------------------ 3. triad
s = 's3-triad'
TOP, BL, BR = (540, 900), (300, 1150), (760, 1150)
F[s] = scene(s, f"""
    #tr-cam {{ position: absolute; inset: 0; transform-origin: 0 0; }}
    #tr-head {{ position: absolute; left: 120px; top: 325px; width: 760px; }}
    #tr-title {{ font: 400 130px/0.9 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }}
    #tr-title span {{ display: block; }}
    #tr-title .red {{ color: #d11a27; }}
    #tr-cite {{ margin-top: 22px; font: 500 28px/1 'JetBrains Mono', monospace; color: #8e8a86; }}
    #tr-desc {{ margin-top: 26px; font: 700 40px/1.2 'Inter', sans-serif; letter-spacing: -0.02em; color: #d8d4d0; }}
    .tr-w {{ display: inline-block; }}
    #tr-svg {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; }}
    .tr-edge {{ fill: none; stroke: #d11a27; stroke-width: 3; stroke-dasharray: 100 120; stroke-dashoffset: 110; }}
    .tr-dot {{ fill: #d11a27; }}
    .tr-lab {{ position: absolute; width: 400px; margin-left: -200px; text-align: center; font: 700 38px/1 'Inter', sans-serif; letter-spacing: -0.02em; }}
    #tr-fill {{ fill: #d11a27; opacity: 0; }}""", f"""
    <div id="tr-cam">
      <div id="tr-head">
        <div id="tr-title"><span class="tr-t">La triade</span><span class="tr-t red">noire</span></div>
        <div id="tr-cite">Paulhus &amp; Williams, 2002</div>
        <div id="tr-desc">{spans('Trois traits de personnalité étudiés par la recherche.', 'tr-w')}</div>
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
      <div class="tr-lab" id="tr-l1" style="left:{TOP[0]}px; top:{TOP[1] - 70}px">Narcissisme</div>
      <div class="tr-lab" id="tr-l2" style="left:{BL[0]}px; top:{BL[1] + 34}px">Machiavélisme</div>
      <div class="tr-lab" id="tr-l3" style="left:{BR[0]}px; top:{BR[1] + 34}px">Psychopathie</div>
    </div>""", f"""
      tl.fromTo('.tr-t', {{ opacity: 0, filter: 'blur(10px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out', stagger: 0.25 }}, {L(s, 11.94)});
      tl.fromTo('#tr-cite', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: 'none' }}, {L(s, 13.5)});
{words_at('#tr-desc .tr-w', [L(s, t) for t in (16.18, 16.52, 16.66, 16.82, 17.56, 18.2, 18.36, 18.48)])}
      const corners = [['#tr-e1', '#tr-d1', '#tr-l1', {L(s, 19.56)}], ['#tr-e2', '#tr-d2', '#tr-l2', {L(s, 20.78)}], ['#tr-e3', '#tr-d3', '#tr-l3', {L(s, 21.96)}]];
      corners.forEach(([e, d, l, t]) => {{
        tl.fromTo(d, {{ scale: 0, transformOrigin: '50% 50%' }}, {{ scale: 1, duration: 0.35, ease: 'back.out(2)' }}, t);
        tl.fromTo(l, {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out' }}, t + 0.05);
        tl.to(e, {{ strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', autoRound: false }}, t + 0.1);
      }});
      tl.fromTo('#tr-fill', {{ opacity: 0 }}, {{ opacity: 0.12, duration: 0.5, ease: 'none' }}, 10.9);
      // dive into the Narcissisme corner
      tl.fromTo('#tr-cam', {{ scale: 1, x: 0, y: 0 }}, {{ scale: 6, x: 540 - 6 * {TOP[0]}, y: 960 - 6 * {TOP[1] - 50}, duration: 0.75, ease: 'power3.in' }}, 11.05);
      tl.to('#tr-cam', {{ opacity: 0, duration: 0.15, ease: 'none' }}, 11.65);""")


# ------------------------------------------------------------------ 4/5. portraits
def portrait(sid, p, img, alt, img_css, title, l1, l2, trait, cite, js_open, js_close, words, t_title, t_trait):
    return scene(sid, f"""
    #{p}-plate {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1320px; overflow: hidden;
      -webkit-mask-image: linear-gradient(180deg, #000 30%, rgba(0,0,0,.45) 62%, transparent 96%);
      mask-image: linear-gradient(180deg, #000 30%, rgba(0,0,0,.45) 62%, transparent 96%); }}
    #{p}-img {{ position: absolute; {img_css} }}
    #{p}-text {{ position: absolute; left: 120px; top: 700px; width: 760px; }}
    #{p}-title {{ font: 400 130px/0.9 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }}
    #{p}-rule {{ width: 220px; height: 6px; background: #d11a27; margin: 20px 0 22px; transform-origin: 0 50%; }}
    .{p}-line {{ font: 700 40px/1.18 'Inter', sans-serif; letter-spacing: -0.02em; }}
    #{p}-trait {{ margin-top: 24px; font: 400 34px/1.25 'Inter', sans-serif; color: #d8d4d0; }}
    #{p}-cite {{ margin-top: 26px; font: 500 28px/1.4 'JetBrains Mono', monospace; color: #9a9590; }}
    .{p}-w {{ display: inline-block; }}
    #{p}-wipe {{ position: absolute; inset: 0; background: #8f0f18; }}""", f"""
    <div id="{p}-all">
      <div id="{p}-plate" data-layout-allow-overflow><img id="{p}-img" src="assets/img/{img}" alt="{alt}" /></div>
      <div id="{p}-text">
        <div id="{p}-title">{title}</div>
        <div id="{p}-rule"></div>
        <div class="{p}-line">{spans(l1, p + '-w')}</div>
        <div class="{p}-line">{spans(l2, p + '-w')}</div>
        <div id="{p}-trait">{trait}</div>
        <div id="{p}-cite">{cite}</div>
      </div>
    </div>
    <div id="{p}-wipe"></div>""", f"""{js_open}
      tl.fromTo('#{p}-title', {{ opacity: 0, scaleX: 1.35, transformOrigin: '0% 50%', filter: 'blur(12px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, {t_title});
      tl.fromTo('#{p}-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5, ease: 'expo.out' }}, {t_title + 0.35});
{words_at('.' + p + '-w', words)}
      tl.fromTo('#{p}-trait', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {t_trait});
      tl.fromTo('#{p}-cite', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'none' }}, {t_trait + 0.6});{js_close}""")


s = 's4-narcisse'
F[s] = portrait(s, 'n4', 'narcisse.jpg', 'Le Caravage, Narcisse',
    'left: -110px; top: 0; width: 1300px; height: 1574px; transform-origin: 50% 0;',
    'Narcissisme', 'Du mythe de Narcisse,', 'amoureux de son propre reflet.',
    "Le trait : besoin d'admiration,<br />sentiment de supériorité.",
    'Ovide, Métamorphoses<br />Le Caravage, Narcisse (v. 1597-1599)',
    """
      tl.set('#n4-wipe', { scaleY: 0, transformOrigin: '50% 100%' }, 0);
      // the camera descends from Narcissus' face to his reflection; the text drifts the other way
      tl.fromTo('#n4-img', { y: 0, scale: 1.12 }, { y: -260, scale: 1.0, duration: 9.6, ease: 'power1.inOut' }, 0);
      tl.fromTo('#n4-text', { y: -14 }, { y: 14, duration: 9.6, ease: 'none' }, 0);
      tl.fromTo('#n4-plate', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 0);""",
    """
      tl.to('#n4-wipe', { scaleY: 1, duration: 0.35, ease: 'power3.in' }, 9.25);""",
    [L(s, t) for t in (24.96, 25.04, 25.26, 25.4, 26.3, 26.7, 26.82, 26.96, 27.32)], 0.15, L(s, 28.24))

s = 's5-machiavel'
F[s] = portrait(s, 'm5', 'machiavel.jpg', 'Santi di Tito, portrait de Machiavel',
    'left: 0; top: -60px; width: 1080px; height: 1389px; transform-origin: 505px 290px;',
    'Machiavélisme', 'De Machiavel, auteur', 'du Prince (1532).',
    'Le trait : manipuler froidement<br />pour arriver à ses fins.',
    'Santi di Tito, Portrait de<br />Nicolas Machiavel (XVIe siècle)',
    """
      tl.set('#m5-wipe', { transformOrigin: '50% 0%' }, 0);
      tl.fromTo('#m5-wipe', { scaleY: 1 }, { scaleY: 0, duration: 0.4, ease: 'power3.out' }, 0);
      tl.fromTo('#m5-img', { scale: 1.0, y: -40 }, { scale: 1.38, y: 0, duration: 9.0, ease: 'power1.inOut' }, 0);
      tl.fromTo('#m5-text', { y: 14 }, { y: -14, duration: 9.0, ease: 'none' }, 0);""",
    """
      const f = 1 / 30;
      const g = [[-40, 'inset(0 0 55% 0)'], [36, 'inset(40% 0 0 0)'], [-22, 'inset(20% 0 30% 0)'], [60, 'inset(0 0 70% 0)'], [-80, 'inset(60% 0 0 0)']];
      g.forEach(([x, c], i) => tl.set('#m5-all', { x, clipPath: c }, 8.75 + i * f));
      tl.set('#m5-all', { opacity: 0 }, 8.75 + g.length * f);""",
    [L(s, t) for t in (34.24, 34.4, 35.34, 35.56, 35.82, 36.58)], 0.25, L(s, 38.0))

# ------------------------------------------------------------------ 6. psychopathie
s = 's6-psycho'
F[s] = scene(s, """
    #p6-all { position: absolute; inset: 0; }
    .p6-word { position: absolute; left: 0; width: 1080px; top: 520px; text-align: center; white-space: nowrap;
      font: 400 148px/148px 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.02em; }
    #p6-ghost { color: #d11a27; opacity: 0.85; }
    .p6-l { display: inline-block; }
    #p6-lines { position: absolute; left: 120px; width: 760px; top: 760px; text-align: center; }
    #p6-a { font: 700 46px/1.2 'Inter', sans-serif; letter-spacing: -0.02em; }
    #p6-a b { color: #d11a27; font-weight: 700; }
    #p6-b { margin-top: 26px; font: 400 36px/1.3 'Inter', sans-serif; color: #b9b4af; }
    .p6-w { display: inline-block; }""", """
    <div id="p6-all">
      <div class="p6-word" id="p6-ghost" data-layout-allow-overlap></div>
      <div class="p6-word" id="p6-main" data-layout-allow-overlap></div>
      <div id="p6-lines">
        <div id="p6-a"><span class="p6-w">Le</span> <span class="p6-w">trait&nbsp;:</span> <span class="p6-w"><b>peu</b></span> <span class="p6-w"><b>d'empathie,</b></span> <span class="p6-w">impulsivité.</span></div>
        <div id="p6-b">Pas un diagnostic&nbsp;: un trait mesuré sur un continuum.</div>
      </div>
    </div>""", f"""
      let seed = 42;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const word = 'Psychopathie';
      const mains = [], ghosts = [];
      for (const id of ['p6-main', 'p6-ghost']) {{
        const row = document.getElementById(id);
        [...word].forEach((c) => {{
          const sp = document.createElement('span'); sp.className = 'p6-l'; sp.textContent = c;
          row.appendChild(sp); (id === 'p6-main' ? mains : ghosts).push(sp);
        }});
      }}
      mains.forEach((sp, i) => {{
        const y = (rnd() - 0.5) * 220, sy = 0.4 + rnd() * 1.6, r = (rnd() - 0.5) * 24;
        tl.fromTo(sp, {{ y, scaleY: sy, rotation: r, opacity: 0, filter: 'blur(14px)' }},
          {{ y: 0, scaleY: 1, rotation: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, 0.05 + i * 0.035);
      }});
      ghosts.forEach((sp, i) => {{
        tl.fromTo(sp, {{ x: 30, opacity: 0 }}, {{ x: 5, opacity: 1, duration: 0.8, ease: 'expo.out' }}, 0.12 + i * 0.035);
      }});
      const f = 1 / 30;
      [[2.6, 1], [5.5, 0.7], [7.0, 1.3]].forEach(([t, k]) => {{
        [[-14, 20], [11, -8], [-5, 5], [0, 5]].forEach(([x, gx], i) => {{
          tl.set('#p6-main', {{ x: x * k }}, t + i * f);
          tl.set('#p6-ghost', {{ x: gx * k }}, t + i * f);
        }});
      }});
{words_at('#p6-a .p6-w', [L(s, t) for t in (43.32, 43.4, 44.2, 44.32, 45.26)])}
      tl.fromTo('#p6-b', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {L(s, 46.54)});
      tl.to('#p6-all', {{ scaleY: 0.01, duration: 0.25, ease: 'power3.in' }}, 8.45);
      tl.set('#p6-all', {{ opacity: 0 }}, 8.72);""")

# ------------------------------------------------------------------ 7. gaslighting
s = 's7-gaslight'
F[s] = scene(s, """
    #g7-lampwrap { position: absolute; inset: 0; overflow: hidden; }
    #g7-lamp { position: absolute; left: -540px; top: 0; width: 2160px; height: 2876px; transform-origin: 50% 75%; }
    #g7-dim { position: absolute; inset: 0; background: #000; opacity: 0; }
    #g7-shade { position: absolute; inset: 0; background: linear-gradient(180deg, #07070a 0%, #07070a 30%, rgba(7,7,10,.85) 45%, rgba(7,7,10,.3) 62%, rgba(7,7,10,.75) 100%); }
    #g7-poster { position: absolute; left: 360px; top: 1290px; width: 360px; height: 544px; object-fit: cover; box-shadow: 0 40px 90px rgba(0,0,0,.75); }
    #g7-text { position: absolute; left: 120px; top: 325px; width: 760px; }
    #g7-title { font: 400 150px/0.9 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }
    #g7-title .red { color: #d11a27; }
    #g7-rule { width: 220px; height: 6px; background: #d11a27; margin: 20px 0 26px; transform-origin: 0 50%; }
    .g7-l { font: 700 42px/1.22 'Inter', sans-serif; letter-spacing: -0.02em; margin-bottom: 12px; }
    .g7-grey { color: #b4afaa; font-weight: 400; }
    .g7-l em { font-style: italic; }
    .g7-l b { color: #e0303c; }""", """
    <div id="g7-lampwrap" data-layout-allow-overflow>
      <img id="g7-lamp" src="assets/img/lamp-mantles.jpg" alt="Manchons d'une lampe à gaz allumés" />
      <div id="g7-dim"></div>
    </div>
    <div id="g7-shade"></div>
    <img id="g7-poster" src="assets/img/gaslight-poster.jpg" alt="Affiche du film Gaslight, 1944" />
    <div id="g7-text">
      <div id="g7-title">Gas<span class="red">lighting</span></div>
      <div id="g7-rule"></div>
      <div class="g7-l g7-grey" id="g7-a">Une tactique, pas un trait.</div>
      <div class="g7-l" id="g7-b">Le mot vient du film <em>Gaslight</em> (1944).</div>
      <div class="g7-l" id="g7-c">Les lampes à gaz faiblissent…</div>
      <div class="g7-l" id="g7-d">…son mari lui dit qu'elle imagine tout.</div>
      <div class="g7-l" id="g7-e">Le but : te faire <b>douter</b> de ta réalité.</div>
    </div>""", f"""
      tl.fromTo('#g7-lamp', {{ y: -1060, opacity: 0 }}, {{ y: -1060, opacity: 1, duration: 0.5, ease: 'none' }}, 0);
      tl.fromTo('#g7-lampwrap', {{ scale: 1.0 }}, {{ scale: 1.12, duration: 13.8, ease: 'none' }}, 0);
      tl.fromTo('#g7-title', {{ opacity: 0, scaleX: 1.35, transformOrigin: '0% 50%', filter: 'blur(12px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' }}, 0.15);
      tl.fromTo('#g7-rule', {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5, ease: 'expo.out' }}, 0.5);
      tl.fromTo('#g7-poster', {{ y: 200, opacity: 0, filter: 'blur(10px)' }}, {{ y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }}, {L(s, 55.16)});
      tl.fromTo('#g7-poster', {{ x: 0 }}, {{ x: -20, duration: 9, ease: 'none' }}, {L(s, 55.16)});
      const lines = [['#g7-a', {L(s, 52.14)}], ['#g7-b', {L(s, 54.16)}], ['#g7-c', {L(s, 57.78)}], ['#g7-d', {L(s, 59.74)}], ['#g7-e', {L(s, 61.9)}]];
      lines.forEach(([sel, t]) => tl.fromTo(sel, {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power4.out' }}, t));
      // the lamps dim, with a flicker, on "faiblissent"
      const tf = {L(s, 58.66)};
      [[0, 0.35], [0.1, 0.1], [0.2, 0.45], [0.3, 0.25]].forEach(([d, v]) => tl.set('#g7-dim', {{ opacity: v }}, tf + d));
      tl.to('#g7-dim', {{ opacity: 0.62, duration: 0.8, ease: 'power2.inOut' }}, tf + 0.35);
      tl.to('#g7-dim', {{ opacity: 1, duration: 0.35, ease: 'power3.in' }}, 13.4);
      tl.to(['#g7-text', '#g7-poster', '#g7-shade'], {{ opacity: 0, duration: 0.3, ease: 'power3.in' }}, 13.45);""")

# ------------------------------------------------------------------ 8. end
s = 's8-end'
claim = [('Mettre', 65.28), ('un', 65.7), ('nom', 65.86), ('sur', 66.04), ('une', 66.26), ('manipulation,', 66.4),
         ("c'est", 67.54), ('déjà', 67.82), ("s'en", 68.16), ('protéger.', 68.32)]
F[s] = scene(s, """
    #e8-claim { position: absolute; left: 120px; width: 760px; top: 560px; text-align: center; font: 900 80px/1.08 'Inter', sans-serif; letter-spacing: -0.045em; }
    #e8-claim .red { color: #d11a27; }
    .e8-w { display: inline-block; }
    #e8-sign { position: absolute; left: 0; width: 1080px; top: 600px; text-align: center; }
    #e8-name { font: 400 108px/1 'League Gothic', sans-serif; text-transform: uppercase; letter-spacing: 0.03em; }
    #e8-tag { margin-top: 22px; font: 700 46px/1.15 'Inter', sans-serif; letter-spacing: -0.02em; color: #d11a27; padding: 0 160px; }
    #e8-credits { position: absolute; left: 120px; width: 740px; top: 1000px; text-align: center; font: 500 28px/1.45 'JetBrains Mono', monospace; color: #8e8a86; }""", f"""
    <div id="e8-claim">{' '.join(f'<span class="e8-w{" red" if i >= 8 else ""}">{w}</span>' for i, (w, _) in enumerate(claim))}</div>
    <div id="e8-sign">
      <div id="e8-name">Dark psychology</div>
      <div id="e8-tag">À reconnaître. Pas à utiliser.</div>
    </div>
    <div id="e8-credits">Images Wikimedia Commons : Le Caravage, Narcisse (DP) · Santi di Tito, Machiavel (DP) · affiche Gaslight, 1944 (DP) · « Glühstrümpfe », A. Morane, CC BY 3.0, recadrée</div>""", f"""
{words_at('.e8-w', [L(s, t) for _, t in claim])}
      tl.to('.e8-w', {{ opacity: 0, filter: 'blur(10px)', duration: 0.18, ease: 'power3.in', stagger: 0.03 }}, 4.3);
      tl.fromTo('#e8-name', {{ opacity: 0, scaleX: 1.4, filter: 'blur(14px)' }},
        {{ opacity: 1, scaleX: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }}, {L(s, 69.48) - 0.1});
      tl.fromTo('#e8-tag', {{ opacity: 0, filter: 'blur(8px)' }}, {{ opacity: 1, filter: 'blur(0px)', duration: 0.25, ease: 'power4.out' }}, {L(s, 71.02)});
      tl.fromTo('#e8-credits', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'none' }}, 1.1);""")

# ------------------------------------------------------------------ dust
DUST = open(os.path.join(ROOT, 'compositions', 'fx-dust.html')).read()
DUST = DUST.replace('data-width="1920" data-height="1080"', 'data-width="1080" data-height="1920"').replace('const DUR = 60;', 'const DUR = 75;')


def sfx(i, f, at, onset, dur, vol, extra=''):
    """Place a sound so its first strong onset lands one frame after the picture."""
    return (i, f, round(at + 0.033 - onset, 2), dur, vol, extra)


ON = {'glitch-1.mp3': 0.095, 'glitch-2.mp3': 0.02, 'glitch-3.mp3': 0.24, 'impact-bass-1.mp3': 0.045,
      'impact-bass-2.mp3': 0.015, 'whoosh-short.mp3': 0.065, 'key-press.mp3': 0.07}
S2, S3, S4, S5, S6, S7, S8 = (START[k] for k in ('s2-title', 's3-triad', 's4-narcisse', 's5-machiavel', 's6-psycho', 's7-gaslight', 's8-end'))
SFX = [
    sfx('fx-g1', 'glitch-3.mp3', 0.55, ON['glitch-3.mp3'], 0.5, 0.2),
    sfx('fx-g2', 'glitch-1.mp3', 2.05, ON['glitch-1.mp3'], 0.6, 0.32),
    sfx('fx-g3', 'glitch-2.mp3', 3.9, ON['glitch-2.mp3'], 0.5, 0.25),
    sfx('fx-hit1', 'impact-bass-2.mp3', 4.05, ON['impact-bass-2.mp3'], 2, 0.45, ' data-fade-out="0.6"'),
    sfx('fx-g4', 'glitch-3.mp3', 5.95, ON['glitch-3.mp3'], 0.5, 0.25),
    sfx('fx-title', 'whoosh-short.mp3', S2 + 0.05, ON['whoosh-short.mp3'], 0.57, 0.35),
    ('fx-zoom1', 'whoosh-cinematic.mp3', round(S2 + 5.55 - 0.503, 2), 1.0, 0.4, ' data-media-start="2.0" data-fade-out="0.3"'),
    sfx('fx-k1', 'key-press.mp3', S3 + L('s3-triad', 19.56), ON['key-press.mp3'], 0.3, 0.4),
    sfx('fx-k2', 'key-press.mp3', S3 + L('s3-triad', 20.78), ON['key-press.mp3'], 0.3, 0.4),
    sfx('fx-k3', 'key-press.mp3', S3 + L('s3-triad', 21.96), ON['key-press.mp3'], 0.3, 0.4),
    ('fx-dive', 'whoosh-short.mp3', round(S3 + 11.4, 2), 0.57, 0.45, ''),
    sfx('fx-hit2', 'impact-bass-1.mp3', S4, ON['impact-bass-1.mp3'], 2, 0.35, ' data-fade-out="0.6"'),
    ('fx-wipe', 'whoosh-short.mp3', round(S4 + 9.27, 2), 0.57, 0.4, ''),
    sfx('fx-g5', 'glitch-1.mp3', S5 + 8.75, ON['glitch-1.mp3'], 0.6, 0.4),
    sfx('fx-hit3', 'impact-bass-2.mp3', S6, ON['impact-bass-2.mp3'], 2, 0.45, ' data-fade-out="0.6"'),
    sfx('fx-g6', 'glitch-3.mp3', S6 + 2.6, ON['glitch-3.mp3'], 0.5, 0.25),
    sfx('fx-g7', 'glitch-2.mp3', S6 + 5.5, ON['glitch-2.mp3'], 0.5, 0.25),
    sfx('fx-g8', 'glitch-3.mp3', S6 + 7.0, ON['glitch-3.mp3'], 0.5, 0.25),
    ('fx-collapse', 'whoosh-short.mp3', round(S6 + 8.42, 2), 0.57, 0.3, ''),
    sfx('fx-flicker', 'glitch-2.mp3', S7 + L('s7-gaslight', 58.66), ON['glitch-2.mp3'], 0.45, 0.22),
    ('fx-riser', 'riser.mp3', round(S8 + L('s8-end', 69.48) - 0.1 - 3.472 + 0.033, 2), 3.48, 0.22, ' data-fade-in="1"'),
    sfx('fx-hit4', 'impact-bass-2.mp3', S8 + L('s8-end', 69.48) - 0.1, ON['impact-bass-2.mp3'], 2.3, 0.45, ' data-fade-out="0.8"'),
]

hosts = '\n'.join(
    f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{t}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>'
    for i, t, d in SCENES)
audio = '\n'.join(
    f'      <audio id="{i}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{d}" data-track-index="{5 + n % 3}" data-volume="{v}"{x}></audio>'
    for n, (i, f, t, d, v, x) in enumerate(SFX))
INDEX = f"""<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #07070a; }}
      #root {{ width: 100%; height: 100%; position: relative; font-family: 'Inter', sans-serif; }}
      #dust {{ z-index: 50; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920"
      data-fps="30" data-motion-blur="on" data-motion-blur-shutter="240">
{hosts}
      <div id="dust" data-composition-id="fx-dust" data-composition-src="compositions/fx-dust.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>

      <audio id="vo" class="clip" src="assets/vo/paul-k.mp3" data-start="{VO}" data-duration="73.48" data-track-index="3" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/music/bed-long.wav" data-start="0" data-duration="73.1" data-track-index="4" data-volume="0.3" data-fade-in="0.5" data-fade-out="4"></audio>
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
