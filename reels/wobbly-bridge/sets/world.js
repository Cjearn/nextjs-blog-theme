// world.js: every 3-D prop of the Wobbly Bridge reel, built once; update() poses them from (t, opts).
// One scene, many groups: a shot shows the groups it needs. Clay look: soft physical materials, no outlines.
import * as G from '../lib/gl.js';
const { THREE } = G;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// soft "plastic clay" material
const clay = (hex, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: o.r ?? 0.48, metalness: o.m ?? 0,
  clearcoat: o.cc ?? 0.35, clearcoatRoughness: 0.4, envMapIntensity: o.env ?? 0.7, emissive: o.em ?? 0x000000 });
const MAT = {
  deck: clay(0x9fb0c8, { r: 0.35, m: 0.3, cc: 0.6, env: 0.6 }), deckSide: clay(0x6f7f99, { r: 0.35, m: 0.3, env: 0.6 }),
  pier: clay(0x7a879c, { r: 0.4, m: 0.2, env: 0.6 }), cable: clay(0x6d7685, { r: 0.35, m: 0.5 }),
  white: clay(0xffffff, { r: 0.25, cc: 0.8 }), black: clay(0x121216, { r: 0.2, cc: 1 }),
  stone: clay(0xd8c7a3), roof: clay(0x3f5f8a), blue: clay(0x3c7dd9), red: clay(0xe0383e), gold: clay(0xf2b632, { m: 0.25, r: 0.3 }),
  wood: clay(0xb36b3a), cream: clay(0xf4ead2), yellow: clay(0xffc93c), dark: clay(0x2a2d38), green: clay(0x3dbb6c),
};
const BEAN_COLS = [0xf2392c, 0x1f74f0, 0xffae00, 0x20b45a, 0x8a4dff, 0xff4fa0, 0xff6a10, 0x10b2b8, 0xf0dcb0];
const beanMats = BEAN_COLS.map((c) => clay(c));

function mesh(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

// ------------------------------------------------------------------ a bean person (capsule + dot eyes + legs)
function bean(colorIdx, opts = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const mat = opts.mat || beanMats[colorIdx % beanMats.length];
  mesh(new THREE.CapsuleGeometry(0.2, 0.32, 8, 16), mat, body, [0, 0.42, 0]);
  const eyeG = new THREE.SphereGeometry(0.038, 12, 10);
  mesh(eyeG, MAT.black, body, [-0.07, 0.56, 0.18]); mesh(eyeG, MAT.black, body, [0.07, 0.56, 0.18]);
  const legs = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(0.085 * s, 0.2, 0); g.add(pivot);
    mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 8), MAT.dark, pivot, [0, -0.1, 0]);
    legs.push(pivot);
  }
  g.userData = { body, legs };
  return g;
}
// pose a bean: walking phase p (radians), amount of stride, sway (side lean)
function poseBean(b, p, stride = 1, lean = 0, bob = 1) {
  const { body, legs } = b.userData;
  legs[0].rotation.x = Math.sin(p) * 0.6 * stride; legs[1].rotation.x = -Math.sin(p) * 0.6 * stride;
  body.position.y = Math.abs(Math.sin(p)) * 0.05 * stride * bob;
  body.rotation.z = lean;
}

