// Real photo → the cup comes apart along its own axis (lid, matcha, blend, milk), labels draw,
// then it snaps back. 14 s seamless loop, 9x16. Slices cut from the photo (assets/*.png).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, springU, SPRING, font, text, TAU } = M;
const DISPLAY = 'Display', UI = 'UI';
const LOOP = 14, ph = (t, n = 1) => (t / LOOP) * TAU * n;

let META = null;
const PS = 0.901;                                   // photo (1200x2132) → frame (1080x1919)
const DY = { lid: 330, matcha: 120, blend: -50, milk: -230 };     // explode along the cup axis (photo px)
const ROT = { lid: 0.07, matcha: -0.04, blend: 0.035, milk: -0.03 };
const LABEL = {
  lid: ['Clear dome lid', 'recyclable PET'],
  matcha: ['Ceremonial matcha', 'stone-ground · Uji'],
  blend: ['The swirl', 'matcha meets milk'],
  milk: ['Oat milk', 'creamy · plant-based'],
};
const OUT = [6, 19.5];                            // beats: come apart, come back
const HITS = [[6, 'apart', 'whoosh'], [9, 'labels', 'tick'], [19.5, 'back', 'whoosh'], [21, 'snap', 'thud']];

const apart = (u, i) => springU(u, OUT[0] + i * 0.22, { stiffness: 120, damping: 13 }) - springU(u, OUT[1] + (3 - i) * 0.15, { stiffness: 190, damping: 17 });

// camera: slow push in, pull back a little while apart, return to the start framing by the loop end
function camera(u) {
  // zoom about the cup, never below 1 (the photo always covers the frame)
  const push = lerp(1.0, 1.08, E.inOutSine(prog(u, 0, 6)));
  const back = E.inOutCubic(prog(u, 5.5, 8)) * (1 - E.inOutCubic(prog(u, 19.5, 22)));
  const ret = E.inOutSine(prog(u, 22, 28));
  return lerp(lerp(push, 1.0, back), 1.0, ret);
}

