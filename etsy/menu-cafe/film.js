// Animated cafe menu for a TV screen: 16 s seamless loop, 16x9. Pure function of time.
// 1 beat = 0.5 s; 32 beats. Reveal (0-5) → idle with highlights (5-27) → exit (27-32) → loops.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, springU, SPRING, bump, font, layout, text, fill, rrect, TAU } = M;

const C = { bg: '#1B1410', bg2: '#2A1F18', cream: '#F2E6D6', mute: 'rgba(242,230,214,0.55)', line: 'rgba(242,230,214,0.18)', gold: '#E2A65E' };
const DISPLAY = 'Display', UI = 'UI';
const LOOP = 16;                       // seconds; every idle motion has this period (or a divisor)
const ph = (t, n = 1) => (t / LOOP) * TAU * n;

const MENU = [
  { head: 'Espresso Bar', x: 800, items: [
    ['Espresso', 'double shot, house blend', '2.60'],
    ['Cappuccino', 'velvet milk foam', '3.40'],
    ['Flat White', 'ristretto, silky milk', '3.90'],
    ['Caffè Latte', 'oat or whole milk', '3.80'],
    ['Mocha', 'dark chocolate, espresso', '4.20'],
  ] },
  { head: 'Iced & Sweet', x: 1360, items: [
    ['Iced Latte', 'espresso over ice', '4.20'],
    ['Cold Brew', 'steeped 18 hours', '4.00'],
    ['Croissant', 'butter, baked daily', '2.40'],
    ['Pain au Chocolat', 'two bars of chocolate', '2.60'],
    ['Cheesecake', 'baked, berry coulis', '4.50'],
  ] },
];
const COLW = 500, ROW0 = 320, ROWH = 118;
// highlight picks: [beat, column, row]
const PICKS = [[6.5, 0, 1], [10.5, 1, 1], [14.5, 0, 2], [18.5, 1, 4], [22.5, 0, 4]];

const HITS = [[0, 'title', 'impact'], [1.5, 'cup draws', 'whoosh'], [2, 'menu reveal', 'tick'],
  ...PICKS.map(([b]) => [b, 'pick', 'pop']), [8, 'special', 'whoosh'], [27, 'exit', 'whoosh']];

// mask reveal: content rises from below a line; out: continues upward above the line
function masked(ctx, u, uIn, uOut, x, y, h, draw) {
  const a = E.outQuint(prog(u, uIn, uIn + 1.4)), b = E.inCubic(prog(u, uOut, uOut + 1.1));
  if (a <= 0 || b >= 1) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - h, 2000, h + 18); ctx.clip();
  ctx.translate(0, (1 - a) * h - b * h);
  draw(); ctx.restore();
}

function background(ctx, t) {
  fill(ctx, C.bg);
  // slow warm light drifting across (period LOOP)
  const lx = 520 + Math.cos(ph(t)) * 160, ly = 520 + Math.sin(ph(t)) * 80;
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 900);
  g.addColorStop(0, 'rgba(226,166,94,0.16)'); g.addColorStop(1, 'rgba(226,166,94,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // panel split
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(720, 0, W - 720, H);
}

