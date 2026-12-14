/**
 * Maquette du chantier : géométrie du monde + état en fonction du temps.
 * `renderSite(project, t, layout)` renvoie un SVG complet, pur et déterministe.
 */
import type { Project, WorkCategory } from '../types';
import { scenePalette as C, palette } from '../styles/theme';
import { IsoScene, LAYER, hash01, type Camera, type V3 } from './iso';
import { mix } from './color';
import type { Layout, Rect } from './layout';
import { photoRects } from './layout';
import {
  scene, ramp, windowed, clamp01, easeInOut, lerp, workSchedule, photoSchedule, issueSchedule, MAX_VISIBLE_WORKS,
} from './timing';

export const FH = 3.2; // hauteur d'étage (m)
const SLAB = 0.35;
const LOT = { x0: -34, y0: -25, x1: 34, y1: 25 };
const PITCH = { x: 92, y: 74 };
const BLOCK = { w: 72, d: 54 };

export interface BuildingGeo {
  index: number;
  x0: number;
  y0: number;
  w: number;
  d: number;
  floors: number;
  progress: number;
  name: string | null;
  core: { x: number; y: number; w: number; d: number };
  crane: { x: number; y: number; height: number; jib: number; phase: number };
}

export function buildingsGeometry(project: Project): BuildingGeo[] {
  const n = project.buildings.length;
  const usable = 60;
  const gap = 7;
  const w = n === 1 ? 26 : Math.min(26, (usable - gap * (n - 1)) / n);
  const d = n === 1 ? 16 : 14;
  const total = n * w + (n - 1) * gap;
  const start = -3 - total / 2;
  return project.buildings.map((b, i) => {
    const x0 = start + i * (w + gap);
    const y0 = n === 1 ? -6 : -5;
    const crane = n === 1
      ? { x: x0 + w + 3.5, y: y0 + d + 3, height: b.floors * FH + 14, jib: 32, phase: 0 }
      : { x: x0 + w * 0.5, y: y0 + d + 4.2, height: b.floors * FH + 12, jib: 26, phase: i * 1.7 };
    return {
      index: i, x0, y0, w, d, floors: b.floors, progress: b.progress, name: b.name,
      core: { x: x0 + w * 0.5 - 2.2, y: y0 + d * 0.62, w: 4.4, d: Math.min(5, d * 0.32) },
      crane,
    };
  });
}

/** Niveaux visuels déduits de l'avancement (représentation, jamais affichée en chiffres). */
export function buildLevels(b: BuildingGeo) {
  const p = clamp01(b.progress);
  const F = b.floors;
  return {
    structure: F * clamp01(p / 0.6),
    partitions: F * clamp01((p - 0.25) / 0.5),
    mep: F * clamp01((p - 0.3) / 0.5),
    facade: F * clamp01((p - 0.35) / 0.5),
    windows: F * clamp01((p - 0.5) / 0.4),
    finishing: F * clamp01((p - 0.7) / 0.3),
  };
}

export interface ZoneFx { tint: string | null; amount: number; outline: number; xray: number }
type Zones = Record<WorkCategory, ZoneFx>;
const NO_FX: ZoneFx = { tint: null, amount: 0, outline: 0, xray: 0 };
const ZONE_KEYS: WorkCategory[] = ['structure', 'facade', 'plumbing', 'electricity', 'partitions', 'finishing'];
const INTERIOR = new Set<WorkCategory>(['plumbing', 'electricity', 'partitions', 'finishing']);

export interface Callout { from: V3; to: { x: number; y: number }; color: string; alpha: number; elbow: 'h' | 'v' }

export interface SiteState {
  camera: Camera;
  build: number;
  zonesPerBuilding: Zones[];
  ghost: number;
  blueprint: number;
  ring: { progress: number; alpha: number } | null;
  callouts: Callout[];
  pins: { at: V3; color: string; alpha: number }[];
  dim: number;
}

export function cameraAt(t: number, layout: Layout): Camera {
  const keys = layout.camera;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = easeInOut(clamp01((t - a.t) / (b.t - a.t)));
  return {
    az: lerp(a.az, b.az, u),
    el: lerp(a.el, b.el, u),
    scale: lerp(a.scale, b.scale, u),
    target: [lerp(a.target[0], b.target[0], u), lerp(a.target[1], b.target[1], u), lerp(a.target[2], b.target[2], u)],
    cx: lerp(a.fx, b.fx, u) * layout.W,
    cy: lerp(a.fy, b.fy, u) * layout.H,
  };
}

/** Points d'ancrage 3D des zones (pour les lignes de rappel). */
export function zoneAnchor(b: BuildingGeo, cat: WorkCategory): V3 {
  const L = buildLevels(b);
  const top = Math.max(1, Math.ceil(L.structure));
  const open = Math.min(top - 1, Math.max(0, Math.floor(L.facade)));
  const zOpen = open * FH;
  switch (cat) {
    case 'structure': return [b.x0, b.y0, top * FH];
    case 'facade': return [b.x0 + b.w * 0.35, b.y0, Math.max(1, Math.min(L.facade, top) * 0.5) * FH];
    case 'plumbing': return [b.core.x - 0.8, b.core.y + 0.5, zOpen + FH * 0.6];
    case 'electricity': return [b.x0 + b.w * 0.72, b.y0 + b.d * 0.3, zOpen + FH - 0.6];
    case 'partitions': return [b.x0 + b.w * 0.25, b.y0 + b.d * 0.3, zOpen + 1.4];
    case 'finishing': return [b.x0 + b.w * 0.6, b.y0 + b.d * 0.4, Math.max(0, Math.floor(L.finishing) - 1) * FH + 0.4];
  }
}

const issueAnchors = (g: BuildingGeo[]): V3[] => [
  [7, LOT.y0, 1.2],
  [g[0].crane.x, g[0].crane.y, g[0].crane.height],
  [g[0].x0, g[0].y0 + g[0].d * 0.5, g[0].floors * FH],
  [-31, -21, 5.2],
];

const rightMid = (r: Rect) => ({ x: r.x + r.w, y: r.y + r.h / 2 });
const leftMid = (r: Rect) => ({ x: r.x, y: r.y + r.h / 2 });
const topMid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y });

/** Instants d'apparition des cartes de la vue globale. */
export const OVERVIEW_TIMES = { progress: 5.5, days: 6.3, delivery: 7.0 };