M.film({
  fonts: [font(100, 700, DISPLAY), `italic ${font(100, 700, DISPLAY)}`, font(40, 500, UI), font(40, 600, UI)],
  images: { photo: 'assets/photo.jpg', plate: 'assets/plate.jpg', lid: 'assets/lid.png', matcha: 'assets/matcha.png', blend: 'assets/blend.png', milk: 'assets/milk.png' },
  hits: HITS,
  async init() { META = await (await fetch('assets/parts.json')).json(); },
  draw(ctx, u, t, I) {
    const [ax, ay] = META.axis, [cx, cy] = META.center;
    const D = META.parts.map((p, i) => apart(u, i));
    const ex = Math.max(0, ...D);
    const z = camera(u) * PS;
    // camera around the cup centre (keeps cup put while zooming)
    const sx = cx * PS, sy = cy * PS;
    const base = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(sx, sy); c.scale(z, z); c.translate(-cx, -cy); };

    // background: the real photo; once the cup separates, the clean plate, blurred and darkened
    base(ctx);
    ctx.drawImage(I.photo, 0, 0);
    if (ex > 0.001) {
      ctx.save(); ctx.globalAlpha = Math.min(1, ex * 1.4);
      ctx.filter = `blur(${(14 * ex).toFixed(1)}px)`; ctx.drawImage(I.plate, 0, 0); ctx.filter = 'none';
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(14,20,10,${0.5 * Math.min(1, ex)})`; ctx.fillRect(0, 0, W, H);
      // parts, top to bottom: each slides along the axis with a small tilt and a float
      const ang = Math.atan2(ay, ax) + Math.PI / 2;   // axis angle (for ellipses)
      META.parts.forEach((p, i) => {
        const d = D[i], bob = Math.sin(ph(t, 2) + i * 1.3) * 8 * Math.max(0, d);
        const off = DY[p.id] * d + bob;
        base(ctx);
        ctx.translate(ax * off, ay * off);
        const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
        ctx.translate(pcx, pcy); ctx.rotate(ROT[p.id] * d); ctx.translate(-pcx, -pcy);
        ctx.shadowColor = `rgba(0,0,0,${0.45 * Math.max(0, d)})`; ctx.shadowBlur = 50; ctx.shadowOffsetY = 30;
        ctx.drawImage(I[p.id], p.x, p.y);
        ctx.shadowColor = 'transparent';
        // cross-section: the liquid's top face where the slice above was cut away
        if (i > 0 && d > 0.02) {
          const q = META.parts[i - 1], hw = q.halfW * 0.9;
          const ex0 = cx - META.center[0] + META.center[0] + ax * q.cutAt, ey0 = cy + ay * q.cutAt;
          const [r, g, b] = p.color;
          ctx.save(); ctx.translate(ex0, ey0); ctx.rotate(Math.atan2(ax, -ay));
          ctx.globalAlpha = Math.min(1, d * 1.6);
          const grd = ctx.createLinearGradient(-hw, 0, hw, 0);
          grd.addColorStop(0, `rgb(${r * 0.8 | 0},${g * 0.8 | 0},${b * 0.8 | 0})`); grd.addColorStop(0.45, `rgb(${Math.min(255, r * 1.25) | 0},${Math.min(255, g * 1.25) | 0},${Math.min(255, b * 1.2) | 0})`); grd.addColorStop(1, `rgb(${r},${g},${b})`);
          ctx.beginPath(); ctx.ellipse(0, 0, hw, hw * 0.17, 0, 0, TAU); ctx.fillStyle = grd; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
          ctx.restore();
        }
      });
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // labels on the left with leaders to each part
    META.parts.forEach((p, i) => {
      const uIn = 9 + i * 1.3, uOut = 18.6 + (3 - i) * 0.12;
      const k = E.outCubic(prog(u, uIn, uIn + 0.8)) * (1 - E.inCubic(prog(u, uOut, uOut + 0.6)));
      if (k <= 0) return;
      const off = DY[p.id] * D[i];
      const px = (p.x + p.w * 0.12 + ax * off - cx) * z + sx, py = (p.y + p.h * 0.5 + ay * off - cy) * z + sy;
      const lx = 70, ly = py + 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lerp(px, 410, k), lerp(py, ly - 20, k)); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, 8 * Math.min(1, k * 3), 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      const tk = E.outQuint(prog(u, uIn + 0.4, uIn + 1.4)), to = E.inCubic(prog(u, uOut, uOut + 0.6));
      ctx.save(); ctx.beginPath(); ctx.rect(lx - 10, ly - 70, 600, 120); ctx.clip();
      ctx.translate(0, (1 - tk) * 70 - to * 120);
      text(ctx, LABEL[p.id][0], lx, ly - 14, `italic ${font(40, 700, DISPLAY)}`, '#FFFFFF');
      text(ctx, LABEL[p.id][1], lx, ly + 24, font(24, 500, UI), 'rgba(255,255,255,0.75)');
      ctx.restore();
    });

    // title + price
    const tIn = E.outQuint(prog(u, 7.5, 9)), tOut = E.inCubic(prog(u, 19, 20));
    if (tIn > 0 && tOut < 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 80, W, 220); ctx.clip(); ctx.translate(0, (1 - tIn) * 200 - tOut * 220);
      text(ctx, 'ICED', W / 2, 150, font(32, 600, UI), '#CFE3A6', 'center', 12);
      text(ctx, 'Matcha Latte', W / 2, 260, `italic ${font(120, 700, DISPLAY)}`, '#FFFFFF', 'center');
      ctx.restore();
      const pk = springU(u, 13, SPRING.bouncy) * (1 - E.inBack(prog(u, 18.8, 19.6), 1.4));
      if (pk > 0) {
        ctx.save(); ctx.translate(W - 190, H - 250); ctx.scale(pk, pk); ctx.rotate(-0.08);
        ctx.beginPath(); ctx.arc(0, 0, 120, 0, TAU); ctx.fillStyle = '#7FA64A'; ctx.fill();
        text(ctx, '5.20', 0, 22, font(70, 700, DISPLAY), '#FFFFFF', 'center');
        text(ctx, '16 OZ', 0, 66, font(22, 600, UI), 'rgba(255,255,255,0.85)', 'center', 3);
        ctx.restore();
      }
    }
  },
});