function cup(ctx, u, t, cx, cy) {
  const draw = E.inOutCubic(prog(u, 1.2, 4)), out = E.inOutCubic(prog(u, 27, 29.5));
  const p = draw * (1 - out);
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = C.cream; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const stroke = (len, path) => { ctx.setLineDash([len * p, len]); ctx.beginPath(); path(); ctx.stroke(); };
  // saucer
  stroke(760, () => ctx.ellipse(cx, cy + 150, 230, 34, 0, 0, TAU));
  // body
  stroke(900, () => { ctx.moveTo(cx - 160, cy - 60); ctx.lineTo(cx - 130, cy + 70);
    ctx.quadraticCurveTo(cx - 118, cy + 128, cx - 60, cy + 132); ctx.lineTo(cx + 60, cy + 132);
    ctx.quadraticCurveTo(cx + 118, cy + 128, cx + 130, cy + 70); ctx.lineTo(cx + 160, cy - 60); });
  stroke(1020, () => ctx.ellipse(cx, cy - 60, 160, 26, 0, 0, TAU));
  // handle
  stroke(420, () => { ctx.moveTo(cx + 150, cy - 20); ctx.bezierCurveTo(cx + 250, cy - 30, cx + 250, cy + 80, cx + 132, cy + 72); });
  ctx.setLineDash([]);
  // coffee surface + crema heart
  const f = p * p;
  ctx.globalAlpha = f; ctx.fillStyle = '#6B4026';
  ctx.beginPath(); ctx.ellipse(cx, cy - 58, 146, 20, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(242,230,214,0.75)';
  ctx.beginPath(); ctx.moveTo(cx, cy - 46);
  ctx.bezierCurveTo(cx - 40, cy - 60, cx - 24, cy - 76, cx, cy - 64);
  ctx.bezierCurveTo(cx + 24, cy - 76, cx + 40, cy - 60, cx, cy - 46); ctx.fill();
  ctx.globalAlpha = 1;
  // steam: three ribbons, periodic in LOOP
  for (let i = 0; i < 3; i++) {
    const x0 = cx - 60 + i * 60, grow = E.outCubic(prog(u, 3 + i * 0.4, 5.5)) * (1 - out);
    if (grow <= 0) continue;
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const s = k / 40, y = cy - 100 - s * 230 * grow;
      const x = x0 + Math.sin(s * 5 + ph(t, 2) + i * 2.1) * 22 * s + Math.sin(ph(t, 1) + i) * 6;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    const g = ctx.createLinearGradient(0, cy - 100, 0, cy - 330);
    g.addColorStop(0, 'rgba(242,230,214,0.55)'); g.addColorStop(1, 'rgba(242,230,214,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.restore();
}

// rotating ring of text around the cup (one turn per loop)
function badge(ctx, u, t, cx, cy) {
  const k = springU(u, 3, SPRING.gentle) * (1 - E.inOutCubic(prog(u, 27, 28.5)));
  if (k <= 0.001) return;
  const str = 'FRESHLY ROASTED · BAKED EVERY MORNING · '.repeat(2);
  const f = font(20, 600, UI), r = 300 * (0.9 + 0.1 * k);
  ctx.save(); ctx.translate(cx, cy + 30); ctx.rotate(ph(t) * 0.5 + (1 - k) * -1);
  ctx.font = f; ctx.fillStyle = C.gold; ctx.textAlign = 'center'; ctx.letterSpacing = '6px';
  const chars = [...str], step = TAU / chars.length;
  chars.forEach((ch, i) => { ctx.save(); ctx.rotate(i * step); ctx.translate(0, -r); ctx.globalAlpha = k; ctx.fillText(ch, 0, 0); ctx.restore(); });
  ctx.restore(); ctx.letterSpacing = '0px';
}

function title(ctx, u) {
  masked(ctx, u, -0.6, 27.4, 90, 170, 150, () => text(ctx, 'Coffee', 96, 170, `italic ${font(150, 600, DISPLAY)}`, C.cream));
  masked(ctx, u, 0.2, 27.6, 90, 1000, 60, () => text(ctx, 'OPEN DAILY  7:00 – 19:00', 100, 1000, font(26, 600, UI), C.mute, 'left', 5));
}

function menu(ctx, u) {
  MENU.forEach((col, ci) => {
    const x = col.x, base = 2 + ci * 0.6;
    masked(ctx, u, base, 27 + ci * 0.3, x, 200, 80, () => {
      text(ctx, col.head, x, 200, `italic ${font(58, 600, DISPLAY)}`, C.gold);
    });
    // rule draws
    const rl = E.outExpo(prog(u, base + 0.4, base + 2)) * (1 - E.inExpo(prog(u, 27 + ci * 0.3, 28.5)));
    if (rl > 0) { ctx.fillStyle = C.line; ctx.fillRect(x, 232, COLW * rl, 2); }
    col.items.forEach(([name, desc, price], ri) => {
      const y = ROW0 + ri * ROWH, uIn = base + 0.7 + ri * 0.28, uOut = 27.2 + ci * 0.3 + ri * 0.12;
      // highlight pill behind the picked row
      let hl = 0;
      PICKS.forEach(([b, c, r]) => { if (c === ci && r === ri) hl = Math.max(hl, springU(u, b, SPRING.snappy) * (1 - E.inOutCubic(prog(u, b + 3.2, b + 4)))); });
      if (hl > 0) {
        ctx.save(); ctx.globalAlpha = 1;
        rrect(ctx, x - 26, y - 56, (COLW + 52) * hl, 96, 16); ctx.fillStyle = 'rgba(226,166,94,0.14)'; ctx.fill();
        ctx.fillStyle = C.gold; ctx.fillRect(x - 26, y - 56, 6, 96 * hl);
        ctx.restore();
      }
      masked(ctx, u, uIn, uOut, x, y + 4, 70, () => {
        const f = font(46, 600, DISPLAY);
        text(ctx, name, x, y, f, C.cream);
        const pf = font(42, 600, UI), pop = 1 + 0.18 * bump(u, (PICKS.find(([, c, r]) => c === ci && r === ri) || [-99])[0] + 0.3, 0.8);
        ctx.save(); ctx.translate(x + COLW, y - 12); ctx.scale(pop, pop);
        text(ctx, price, 0, 12, pf, hl > 0.5 ? C.gold : C.cream, 'right'); ctx.restore();
        // dotted leader
        ctx.font = f; const nw = ctx.measureText(name).width; ctx.font = pf; const pw = ctx.measureText(price).width;
        ctx.fillStyle = C.line;
        for (let d = x + nw + 18; d < x + COLW - pw - 18; d += 12) ctx.fillRect(d, y - 4, 3, 3);
      });
      masked(ctx, u, uIn + 0.15, uOut, x, y + 40, 40, () => text(ctx, desc, x, y + 38, font(25, 500, UI), C.mute));
    });
  });
}

// "Today's special" strip, bottom right, with a light sheen passing every 4 s
function special(ctx, u, t) {
  const k = springU(u, 8, SPRING.snappy), out = E.inBack(prog(u, 26.6, 27.6), 1.2);
  if (k <= 0 || out >= 1) return;
  const x = 800 + (1 - k) * 1200 + out * 1300, y = 900, w = 1010, h = 110;
  ctx.save();
  rrect(ctx, x, y, w, h, 18); ctx.fillStyle = C.gold; ctx.fill(); ctx.clip();
  const sx = x - 300 + ((t % 4) / 4) * (w + 600);
  const g = ctx.createLinearGradient(sx, 0, sx + 200, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  text(ctx, "TODAY'S SPECIAL", x + 40, y + 66, font(24, 600, UI), C.bg, 'left', 4);
  text(ctx, 'Pistachio Latte', x + 330, y + 72, `italic ${font(52, 700, DISPLAY)}`, C.bg);
  text(ctx, '4.90', x + w - 40, y + 72, font(46, 600, UI), C.bg, 'right');
  ctx.restore();
}

M.film({
  fonts: [font(100, 600, DISPLAY), `italic ${font(100, 600, DISPLAY)}`, font(40, 500, UI), font(40, 600, UI)],
  hits: HITS,
  draw(ctx, u, t) {
    background(ctx, t);
    badge(ctx, u, t, 380, 560);
    cup(ctx, u, t, 380, 600);
    title(ctx, u);
    menu(ctx, u);
    special(ctx, u, t);
  },
});