export function siteStateAt(project: Project, t: number, layout: Layout): SiteState {
  const geo = buildingsGeometry(project);
  const camera = cameraAt(t, layout);
  const portrait = layout.orientation === 'portrait';
  const build = ramp(t, 0.6, 4.3);
  const callouts: Callout[] = [];
  const pins: SiteState['pins'] = [];

  // --- zones ---
  const zonesPerBuilding: Zones[] = geo.map(() => Object.fromEntries(ZONE_KEYS.map((k) => [k, { ...NO_FX }])) as Zones);
  const accent = project.brand.accentColor;
  const sched = workSchedule(project);
  const wScene = scene('completed-works');
  const outroIn = ramp(t, 41.4, 42.6);
  project.completedWorks.forEach((w, i) => {
    if (!w.category) return;
    const s = sched[i];
    const targets = geo.filter((b) => !w.building || !b.name || b.name === w.building);
    const doneColor = w.status === 'completed' ? palette.progress : palette.safety;
    for (const b of targets) {
      const z = zonesPerBuilding[b.index][w.category];
      const focus = windowed(t, s.focus, s.focusEnd + 0.2, 0.35, 0.45);
      const after = t > s.focusEnd ? windowed(t, s.focusEnd, wScene.start + wScene.duration + 0.2, 0.4, 0.6) : 0;
      const pulse = 0.85 + 0.15 * Math.sin((t - s.focus) * Math.PI * 2 * 0.9);
      const fx: ZoneFx = { tint: null, amount: 0, outline: 0, xray: 0 };
      if (focus > 0.001) {
        fx.tint = accent;
        fx.amount = 0.6 * focus * pulse;
        fx.outline = focus;
        fx.xray = INTERIOR.has(w.category) ? focus : 0;
      } else if (after > 0.001) {
        fx.tint = doneColor;
        fx.amount = 0.42 * after;
      }
      if (outroIn > 0) {
        fx.tint = doneColor;
        fx.amount = Math.max(fx.amount, 0.55 * outroIn);
        fx.outline = Math.max(fx.outline, 0.45 * outroIn);
      }
      if (fx.amount >= z.amount) Object.assign(z, fx);
    }
  });

  // --- vue globale : anneau + lignes de rappel ---
  const ov = scene('project-overview');
  let ring: SiteState['ring'] = null;
  const ringAlpha = windowed(t, ov.start + 0.1, ov.start + ov.duration + 0.2, 0.6, 0.6);
  if (ringAlpha > 0 && project.overallProgress !== null) {
    ring = { progress: (project.overallProgress / 100) * easeInOut(ramp(t, OVERVIEW_TIMES.progress, OVERVIEW_TIMES.progress + 2.6)), alpha: ringAlpha };
  }
  const b0 = geo[0];
  const H0 = b0.floors * FH;
  if (t > ov.start && t < ov.start + ov.duration + 0.5) {
    const end = ov.start + ov.duration;
    const gx0 = Math.min(...geo.map((g) => g.x0));
    const gx1 = Math.max(...geo.map((g) => g.x0 + g.w));
    const gy0 = Math.min(...geo.map((g) => g.y0));
    const gy1 = Math.max(...geo.map((g) => g.y0 + g.d));
    const ringR = Math.min(Math.max(gx1 - gx0, gy1 - gy0) * 0.5 + 9, 30);
    const cxr = (gx0 + gx1) / 2;
    const cyr = (gy0 + gy1) / 2;
    const ro = layout.overview;
    callouts.push(
      { from: [cxr - ringR * 0.92, cyr - ringR * 0.38, 0], to: portrait ? topMid(ro.progress) : rightMid(ro.progress), color: palette.progress, alpha: windowed(t, OVERVIEW_TIMES.progress + 0.3, end, 0.5, 0.4), elbow: portrait ? 'v' : 'h' },
      { from: [b0.x0 + b0.w, b0.y0, H0], to: portrait ? topMid(ro.days) : leftMid(ro.days), color: palette.paper, alpha: windowed(t, OVERVIEW_TIMES.days + 0.3, end, 0.5, 0.4), elbow: portrait ? 'v' : 'h' },
      { from: [b0.x0 + b0.w * 0.7, b0.y0, 1.6], to: portrait ? topMid(ro.delivery) : leftMid(ro.delivery), color: accent, alpha: windowed(t, OVERVIEW_TIMES.delivery + 0.3, end, 0.5, 0.4), elbow: portrait ? 'v' : 'h' },
    );
  }

  // --- travaux : rappel ligne → zone ---
  project.completedWorks.forEach((w, i) => {
    if (!w.category) return;
    const s = sched[i];
    const a = windowed(t, s.focus, s.focusEnd + 0.15, 0.3, 0.3);
    if (a <= 0) return;
    const target = geo.find((b) => !w.building || b.name === w.building) ?? b0;
    const row = i % MAX_VISIBLE_WORKS;
    const lst = layout.works.list;
    const to = portrait
      ? { x: lst.x + 40, y: lst.y + row * layout.works.rowH - 6 }
      : { x: lst.x - 12, y: lst.y + row * layout.works.rowH + layout.works.rowH / 2 - 8 };
    callouts.push({ from: zoneAnchor(target, w.category), to, color: accent, alpha: a, elbow: portrait ? 'v' : 'h' });
  });

  // --- photos : tiges vers le chantier ---
  const ps = photoSchedule(project);
  ps.forEach((slot) => {
    const a = windowed(t, slot.enter + 0.4, slot.exit, 0.5, 0.4);
    if (a <= 0) return;
    const r = photoRects(layout, slot.count)[slot.slot];
    const anchors: V3[] = [[b0.x0 + b0.w * 0.2, b0.y0, H0 * 0.7], [b0.x0 + b0.w * 0.55, b0.y0 + b0.d * 0.5, H0], [b0.x0 + b0.w, b0.y0 + b0.d * 0.3, H0 * 0.5]];
    const to = portrait ? { x: r.x + r.w, y: r.y + r.h * 0.6 } : { x: r.x + r.w / 2, y: r.y + r.h + 96 };
    callouts.push({ from: anchors[slot.slot % 3], to, color: palette.paper, alpha: a * 0.7, elbow: portrait ? 'h' : 'v' });
  });

  // --- problèmes : épingles dans la scène ---
  const isched = issueSchedule(project);
  const ia = issueAnchors(geo);
  const is = scene('issues');
  project.issues.slice(0, isched.length).forEach((iss, i) => {
    const a = windowed(t, isched[i].enter, is.start + is.duration + 0.1, 0.45, 0.45);
    if (a <= 0) return;
    const color = iss.level === 'resolved' ? palette.progress : iss.level === 'attention' ? palette.alert : palette.safety;
    const lst = layout.issues.list;
    const to = portrait ? { x: lst.x + lst.w - 60 - i * 40, y: lst.y + i * layout.issues.rowH - 4 } : { x: lst.x - 12, y: lst.y + i * layout.issues.rowH + layout.issues.rowH / 2 - 10 };
    pins.push({ at: ia[i % ia.length], color, alpha: a });
    callouts.push({ from: ia[i % ia.length], to, color, alpha: a, elbow: portrait ? 'v' : 'h' });
  });

  const ns = scene('next-steps');
  const ghost = Math.max(0.25 * windowed(t, 0, 4.5, 0.01, 1.5), windowed(t, ns.start + 0.2, ns.start + ns.duration + 0.4, 0.8, 0.8));
  const blueprint = Math.max(windowed(t, ov.start - 0.2, ov.start + ov.duration, 0.8, 0.8), 0.8 * windowed(t, ns.start, ns.start + ns.duration + 0.4, 0.8, 0.8));
  const dim = 0.55 * windowed(t, 22.2, 29.0, 0.6, 0.6) + 0.55 * ramp(t, 42.6, 43.4);

  return { camera, build, zonesPerBuilding, ghost, blueprint, ring, callouts, pins, dim };
}

// ---------------------------------------------------------------- rendu ----

const tinted = (base: string, fx: ZoneFx) => (fx.tint && fx.amount > 0 ? mix(base, fx.tint, fx.amount) : base);
const outlineOf = (fx: ZoneFx) => (fx.tint && fx.outline > 0.02 ? { outline: mix(C.slab, fx.tint, 0.9), outlineWidth: 0.8 + 1.4 * fx.outline } : {});

