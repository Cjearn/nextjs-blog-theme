// Iced matcha latte, exploded view: the takeaway cup comes apart layer by layer, labels draw,
// it reassembles. 16 s seamless loop, 16x9. 1 beat = 0.5 s.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, springU, SPRING, font, layout, text, fill, rrect, TAU, hash01 } = M;

const C = { bg: '#EEF0E4', ink: '#1E2B1B', mute: 'rgba(30,43,27,0.58)', green: '#6E9B3C', green2: '#4E7A27',
  greenTop: '#8DB45A', milk: '#FBF7EF', milkTop: '#FFFFFF', foam: '#F2ECDD', foamTop: '#FBF8F0', straw: '#2F5D2A' };
const DISPLAY = 'Display', UI = 'UI';
const LOOP = 16, ph = (t, n = 1) => (t / LOOP) * TAU * n;

const CX = 520, Y0 = 420, Y1 = 860, WT = 150, WB = 112;          // cup geometry (assembled)
const halfW = (y) => lerp(WT, WB, (y - Y0) / (Y1 - Y0));

// parts: assembled band [ya, yb], exploded offset dy, label
const PARTS = [
  { id: 'lid',    dy: -250, ya: 392, yb: 420, label: 'Compostable lid',     sub: 'plant-based PLA' },
  { id: 'foam',   dy: -175, ya: 450, yb: 474, label: 'Vanilla cold foam',   sub: 'whipped to order' },
  { id: 'ice',    dy: -125, ya: 486, yb: 600, label: 'Crystal ice',         sub: 'filtered water' },
  { id: 'matcha', dy: 20,   ya: 474, yb: 612, label: 'Ceremonial matcha',   sub: 'stone-ground, Uji · Japan' },
  { id: 'milk',   dy: 85,   ya: 612, yb: 860, label: 'Oat milk',            sub: 'or whole · almond' },
];
const EXPLODE = [6, 24.5];   // beats: start apart, start back together
const HITS = [[0, 'cup drops', 'thud'], [6, 'explode', 'whoosh'], ...PARTS.map((p, i) => [9 + i * 1.6, p.label, 'tick']), [20, 'price', 'pop'], [24.5, 'assemble', 'whoosh'], [28, 'lands', 'thud']];

// how far each part is exploded (0..1), staggered; spring out, spring back
function apart(u, i) {
  const o = springU(u, EXPLODE[0] + i * 0.25, { stiffness: 140, damping: 14 });
  const b = springU(u, EXPLODE[1] + (PARTS.length - i) * 0.18, { stiffness: 170, damping: 16 });
  return o - b;
}