// ------------------------------------------------------------------ the bridge mascot
function bridgeMascot() {
  const g = new THREE.Group();
  const deck = new THREE.Group(); g.add(deck);           // sways (z) and rolls
  const L = 6.4, D = 1.5, T = 0.7;
  mesh(new THREE.BoxGeometry(L, T, D), MAT.deck, deck, [0, 0, 0]);
  mesh(new THREE.BoxGeometry(L + 0.02, 0.12, D + 0.02), MAT.deckSide, deck, [0, -0.33, 0]);
  // handrails (low cables)
  for (const z of [-D / 2 + 0.04, D / 2 - 0.04]) {
    mesh(new THREE.CylinderGeometry(0.03, 0.03, L, 8), MAT.cable, deck, [0, 0.62, z], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 9; i++) mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.27, 6), MAT.cable, deck, [-L / 2 + 0.2 + i * (L - 0.4) / 8, 0.48, z]);
  }
  // face on the front edge
  const face = new THREE.Group(); face.position.set(0, 0, D / 2 + 0.01); deck.add(face);
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(0.48 * s, 0.05, 0); face.add(e);
    mesh(new THREE.SphereGeometry(0.3, 24, 18), MAT.white, e, [0, 0, 0], [0, 0, 0], [1, 1, 0.45]);
    const pupil = mesh(new THREE.SphereGeometry(0.14, 18, 14), MAT.black, e, [0, 0, 0.1], [0, 0, 0], [1, 1, 0.5]);
    eyes.push({ e, pupil });
  }
  const smile = mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 24, Math.PI), MAT.black, face, [0, -0.13, 0.02]);
  const oMouth = mesh(new THREE.TorusGeometry(0.08, 0.04, 10, 20), MAT.black, face, [0, -0.17, 0.02]);
  // piers: a Y under the deck at each third, standing on the ground
  const piers = new THREE.Group(); g.add(piers);
  for (const x of [-1.9, 1.9]) {
    mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.6, 16), MAT.pier, piers, [x, -1.25, 0]);
    mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.9, 10), MAT.pier, piers, [x - 0.28, -0.55, 0], [0, 0, 0.6]);
    mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.9, 10), MAT.pier, piers, [x + 0.28, -0.55, 0], [0, 0, -0.6]);
  }
  // abutments
  for (const x of [-L / 2 - 0.35, L / 2 + 0.35]) mesh(new THREE.BoxGeometry(0.8, 2.1, 1.8), MAT.stone, g, [x, -1.0, 0]);
  // dampers (hidden until the fix)
  const dampers = [];
  for (let i = 0; i < 7; i++) {
    const d = new THREE.Group(); d.position.set(-2.7 + i * 0.9, -0.42, 0); deck.add(d);
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.55, 16), MAT.yellow, d, [0, -0.25, 0]);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10), MAT.white, d, [0, -0.62, 0]);
    mesh(new THREE.SphereGeometry(0.08, 12, 10), MAT.dark, d, [0, -0.8, 0]);
    dampers.push(d);
  }
  // crowd on the deck
  const crowd = [];
  for (let i = 0; i < 26; i++) { const b = bean(i); b.scale.setScalar(1.0); deck.add(b); crowd.push(b); }
  g.userData = { deck, eyes, smile, oMouth, dampers, crowd, L, D };
  return g;
}

