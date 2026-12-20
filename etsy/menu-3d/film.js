// 3D dish menu: the client's dish photos become relief meshes (AI depth map), the camera dives from
// the top view to a 3/4 angle while orbiting, then rises again as the next dish drops in. 16x9, 16 s
// seamless loop, 4 dishes x 4 s. 1 beat = 0.5 s.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';

const { THREE } = G;
const { W, H, E, prog, springU, SPRING, font, text, fill, rrect, TAU } = M;

const C = { bg: '#100E0D', cream: '#F4ECE0', mute: 'rgba(244,236,224,0.58)', line: 'rgba(244,236,224,0.16)', acc: '#E8833A' };
const DISPLAY = 'Display', UI = 'UI';
const LOOP = 16, SPAN = 8, N = 200;            // beats per dish; mesh segments
const SHIFT = 400;                             // dish centre sits 400 px left of frame centre

const DISHES = [
  { cat: 'Noodles', name: 'Spicy Veggie Noodles', desc: 'wok noodles, peppers, spinach, feta', price: '13.90', depth: 0.24 },
  { cat: 'Seafood', name: 'Honey Orange Shrimp', desc: 'green beans, sesame, fresh orange', price: '16.50', depth: 0.19 },
  { cat: 'Grill', name: 'Chicken & Squash', desc: 'roasted squash, arugula, balsamic glaze', price: '15.20', depth: 0.22 },
  { cat: 'Fish', name: 'Glazed Salmon', desc: 'beetroot, pomegranate, fresh herbs', price: '18.90', depth: 0.22 },
];
const HITS = DISHES.map((d, i) => [i * SPAN, d.name, 'whoosh']);
const cur = (u) => { const w = ((u % 32) + 32) % 32; return [Math.floor(w / SPAN), w % SPAN]; };
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

let SET = null;
const BG = [];

// ------------------------------------------------------------------ 3-D set
function loadImg(src) { const im = new Image(); im.src = src; return im.decode().then(() => im); }

function reliefGeometry(depthImg, scale) {
  const g = new THREE.PlaneGeometry(2, 2, N, N);
  g.rotateX(-Math.PI / 2);                       // lie flat, normal +y, image top towards -z
  const cv = document.createElement('canvas'); cv.width = cv.height = N + 1;
  const c = cv.getContext('2d'); c.filter = 'blur(1.6px)'; c.drawImage(depthImg, 0, 0, N + 1, N + 1);
  const px = c.getImageData(0, 0, N + 1, N + 1).data, pos = g.attributes.position;
  const RIM = 0.9;                               // outside this radius: hold the rim height (no cliff)
  for (let iy = 0; iy <= N; iy++) for (let ix = 0; ix <= N; ix++) {
    let x = ix / N * 2 - 1, y = iy / N * 2 - 1; const r = Math.hypot(x, y);
    if (r > RIM) { x *= RIM / r; y *= RIM / r; }
    const sx = Math.round((x + 1) / 2 * N), sy = Math.round((y + 1) / 2 * N);
    pos.setY(iy * (N + 1) + ix, (px[(sy * (N + 1) + sx) * 4] / 255) ** 1.15 * scale);
  }
  g.computeVertexNormals();
  return g;
}

function radialTexture(stops, size = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const c = cv.getContext('2d'), gr = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  c.fillStyle = gr; c.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function tableTexture() {                       // dark stone with soft grain, fading out at the edges
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d');
  c.fillStyle = '#2A2522'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const x = M.hash01(i, 1) * S, y = M.hash01(i, 2) * S, r = 2 + M.hash01(i, 3) * 26;
    c.fillStyle = `rgba(${M.hash01(i, 4) > 0.5 ? '255,240,225' : '0,0,0'},${0.015 + M.hash01(i, 5) * 0.03})`;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.globalCompositeOperation = 'destination-in';
  const gr = c.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = gr; c.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

async function dishSet() {
  const scene = new THREE.Scene(), cam = G.camera(32, 0.1, 60);
  cam.setViewOffset(W, H, SHIFT, 0, W, H);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.5); key.position.set(-3, 5, 2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc89a, 0.9); rim.position.set(3, 2, -4); scene.add(rim);

  const table = new THREE.Mesh(new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ map: tableTexture(), transparent: true, depthWrite: false }));
  table.rotation.x = -Math.PI / 2; table.position.y = -0.02; scene.add(table);

  const shadowTex = radialTexture([[0, 'rgba(0,0,0,0.85)'], [0.62, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]);
  const loader = new THREE.TextureLoader();
  const dishes = await Promise.all(DISHES.map(async (d, i) => {
    const [map, depth] = await Promise.all([loader.loadAsync(`assets/dish${i}.png`), loadImg(`assets/depth${i}.png`)]);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.6, metalness: 0,
      emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.7, envMap: G.ENV, envMapIntensity: 0.25 });
    mat.toneMapped = false;
    const grp = new THREE.Group();
    const mesh = new THREE.Mesh(reliefGeometry(depth, d.depth), mat);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(0.12, -0.01, 0.12);
    grp.add(mesh); scene.add(sh); scene.add(grp);
    return { grp, mesh, sh };
  }));

  return { scene, camera: cam,
    update(t, u) {
      const [i0, v0] = cur(u);
      dishes.forEach((d) => { d.grp.visible = false; d.sh.visible = false; });
      // outgoing dish sinks and spins away while the next one drops in with a spring
      [[i0, v0], [(i0 + 1) % 4, v0 - SPAN]].forEach(([i, v]) => {
        const inK = springU(v, -0.9, { stiffness: 140, damping: 14 });
        const outK = E.inBack(prog(v, 6.6, 7.6), 1.5);
        const s = Math.max(0, inK * (1 - outK));
        if (s < 0.002) return;
        const d = dishes[i];
        d.grp.visible = d.sh.visible = true;
        d.grp.scale.setScalar(s);
        d.grp.position.y = (1 - Math.min(inK, 1)) * 1.4 - outK * 0.3;
        d.grp.rotation.y = (1 - inK) * -1.6 + outK * 1.8 + (t / LOOP) * TAU * 0.35;
        d.sh.scale.setScalar(s * (1 - 0.3 * Math.abs(1 - inK)));
        d.sh.material.opacity = Math.min(1, s);
      });
      // camera: top view at each swap, dives to a 3/4 angle and orbits, rises again
      const tilt = smooth(0.2, 3.2, v0) * (1 - smooth(5.6, 8, v0));
      const el = (86 - 38 * tilt) * Math.PI / 180;
      const az = -0.5 + Math.sin((t / LOOP) * TAU) * 0.15 + tilt * 0.55 * Math.sin((v0 / SPAN) * Math.PI);
      const dist = 4.9 - 1.25 * tilt;
      const tgt = [0, 0.08, 0];
      G.lookFrom(cam, [Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist], tgt);
    } };
}

