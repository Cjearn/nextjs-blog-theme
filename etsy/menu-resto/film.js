// Restaurant TV menu: the featured dish changes every 4 s (4 dishes, 16 s seamless loop), 16x9.
// Top-view dishes drawn in code on a plate; text swaps with mask reveals. 1 beat = 0.5 s.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, springU, SPRING, font, layout, text, fill, rrect, TAU, hash01 } = M;

const C = { bg: '#141414', bg2: '#1E1E1E', cream: '#F4ECE0', mute: 'rgba(244,236,224,0.55)', line: 'rgba(244,236,224,0.16)', red: '#E5533D' };
const DISPLAY = 'Display', UI = 'UI';
const LOOP = 16, ph = (t, n = 1) => (t / LOOP) * TAU * n;
const PX = 560, PY = 560, PR = 330, SPAN = 8;   // plate centre/radius; beats per dish

const DISHES = [
  { cat: 'Pizza', name: 'Margherita', desc: 'San Marzano tomato, fior di latte, basil', price: '11.50', draw: pizza },
  { cat: 'Noodles', name: 'Tonkotsu Ramen', desc: 'pork broth, chashu, soft egg, nori', price: '14.90', draw: ramen },
  { cat: 'Salad', name: 'Burrata & Tomato', desc: 'heirloom tomatoes, olive oil, sea salt', price: '12.80', draw: salad },
  { cat: 'Dessert', name: 'Berry Pancakes', desc: 'maple syrup, whipped butter, berries', price: '8.90', draw: pancakes },
];
const HITS = DISHES.map((d, i) => [i * SPAN, d.name, 'whoosh']);

// ------------------------------------------------------------- dishes (drawn around 0,0; radius ~250)
function pizza(ctx, t) {
  ctx.beginPath(); ctx.arc(0, 0, 250, 0, TAU); ctx.fillStyle = '#D9A05B'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 250, 0, TAU); ctx.strokeStyle = '#B97D3C'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 214, 0, TAU); ctx.fillStyle = '#C8432B'; ctx.fill();
  for (let i = 0; i < 9; i++) {           // mozzarella
    const a = hash01(i, 11) * TAU, r = 40 + hash01(i, 12) * 140;
    ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 34, 0, 0, TAU); ctx.fillStyle = '#FBF3E2'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-10, -8, 14, 9, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 7; i++) {           // basil
    const a = hash01(i, 21) * TAU, r = 30 + hash01(i, 22) * 150;
    ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a * 2);
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, -22, 26, 0); ctx.quadraticCurveTo(0, 22, -26, 0);
    ctx.fillStyle = '#3E8A3A'; ctx.fill(); ctx.strokeStyle = '#2D6A2A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(120,60,20,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * -250, Math.sin(a) * -250); ctx.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); ctx.stroke(); }
}