// ------------------------------------------------------------------ other props
function towerBridge() {
  const g = new THREE.Group();
  for (const x of [-1.1, 1.1]) {
    mesh(new THREE.BoxGeometry(0.8, 2.6, 0.8), MAT.stone, g, [x, 0.1, 0]);
    mesh(new THREE.ConeGeometry(0.62, 0.8, 4), MAT.roof, g, [x, 1.8, 0], [0, Math.PI / 4, 0]);
    for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) mesh(new THREE.ConeGeometry(0.1, 0.45, 8), MAT.roof, g, [x + dx, 1.55, dz]);
    mesh(new THREE.BoxGeometry(0.3, 0.5, 0.05), MAT.dark, g, [x, 0.5, 0.41]);
  }
  mesh(new THREE.BoxGeometry(1.5, 0.22, 0.5), MAT.blue, g, [0, 1.05, 0]);
  mesh(new THREE.BoxGeometry(3.6, 0.22, 0.7), MAT.blue, g, [0, -0.6, 0]);
  return g;
}
function barrier() {
  const g = new THREE.Group();
  mesh(new THREE.BoxGeometry(0.22, 1.3, 0.22), MAT.dark, g, [0, 0.65, 0]);
  const arm = new THREE.Group(); arm.position.set(0, 1.2, 0.15); g.add(arm);
  for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(0.5, 0.14, 0.1), i % 2 ? MAT.white : MAT.red, arm, [0.3 + i * 0.5, 0, 0]);
  mesh(new THREE.SphereGeometry(0.1, 12, 10), MAT.red, g, [0, 1.4, 0]);
  g.userData = { arm };
  return g;
}
function boat() {
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(1.1, 0.8, 0.5, 4, 1), MAT.red, g, [0, 0, 0], [0, Math.PI / 4, 0], [1.6, 1, 0.6]);
  mesh(new THREE.BoxGeometry(2.3, 0.08, 0.95), MAT.white, g, [0, 0.12, 0]);
  const rider = bean(1); rider.scale.setScalar(1.6); rider.position.set(0, 0.1, 0); g.add(rider);
  g.userData = { rider };
  return g;
}
function soldier() {
  const g = new THREE.Group();
  const b = bean(0, { mat: MAT.red }); b.scale.setScalar(2.4); g.add(b);
  const hat = mesh(new THREE.CapsuleGeometry(0.17, 0.3, 8, 16), MAT.black, b.userData.body, [0, 0.82, 0]);
  mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), MAT.white, b.userData.body, [0, 0.36, 0], [Math.PI / 2, 0, 0]);
  const arm = new THREE.Group(); arm.position.set(0.19, 0.48, 0.02); b.userData.body.add(arm);
  mesh(new THREE.CapsuleGeometry(0.05, 0.26, 4, 8), MAT.red, arm, [0, 0.16, 0]); mesh(new THREE.SphereGeometry(0.07, 12, 10), MAT.white, arm, [0, 0.33, 0]);
  g.userData = { b, arm, hat };
  return g;
}
function padlock() {
  const g = new THREE.Group();
  mesh(new THREE.BoxGeometry(1.2, 1.0, 0.45), MAT.gold, g, [0, 0, 0]);
  const shackle = mesh(new THREE.TorusGeometry(0.38, 0.09, 12, 28, Math.PI), clay(0xc9ced6, { m: 0.6, r: 0.25 }), g, [0, 0.5, 0]);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 16), MAT.dark, g, [0, 0.08, 0.23], [Math.PI / 2, 0, 0]);
  mesh(new THREE.BoxGeometry(0.08, 0.25, 0.1), MAT.dark, g, [0, -0.1, 0.23]);
  g.userData = { shackle };
  return g;
}

// ------------------------------------------------------------------ the set
export function worldSet() {
  const scene = new THREE.Scene();
  scene.environment = G.ENV;
  const cam = G.camera(36, 0.1, 200);
  const L = G.keyLights(scene, { key: 2.3, rim: 1.4, fill: 0.7, keyPos: [-5, 9, 7] });
  L.key.castShadow = true; L.key.shadow.mapSize.set(1024, 1024);
  Object.assign(L.key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); L.key.shadow.bias = -0.0008; L.key.shadow.radius = 6;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -2.05; ground.receiveShadow = true; scene.add(ground);

  const P = {
    bridge: bridgeMascot(), tower: towerBridge(), barrier: barrier(), boat: boat(), soldier: soldier(), lock: padlock(),
    walker: bean(2), big: bean(4), row: [0, 1, 2, 3, 4].map((i) => bean(i + 3)),
  };
  P.big.scale.setScalar(4.2);
  for (const k of ['bridge', 'tower', 'barrier', 'boat', 'soldier', 'lock', 'walker', 'big']) scene.add(P[k]);
  P.row.forEach((b) => { b.scale.setScalar(2.2); scene.add(b); });

  const hideAll = () => { for (const k of Object.keys(P)) (Array.isArray(P[k]) ? P[k] : [P[k]]).forEach((o) => (o.visible = false)); };

  return { scene, camera: cam, P, ground,
    update(t, u, o) {
      hideAll();
      o.pose(P, t, cam, { bean: poseBean, ground });
    } };
}

export { poseBean, clamp };
