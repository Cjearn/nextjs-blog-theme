// Kleinunternehmer Rechnungs-Set: Etsy listing video, 15 s, 1x1, silent.
// Pure function of time; timing in beats (1 beat = 0.5 s). Plan: docs/shotlist.md.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, springU, springKeys, SPRING, wobble, bump, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#1F4E79', deep: '#163A5C', yellow: '#FFC845', paper: '#EEF2F7', white: '#FFFFFF', ink: '#14263A' };
const DISPLAY = 'Display', UI = 'UI';
const CX = 540, CY = 640;   // camera's screen centre (captions sit above it)

const HITS = [
  [0, 'headline', 'impact'], [1.6, 'underline', 'whoosh'], [2.6, 'invoice rises', 'thud'],
  [5.4, 'push to table', 'whoosh'], [6.6, 'row 1', 'tick'], [7.3, 'row 2', 'tick'], [8, 'row 3', 'tick'],
  [10, 'total pops', 'pop'], [12, 'to § 19', 'whoosh'], [13.4, 'check', 'pop'],
  [16, 'whip to list', 'whoosh'], [18.6, 'überfällig', 'tick'], [21, 'whip to dashboard', 'whoosh'],
  [22, 'bar fills', 'tick'], [24, 'chart', 'whoosh'], [26, 'end card', 'impact'],
];

// ---------------------------------------------------------------- helpers
// Draw a screenshot through a camera: c = focal point in image px, s = scale, (ox, oy) = screen offset.
function shot(ctx, img, c, s, ox = 0, oy = 0, over) {
  ctx.save();
  ctx.translate(CX + ox, CY + oy); ctx.scale(s, s); ctx.translate(-c[0], -c[1]);
  ctx.shadowColor = 'rgba(20,38,58,0.22)'; ctx.shadowBlur = 40 / s; ctx.shadowOffsetY = 14 / s;
  rrect(ctx, -10, -10, img.width + 20, img.height + 20, 18 / s); ctx.fillStyle = C.white; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.drawImage(img, 0, 0);
  if (over) over(ctx, s);
  ctx.restore();
}
const cam = (u, keys) => { const v = springKeys(u, keys.map(([k, [x, y, s]]) => [k, [x, y, Math.log(s)]]), SPRING.gentle); return [[v[0], v[1]], Math.exp(v[2])]; };

// Caption: navy pill with white bold text, slides in from the left on a spring, out to the left.
function caption(ctx, u, u0, u1, str, accent) {
  const k = springU(u, u0, SPRING.snappy), out = E.inBack(prog(u, u1 - 0.5, u1), 1.3);
  if (k <= 0 || out >= 1) return;
  const f = font(54, 700, UI);
  const L = layout(ctx, str, f);
  const pad = 34, w = L.width + pad * 2 + (accent ? 70 : 0), h = 96;
  const x = 60 + (1 - k) * -(w + 80) - out * (w + 120), y = 92;
  rrect(ctx, x, y, w, h, 48); ctx.fillStyle = C.navy; ctx.fill();
  let tx = x + pad;
  if (accent) { // yellow check disc
    const p = springU(u, u0 + 0.6, SPRING.bouncy);
    ctx.save(); ctx.translate(tx + 24, y + h / 2); ctx.scale(p, p);
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, M.TAU); ctx.fillStyle = C.yellow; ctx.fill();
    const d = prog(u, u0 + 0.8, u0 + 1.4);
    ctx.strokeStyle = C.navy; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-12, 1);
    if (d < 0.4) ctx.lineTo(lerp(-12, -3, d / 0.4), lerp(1, 10, d / 0.4));
    else { ctx.lineTo(-3, 10); ctx.lineTo(lerp(-3, 13, (d - 0.4) / 0.6), lerp(10, -10, (d - 0.4) / 0.6)); }
    if (d > 0) ctx.stroke();
    ctx.restore();
    tx += 70;
  }
  text(ctx, str, tx, y + 66, f, C.white);
}