export function renderSite(project: Project, t: number, layout: Layout, opts: { camera?: Camera; plain?: boolean } = {}): string {
  const st = siteStateAt(project, t, layout);
  if (opts.camera) st.camera = opts.camera;
  if (opts.plain) { st.callouts = []; st.pins = []; st.dim = 0; st.ring = null; st.blueprint = 0; st.ghost = 0; st.zonesPerBuilding = st.zonesPerBuilding.map(() => Object.fromEntries(ZONE_KEYS.map((k) => [k, { ...NO_FX }])) as Zones); }
  const S = new IsoScene(st.camera);
  const sc = st.camera.scale;
  const geo = buildingsGeometry(project);
  const primary = project.brand.primaryColor;

  drawCity(S, sc);
  drawLot(S, sc, st, geo, project);
  geo.forEach((b) => drawBuilding(S, b, st.zonesPerBuilding[b.index], st, t, sc, primary));
  geo.forEach((b) => drawCrane(S, b, t, st.build, sc));
  drawProps(S, t, sc, geo);
  drawOverlays(S, st, sc);

  const defs = `
    <radialGradient id="warm" r="0.5"><stop offset="0" stop-color="#FFE3B0" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FFC877" stop-opacity="0.35"/><stop offset="1" stop-color="#FFC877" stop-opacity="0"/></radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="${C.background}" stop-opacity="0"/><stop offset="1" stop-color="${C.background}" stop-opacity="0.92"/></radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${Math.max(1, sc * 0.35).toFixed(1)}"/></filter>`;

  const svg = S.toSVG(layout.W, layout.H, defs, { [LAYER.shadow]: 'filter="url(#soft)"' });
  const closing = (opts.plain ? '' : `<rect width="${layout.W}" height="${layout.H}" fill="url(#vignette)"/>`) +
    (st.dim > 0 ? `<rect width="${layout.W}" height="${layout.H}" fill="${C.background}" opacity="${st.dim.toFixed(3)}"/>` : '');
  return svg.replace(/<\/svg>$/, closing + '</svg>');
}

// ----------------------------------------------------------------- ville ---

function drawCity(S: IsoScene, sc: number) {
  // sol
  const E = 700;
  S.add(LAYER.ground, 0, S.face([[-E, -E, -0.05], [E, -E, -0.05], [E, E, -0.05], [-E, E, -0.05]], C.road));
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const cx = i * PITCH.x;
      const cy = j * PITCH.y;
      const dist = Math.hypot(cx, cy);
      const fog = clamp01((dist - 40) / 200) * 0.8;
      const x0 = cx - BLOCK.w / 2;
      const y0 = cy - BLOCK.d / 2;
      S.add(LAYER.ground, 0, S.face([[x0, y0, 0], [x0 + BLOCK.w, y0, 0], [x0 + BLOCK.w, y0 + BLOCK.d, 0], [x0, y0 + BLOCK.d, 0]], mix(C.sidewalk, C.background, fog)));
      // marquage au sol (axes)
      if (j <= 1) {
        const yl = cy + PITCH.y / 2;
        for (let k = 0; k < 6; k++) {
          const xa = x0 + 4 + k * 12;
          S.add(LAYER.ground, 0, S.line([xa, yl, 0], [xa + 6, yl, 0], mix(C.roadMark, C.background, fog), Math.max(0.6, sc * 0.25)));
        }
      }
      if (i <= 1) {
        const xl = cx + PITCH.x / 2;
        for (let k = 0; k < 5; k++) {
          const ya = y0 + 4 + k * 11;
          S.add(LAYER.ground, 0, S.line([xl, ya, 0], [xl, ya + 5.5, 0], mix(C.roadMark, C.background, fog), Math.max(0.6, sc * 0.25)));
        }
      }
      if (i === 0 && j === 0) continue;
      // îlots : 2×2 parcelles
      for (let q = 0; q < 4; q++) {
        const seed = (i + 7) * 131 + (j + 7) * 17 + q * 3;
        const r = hash01(seed);
        const px = x0 + 4 + (q % 2) * (BLOCK.w / 2 - 2);
        const py = y0 + 4 + Math.floor(q / 2) * (BLOCK.d / 2 - 2);
        const pw = BLOCK.w / 2 - 6;
        const pd = BLOCK.d / 2 - 6;
        if (r < 0.16) {
          // square arboré
          for (let k = 0; k < 4; k++) drawTree(S, px + 4 + (k % 2) * (pw - 8), py + 4 + Math.floor(k / 2) * (pd - 8), sc, fog);
          continue;
        }
        const h = 5 + Math.floor(hash01(seed + 1) * 6) * 3.2;
        const inset = 1 + hash01(seed + 2) * 3;
        const bw = pw - inset * 2;
        const bd = pd - inset * 2;
        const fill = mix(hash01(seed + 3) > 0.5 ? C.cityTop : C.cityAccent, C.background, fog);
        S.add(LAYER.shadow, 0, S.shadow(px + inset, py + inset, bw, bd, h, 0.4));
        S.add(LAYER.objects, S.depth(px + inset + bw / 2, py + inset + bd / 2, h / 2), S.box(px + inset, py + inset, 0, bw, bd, h, { fill, strokeWidth: 0.5, top: mix(fill, '#3A5583', 0.35) }));
      }
      // arbres d'alignement + lampadaires
      for (let k = 0; k < 3; k++) drawTree(S, x0 + 10 + k * 24, y0 + 1.5, sc, fog);
      if ((i + j) % 2 === 0) drawStreetLight(S, x0 + 1.2, y0 + 1.2, sc, fog);
    }
  }
}

function drawTree(S: IsoScene, x: number, y: number, sc: number, fog = 0) {
  const c = mix(C.tree, C.background, fog);
  S.add(LAYER.shadow, 0, S.circle([x + 1.2, y + 1.8, 0], Math.max(1, sc * 1.6), C.background, 'opacity="0.35"'));
  S.add(
    LAYER.objects,
    S.depth(x, y, 2),
    S.line([x, y, 0], [x, y, 2.2], mix('#2A3550', C.background, fog), Math.max(0.8, sc * 0.25)) +
      S.circle([x, y, 3.2], Math.max(1.2, sc * 1.7), c) +
      S.circle([x - 0.3, y - 0.3, 3.7], Math.max(0.6, sc * 0.8), mix(c, '#3D6A80', 0.35)),
  );
}

function drawStreetLight(S: IsoScene, x: number, y: number, sc: number, fog = 0) {
  S.add(LAYER.objects, S.depth(x, y, 3), S.line([x, y, 0], [x, y, 5.5], mix('#47587A', C.background, fog), Math.max(0.8, sc * 0.18)));
  S.add(LAYER.overlay, 0, S.circle([x, y, 5.6], Math.max(3, sc * 2.4), 'url(#warm)', `opacity="${(0.8 - fog * 0.6).toFixed(2)}"`));
}

// --------------------------------------------------------------- terrain ---