// ------------------------------------------------------------------ 2-D layers
function background(ctx, u) {
  fill(ctx, C.bg);
  const [i0, v0] = cur(u), k = E.inOutCubic(prog(v0, 6.4, 8));
  [[i0, 1 - k], [(i0 + 1) % 4, k]].forEach(([i, a]) => {
    if (a <= 0.001 || !BG[i]) return;
    ctx.save(); ctx.globalAlpha = a * 0.42;
    const im = BG[i], s = Math.max(W / im.width, H / im.height) * 1.1;
    ctx.drawImage(im, (W - im.width * s) / 2 - 200, (H - im.height * s) / 2, im.width * s, im.height * s);
    ctx.restore();
  });
  const g = ctx.createRadialGradient(W / 2 - SHIFT, H / 2, 200, W / 2 - SHIFT, H / 2, 1200);
  g.addColorStop(0, 'rgba(16,14,13,0.15)'); g.addColorStop(1, 'rgba(16,14,13,0.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const p = ctx.createLinearGradient(1000, 0, 1300, 0);
  p.addColorStop(0, 'rgba(16,14,13,0)'); p.addColorStop(1, 'rgba(16,14,13,0.78)');
  ctx.fillStyle = p; ctx.fillRect(1000, 0, W - 1000, H);
}

function masked(ctx, v, uIn, uOut, y, h, draw) {
  const a = E.outQuint(prog(v, uIn, uIn + 1.3)), b = E.inCubic(prog(v, uOut, uOut + 0.8));
  if (a <= 0 || b >= 1) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y - h, W, h + 24); ctx.clip(); ctx.translate(0, (1 - a) * h - b * h); draw(); ctx.restore();
}

function info(ctx, u) {
  const [i0, v0] = cur(u);
  [[i0, v0], [(i0 + 1) % 4, v0 - SPAN]].forEach(([i, v]) => infoOne(ctx, i, v, i0, v0));
}
function infoOne(ctx, i, v, i0, v0) {
  const d = DISHES[i], X = 1200;
  masked(ctx, v, -0.5, 6.6, 300, 60, () => text(ctx, `0${i + 1}  /  ${d.cat.toUpperCase()}`, X, 300, font(28, 600, UI), C.acc, 'left', 6));
  const fs = Math.min(104, M.fitSize(ctx, d.name, 640, DISPLAY, 700, 104));
  masked(ctx, v, -0.3, 6.7, 420, 130, () => text(ctx, d.name, X - 4, 420, `italic ${font(fs, 700, DISPLAY)}`, C.cream));
  masked(ctx, v, 0.0, 6.8, 486, 50, () => text(ctx, d.desc, X, 486, font(30, 500, UI), C.mute));
  const pk = springU(v, 0.3, SPRING.bouncy) * (1 - E.inBack(prog(v, 6.5, 7.2), 1.4));
  if (pk > 0) {
    ctx.save(); ctx.translate(X + 104, 630); ctx.scale(pk, pk); ctx.rotate(-0.05 + (1 - pk) * 0.5);
    rrect(ctx, -104, -52, 208, 104, 52); ctx.fillStyle = C.acc; ctx.fill();
    text(ctx, d.price, 0, 19, font(52, 700, DISPLAY), '#FFFFFF', 'center'); ctx.restore();
  }
  if (i !== i0) return;
  const y = 900;
  DISHES.forEach((dd, k) => {
    const x = X + k * 160, active = k === i;
    text(ctx, dd.cat, x, y, font(24, 600, UI), active ? C.cream : 'rgba(244,236,224,0.35)');
    ctx.fillStyle = C.line; ctx.fillRect(x, y + 20, 132, 4);
    if (active) { ctx.fillStyle = C.acc; ctx.fillRect(x, y + 20, 132 * (v0 / SPAN), 4); }
  });
  text(ctx, 'THE KITCHEN · OPEN 12:00 – 23:00', X, 1000, font(22, 600, UI), 'rgba(244,236,224,0.35)', 'left', 4);
}

M.film({
  fonts: [font(100, 700, DISPLAY), `italic ${font(100, 700, DISPLAY)}`, font(40, 500, UI), font(40, 600, UI)],
  hits: HITS,
  samples: 6,
  async init() {
    await G.initGL();
    SET = await dishSet();
    BG.push(...await Promise.all([0, 1, 2, 3].map((i) => loadImg(`assets/bg${i}.jpg`))));
  },
  draw(ctx, u, t) {
    background(ctx, u);
    G.renderSet(ctx, SET, t, u);
    info(ctx, u);
  },
});