// a solid band of the cup between ya and yb (3/4 view: elliptic caps)
function slab(ctx, ya, yb, side, top, dy, inset = 0) {
  const a = halfW(ya) - inset, b = halfW(yb) - inset, ra = a * 0.17, rb = b * 0.17;
  ctx.beginPath();
  ctx.moveTo(CX - a, ya + dy);
  ctx.ellipse(CX, ya + dy, a, ra, 0, Math.PI, 0, true);
  ctx.lineTo(CX + b, yb + dy);
  ctx.ellipse(CX, yb + dy, b, rb, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = side; ctx.fill();
  ctx.beginPath(); ctx.ellipse(CX, ya + dy, a, ra, 0, 0, TAU); ctx.fillStyle = top; ctx.fill();
}

function background(ctx, t, u) {
  fill(ctx, C.bg);
  // soft matcha disc behind the cup + slow dashed ring
  const k = springU(u, -0.2, SPRING.gentle) * (1 - E.inOutCubic(prog(u, 29.5, 31.5)));
  ctx.save(); ctx.globalAlpha = k;
  const g = ctx.createRadialGradient(CX, 600, 0, CX, 600, 420);
  g.addColorStop(0, 'rgba(141,180,90,0.30)'); g.addColorStop(1, 'rgba(141,180,90,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.translate(CX, 610); ctx.rotate(ph(t) * 0.5);
  ctx.setLineDash([2, 16]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(78,122,39,0.35)';
  ctx.beginPath(); ctx.arc(0, 0, 400, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  // drifting matcha dust (seeded, periodic)
  for (let i = 0; i < 26; i++) {
    const r = hash01(i, 7), s = hash01(i, 9);
    const x = (r * W + Math.sin(ph(t, 1) + i) * 30), y = ((s * H - (t / LOOP) * H * (1 + (i % 2))) % H + H) % H;
    ctx.fillStyle = `rgba(110,155,60,${0.10 + 0.15 * hash01(i, 3)})`;
    ctx.beginPath(); ctx.arc(x, y, 3 + 5 * hash01(i, 5), 0, TAU); ctx.fill();
  }
}

function cup(ctx, u, t) {
  // drop in (0) and lift out (29.5): whole-cup offset; squash on landing
  const drop = springU(u, 0, { stiffness: 160, damping: 13 });
  const lift = E.inBack(prog(u, 29.2, 31), 1.6);
  const oy = (1 - drop) * -900 - lift * 1100;
  const sway = Math.sin(ph(t, 2)) * 0.012;
  ctx.save(); ctx.translate(CX, Y1); ctx.rotate(sway); ctx.translate(-CX, -Y1 + oy);

  const D = PARTS.map((p, i) => apart(u, i));
  const ex = Math.max(...D.map(Math.abs));            // how exploded overall (0..1)
  const shellA = 1 - 0.75 * ex;

  // shadow
  ctx.save(); ctx.globalAlpha = 0.18 * drop; ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.ellipse(CX, Y1 + 40 - oy * 0, WB * 1.3, 22, 0, 0, TAU); ctx.fill(); ctx.restore();

  // shell back (inside wall), then contents, then shell front highlights
  ctx.save(); ctx.globalAlpha = shellA;
  slab(ctx, Y0, Y1, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.25)', 0);
  ctx.restore();

  const P = Object.fromEntries(PARTS.map((p, i) => [p.id, { ...p, d: p.dy * D[i] }]));
  // milk (bottom) with a soft blend into matcha
  slab(ctx, P.milk.ya, P.milk.yb - 6, C.milk, C.milkTop, P.milk.d, 8);
  // matcha band: gradient + swirl into milk at its bottom
  {
    const m = P.matcha, a = halfW(m.ya) - 8;
    const g = ctx.createLinearGradient(0, m.ya + m.d, 0, m.yb + m.d);
    g.addColorStop(0, C.green); g.addColorStop(1, C.green2);
    slab(ctx, m.ya, m.yb, g, C.greenTop, m.d, 8);
    // swirl ribbons
    ctx.save(); ctx.strokeStyle = 'rgba(251,247,239,0.45)'; ctx.lineWidth = 5;
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let s = 0; s <= 30; s++) {
        const x = CX - a + 10 + (2 * a - 20) * s / 30;
        const y = m.yb - 30 - k * 34 + Math.sin(s / 4 + ph(t, 1) + k) * 8 + m.d;
        s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // ice cubes (translucent, slight independent drift when apart)
  {
    const ic = P.ice, k = Math.abs(D[2]);
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const x = CX - 85 + col * 62 + (hash01(i, 2) - 0.5) * 14 + (col - 1) * 50 * k;
      const y = ic.ya + 10 + row * 56 + (hash01(i, 4) - 0.5) * 10 + ic.d + (row - 0.5) * 30 * k;
      const rot = (hash01(i, 6) - 0.5) * 0.6 + Math.sin(ph(t, 1) + i) * 0.08 * k;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      rrect(ctx, -26, -24, 52, 48, 10); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-16, -16, 12, 5);
      ctx.restore();
    }
  }
  // foam
  slab(ctx, P.foam.ya, P.foam.yb, C.foam, C.foamTop, P.foam.d, 8);
  // shell front: rim + glossy highlights
  ctx.save(); ctx.globalAlpha = shellA;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(CX, Y0, WT, WT * 0.17, 0, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,43,27,0.25)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(CX - WT, Y0); ctx.lineTo(CX - WB, Y1); ctx.moveTo(CX + WT, Y0); ctx.lineTo(CX + WB, Y1); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(CX, Y1, WB, WB * 0.17, 0, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(CX - WT + 30, Y0 + 30); ctx.lineTo(CX - WB + 26, Y1 - 30); ctx.lineTo(CX - WB + 44, Y1 - 30); ctx.lineTo(CX - WT + 50, Y0 + 30); ctx.fill();
  // logo stamp on the shell
  ctx.globalAlpha = shellA * (1 - ex); ctx.fillStyle = 'rgba(30,43,27,0.6)'; ctx.textAlign = 'center';
  ctx.font = `italic ${font(30, 600, DISPLAY)}`; ctx.fillText('matcha', CX + 10, 700);
  ctx.restore();
  // lid + straw (move together)
  {
    const l = P.lid, d = l.d;
    ctx.save(); ctx.strokeStyle = C.straw; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(CX + 30, 650 + d); ctx.lineTo(CX + 70, 300 + d); ctx.stroke(); ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(CX, l.yb + d, WT + 8, (WT + 8) * 0.17, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill(); ctx.strokeStyle = 'rgba(30,43,27,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(CX, l.yb + d, WT - 6, 60, 0, Math.PI, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  return { P, D, oy };
}

// labels: leader line from the part to the label column, text masks in
function labels(ctx, u, geo) {
  PARTS.forEach((p, i) => {
    const uIn = 9 + i * 1.6, uOut = 23.6 + (PARTS.length - i) * 0.12;
    const k = E.outCubic(prog(u, uIn, uIn + 0.9)) * (1 - E.inCubic(prog(u, uOut, uOut + 0.6)));
    if (k <= 0) return;
    const yc = (p.ya + p.yb) / 2 + geo.P[p.id].d + geo.oy;
    const x0 = CX + halfW((p.ya + p.yb) / 2) + 14, x1 = 880, ly = 170 + i * 150;
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    // elbow leader: out → up/down → across
    const L1 = 60, seg = [[x0, yc], [x0 + L1, yc], [x0 + L1 + 40, ly], [x1, ly]];
    const lens = seg.slice(1).map((q, j) => Math.hypot(q[0] - seg[j][0], q[1] - seg[j][1])), tot = lens.reduce((a, b) => a + b);
    let rem = tot * k; ctx.beginPath(); ctx.moveTo(...seg[0]);
    for (let j = 0; j < 3 && rem > 0; j++) { const f = Math.min(1, rem / lens[j]); ctx.lineTo(lerp(seg[j][0], seg[j + 1][0], f), lerp(seg[j][1], seg[j + 1][1], f)); rem -= lens[j]; }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x0, yc, 7 * Math.min(1, k * 3), 0, TAU); ctx.fillStyle = C.green2; ctx.fill();
    ctx.restore();
    // text, masked rise
    const tk = E.outQuint(prog(u, uIn + 0.5, uIn + 1.5)) , tout = E.inCubic(prog(u, uOut, uOut + 0.6));
    if (tk <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x1 + 10, ly - 60, 560, 110); ctx.clip();
    ctx.translate(0, (1 - tk) * 60 - tout * 110);
    text(ctx, `0${i + 1}`, x1 + 20, ly - 12, font(24, 600, UI), C.green2, 'left', 3);
    text(ctx, p.label, x1 + 80, ly - 8, font(44, 600, DISPLAY), C.ink);
    text(ctx, p.sub, x1 + 80, ly + 32, font(24, 500, UI), C.mute);
    ctx.restore();
  });
}

function titleBlock(ctx, u) {
  const mask = (uIn, uOut, y, h, draw) => {
    const a = E.outQuint(prog(u, uIn, uIn + 1.4)), b = E.inCubic(prog(u, uOut, uOut + 1));
    if (a <= 0 || b >= 1) return;
    ctx.save(); ctx.beginPath(); ctx.rect(-W, y - h, 3 * W, h + 20); ctx.clip(); ctx.translate(0, (1 - a) * h - b * h); draw(); ctx.restore();
  };
  const X = 1400;
  // before the labels, the title sits big at mid-right; it moves to the top-right corner as labels arrive
  const m = E.inOutCubic(prog(u, 7.5, 9)) * (1 - E.inOutCubic(prog(u, 24.5, 26)));
  const s = lerp(1, 0.52, m), tx = lerp(880, X, m), ty = lerp(470, 190, m);
  ctx.save(); ctx.translate(tx, ty); ctx.scale(s, s); ctx.translate(-tx, -ty);
  mask(0.6, 29.6, ty - 60, 140, () => text(ctx, 'ICED', tx, ty - 80, font(34, 600, UI), C.green2, 'left', 10));
  mask(0.9, 29.8, ty + 60, 150, () => text(ctx, 'Matcha Latte', tx, ty + 60, `italic ${font(150, 700, DISPLAY)}`, C.ink));
  mask(1.6, 30, ty + 140, 60, () => text(ctx, 'stone-ground · oat milk · cold foam', tx + 6, ty + 130, font(30, 500, UI), C.mute));
  ctx.restore();
  // price badge
  const pk = springU(u, 20, SPRING.bouncy) * (1 - E.inBack(prog(u, 29, 30), 1.4));
  if (pk > 0) {
    ctx.save(); ctx.translate(X + 210, 900); ctx.scale(pk, pk); ctx.rotate((1 - pk) * 0.4 - 0.08);
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fillStyle = C.green2; ctx.fill();
    text(ctx, '5.20', 0, 18, font(64, 700, DISPLAY), '#FFFFFF', 'center');
    text(ctx, 'REG · 16 OZ', 0, 58, font(18, 600, UI), 'rgba(255,255,255,0.8)', 'center', 2);
    ctx.restore();
  }
}

M.film({
  fonts: [font(100, 700, DISPLAY), `italic ${font(100, 700, DISPLAY)}`, font(40, 500, UI), font(40, 600, UI)],
  hits: HITS,
  draw(ctx, u, t) {
    background(ctx, t, u);
    const geo = cup(ctx, u, t);
    labels(ctx, u, geo);
    titleBlock(ctx, u);
  },
});