function ramen(ctx, t) {
  ctx.beginPath(); ctx.arc(0, 0, 262, 0, TAU); ctx.fillStyle = '#2B2B2B'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 262, 0, TAU); ctx.strokeStyle = '#C23B2A'; ctx.lineWidth = 14; ctx.stroke();
  const g = ctx.createRadialGradient(-40, -40, 20, 0, 0, 230);
  g.addColorStop(0, '#F2CF8C'); g.addColorStop(1, '#D9A452');
  ctx.beginPath(); ctx.arc(0, 0, 230, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 228, 0, TAU); ctx.clip();
  ctx.strokeStyle = '#FFF1C9'; ctx.lineWidth = 7;           // noodles
  for (let k = 0; k < 9; k++) { ctx.beginPath(); for (let s = 0; s <= 40; s++) { const x = -200 + s * 10, y = -120 + k * 30 + Math.sin(s * 0.7 + k) * 9; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = '#C98B6B';                                  // chashu
  [[-120, 80], [-40, 130]].forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(x, y, 62, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8E5536'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 44 - i * 4, 0.4, 4.6); ctx.stroke(); });
  [[90, 80], [150, 10]].forEach(([x, y]) => {                // eggs
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 40, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 21, 0, 0, TAU); ctx.fillStyle = '#F29A1F'; ctx.fill(); ctx.restore();
  });
  ctx.fillStyle = '#1E3A23'; ctx.save(); ctx.translate(40, -150); ctx.rotate(-0.3); ctx.fillRect(-70, -60, 140, 110); ctx.restore();
  for (let i = 0; i < 26; i++) {                              // scallions
    const a = hash01(i, 31) * TAU, r = hash01(i, 32) * 200;
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 8, 0, TAU); ctx.strokeStyle = '#6DBA4A'; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.restore();
  // chopsticks
  ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = '#C9A06A'; rrect(ctx, -300, -250, 600, 14, 7); ctx.fill(); rrect(ctx, -300, -220, 600, 14, 7); ctx.fill(); ctx.restore();
}

function salad(ctx, t) {
  for (let i = 0; i < 22; i++) {           // leaves
    const a = hash01(i, 41) * TAU, r = 60 + hash01(i, 42) * 170;
    ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + hash01(i, 43));
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(0, -42, 60, 0); ctx.quadraticCurveTo(0, 42, -60, 0);
    ctx.fillStyle = i % 3 ? '#4F9A3E' : '#7DBF4E'; ctx.fill(); ctx.restore();
  }
  const tom = ['#D63A2B', '#F2A71B', '#E0553B', '#8E2C2C'];
  for (let i = 0; i < 9; i++) {            // tomato slices
    const a = i / 9 * TAU + 0.3, r = 165;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, TAU); ctx.fillStyle = tom[i % 4]; ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,0.55)';
    for (let k = 0; k < 3; k++) { const b = k / 3 * TAU + a; ctx.beginPath(); ctx.ellipse(x + Math.cos(b) * 20, y + Math.sin(b) * 20, 10, 6, b, 0, TAU); ctx.fill(); }
  }
  const g = ctx.createRadialGradient(-30, -30, 10, 0, 0, 110);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E8E1D2');
  ctx.beginPath(); ctx.arc(0, 0, 105, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -10); ctx.bezierCurveTo(30, 20, 70, -20, 110, 30); ctx.strokeStyle = 'rgba(214,170,40,0.8)'; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i < 18; i++) { ctx.fillStyle = '#2A2A2A'; ctx.beginPath(); ctx.arc((hash01(i, 51) - 0.5) * 300, (hash01(i, 52) - 0.5) * 300, 3, 0, TAU); ctx.fill(); }
}

function pancakes(ctx, t) {
  for (let k = 3; k >= 0; k--) {           // stack (offset rims give height)
    ctx.beginPath(); ctx.arc(k * 6, k * 10, 220, 0, TAU); ctx.fillStyle = k ? '#B8752F' : '#E3A453'; ctx.fill();
  }
  const g = ctx.createRadialGradient(-50, -50, 20, 0, 0, 220);
  g.addColorStop(0, '#F0BF6E'); g.addColorStop(1, '#D28E3E');
  ctx.beginPath(); ctx.arc(0, 0, 214, 0, TAU); ctx.fillStyle = g; ctx.fill();
  // syrup
  ctx.beginPath();
  for (let s = 0; s <= 60; s++) { const a = s / 60 * TAU, r = 120 + Math.sin(a * 5) * 30; const x = Math.cos(a) * r, y = Math.sin(a) * r; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.fillStyle = 'rgba(140,60,10,0.75)'; ctx.fill();
  ctx.fillStyle = '#FFE7A6'; rrect(ctx, -40, -40, 80, 70, 12); ctx.fill();   // butter
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; rrect(ctx, -30, -32, 30, 12, 6); ctx.fill();
  for (let i = 0; i < 12; i++) {           // berries
    const a = hash01(i, 61) * TAU, r = 150 + hash01(i, 62) * 50;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    ctx.beginPath(); ctx.arc(x, y, i % 2 ? 20 : 16, 0, TAU); ctx.fillStyle = i % 2 ? '#3A3F8F' : '#C42A4A'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - 6, y - 6, 5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
  }
  for (let i = 0; i < 8; i++) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc((hash01(i, 71) - 0.5) * 300, (hash01(i, 72) - 0.5) * 300, 4, 0, TAU); ctx.fill(); }
}

// ------------------------------------------------------------- layout
const cur = (u) => { const w = ((u % 32) + 32) % 32; return [Math.floor(w / SPAN), w % SPAN]; };

