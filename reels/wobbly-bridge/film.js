// The Bridge That Made London Wobble: pure function of time. window.seek(t) paints frame t.
// Timing follows the voice-over word times (audio/vo/words.json); docs/shotlist.md is the plan.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { worldSet, poseBean } from './sets/world.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, rrect, hash01, mix } = M;
const TAU = Math.PI * 2;
const DISPLAY = 'Display', UI = 'UI';
const YEL = '#FFC93C', RED = '#E5383B', WHITE = '#FFFFFF', INK = '#15151c';
let WORLD = null;

// seconds-based springs (the VO is the clock, not the beat grid)
const sp = (t, t0, cfg = SPRING.bouncy) => springU(M.U(t), M.U(t0), cfg);
const ease = (t, a, b, f = E.outCubic) => f(prog(t, a, b));

// ------------------------------------------------------------------ shots
// bg: [centre colour, edge colour]
const BG = {
  navy: ['#2b4fa8', '#070b1c'], ochre: ['#8a6512', '#140d02'], maroon: ['#8c2232', '#16050a'],
  purple: ['#4b2c8f', '#0b0618'], teal: ['#16705f', '#03110e'], olive: ['#4b5c1b', '#0b0f03'], yellow: ['#FFD54A', '#FFB300'],
};

// ------------------------------------------------------------------ bridge helpers
function face(br, t, expr, look = [0, 0]) {
  const { eyes, smile, oMouth } = br.userData;
  const blink = (t % 2.7) > 2.6 ? 0.15 : 1;
  eyes.forEach(({ e, pupil }, i) => {
    let sy = blink, s = 1;
    if (expr === 'shock') s = 1.25;
    if (expr === 'wink' && i === 1) sy = 0.12;
    e.scale.set(s, s * sy, s);
    let [lx, ly] = look;
    if (expr === 'dizzy') { lx = Math.cos(t * 9 + i * Math.PI) * 0.6; ly = Math.sin(t * 9 + i * Math.PI) * 0.6; }
    if (expr === 'sad') ly = -0.5;
    pupil.position.set(lx * 0.1, ly * 0.1, 0.1);
    pupil.scale.set(expr === 'shock' ? 0.7 : 1, expr === 'shock' ? 0.7 : 1, 0.5);
  });
  smile.visible = expr !== 'shock'; oMouth.visible = expr === 'shock';
  smile.rotation.z = expr === 'sad' ? 0 : Math.PI;
  smile.position.y = expr === 'sad' ? -0.24 : -0.13;
  smile.scale.setScalar(expr === 'proud' || expr === 'wink' ? 1.25 : 1);
}
// sway: metres of side sway; inStep 0..1; n: walkers visible; speed m/s
function bridgeState(br, t, { sway = 0, inStep = 0, n = 0, speed = 0.55, damp = 0, dampT = 0 } = {}) {
  const { deck, crowd, dampers, L } = br.userData;
  const ph = TAU * 1.0 * t;
  deck.position.z = sway * Math.sin(ph);
  deck.rotation.x = sway * 0.35 * Math.sin(ph);
  crowd.forEach((b, i) => {
    b.visible = i < n;
    if (!b.visible) return;
    const lane = (i % 3) - 1;
    const dir = i % 2 ? 1 : -1;
    const x0 = hash01(i, 7) * (L - 0.6);
    let x = ((x0 + dir * speed * t) % (L - 0.6) + (L - 0.6)) % (L - 0.6) - (L - 0.6) / 2;
    b.position.set(x, 0.35, lane * 0.42 + (hash01(i, 9) - 0.5) * 0.12);
    b.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    const own = TAU * 2 * t + hash01(i, 3) * TAU;
    const sync = TAU * 2 * t;
    const p = lerp(own, sync, inStep);
    poseBean(b, p, 1, -sway * 0.6 * Math.sin(ph) + inStep * 0.12 * Math.sin(p / 2), 1);
  });
  dampers.forEach((d, i) => {
    const k = damp ? sp(t, dampT + i * 0.12) : 0;
    d.visible = k > 0.001; d.scale.setScalar(Math.max(0.001, k));
  });
}
function cam(c, t, a, b, pos, look, fov = 36, push = 0.06) {
  const k = prog(t, a, b);
  const p = pos.map((v, i) => look[i] + (v - look[i]) * (1 - push * k));
  c.fov = fov; c.updateProjectionMatrix();
  G.lookFrom(c, p, look);
}