function drawLot(S: IsoScene, sc: number, st: SiteState, geo: BuildingGeo[], project: Project) {
  const { x0, y0, x1, y1 } = LOT;
  S.add(LAYER.ground, -1, S.face([[x0, y0, 0.02], [x1, y0, 0.02], [x1, y1, 0.02], [x0, y1, 0.02]], C.lot));
  // piste d'accès
  S.add(LAYER.ground, -2, S.face([[3, y0, 0.03], [13, y0, 0.03], [13, -8.5, 0.03], [3, -8.5, 0.03]], C.lotDark));
  // dalles béton sous les bâtiments
  for (const b of geo) {
    S.add(LAYER.ground, -3, S.box(b.x0 - 1.5, b.y0 - 1.5, 0, b.w + 3, b.d + 3, 0.3, { fill: C.concrete, strokeWidth: 0.5 }));
  }
  // plan architectural au sol
  if (st.blueprint > 0.01) {
    const a = st.blueprint;
    const blue = mix(project.brand.primaryColor, '#7FB2E5', 0.55);
    let g = '';
    for (let x = x0 + 2; x <= x1 - 2; x += 4) g += S.line([x, y0 + 2, 0.04], [x, y1 - 2, 0.04], blue, 0.6);
    for (let y = y0 + 2; y <= y1 - 2; y += 4) g += S.line([x0 + 2, y, 0.04], [x1 - 2, y, 0.04], blue, 0.6);
    S.add(LAYER.groundOverlay, 0, `<g opacity="${(0.32 * a).toFixed(3)}">${g}</g>`);
    let dims = '';
    for (const b of geo) {
      const yy = b.y0 - 4.2;
      const xx = b.x0 - 4.2;
      dims += S.line([b.x0, yy, 0.05], [b.x0 + b.w, yy, 0.05], blue, 1.4);
      dims += S.line([b.x0, yy - 1, 0.05], [b.x0, yy + 1, 0.05], blue, 1.4) + S.line([b.x0 + b.w, yy - 1, 0.05], [b.x0 + b.w, yy + 1, 0.05], blue, 1.4);
      dims += S.line([xx, b.y0, 0.05], [xx, b.y0 + b.d, 0.05], blue, 1.4);
      dims += S.line([xx - 1, b.y0, 0.05], [xx + 1, b.y0, 0.05], blue, 1.4) + S.line([xx - 1, b.y0 + b.d, 0.05], [xx + 1, b.y0 + b.d, 0.05], blue, 1.4);
    }
    S.add(LAYER.groundOverlay, 1, `<g opacity="${(0.85 * a).toFixed(3)}">${dims}</g>`);
  }
  // anneau de progression posé au sol
  if (st.ring && geo.length) {
    const gx0 = Math.min(...geo.map((g) => g.x0));
    const gx1 = Math.max(...geo.map((g) => g.x0 + g.w));
    const gy0 = Math.min(...geo.map((g) => g.y0));
    const gy1 = Math.max(...geo.map((g) => g.y0 + g.d));
    const cx = (gx0 + gx1) / 2;
    const cy = (gy0 + gy1) / 2;
    const R = Math.min(Math.max(gx1 - gx0, gy1 - gy0) * 0.5 + 9, 30);
    const w = Math.max(2, sc * 0.9);
    let ring = S.polyline(S.groundCircle(cx, cy, R, 0.06), '#FFFFFF', w, 'opacity="0.16" stroke-linecap="round"');
    for (let k = 0; k < 20; k++) {
      const a = -Math.PI / 2 + (k / 20) * Math.PI * 2;
      const r1 = R + 1.2;
      const r2 = R + (k % 5 === 0 ? 2.8 : 1.9);
      ring += S.line([cx + Math.cos(a) * r1, cy - Math.sin(a) * r1, 0.06], [cx + Math.cos(a) * r2, cy - Math.sin(a) * r2, 0.06], '#FFFFFF', Math.max(1, sc * 0.12), 'opacity="0.35"');
    }
    if (st.ring.progress > 0.002) {
      ring += S.polyline(S.groundCircle(cx, cy, R, 0.07, 0, st.ring.progress), palette.progress, w * 1.6, 'stroke-linecap="round"');
    }
    S.add(LAYER.groundOverlay, 2, `<g opacity="${st.ring.alpha.toFixed(3)}">${ring}</g>`);
  }
  // palissade avec portail (côté sud)
  const fence = (ax: number, ay: number, bx: number, by: number) => {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(len / 10));
    for (let k = 0; k < n; k++) {
      const sx = ax + ((bx - ax) * k) / n;
      const sy = ay + ((by - ay) * k) / n;
      const ex = ax + ((bx - ax) * (k + 1)) / n;
      const ey = ay + ((by - ay) * (k + 1)) / n;
      const horiz = Math.abs(ey - sy) < 1e-6;
      const w = horiz ? ex - sx : 0.18;
      const d = horiz ? 0.18 : ey - sy;
      const x = horiz ? sx : sx - 0.09;
      const y = horiz ? sy - 0.09 : sy;
      S.add(LAYER.shadow, 0, S.shadow(x, y, w, d, 2.2, 0.25));
      S.add(
        LAYER.objects,
        S.depth(x + w / 2, y + d / 2, 1.1),
        S.box(x, y, 0, w, d, 2.2, { fill: C.panel, strokeWidth: 0.4 }) + S.box(x - (horiz ? 0 : 0.03), y - (horiz ? 0.03 : 0), 1.55, horiz ? w : 0.24, horiz ? 0.24 : d, 0.32, { fill: palette.safety, strokeWidth: 0.3 }),
      );
    }
  };
  fence(x0, y0, 3, y0);
  fence(13, y0, x1, y0);
  fence(x0, y1, x1, y1);
  fence(x0, y0, x0, y1);
  fence(x1, y0, x1, y1);
  // panneau de chantier au portail
  drawSiteBoard(S, project, sc);
}

function drawSiteBoard(S: IsoScene, project: Project, sc: number) {
  const x = -10;
  const y = LOT.y0 - 1.6;
  const w = 10;
  let svg = S.line([x + 1, y + 0.1, 0], [x + 1, y + 0.1, 1.4], '#5B6B88', Math.max(1, sc * 0.18));
  svg += S.line([x + w - 1, y + 0.1, 0], [x + w - 1, y + 0.1, 1.4], '#5B6B88', Math.max(1, sc * 0.18));
  svg += S.box(x, y, 1.4, w, 0.2, 3.6, { fill: C.panel, strokeWidth: 0.5 });
  svg += S.box(x, y - 0.02, 4.2, w, 0.22, 0.8, { fill: project.brand.primaryColor, strokeWidth: 0.3 });
  if (S.facing([0, -1, 0]) && sc > 5 && project.projectName) {
    const m = S.faceMatrix([x + 0.5, y - 0.03, 3.5], [1, 0, 0]);
    const name = project.projectName.length > 26 ? project.projectName.slice(0, 25) + '…' : project.projectName;
    svg += `<text data-layout-ignore="true" transform="${m}" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="0.82" fill="#0B1730">${escapeText(name)}</text>`;
    svg += `<rect transform="${m}" x="0" y="0.9" width="${(w - 1).toFixed(2)}" height="0.08" fill="${palette.safety}"/>`;
  }
  S.add(LAYER.objects, S.depth(x + w / 2, y, 2), svg);
}

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// -------------------------------------------------------------- bâtiment ---