function background(ctx, t) {
  fill(ctx, C.bg);
  const g = ctx.createRadialGradient(PX, PY, 100, PX, PY, 760);
  g.addColorStop(0, 'rgba(229,83,61,0.20)'); g.addColorStop(1, 'rgba(229,83,61,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(1060, 0, W - 1060, H);
}

function plate(ctx, u, t) {
  const [i0, v0] = cur(u);
  // plate with a soft shadow, rotating rim tick marks
  ctx.save(); ctx.translate(PX, PY);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  ctx.beginPath(); ctx.arc(0, 0, PR, 0, TAU); ctx.fillStyle = '#F7F3EC'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.arc(0, 0, PR - 34, 0, TAU); ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 4; ctx.stroke();
  // dish swap: outgoing spins away and shrinks while the next one already springs in with a spin
  [[i0, v0], [(i0 + 1) % 4, v0 - SPAN]].forEach(([i, v]) => {
    const inK = springU(v, -0.9, { stiffness: 150, damping: 15 });
    const outK = E.inBack(prog(v, 6.6, 7.6), 1.6);
    const s = Math.max(0, inK * (1 - outK)), rot = (1 - inK) * -1.4 + outK * 1.2 + ph(t) * 0.25;
    if (s > 0.001) { ctx.save(); ctx.rotate(rot); ctx.scale(s, s); DISHES[i].draw(ctx, t); ctx.restore(); }
  });
  ctx.restore();
  // orbiting label ring
  ctx.save(); ctx.translate(PX, PY); ctx.rotate(-ph(t) * 0.5);
  ctx.font = font(20, 600, UI); ctx.fillStyle = 'rgba(244,236,224,0.45)'; ctx.textAlign = 'center'; ctx.letterSpacing = '6px';
  const str = "CHEF'S SELECTION · MADE FRESH TODAY · ".repeat(2), chars = [...str];
  chars.forEach((ch, k) => { ctx.save(); ctx.rotate(k * TAU / chars.length); ctx.translate(0, -(PR + 50)); ctx.fillText(ch, 0, 0); ctx.restore(); });
  ctx.restore(); ctx.letterSpacing = '0px';
}

function masked(ctx, v, uIn, uOut, y, h, draw) {
  const a = E.outQuint(prog(v, uIn, uIn + 1.3)), b = E.inCubic(prog(v, uOut, uOut + 0.8));
  if (a <= 0 || b >= 1) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y - h, W, h + 22); ctx.clip(); ctx.translate(0, (1 - a) * h - b * h); draw(); ctx.restore();
}

function info(ctx, u, t) {
  const [i0, v0] = cur(u);
  [[i0, v0], [(i0 + 1) % 4, v0 - SPAN]].forEach(([i, v]) => infoOne(ctx, i, v, i0, v0));
}
function infoOne(ctx, i, v, i0, v0) {
  const d = DISHES[i], X = 1140;
  masked(ctx, v, -0.5, 6.6, 250, 60, () => text(ctx, `0${i + 1}  /  ${d.cat.toUpperCase()}`, X, 250, font(28, 600, UI), C.red, 'left', 6));
  masked(ctx, v, -0.3, 6.7, 380, 130, () => text(ctx, d.name, X - 6, 380, `italic ${font(Math.min(118, M.fitSize(ctx, d.name, 700, DISPLAY, 720, 118)), 700, DISPLAY)}`, C.cream));
  masked(ctx, v, 0.0, 6.8, 450, 50, () => text(ctx, d.desc, X, 450, font(32, 500, UI), C.mute));
  // price tag: springs in, wobbles
  const pk = springU(v, 0.3, SPRING.bouncy) * (1 - E.inBack(prog(v, 6.5, 7.2), 1.4));
  if (pk > 0) {
    ctx.save(); ctx.translate(X + 110, 600); ctx.scale(pk, pk); ctx.rotate(-0.06 + (1 - pk) * 0.5);
    rrect(ctx, -110, -56, 220, 112, 56); ctx.fillStyle = C.red; ctx.fill();
    text(ctx, d.price, 0, 20, font(56, 700, DISPLAY), '#FFFFFF', 'center'); ctx.restore();
  }
  // progress tabs: all four dishes; active one has a bar filling over its 4 s
  if (i !== i0) return;
  const y = 900;
  DISHES.forEach((dd, k) => {
    const x = X + k * 180, active = k === i;
    text(ctx, dd.cat, x, y, font(26, 600, UI), active ? C.cream : 'rgba(244,236,224,0.35)');
    ctx.fillStyle = C.line; ctx.fillRect(x, y + 22, 150, 4);
    if (active) { ctx.fillStyle = C.red; ctx.fillRect(x, y + 22, 150 * (v0 / SPAN), 4); }
  });
  text(ctx, 'TRATTORIA · OPEN 12:00 – 23:00', X, 1000, font(22, 600, UI), 'rgba(244,236,224,0.35)', 'left', 4);
}

M.film({
  fonts: [font(100, 700, DISPLAY), `italic ${font(100, 700, DISPLAY)}`, font(40, 500, UI), font(40, 600, UI)],
  hits: HITS,
  draw(ctx, u, t) {
    background(ctx, t);
    plate(ctx, u, t);
    info(ctx, u, t);
  },
});