function showBridge(P) {
  const br = P.bridge; br.visible = true; br.position.set(0, 0, 0); br.scale.setScalar(1); br.rotation.set(0, -0.5, 0);
  return br;
}
// ------------------------------------------------------------------ 2-D helpers
function background(ctx, [c0, c1], cx = W / 2, cy = H * 0.42) {
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, H * 0.75);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// sticker: rounded label, springs in with a tilt. style: white | red | yellow | blue | green | dark
const STY = { white: ['#fbf7ee', INK], red: [RED, WHITE], yellow: [YEL, INK], blue: ['#2f6fe0', WHITE], green: ['#2fbf6a', WHITE], dark: ['#1d1f2b', WHITE] };
function sticker(ctx, t, t0, str, x, y, { style = 'white', size = 54, rot = -4, sub = null, tag = false, out = null } = {}) {
  let k = sp(t, t0, SPRING.bouncy);
  if (out != null) k *= 1 - E.inBack(prog(t, out, out + 0.2), 1.5);
  if (k <= 0.001) return;
  const [bg, fg] = STY[style];
  ctx.save();
  ctx.translate(x, y); ctx.rotate((rot * Math.PI) / 180 + (1 - k) * 0.25); ctx.scale(k, k);
  ctx.font = font(size, 800, DISPLAY);
  const w = ctx.measureText(str).width + size * 0.9, h = size * 1.35 + (sub ? size * 0.55 : 0);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rrect(ctx, -w / 2, -h / 2, w, h, size * 0.28); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = 'transparent';
  // lower lip for a pressed-plastic feel
  ctx.globalAlpha = 0.18; rrect(ctx, -w / 2, h / 2 - size * 0.16, w, size * 0.16, size * 0.08); ctx.fillStyle = '#000'; ctx.fill(); ctx.globalAlpha = 1;
  if (tag) { ctx.beginPath(); ctx.arc(-w / 2 + size * 0.32, 0, size * 0.1, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, tag ? size * 0.12 : 0, sub ? -size * 0.26 : size * 0.04);
  if (sub) { ctx.font = font(size * 0.36, 600, UI); ctx.fillText(sub, 0, size * 0.5); }
  ctx.restore();
}
function pill(ctx) {
  const s = "HISTORY'S MISTAKES";
  ctx.save(); ctx.font = font(25, 600, UI); ctx.letterSpacing = '4px';
  const w = ctx.measureText(s).width + 52, x = W / 2 - w / 2, y = 84;
  rrect(ctx, x, y, w, 50, 25); ctx.fillStyle = 'rgba(10,10,16,0.55)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, W / 2 + 2, y + 26);
  ctx.restore();
}
function arrows(ctx, t, t0, x, y, gap) {
  const k = sp(t, t0); if (k <= 0) return;
  const o = Math.sin(TAU * t) * 14;
  ctx.save(); ctx.fillStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 16;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(x + s * (gap + o * s), y); ctx.scale(k * s, k);
    ctx.beginPath(); ctx.moveTo(60, -38); ctx.lineTo(0, 0); ctx.lineTo(60, 38); ctx.lineTo(60, 16); ctx.lineTo(110, 16); ctx.lineTo(110, -16); ctx.lineTo(60, -16); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function stamp(ctx, t, t0, str, x, y) {
  if (t < t0) return;
  const p = ease(t, t0, t0 + 0.16, E.inCubic), s = lerp(1.9, 1, p) + (p >= 1 ? 0.06 * wobble(t - t0 - 0.16, 3, 7) : 0);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.font = font(150, 800, DISPLAY); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(str).width + 70;
  ctx.lineWidth = 14; ctx.strokeStyle = RED; rrect(ctx, -w / 2, -95, w, 190, 24); ctx.stroke();
  ctx.fillStyle = RED; ctx.fillText(str, 0, 8);
  ctx.restore();
}
function counter(ctx, t, t0, t1, to, x, y) {
  const k = sp(t, t0 - 0.05); if (k <= 0.001) return;
  const v = Math.round(to * E.outCubic(prog(t, t0, t1)));
  sticker(ctx, t, t0 - 0.05, v.toLocaleString('en-GB'), x, y, { style: 'yellow', size: 96, rot: -3, sub: 'PEOPLE ON DAY ONE' });
}

// ------------------------------------------------------------------ captions (word by word, from words.json)
// [time, word, style]; style: k = key (yellow), s = small, '/' starts a new group
const CAP = `0.00/LONDON 0.26 SPENT 0.54/£18k 0.84 MILLIONk 1.38/ONs 1.66 As 1.78 BRIDGE 2.22/ITs 2.28 LASTED 2.56/TWOk 2.94 DAYSk
3.72/ANDs 3.80 WHAT 3.90 BROKE 4.10 ITs 4.32/WASs 4.56 PEOPLEk 4.76 WALKINGk
5.66/JUNE 5.74 2000k 6.60/THEs 6.70 FIRST 6.82 NEW 7.04 BRIDGE 7.22/OVERs 7.44 THEs 7.60 THAMESk 7.72/INs 7.86 LONDON 8.08/SINCEs 8.48 TOWERk 8.72 BRIDGEk
9.40/90,000k 9.82 PEOPLE 10.02/CROSSED 10.26 ITs 10.52/ONs 10.78 DAY 10.90 ONEk
11.44/THEN 11.60 ITs 11.74 STARTED 12.02/TOs 12.34 WOBBLEk 12.92/SEVENk 13.06 CENTIMETRESk 13.60/SIDE 13.96 TOs 14.10 SIDE
14.82/HERE'S 15.08 WHYk 15.64/WHENs 15.70 YOU 15.78 WALK 16.12/YOURs 16.26 BODY 16.42 SWAYSk 16.64/As 16.84 TINY 17.02 BIT 17.28/LEFTk 17.62 ANDs 17.82 RIGHTk
18.40/THEs 18.42 BRIDGE 18.62 SWAYEDk 19.02/WITHs 19.24 THEMk 19.62/SOs 19.72 PEOPLE 19.92 DID 20.12/WHATs 20.24 YOU'D 20.38 DO 20.58/ONs 20.82 As 20.92 ROCKINGk 21.08 BOATk
21.50/THEYs 21.60 SPREAD 21.76 THEIRs 21.90 FEETk 22.14/ANDs 22.54 WITHOUT 22.72 NOTICING 23.32/STARTED 23.62 STEPPINGk 23.86/INs 24.02 TIMEk 24.20/WITHs 24.36 THEs 24.46 BRIDGE
25.34/THOUSANDSk 25.40 OFs 25.54 FEET 25.76/PUSHING 26.12 SIDEWAYSk 26.48/TOGETHERk 27.16/MORE 27.28 WOBBLEk 27.66/MORE 27.80 PEOPLE 27.98/INs 28.10 STEPk 28.32/MORE 28.60 PEOPLE 28.76/INs 28.90 STEPk 29.30/MORE 29.46 WOBBLEk
30.20/ENGINEERS 30.32 CALL 30.70 ITs 30.84/PEDESTRIANk 31.16 LOCK-INk 31.96/LONDONERS 32.16 CALLED 32.34 ITs 32.56/THEs 32.74 WOBBLYk 33.04 BRIDGEk
33.86/THEs 33.98 FIX 34.06/DOZENSk 34.54 OFs 34.74/GIANT 34.94 SHOCK 35.16 ABSORBERSk 35.86/£5k 35.96 MILLIONk 36.22 POUNDS 36.56/ANDs 36.92 TWOk 37.06 YEARS 37.28 CLOSED
37.86/THEN 37.94 2,000k 38.52 VOLUNTEERS 38.88/MARCHEDk 39.32 ACROSS 39.60/TOs 39.90 TEST 40.06 ITs 40.38/ITs 40.44 HELDk
41.38/FUNNY 41.46 THING 42.08/SOLDIERSk 42.22 HAVEs 42.48 BEENs 42.60 TOLD 42.78/TOs 42.90 BREAKk 43.04 STEPk 43.20/ONs 43.32 BRIDGES 43.56/SINCEs 44.04 1831k
44.96/THISs 45.10 TIME 45.54/NOBODYk 45.76 WASs 46.10 MARCHING 46.78/THEs 46.90 BRIDGE 47.14/MARCHEDk 47.62 THEMk`;
const CAPS = []; {
  let g = -1;
  for (const m of CAP.matchAll(/([\d.]+)\s*(\/?)(\S+)/g)) {
    const mm = m[3].match(/^(.+?)([ks]?)$/);
    if (m[2] || g < 0) { g++; CAPS.push({ t: +m[1], words: [] }); }
    CAPS[g].words.push({ t: +m[1], w: mm[1], st: mm[2] });
  }
  CAPS.forEach((c, i) => (c.end = i + 1 < CAPS.length ? CAPS[i + 1].t : 49.5));
}
function captions(ctx, t) {
  const c = CAPS.find((c) => t >= c.t - 0.02 && t < c.end - 0.02);
  if (!c) return;
  const ws = c.words.filter((w) => t >= w.t - 0.03);
  const sizes = ws.map((w) => (w.st === 's' ? 54 : 92));
  ctx.save(); ctx.textBaseline = 'alphabetic';
  const widths = ws.map((w, i) => { ctx.font = font(sizes[i], 800, DISPLAY); return ctx.measureText(w.w).width; });
  const gap = 24, total = widths.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const lines = total > W - 120 ? 2 : 1;
  let rows = [[...ws.keys()]];
  if (lines === 2) { const half = Math.ceil(ws.length / 2); rows = [[...ws.keys()].slice(0, half), [...ws.keys()].slice(half)]; }
  rows.forEach((row, r) => {
    const rw = row.reduce((a, i) => a + widths[i], 0) + gap * (row.length - 1);
    let x = W / 2 - rw / 2; const y = H * 0.8 + r * 104;
    row.forEach((i) => {
      const w = ws[i], k = sp(t, w.t - 0.03, SPRING.snappy);
      ctx.font = font(sizes[i], 800, DISPLAY);
      ctx.save(); ctx.translate(x + widths[i] / 2, y); ctx.scale(lerp(0.6, 1, Math.min(1, k)), lerp(0.6, 1, Math.min(1, k))); ctx.translate(0, (1 - Math.min(1, k)) * 20);
      ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.textAlign = 'center';
      ctx.strokeText(w.w, 0, 0);
      ctx.fillStyle = w.st === 'k' ? YEL : WHITE; ctx.fillText(w.w, 0, 0);
      ctx.restore();
      x += widths[i] + gap;
    });
  });
  ctx.restore();
}

// ------------------------------------------------------------------ the shot list
const BR_CAM = [[2.0, 3.6, 15.4], [0.4, 0.1, 0]];
const SHOTS = [
  { a: 0, b: 2.2, bg: 'navy', // HOOK: already wobbling, £18M lands
    pose(P, t, c) {
      const br = showBridge(P);  br.position.set(0, 0, 0);
      bridgeState(br, t, { sway: 0.22, inStep: 0.6, n: 18 });
      face(br, t, t < 1.3 ? 'shock' : 'shock', [0, 0.3]);
      const punch = Math.exp(-t * 6) * 0.22; // frame-0 punch-in settling
      cam(c, t, 0, 2.2, BR_CAM[0].map((v, i) => BR_CAM[1][i] + (v - BR_CAM[1][i]) * (0.92 - punch)), BR_CAM[1], 36, 0.05);
    },
    hud(ctx, t) { sticker(ctx, t, 0.5, '£18,000,000', W / 2 + 10, 380, { style: 'red', size: 104, rot: -6, tag: true, sub: 'TO BUILD' }); } },
  { a: 2.2, b: 3.68, bg: 'maroon', // IT LASTED TWO DAYS: empty bridge, barrier drops, stamp
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 0 });
      face(br, t, t > 2.94 ? 'sad' : 'shock', t > 3.3 ? [0.6, 0.3] : [0, 0]);
      const bar = P.barrier; bar.visible = true; bar.position.set(1.2, 0.35, 2.6); bar.rotation.y = -0.5;
      bar.userData.arm.rotation.z = lerp(1.35, 0, ease(t, 2.3, 2.55, E.outBounce));
      cam(c, t, 2.2, 3.7, BR_CAM[0].map((v, i) => BR_CAM[1][i] + (v - BR_CAM[1][i]) * 0.9), BR_CAM[1], 36, 0.04);
    },
    hud(ctx, t) { stamp(ctx, t, 2.9, '2 DAYS', W / 2, 420); } },
  { a: 3.68, b: 5.6, bg: 'purple', // AND WHAT BROKE IT WAS PEOPLE WALKING
    pose(P, t, c) {
      const w = P.walker; w.visible = true; w.scale.setScalar(3.2);
      const x = lerp(-1.3, 0, ease(t, 3.68, 4.6, E.outCubic));
      w.position.set(x, -2.05, 0); w.rotation.y = t < 4.7 ? 0.9 : lerp(0.9, 0, ease(t, 4.7, 5.0));
      poseBean(w, TAU * 2 * t, t < 4.75 ? 1 : 0.25, 0, 1);
      cam(c, t, 3.68, 5.6, [0, 0.6, 9.5], [0, -0.3, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 4.56, '?', W / 2 + 140, 560, { style: 'yellow', size: 140, rot: 8 }); } },
  { a: 5.6, b: 9.3, bg: 'ochre', // FIRST NEW BRIDGE SINCE TOWER BRIDGE
    pose(P, t, c) {
      const tb = P.tower; tb.visible = true; tb.position.set(0, 0.2, -1.4); tb.scale.setScalar(sp(t, 8.4) * 0.95);
      tb.rotation.y = 0.18 + Math.sin(t * 0.8) * 0.05;
      const br = showBridge(P); br.rotation.y = -0.35; br.position.set(0, -1.5, 1.8);
      br.scale.setScalar(Math.max(0.001, sp(t, 5.74)) * 0.6);
      bridgeState(br, t, { n: 0 }); face(br, t, 'proud', [0, 0.3]);
      cam(c, t, 5.6, 9.3, [0, 1.2, 12], [0, -0.4, 0], 36);
    },
    hud(ctx, t) {
      sticker(ctx, t, 5.74, 'JUNE 2000', W / 2, 1290, { style: 'white', size: 64, rot: 3 });
      sticker(ctx, t, 8.48, '1894', W / 2 + 230, 400, { style: 'blue', size: 70, rot: -6, sub: 'TOWER BRIDGE' });
      sticker(ctx, t, 6.7, 'FIRST IN 106 YEARS', W / 2, 330, { style: 'yellow', size: 50, rot: -2, out: 8.3 });
    } },
  { a: 9.3, b: 11.4, bg: 'ochre', // 90,000 ON DAY ONE
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: Math.floor(lerp(4, 26, ease(t, 9.3, 10.6))), speed: 0.7 });
      face(br, t, 'proud', [0, 0.4]);
      cam(c, t, 9.3, 11.4, BR_CAM[0], BR_CAM[1], 36);
    },
    hud(ctx, t) { counter(ctx, t, 9.4, 10.6, 90000, W / 2, 400); } },
  { a: 11.4, b: 14.7, bg: 'maroon', // IT STARTED TO WOBBLE, 7 CM
    pose(P, t, c) {
      const br = showBridge(P); 
      const s = lerp(0.03, 0.3, ease(t, 11.7, 12.6, E.inOutCubic));
      bridgeState(br, t, { n: 26, sway: s, inStep: 0.3 });
      face(br, t, t > 12.3 ? 'shock' : 'happy', [Math.sin(TAU * t) * 0.5, 0]);
      cam(c, t, 11.4, 14.7, BR_CAM[0].map((v, i) => BR_CAM[1][i] + (v - BR_CAM[1][i]) * 0.85), BR_CAM[1], 36, 0.08);
    },
    hud(ctx, t) { sticker(ctx, t, 12.92, '7 CM', W / 2, 400, { style: 'yellow', size: 110, rot: -4, sub: 'SIDE TO SIDE' }); arrows(ctx, t, 13.6, W / 2, 600, 210); } },
  { a: 14.7, b: 18.3, bg: 'purple', // YOUR BODY SWAYS
    pose(P, t, c) {
      const b = P.big; b.visible = true; b.position.set(0, -2.05, 0); b.rotation.y = 0.35;
      const p = TAU * 1.0 * t;
      poseBean(b, p * 2, 1, Math.sin(p) * lerp(0.02, 0.12, ease(t, 16.3, 16.9)), 1);
      b.position.x = Math.sin(p) * lerp(0.02, 0.18, ease(t, 16.3, 16.9));
      cam(c, t, 14.7, 18.3, [0, 0.9, 10.5], [0, 0.2, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 14.82, "HERE'S WHY", W / 2, 340, { style: 'white', size: 64, rot: -3 }); arrows(ctx, t, 17.28, W / 2, 1080, 250); } },
  { a: 18.3, b: 20.85, bg: 'teal', // THE BRIDGE SWAYED WITH THEM
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 14, sway: 0.14, inStep: 0 });
      face(br, t, 'happy', [Math.sin(TAU * t) * 0.6, 0]);
      cam(c, t, 18.3, 20.85, [3.6, 2.6, 12.5], [0, 0.1, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 18.62, 'IT SWAYS TOO', W / 2, 400, { style: 'white', size: 64, rot: 3 }); } },
  { a: 20.85, b: 22.45, bg: 'teal', // ROCKING BOAT
    pose(P, t, c) {
      const bt = P.boat; bt.visible = true; bt.position.set(0, -1.0, 0); bt.rotation.y = 0.35; bt.scale.setScalar(1.7);
      bt.rotation.z = Math.sin(TAU * 0.9 * t) * 0.18; bt.scale.multiplyScalar(sp(t, 20.85, SPRING.snappy));
      const r = bt.userData.rider; poseBean(r, 0, 0, -bt.rotation.z * 1.1, 0);
      r.userData.legs[0].rotation.z = -0.35 * ease(t, 21.6, 21.9); r.userData.legs[1].rotation.z = 0.35 * ease(t, 21.6, 21.9);
      cam(c, t, 20.85, 22.45, [0, 1.6, 9.5], [0, -0.1, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 21.9, 'FEET APART', W / 2, 420, { style: 'yellow', size: 70, rot: -4 }); } },
  { a: 22.45, b: 25.2, bg: 'teal', // STEPPING IN TIME
    pose(P, t, c) {
      const k = ease(t, 23.1, 24.0, E.inOutCubic);
      P.row.forEach((b, i) => {
        b.visible = true; b.position.set((i - 2) * 0.82, -2.05, (i % 2) * -0.6); b.rotation.y = 0.25;
        const own = TAU * 2 * t + hash01(i, 5) * TAU, sync = TAU * 2 * t;
        poseBean(b, lerp(own, sync, k), 1, 0.1 * Math.sin(lerp(own, sync, k) / 2) * k, 1);
        b.userData.legs[0].rotation.z = -0.25; b.userData.legs[1].rotation.z = 0.25;
      });
      cam(c, t, 22.45, 25.2, [0, 1.2, 12.5], [0, -0.6, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 23.62, 'IN STEP', W / 2, 420, { style: 'green', size: 96, rot: -5 }); } },
  { a: 25.2, b: 30.1, bg: 'maroon', // FEEDBACK LOOP
    pose(P, t, c) {
      const br = showBridge(P); 
      const s = lerp(0.12, 0.42, ease(t, 25.3, 29.6, E.inQuad));
      bridgeState(br, t, { n: 26, sway: s, inStep: 1 });
      face(br, t, 'shock', [Math.sin(TAU * t) * 0.7, 0]);
      const sh = Math.sin(t * 61) * 0.03 * ease(t, 27, 29.5);
      cam(c, t, 25.2, 30.1, [BR_CAM[0][0] + sh, BR_CAM[0][1], BR_CAM[0][2]], BR_CAM[1], 36, 0.14);
    },
    hud(ctx, t) {
      sticker(ctx, t, 27.16, 'MORE WOBBLE', W / 2 - 40, 330, { style: 'red', size: 62, rot: -5 });
      sticker(ctx, t, 27.66, 'MORE IN STEP', W / 2 + 40, 450, { style: 'green', size: 62, rot: 4 });
      if (t > 28.32) { const k = sp(t, 28.32); ctx.save(); ctx.translate(W / 2 + 330, 390); ctx.rotate(t * 5); ctx.scale(k, k);
        ctx.strokeStyle = YEL; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 46, 0.3, TAU - 0.6); ctx.stroke();
        ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(46 * Math.cos(-0.6) + 24, 46 * Math.sin(-0.6) - 4); ctx.lineTo(46 * Math.cos(-0.6) - 22, 46 * Math.sin(-0.6) - 10); ctx.lineTo(46 * Math.cos(-0.6) + 2, 46 * Math.sin(-0.6) + 30); ctx.fill(); ctx.restore(); }
    } },
  { a: 30.1, b: 31.9, bg: 'purple', // PEDESTRIAN LOCK-IN
    pose(P, t, c) {
      const l = P.lock; l.visible = true; l.position.set(0, -0.2, 0); l.rotation.y = 0.35 + Math.sin(t) * 0.1;
      l.scale.setScalar(sp(t, 30.15) * 1.4);
      l.userData.shackle.position.y = 0.5 + 0.35 * (1 - ease(t, 31.16, 31.3, E.inCubic));
      cam(c, t, 30.1, 31.9, [0, 0.8, 9], [0, 0, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 30.84, 'PEDESTRIAN LOCK-IN', W / 2, 400, { style: 'white', size: 60, rot: -3, sub: "ENGINEERS' NAME FOR IT" }); } },
  { a: 31.9, b: 33.86, bg: 'ochre', // THE WOBBLY BRIDGE
    pose(P, t, c) {
      const br = showBridge(P); br.rotation.y = -0.2;
      bridgeState(br, t, { n: 0, sway: 0.1 });
      face(br, t, 'dizzy');
      cam(c, t, 31.9, 33.86, [2.6, 1.6, 9.5], [0, 0.1, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 32.56, 'THE WOBBLY BRIDGE', W / 2, 420, { style: 'yellow', size: 66, rot: -6 + Math.sin(t * 6) * 3 * Math.exp(-(t - 32.56) * 2) , tag: true }); } },
  { a: 33.86, b: 37.8, bg: 'navy', // THE FIX
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 0, damp: 1, dampT: 34.06 });
      face(br, t, t > 35.2 ? 'happy' : 'shock', [0, -0.5]);
      cam(c, t, 33.86, 37.8, [3.6, -0.4, 10.5], [0, -0.5, 0], 36);
    },
    hud(ctx, t) {
      sticker(ctx, t, 34.06, 'SHOCK ABSORBERS', W / 2, 330, { style: 'white', size: 58, rot: 3, out: 35.7 });
      sticker(ctx, t, 35.86, '£5,000,000', W / 2 - 10, 340, { style: 'red', size: 92, rot: -5, tag: true, sub: 'TO FIX' });
      sticker(ctx, t, 36.92, '2000 – 2002', W / 2 + 10, 500, { style: 'blue', size: 62, rot: 4, sub: 'CLOSED 2 YEARS' });
    } },
  { a: 37.8, b: 41.25, bg: 'teal', // 2,000 VOLUNTEERS, IT HELD
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 26, inStep: 1, speed: 0.8, damp: 1, dampT: -10 });
      face(br, t, t > 40.4 ? 'proud' : 'happy', [0, 0.4]);
      cam(c, t, 37.8, 41.25, BR_CAM[0], BR_CAM[1], 36);
    },
    hud(ctx, t) { counter2(ctx, t); sticker(ctx, t, 40.4, 'IT HELD!', W / 2, 560, { style: 'green', size: 80, rot: 5 }); } },
  { a: 41.25, b: 44.9, bg: 'olive', // SOLDIERS SINCE 1831
    pose(P, t, c) {
      const s = P.soldier; s.visible = true; s.position.set(0, -2.05, 0); s.rotation.y = 0.3;
      s.scale.setScalar(1.35 * sp(t, 41.3, SPRING.snappy));
      const { b, arm } = s.userData;
      poseBean(b, TAU * 2 * t, t < 42.9 ? 1 : 0, 0, 1);
      arm.rotation.z = lerp(0.2, 2.5, ease(t, 42.9, 43.1, E.outBack));
      cam(c, t, 41.25, 44.9, [0, 1.6, 10.5], [0, 0.6, 0], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 42.9, 'BREAK STEP!', W / 2, 360, { style: 'red', size: 80, rot: -4 }); sticker(ctx, t, 44.04, 'SINCE 1831', W / 2 + 60, 500, { style: 'yellow', size: 62, rot: 5 }); } },
  { a: 44.9, b: 46.9, bg: 'navy', // NOBODY WAS MARCHING
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 16, inStep: 0, speed: 0.45, sway: 0.08 });
      face(br, t, 'happy', [0.4, 0.2]);
      cam(c, t, 44.9, 46.9, BR_CAM[0], BR_CAM[1], 36);
    },
    hud(ctx, t) { sticker(ctx, t, 45.54, 'NOBODY MARCHING', W / 2, 400, { style: 'white', size: 60, rot: 3 }); } },
  { a: 46.9, b: 50.1, bg: 'navy', // THE BRIDGE MARCHED THEM (flash on "bridge")
    pose(P, t, c) {
      const br = showBridge(P); 
      bridgeState(br, t, { n: 26, inStep: 1, sway: 0.2, speed: 0.6 });
      face(br, t, t > 47.7 ? 'wink' : 'proud', [0.2, 0.5]);
      cam(c, t, 46.9, 50.1, BR_CAM[0].map((v, i) => BR_CAM[1][i] + (v - BR_CAM[1][i]) * 0.9), BR_CAM[1], 36, 0.1);
    },
    hud(ctx, t) { sticker(ctx, t, 47.14, 'MARCHED BY THE BRIDGE', W / 2, 400, { style: 'yellow', size: 56, rot: -4 }); } },
];
function counter2(ctx, t) {
  if (t < 37.9) return;
  const v = Math.round(2000 * E.outCubic(prog(t, 37.94, 38.8)));
  sticker(ctx, t, 37.9, v.toLocaleString('en-GB'), W / 2, 380, { style: 'yellow', size: 100, rot: -3, sub: 'VOLUNTEERS' });
}