function drawBuilding(S: IsoScene, b: BuildingGeo, zones: Zones, st: SiteState, t: number, sc: number, primary: string) {
  const L = buildLevels(b);
  const F = b.floors;
  const shown = L.structure * st.build;
  const H = Math.min(F, shown) * FH;
  const zs = zones.structure;
  const zf = zones.facade;
  const xrayAll = Math.max(zones.plumbing.xray, zones.electricity.xray, zones.partitions.xray, zones.finishing.xray);
  const facadeOpacity = 1 - 0.72 * xrayAll;

  S.add(LAYER.shadow, 0, S.shadow(b.x0, b.y0, b.w, b.d, H, 0.42));

  let svg = '';
  const cols: [number, number][] = [];
  const nx = Math.max(3, Math.round(b.w / 6.5));
  const ny = Math.max(2, Math.round(b.d / 6.5));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) if (i === 0 || j === 0 || i === nx || j === ny) cols.push([b.x0 + (b.w * i) / nx, b.y0 + (b.d * j) / ny]);

  const slabColor = tinted(C.slab, zs);
  const colColor = tinted(C.concrete, zs);
  const structOutline = outlineOf(zs);

  for (let k = 0; k < F; k++) {
    const a = clamp01(shown - k);
    if (a <= 0) break;
    const drop = (1 - easeOutQuad(a)) * 4;
    const z0 = k * FH + drop;
    const op = clamp01(a * 1.6);
    // dalle
    svg += S.box(b.x0, b.y0, z0, b.w, b.d, SLAB, { fill: slabColor, opacity: op, ...structOutline });
    const items: { key: number; svg: string }[] = [];
    const push = (x: number, y: number, z: number, s: string) => items.push({ key: S.depth(x, y, z), svg: s });
    const zc = z0 + SLAB;
    const hc = FH - SLAB;
    const levelGrow = clamp01((a - 0.15) / 0.85);
    // poteaux
    for (const [cx, cy] of cols) {
      const px = Math.min(Math.max(cx - 0.3, b.x0), b.x0 + b.w - 0.6);
      const py = Math.min(Math.max(cy - 0.3, b.y0), b.y0 + b.d - 0.6);
      push(px + 0.3, py + 0.3, zc, S.box(px, py, zc, 0.6, 0.6, hc * levelGrow, { fill: colColor, opacity: op, strokeWidth: 0.4, ...structOutline }));
    }
    // noyau (escalier / ascenseur)
    push(b.core.x + b.core.w / 2, b.core.y + b.core.d / 2, zc, S.box(b.core.x, b.core.y, zc, b.core.w, b.core.d, hc * levelGrow, { fill: tinted(mix(C.concrete, '#8C97A8', 0.25), zs), opacity: op, ...structOutline }));

    // cloisons
    if (k < Math.ceil(L.partitions) && a >= 1) {
      const fx = zones.partitions;
      const col = tinted(C.partition, fx);
      const o = outlineOf(fx);
      const yw = b.y0 + b.d * 0.42;
      const segs: [number, number, number, number][] = [
        [b.x0 + 1, yw, b.core.x - 1 - (b.x0 + 1), 0.16],
        [b.core.x + b.core.w + 1, yw, b.x0 + b.w - 1 - (b.core.x + b.core.w + 1), 0.16],
        [b.x0 + b.w * 0.25, b.y0 + 1, 0.16, yw - b.y0 - 1],
        [b.x0 + b.w * 0.75, b.y0 + 1, 0.16, yw - b.y0 - 1],
        [b.x0 + b.w * 0.25, yw, 0.16, b.y0 + b.d - 1 - yw],
      ];
      for (const [sx, sy, sw, sd] of segs) if (sw > 0.1 && sd > 0.1) push(sx + sw / 2, sy + sd / 2, zc, S.box(sx, sy, zc, sw, sd, hc - 0.2, { fill: col, strokeWidth: 0.4, ...o }));
    }
    // plomberie
    if (k < Math.ceil(L.mep) && a >= 1) {
      const fx = zones.plumbing;
      const col = tinted(C.plumbing, fx);
      const o = outlineOf(fx);
      const rx = b.core.x - 1.0;
      const ry = b.core.y + 0.4;
      push(rx, ry, zc, S.box(rx, ry, zc, 0.42, 0.42, hc, { fill: col, strokeWidth: 0.3, ...o }) + S.box(rx + 0.6, ry, zc, 0.32, 0.32, hc, { fill: col, strokeWidth: 0.3, ...o }));
      push(b.x0 + b.w * 0.2, ry - 1.2, zc + hc - 0.5, S.box(b.x0 + 1.2, ry - 1.2, zc + hc - 0.55, rx - b.x0 - 1.2, 0.26, 0.26, { fill: col, strokeWidth: 0.3, ...o }));
    }
    // électricité
    if (k < Math.ceil(L.mep) && a >= 1) {
      const fx = zones.electricity;
      const col = tinted(C.electricity, fx);
      const o = outlineOf(fx);
      const ty = b.y0 + b.d * 0.26;
      push(b.x0 + b.w / 2, ty, zc + hc - 0.4, S.box(b.x0 + 1.2, ty, zc + hc - 0.45, b.w - 2.4, 0.55, 0.12, { fill: col, strokeWidth: 0.3, ...o }));
      const ex = b.core.x + b.core.w + 0.4;
      push(ex, b.core.y + 0.4, zc, S.box(ex, b.core.y + 0.4, zc, 0.3, 0.5, hc, { fill: col, strokeWidth: 0.3, ...o }));
    }
    // finitions (revêtement de sol)
    if (k < Math.floor(L.finishing) || (zones.finishing.amount > 0.01 && k === 0)) {
      const fx = zones.finishing;
      const col = tinted(C.finishing, fx);
      push(b.x0 + b.w / 2, b.y0 + b.d / 2, zc - 0.5, S.box(b.x0 + 0.7, b.y0 + 0.7, zc, b.w - 1.4, b.d - 1.4, 0.06, { fill: col, strokeWidth: 0.3, ...outlineOf(fx) }));
    }

    // façade
    const facadeK = clamp01(L.facade - k) * clamp01((st.build - 0.55) / 0.45);
    if (facadeK > 0 && a >= 1) {
      const col = tinted(C.panel, zf);
      const o = outlineOf(zf);
      const glass = k < Math.floor(L.windows) ? C.glass : mix(C.background, '#1A2A4A', 0.3);
      const lit = k < Math.floor(L.finishing);
      const sides: { o: V3; dir: V3; len: number; n: V3 }[] = [
        { o: [b.x0, b.y0, zc], dir: [1, 0, 0], len: b.w, n: [0, -1, 0] },
        { o: [b.x0 + b.w, b.y0, zc], dir: [0, 1, 0], len: b.d, n: [1, 0, 0] },
        { o: [b.x0 + b.w, b.y0 + b.d, zc], dir: [-1, 0, 0], len: b.w, n: [0, 1, 0] },
        { o: [b.x0, b.y0 + b.d, zc], dir: [0, -1, 0], len: b.d, n: [-1, 0, 0] },
      ];
      for (const s of sides) {
        const len = s.len * facadeK;
        const th = 0.3;
        const out: V3 = [s.n[0] * th, s.n[1] * th, 0];
        const o0: V3 = [s.o[0] - out[0] * 0, s.o[1], s.o[2]];
        const u: V3 = [s.dir[0] * len, s.dir[1] * len, 0];
        // boîte du panneau, épaisseur vers l'extérieur
        const base: V3 = [o0[0] + (s.n[0] > 0 ? 0 : s.n[0] * th), o0[1] + (s.n[1] > 0 ? 0 : s.n[1] * th), o0[2]];
        const v: V3 = [Math.abs(s.n[0]) * th, Math.abs(s.n[1]) * th, 0];
        const corner: V3 = [Math.min(base[0], base[0] + u[0]), Math.min(base[1], base[1] + u[1]), base[2]];
        const uu: V3 = [Math.abs(u[0]), Math.abs(u[1]), 0];
        let ps = S.obox(corner, uu[0] ? uu : v, uu[0] ? v : uu, [0, 0, hc], { fill: col, opacity: facadeOpacity, strokeWidth: 0.5, ...o });
        if (S.facing(s.n) && facadeOpacity > 0.5) {
          const nwin = Math.floor(s.len / 3.4);
          for (let wI = 0; wI < nwin; wI++) {
            const c = ((wI + 0.5) * s.len) / nwin;
            if (c + 0.9 > len) break;
            const off = 0.33;
            const P = (along: number, z: number): V3 => [s.o[0] + s.dir[0] * along + s.n[0] * off, s.o[1] + s.dir[1] * along + s.n[1] * off, z];
            const zA = zc + 0.75;
            const zB = zc + 0.75 + 1.65;
            ps += S.face([P(c - 0.95, zA), P(c + 0.95, zA), P(c + 0.95, zB), P(c - 0.95, zB)], lit ? '#F7D9A4' : glass, `opacity="${facadeOpacity.toFixed(2)}"`);
          }
        }
        const mid: V3 = [s.o[0] + s.dir[0] * len * 0.5 + s.n[0] * 0.5, s.o[1] + s.dir[1] * len * 0.5 + s.n[1] * 0.5, zc + hc / 2];
        push(mid[0], mid[1], mid[2], ps);
      }
    }

    items.sort((p, q) => q.key - p.key);
    for (const it of items) svg += it.svg;
  }

  // toiture / dernier plancher
  const roofA = clamp01((shown - (F - 0.2)) / 0.2);
  const topZ = Math.min(F, Math.ceil(shown)) * FH;
  if (roofA > 0) {
    svg += S.box(b.x0, b.y0, F * FH, b.w, b.d, SLAB, { fill: slabColor, opacity: roofA, ...structOutline });
    svg += S.box(b.x0 + b.w * 0.55, b.y0 + b.d * 0.55, F * FH + SLAB, 3, 2.2, 1.6, { fill: mix(C.concrete, '#8C97A8', 0.3), opacity: roofA });
  }

  // ouvriers sur la dalle supérieure
  if (st.build > 0.95) {
    const zTop = (roofA > 0 ? F * FH : topZ) + SLAB;
    svg += workerSvg(S, b.x0 + 3 + Math.sin(t * 0.6) * 1.2, b.y0 + 3, zTop, sc);
    svg += workerSvg(S, b.x0 + b.w - 5, b.y0 + b.d - 4 + Math.sin(t * 0.5 + 1) * 1, zTop, sc);
  }

  // fantôme « plan » des parties à venir
  if (st.ghost > 0.01) {
    const blue = mix(primary, '#8CC0F0', 0.55);
    let g = '';
    for (let k = Math.floor(L.facade); k < F; k++) {
      g += S.box(b.x0 - 0.3, b.y0 - 0.3, k * FH + SLAB, b.w + 0.6, b.d + 0.6, FH - SLAB, { fill: blue, noFill: true, stroke: blue, strokeWidth: 1.2, dash: '6 5' });
    }
    if (Math.ceil(shown) < F) g += S.box(b.x0, b.y0, topZ, b.w, b.d, (F - Math.ceil(shown)) * FH, { fill: blue, noFill: true, stroke: blue, strokeWidth: 1.2, dash: '6 5' });
    svg += `<g opacity="${st.ghost.toFixed(3)}">${g}</g>`;
  }

  S.add(LAYER.objects, S.depth(b.x0 + b.w / 2, b.y0 + b.d / 2, H / 2), svg);

  // échafaudage (façade sud) tant que la façade n'est pas terminée
  if (L.facade < F - 0.01 && H > 1) drawScaffold(S, b, H, sc);
  // projecteurs de chantier
  if (st.build > 0.9) {
    const zl = Math.min(F, Math.ceil(shown)) * FH;
    S.add(LAYER.overlay, 0, S.circle([b.x0 + 0.5, b.y0 + 0.5, zl + 1.2], Math.max(4, sc * 3.2), 'url(#warm)', 'opacity="0.85"') + S.circle([b.x0 + b.w - 0.5, b.y0 + 0.5, zl + 1.2], Math.max(4, sc * 3.2), 'url(#warm)', 'opacity="0.7"'));
  }
}