// ---------------------------------------------------------------- scenes
// S1 (u 0-6): navy panel with headline; invoice rises; panel lifts away as the camera pushes in.
// S2 (u 6-12): table rows marked one by one, then the total.  S3 (u 12-16): § 19 note.
function sceneInvoice(ctx, u, I) {
  fill(ctx, C.paper);
  const [c, s] = cam(u, [
    [0, [810, 620, 0.62]], [5.3, [1010, 760, 0.95]], [9, [1250, 1060, 1.05]], [12, [420, 1300, 1.4]],
  ]);
  const rise = springU(u, 2.4, SPRING.gentle);
  const oy = (1 - rise) * 900 + (1 - springU(u, 5.3, SPRING.gentle)) * 240 * rise;
  const exitX = -E.inOutCubic(prog(u, 16, 16.9)) * (W + 200);   // whip out (list whips in)
  if (rise > 0) shot(ctx, I.inv, c, s, exitX, oy, (g, sc) => {
    // row markers (image space): yellow sweep left→right
    [[6.6, 706], [7.3, 745], [8, 784]].forEach(([u0, y]) => {
      const p = E.outCubic(prog(u, u0, u0 + 0.6));
      if (p <= 0) return;
      g.fillStyle = 'rgba(255,200,69,0.38)'; g.fillRect(40, y, 1540 * p, 38);
    });
    // total: yellow pill pops behind "880,00 €"
    const tp = springU(u, 10, SPRING.bouncy);
    if (tp > 0) {
      g.save(); g.translate(1465, 1150); g.scale(tp, tp); g.globalCompositeOperation = 'multiply';
      rrect(g, -135, -34, 270, 68, 34); g.fillStyle = C.yellow; g.fill(); g.restore();
    }
    // § 19: marker underline draws
    const up = E.outCubic(prog(u, 12.8, 13.8));
    if (up > 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = C.yellow; g.fillRect(40, 1214, 670 * up, 26); g.globalCompositeOperation = 'source-over'; }
  });

  // navy headline panel on top, lifts away at u 5.2
  const lift = E.inOutCubic(prog(u, 5.0, 6.0));
  if (lift < 1) {
    const py = -lift * H * 0.62;
    const panelH = 470 + (1 - rise) * 610;   // full frame until the invoice rises
    ctx.save(); ctx.translate(0, py);
    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, panelH);
    const f = font(128, 800, DISPLAY);
    [['Rechnung', 0], ['in 2 Minuten.', 1]].forEach(([w, i]) => {
      const L = layout(ctx, w, f, -3);
      const base = 200 + i * 140;
      L.glyphs.forEach((gl, j) => {
        const k = springU(u, -0.3 + i * 0.5 + j * 0.035, SPRING.bouncy);
        if (k <= 0) return;
        glyph(ctx, gl.ch, 72 + gl.cx, base + (1 - k) * 120, f, C.white, 1, k);
      });
    });
    // yellow underline under "2 Minuten."
    const L2 = layout(ctx, 'in 2 Minuten.', f, -3), x0 = 72 + L2.glyphs[3].x;
    const d = E.outExpo(prog(u, 1.6, 2.6));
    if (d > 0) { ctx.fillStyle = C.yellow; rrect(ctx, x0, 368, (72 + L2.width - x0 - 30) * d, 18, 9); ctx.fill(); }
    ctx.restore();
  }
  caption(ctx, u, 6.2, 11.8, 'Summen rechnen sich selbst');
  caption(ctx, u, 12.2, 16.2, '§ 19 UStG Hinweis inklusive', true);
}

// S4 (u 16-21): Rechnungsliste whips in from the right, pans down, "Überfällig" pulses.
function sceneList(ctx, u, I) {
  const inX = (1 - E.inOutCubic(prog(u, 16, 16.9))) * (W + 200) - E.inOutCubic(prog(u, 21, 21.9)) * (W + 200);
  const [c, s] = cam(u, [[16, [1100, 220, 1.2]], [17.2, [1100, 250, 1.3]]]);
  shot(ctx, I.list, c, s, inX, 0, (g) => {
    const p = bump(u, 18.9, 0.9);
    if (p > 0) {
      g.strokeStyle = C.yellow; g.lineWidth = 8;
      rrect(g, 1260 - 10 * p, 295 - 8 * p, 160 + 20 * p, 34 + 16 * p, 10); g.stroke();
    }
  });
  caption(ctx, u, 16.6, 21.2, 'Bezahlt? Offen? Überfällig?');
}