// ------------------------------------------------------------------ sound accents (seconds) -> beats for sfx.mjs
const HS = [
  [0.0, 'hook open', 'impact'], [0.05, 'wobble', 'boing', { pitch: 'C4', to: 'G3' }], [0.5, '£18M tag', 'thud'], [0.55, 'ka-ching', 'coins'],
  [2.2, 'cut empty', 'whoosh', { len: 0.3 }], [2.32, 'barrier', 'thud'], [2.9, '2 DAYS stamp', 'impact'],
  [3.7, 'walker', 'pop', { pitch: 'E5' }], [4.56, '?', 'boing', { pitch: 'G4', to: 'C5' }],
  [5.74, 'bridge pops', 'pop', { pitch: 'C5' }], [6.7, 'first in 106', 'click'], [8.48, 'tower', 'pop', { pitch: 'G4' }],
  [9.3, 'cut crowd', 'whoosh', { len: 0.3 }], [9.4, 'counter', 'type', { len: 1.1 }], [10.6, 'counter lands', 'bell', { pitch: 'C6' }],
  [11.44, 'cut wobble', 'whoosh', { len: 0.3 }], [12.34, 'wobble', 'boing', { pitch: 'C4', to: 'F3' }], [12.92, '7cm', 'pop', { pitch: 'A5' }],
  [14.7, 'cut why', 'whoosh', { len: 0.3 }], [14.82, "here's why", 'click'], [17.28, 'arrows', 'pop', { pitch: 'E5' }],
  [18.3, 'cut sway', 'whoosh', { len: 0.3 }], [18.62, 'sway tag', 'click'], [20.85, 'boat', 'pop', { pitch: 'C5' }], [21.9, 'feet apart', 'tok', { pitch: 'G4' }],
  [22.45, 'cut row', 'whoosh', { len: 0.3 }], [23.62, 'in step', 'bell', { pitch: 'E6' }],
  [25.2, 'cut loop', 'impact'], [27.16, 'more wobble', 'pop', { pitch: 'C5' }], [27.66, 'more in step', 'pop', { pitch: 'E5' }], [28.32, 'loop', 'riser', { len: 1.2 }],
  [30.1, 'cut lock', 'whoosh', { len: 0.3 }], [31.16, 'lock click', 'click'], [30.84, 'lock tag', 'pop', { pitch: 'G5' }],
  [31.9, 'cut wobbly', 'whoosh', { len: 0.3 }], [32.56, 'wobbly tag', 'boing', { pitch: 'G4', to: 'D4' }],
  [33.86, 'cut fix', 'whoosh', { len: 0.3 }], [34.06, 'damper', 'tok', { pitch: 'C5' }], [34.18, 'damper', 'tok', { pitch: 'D5' }], [34.3, 'damper', 'tok', { pitch: 'E5' }], [34.42, 'damper', 'tok', { pitch: 'G5' }],
  [35.86, '£5M', 'coins'], [36.92, 'calendar', 'click'],
  [37.8, 'cut volunteers', 'whoosh', { len: 0.3 }], [37.94, 'counter', 'type', { len: 0.8 }], [40.4, 'it held', 'bell', { pitch: 'G6' }],
  [41.25, 'cut soldier', 'impact'], [42.9, 'salute', 'thud'], [44.04, '1831', 'pop', { pitch: 'C6' }],
  [44.9, 'cut nobody', 'whoosh', { len: 0.3 }], [46.9, 'flash', 'impact'], [47.7, 'wink', 'pop', { pitch: 'C6', to: 'G6' }],
];
const HITS = HS.map(([s, l, f, o]) => [(s - 0.00178) / 0.500003, l, f, o || {}]);

M.film({
  fonts: [font(100, 800, DISPLAY), font(40, 600, UI)],
  hits: HITS,
  samples: 1,
  async init() {
    await G.initGL({ exposure: 0.92 });
    WORLD = worldSet();
  },
  draw(ctx, u, t) {
    const i = SHOTS.findIndex((s) => t >= s.a && t < s.b);
    const S = SHOTS[i < 0 ? SHOTS.length - 1 : i];
    background(ctx, BG[S.bg]);
    G.renderSet(ctx, WORLD, t, u, { pose: (P, tt, c) => S.pose(P, tt, c) });
    S.hud && S.hud(ctx, t);
    pill(ctx);
    captions(ctx, t);
    // the one structural flash: "The BRIDGE marched them"
    const f = t >= 46.9 ? Math.max(0, 1 - (t - 46.9) / 0.28) : 0;
    if (f > 0) { ctx.fillStyle = `rgba(255,201,60,${f})`; ctx.fillRect(0, 0, W, H); }
    // fade the very end to the last frame (no black)
  },
});