const easeOutQuad = (x: number) => 1 - (1 - x) * (1 - x);

function drawScaffold(S: IsoScene, b: BuildingGeo, H: number, sc: number) {
  const yA = b.y0 - 2.4;
  const yB = b.y0 - 1.0;
  const steel = '#A9B4C6';
  const w = Math.max(0.7, sc * 0.09);
  let svg = '';
  const n = Math.round(b.w / 3);
  const levels = Math.floor(H / FH);
  for (let lv = 1; lv <= levels; lv++) {
    const z = lv * FH;
    svg += S.box(b.x0, yA, z - 0.08, b.w, yB - yA, 0.08, { fill: '#9C8F7A', strokeWidth: 0.2 });
    svg += S.line([b.x0, yA, z + 0.25], [b.x0 + b.w, yA, z + 0.25], palette.safety, Math.max(0.8, sc * 0.12));
    svg += S.line([b.x0, yA, z + 1.05], [b.x0 + b.w, yA, z + 1.05], steel, w);
  }
  for (let i = 0; i <= n; i++) {
    const x = b.x0 + (b.w * i) / n;
    svg += S.line([x, yB, 0], [x, yB, H + 1], steel, w);
    svg += S.line([x, yA, 0], [x, yA, H + 1], steel, w);
    if (i < n && i % 2 === 0) svg += S.line([x, yA, 0], [b.x0 + (b.w * (i + 1)) / n, yA, Math.min(H, FH * 2)], steel, w * 0.8, 'opacity="0.7"');
  }
  S.add(LAYER.objects, S.depth(b.x0 + b.w / 2, yA, H / 2), svg);
}

// ------------------------------------------------------------------ grue ---