// S5 (u 21-26): dashboard; threshold bar fills to 32 %, then the camera pulls to the chart.
function sceneDash(ctx, u, I) {
  const inX = (1 - E.inOutCubic(prog(u, 21, 21.9))) * (W + 200);
  const [c, s] = cam(u, [[21, [430, 470, 1.3]], [24, [980, 860, 1.3]]]);
  shot(ctx, I.dash, c, s, inX, 0, (g) => {
    // redraw the 25.000-€ bar so it fills (image bar sits at 600,476 / 215 x 21)
    const f = E.outCubic(prog(u, 22, 23.4));
    g.fillStyle = C.white; g.fillRect(596, 470, 224, 32); g.fillRect(500, 470, 60, 32);
    g.fillStyle = '#DCE3EC'; g.fillRect(600, 476, 215, 21);
    g.fillStyle = C.navy; g.fillRect(600, 476, 215 * 0.32 * f, 21);
    g.font = font(18, 700, UI); g.textAlign = 'right'; g.fillStyle = '#000';
    g.fillText(`${Math.round(32 * f)} %`, 556, 494);
    // chart bars grow: cover plot area with a white mask that drops away
    const r = E.outCubic(prog(u, 24, 25.2));
    g.fillStyle = C.white; g.fillRect(674, 765, 670, 238 * (1 - r));
  });
  caption(ctx, u, 21.6, 26, '25.000-€-Grenze im Blick');
}

// S6 (u 26-30): navy wipe → end card.
function sceneEnd(ctx, u) {
  fill(ctx, C.navy);
  const f = font(116, 800, DISPLAY);
  [['Kleinunternehmer', 0], ['Rechnungs-Set', 1]].forEach(([w, i]) => {
    const L = layout(ctx, w, f, -3);
    L.glyphs.forEach((gl, j) => {
      const k = springU(u, 25.75 + i * 0.3 + j * 0.03, SPRING.bouncy);
      if (k > 0) glyph(ctx, gl.ch, 72 + gl.cx, 430 + i * 132 + (1 - k) * 110, f, C.white, 1, k);
    });
  });
  const d = E.outExpo(prog(u, 27, 27.8));
  if (d > 0) { ctx.fillStyle = C.yellow; rrect(ctx, 76, 610, 330 * d, 18, 9); ctx.fill(); }
  const t = springU(u, 27.4, SPRING.snappy);
  if (t > 0) {
    text(ctx, 'Excel & Google Sheets', 76, 730 + (1 - t) * 40, font(56, 700, UI), C.white);
    text(ctx, 'Sofort-Download · ohne Makros', 76, 805 + (1 - t) * 60, font(46, 500, UI), 'rgba(255,255,255,0.78)');
  }
}

M.film({
  fonts: [font(100, 800, DISPLAY), font(40, 500, UI), font(40, 700, UI)],
  images: { inv: 'assets/c-hi-inv-03.png', list: 'assets/c-hi-list-05.png', dash: 'assets/c-hi-dash-02.png' },
  hits: HITS,
  draw(ctx, u, t, I) {
    if (u < 26) {
      fill(ctx, C.paper);
      if (u < 17) sceneInvoice(ctx, u, I);
      if (u >= 16 && u < 22) sceneList(ctx, u, I);
      if (u >= 21) sceneDash(ctx, u, I);
      // navy wipe into the end card (leading edge sweeps left→right)
      const w = E.inOutCubic(prog(u, 25.4, 26));
      if (w > 0) { ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W * w, H); }
    } else sceneEnd(ctx, u);
  },
});