function drawCrane(S: IsoScene, b: BuildingGeo, t: number, build: number, sc: number) {
  const { x, y, height, jib } = b.crane;
  const appear = clamp01((build - 0.05) / 0.5);
  if (appear <= 0) return;
  const H = height * (0.35 + 0.65 * easeInOut(appear));
  const m = 1.7;
  const col = palette.safety;
  const w = Math.max(0.8, sc * 0.14);
  let mast = S.box(x - 1.6, y - 1.6, 0, 3.2 + m, 3.2 + m, 0.9, { fill: C.concrete, strokeWidth: 0.4 });
  const corners: [number, number][] = [[x, y], [x + m, y], [x + m, y + m], [x, y + m]];
  for (const [cx, cy] of corners) mast += S.line([cx, cy, 0.9], [cx, cy, H], col, w * 1.3);
  for (let z = 0.9; z < H - 0.5; z += 2.2) {
    mast += S.line([x, y, z], [x + m, y, z + 2.2], col, w * 0.7) + S.line([x, y, z], [x, y + m, z + 2.2], col, w * 0.7);
    mast += S.line([x + m, y, z], [x + m, y + m, z + 2.2], col, w * 0.7) + S.line([x, y + m, z], [x + m, y + m, z + 2.2], col, w * 0.7);
  }
  S.add(LAYER.shadow, 0, S.shadow(x, y, m, m, H * 0.9, 0.18));
  S.add(LAYER.objects, S.depth(x + m / 2, y + m / 2, H / 2), mast);

  // partie tournante (couche haute)
  const ang = (188 + 16 * Math.sin(t * 0.16 + b.crane.phase) + 6 * Math.sin(t * 0.07)) * (Math.PI / 180);
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const px = -dy;
  const py = dx;
  const cx = x + m / 2;
  const cy = y + m / 2;
  const top = H;
  const J = jib * (0.4 + 0.6 * appear);
  const jw = 0.75;
  let up = '';
  up += S.obox([cx - dx * 9 - px * jw, cy - dy * 9 - py * jw, top], [dx * (9 + J), dy * (9 + J), 0], [px * jw * 2, py * jw * 2, 0], [0, 0, 0.9], { fill: col, strokeWidth: 0.4 });
  up += S.obox([cx - dx * 8.5 - px * 1.1, cy - dy * 8.5 - py * 1.1, top - 1.4], [dx * 3, dy * 3, 0], [px * 2.2, py * 2.2, 0], [0, 0, 1.4], { fill: '#5A6680', strokeWidth: 0.4 });
  up += S.obox([cx - px * 1.1 + dx * 0.4, cy - py * 1.1 + dy * 0.4, top - 2.2], [dx * 2, dy * 2, 0], [px * 2.2, py * 2.2, 0], [0, 0, 2.2], { fill: C.panel, strokeWidth: 0.4 });
  up += S.line([cx, cy, top + 0.9], [cx, cy, top + 5.5], col, w * 1.2);
  up += S.line([cx, cy, top + 5.5], [cx + dx * J * 0.85, cy + dy * J * 0.85, top + 0.9], '#C7D0DD', Math.max(0.5, sc * 0.06));
  up += S.line([cx, cy, top + 5.5], [cx - dx * 9, cy - dy * 9, top + 0.9], '#C7D0DD', Math.max(0.5, sc * 0.06));
  // chariot, câble et charge
  const r = J * (0.55 + 0.2 * Math.sin(t * 0.21 + b.crane.phase));
  const hx = cx + dx * r;
  const hy = cy + dy * r;
  const loadZ = top - 6 - 4 * (0.5 + 0.5 * Math.sin(t * 0.13 + 0.5));
  up += S.line([hx, hy, top], [hx, hy, loadZ + 1.2], '#C7D0DD', Math.max(0.5, sc * 0.06));
  up += S.obox([hx - 1.2, hy - 0.8, loadZ], [2.4, 0, 0], [0, 1.6, 0], [0, 0, 1.0], { fill: '#A89A83', strokeWidth: 0.3 });
  S.add(LAYER.overhead, -top, `<g opacity="${appear.toFixed(3)}">${up}</g>`);
  S.add(LAYER.overlay, 1, S.circle([cx + dx * J, cy + dy * J, top + 1], Math.max(1.5, sc * 0.35), '#FF5A4E', `opacity="${(0.6 + 0.4 * Math.sin(t * 3)).toFixed(2)}"`));
}

// ----------------------------------------------------- engins, matériaux ---

function workerSvg(S: IsoScene, x: number, y: number, z: number, sc: number) {
  let s = S.box(x - 0.22, y - 0.15, z, 0.44, 0.3, 0.85, { fill: C.workerLegs, strokeWidth: 0.2 });
  s += S.box(x - 0.28, y - 0.18, z + 0.85, 0.56, 0.36, 0.62, { fill: palette.safety, strokeWidth: 0.2 });
  s += S.circle([x, y, z + 1.72], Math.max(1.2, sc * 0.27), C.panel);
  return s;
}

function drawProps(S: IsoScene, t: number, sc: number, geo: BuildingGeo[]) {
  // base vie (bungalows empilés)
  const bx = -32.5;
  const by = -23.2;
  S.add(LAYER.shadow, 0, S.shadow(bx, by, 6.4, 2.6, 5.4, 0.3));
  let office = S.box(bx, by, 0, 6.4, 2.6, 2.6, { fill: C.panel, strokeWidth: 0.4 });
  office += S.box(bx, by, 2.65, 6.4, 2.6, 2.6, { fill: C.panel, strokeWidth: 0.4 });
  office += S.box(bx, by - 0.02, 2.2, 6.4, 0.04, 0.3, { fill: palette.construction, strokeWidth: 0 });
  office += S.box(bx, by - 0.02, 4.85, 6.4, 0.04, 0.3, { fill: palette.construction, strokeWidth: 0 });
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) office += S.face([[bx + 0.8 + i * 2, by - 0.05, 0.9 + k * 2.65], [bx + 1.9 + i * 2, by - 0.05, 0.9 + k * 2.65], [bx + 1.9 + i * 2, by - 0.05, 1.8 + k * 2.65], [bx + 0.8 + i * 2, by - 0.05, 1.8 + k * 2.65]], '#F7D9A4', 'opacity="0.9"');
  S.add(LAYER.objects, S.depth(bx + 3.2, by + 1.3, 2.6), office);

  // palettes de parpaings
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const x = -22 + i * 1.7;
      const y = -18 + j * 1.7;
      const h = 0.9 + ((i + j) % 2) * 0.5;
      S.add(LAYER.shadow, 0, S.shadow(x, y, 1.3, 1.3, h, 0.25));
      S.add(LAYER.objects, S.depth(x + 0.6, y + 0.6, h / 2), S.box(x, y, 0, 1.3, 1.3, 0.15, { fill: '#9C8F7A', strokeWidth: 0.2 }) + S.box(x + 0.05, y + 0.05, 0.15, 1.2, 1.2, h, { fill: '#BEB8AE', strokeWidth: 0.3 }));
    }
  // armatures (fers à béton)
  let rebar = S.box(-12, -19.4, 0, 0.3, 2.4, 0.3, { fill: '#7B6A55', strokeWidth: 0.2 }) + S.box(-6.5, -19.4, 0, 0.3, 2.4, 0.3, { fill: '#7B6A55', strokeWidth: 0.2 });
  for (let k = 0; k < 7; k++) rebar += S.box(-13, -19.2 + k * 0.3, 0.3 + (k % 2) * 0.12, 8, 0.14, 0.14, { fill: '#8E7A66', strokeWidth: 0.15 });
  S.add(LAYER.objects, S.depth(-9, -18.2, 0.3), rebar);
  // banches / coffrages
  const fx = -31;
  const fy = -6;
  S.add(LAYER.shadow, 0, S.shadow(fx, fy, 2.6, 5, 1.4, 0.25));
  let form = '';
  for (let k = 0; k < 5; k++) form += S.box(fx, fy, k * 0.28, 2.6, 5, 0.24, { fill: k % 2 ? '#D9CCB5' : '#CDBFA5', strokeWidth: 0.25 });
  S.add(LAYER.objects, S.depth(fx + 1.3, fy + 2.5, 0.7), form);

  // camion benne près du portail
  const tx = 15.5;
  const ty = -19;
  S.add(LAYER.shadow, 0, S.shadow(tx, ty, 9, 2.6, 3, 0.3));
  let truck = '';
  for (const wx of [1.2, 3.2, 7.4]) truck += S.box(tx + wx - 0.5, ty - 0.1, 0, 1.0, 2.8, 0.9, { fill: '#1B2335', strokeWidth: 0.2 });
  truck += S.box(tx, ty, 0.7, 9, 2.6, 0.5, { fill: '#2B3550', strokeWidth: 0.3 });
  truck += S.box(tx, ty, 1.2, 6.2, 2.6, 1.7, { fill: '#BFC6D1', strokeWidth: 0.3 });
  truck += S.box(tx + 0.3, ty + 0.3, 2.9, 5.6, 2.0, 0.5, { fill: '#A89A83', strokeWidth: 0.2 });
  truck += S.box(tx + 6.5, ty, 1.2, 2.5, 2.6, 2.3, { fill: palette.construction, strokeWidth: 0.3, top: '#3C6EA0' });
  S.add(LAYER.objects, S.depth(tx + 4.5, ty + 1.3, 1.5), truck);

  // pelle mécanique
  const ex = -26;
  const ey = 12;
  S.add(LAYER.shadow, 0, S.shadow(ex, ey, 4.4, 3, 2.6, 0.3));
  let exc = S.box(ex, ey, 0, 4.4, 0.9, 0.8, { fill: '#1B2335', strokeWidth: 0.2 }) + S.box(ex, ey + 2.1, 0, 4.4, 0.9, 0.8, { fill: '#1B2335', strokeWidth: 0.2 });
  exc += S.box(ex + 0.4, ey + 0.3, 0.8, 3.4, 2.4, 1.1, { fill: palette.safety, strokeWidth: 0.3 });
  exc += S.box(ex + 0.5, ey + 1.5, 1.9, 1.4, 1.2, 1.3, { fill: '#5A86B0', strokeWidth: 0.3 });
  const arm = 0.25 * Math.sin(t * 0.5);
  const b1: V3 = [3.2 * Math.cos(0.6 + arm), 0, 3.2 * Math.sin(0.6 + arm)];
  const o1: V3 = [ex + 3.6, ey + 1.0, 1.6];
  exc += S.obox(o1, b1, [0, 0.45, 0], [-0.45 * Math.sin(0.6 + arm), 0, 0.45 * Math.cos(0.6 + arm)], { fill: palette.safety, strokeWidth: 0.3 });
  const o2: V3 = [o1[0] + b1[0], o1[1], o1[2] + b1[2]];
  exc += S.obox(o2, [1.4, 0, -2.4], [0, 0.4, 0], [0.35, 0, 0.2], { fill: palette.safety, strokeWidth: 0.3 });
  exc += S.box(o2[0] + 1.1, o2[1] - 0.2, o2[2] - 3.1, 0.9, 0.8, 0.7, { fill: '#2B3550', strokeWidth: 0.2 });
  S.add(LAYER.objects, S.depth(ex + 2.2, ey + 1.5, 1.2), exc);

  // tas de terre
  S.add(LAYER.objects, S.depth(-29, 19, 0.5), S.obox([-31.5, 17, 0], [5, 0, 0], [0, 4, 0], [0, 0, 1.2], { fill: '#A2927A', strokeWidth: 0.3, top: '#B4A58C' }));

  // panneaux de signalisation (triangle) au portail
  for (const sx of [2.2, 13.8]) {
    const sy = LOT.y0 - 0.6;
    const P = S.p(sx, sy, 2.9);
    const r = Math.max(5, sc * 0.85);
    let sign = S.line([sx, sy, 0], [sx, sy, 2.5], '#5B6B88', Math.max(1, sc * 0.14));
    sign += `<polygon points="${P.x.toFixed(1)},${(P.y - r).toFixed(1)} ${(P.x + r * 0.95).toFixed(1)},${(P.y + r * 0.7).toFixed(1)} ${(P.x - r * 0.95).toFixed(1)},${(P.y + r * 0.7).toFixed(1)}" fill="${palette.safety}" stroke="${C.panel}" stroke-width="${Math.max(1, r * 0.14).toFixed(1)}" stroke-linejoin="round"/>`;
    sign += `<rect x="${(P.x - r * 0.07).toFixed(1)}" y="${(P.y - r * 0.45).toFixed(1)}" width="${(r * 0.14).toFixed(1)}" height="${(r * 0.62).toFixed(1)}" fill="#0B1730"/>`;
    S.add(LAYER.objects, S.depth(sx, sy, 1), sign);
  }

  // ouvriers au sol (déplacements lents, déterministes)
  const crew: [number, number, number, number][] = [
    [-19, -15, 0.0, 1], [-14, -16.5, 1.3, 0], [7, -12, 2.1, 1], [10.5, -15, 0.7, 0], [-27, 8, 1.7, 1], [geo[0].x0 + geo[0].w + 1.5, geo[0].y0 + 4, 2.6, 0],
  ];
  for (const [x, y, ph, axis] of crew) {
    const m = Math.sin(t * 0.45 + ph) * 1.4;
    const wx = x + (axis ? m : 0);
    const wy = y + (axis ? 0 : m);
    S.add(LAYER.shadow, 0, S.circle([wx + 0.4, wy + 0.6, 0], Math.max(1, sc * 0.45), C.background, 'opacity="0.35"'));
    S.add(LAYER.objects, S.depth(wx, wy, 0.9), workerSvg(S, wx, wy, 0, sc));
  }
}

// ----------------------------------------------------- rappels et épingles ---

function drawOverlays(S: IsoScene, st: SiteState, sc: number) {
  for (const pin of st.pins) {
    if (pin.alpha <= 0) continue;
    const [x, y, z] = pin.at;
    const P = S.p(x, y, z + 3.5);
    const r = 11;
    let s = S.line([x, y, z], [x, y, z + 3.5], pin.color, 2.5);
    s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${(r * 2.1).toFixed(1)}" fill="${pin.color}" opacity="0.18"/>`;
    s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r}" fill="${pin.color}" stroke="#F5F1E8" stroke-width="2.5"/>`;
    S.add(LAYER.overlay, 2, `<g opacity="${pin.alpha.toFixed(3)}">${s}</g>`);
  }
  for (const c of st.callouts) {
    if (c.alpha <= 0.01) continue;
    const P = S.p(c.from[0], c.from[1], c.from[2]);
    const sx = c.to.x;
    const sy = c.to.y;
    const K = c.elbow === 'h'
      ? { x: sx - Math.sign(sx - P.x) * Math.min(90, Math.abs(sx - P.x) * 0.5), y: sy }
      : { x: sx, y: sy - Math.sign(sy - P.y) * Math.min(80, Math.abs(sy - P.y) * 0.5) };
    // tracé progressif (la ligne « se dessine »)
    const len = Math.hypot(K.x - P.x, K.y - P.y) + Math.hypot(sx - K.x, sy - K.y);
    const drawn = len * clamp01(c.alpha * 1.25);
    let s = `<polyline points="${P.x.toFixed(1)},${P.y.toFixed(1)} ${K.x.toFixed(1)},${K.y.toFixed(1)} ${sx.toFixed(1)},${sy.toFixed(1)}" fill="none" stroke="${c.color}" stroke-width="2" stroke-dasharray="${drawn.toFixed(1)} ${(len + 10).toFixed(1)}" stroke-linecap="round"/>`;
    s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="12" fill="none" stroke="${c.color}" stroke-width="1.5" opacity="0.6"/>`;
    s += `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="5" fill="${c.color}"/>`;
    s += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4" fill="${c.color}" opacity="${clamp01(c.alpha * 2 - 1).toFixed(2)}"/>`;
    S.add(LAYER.overlay, 3, `<g opacity="${Math.min(1, c.alpha * 1.5).toFixed(3)}">${s}</g>`);
  }
  void sc;
}
