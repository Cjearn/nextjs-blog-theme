/**
 * Mini moteur 3D isométrique (projection orthographique) → SVG.
 *
 * - Pur et déterministe : même caméra + même scène = même SVG.
 * - Le tri « peintre » se fait par unités (un objet = une unité) puis, à
 *   l'intérieur d'un bâtiment, étage par étage.
 * - Monde : x vers l'est, y vers le nord, z vers le haut (mètres).
 */
import { mix } from './color';

export type V3 = [number, number, number];

export interface Camera {
  /** azimut en degrés (rotation autour de l'axe vertical) */
  az: number;
  /** élévation en degrés (30–40 = vue isométrique) */
  el: number;
  /** pixels par mètre */
  scale: number;
  target: V3;
  /** position écran de la cible (px) */
  cx: number;
  cy: number;
}

export interface P2 { x: number; y: number; d: number }

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const LAYER = { ground: 0, groundOverlay: 1, shadow: 2, objects: 3, overhead: 4, overlay: 5 } as const;

const NIGHT = '#0B1730';
const LIGHT: V3 = (() => {
  const v: V3 = [-0.35, -0.75, 1.1];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();
/** Direction (au sol) de projection des ombres. */
export const SHADOW_DIR: [number, number] = [0.55, 0.9];

export interface BoxOpts {
  fill: string;
  opacity?: number;
  stroke?: string | null;
  strokeWidth?: number;
  /** contour de mise en évidence */
  outline?: string | null;
  outlineWidth?: number;
  dash?: string;
  noFill?: boolean;
  /** surcharge de couleur pour la face supérieure */
  top?: string;
}

export class IsoScene {
  readonly cam: Camera;
  private ca: number;
  private sa: number;
  private ce: number;
  private se: number;
  private units: { layer: number; key: number; seq: number; svg: string }[] = [];
  private seq = 0;

  constructor(cam: Camera) {
    this.cam = cam;
    const a = (cam.az * Math.PI) / 180;
    const e = (cam.el * Math.PI) / 180;
    this.ca = Math.cos(a);
    this.sa = Math.sin(a);
    this.ce = Math.cos(e);
    this.se = Math.sin(e);
  }

  p(x: number, y: number, z: number): P2 {
    const [tx, ty, tz] = this.cam.target;
    const dx = x - tx;
    const dy = y - ty;
    const dz = z - tz;
    const xr = dx * this.ca - dy * this.sa;
    const yr = dx * this.sa + dy * this.ca;
    return {
      x: this.cam.cx + xr * this.cam.scale,
      y: this.cam.cy - (yr * this.se + dz * this.ce) * this.cam.scale,
      d: yr * this.ce - dz * this.se,
    };
  }

  depth(x: number, y: number, z: number) {
    return this.p(x, y, z).d;
  }

  /** Une normale (monde) est-elle tournée vers la caméra ? */
  facing(n: V3) {
    const nyr = n[0] * this.sa + n[1] * this.ca;
    return -nyr * this.ce + n[2] * this.se > 1e-6;
  }

  shade(base: string, n: V3) {
    const dot = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const k = 0.52 + 0.48 * Math.min(1, dot / 0.8);
    return mix(NIGHT, base, k);
  }

  add(layer: number, key: number, svg: string) {
    if (svg) this.units.push({ layer, key, seq: this.seq++, svg });
  }

  poly(pts: P2[], attrs: string) {
    return `<polygon points="${pts.map((q) => f1(q.x) + ',' + f1(q.y)).join(' ')}" ${attrs}/>`;
  }

  /** Quadrilatère / polygone plan en 3D. */
  face(pts: V3[], fill: string, extra = '') {
    return this.poly(pts.map((q) => this.p(q[0], q[1], q[2])), `fill="${fill}"${extra ? ' ' + extra : ''}`);
  }

  line(a: V3, b: V3, stroke: string, width: number, extra = '') {
    const A = this.p(a[0], a[1], a[2]);
    const B = this.p(b[0], b[1], b[2]);
    return `<line x1="${f1(A.x)}" y1="${f1(A.y)}" x2="${f1(B.x)}" y2="${f1(B.y)}" stroke="${stroke}" stroke-width="${f1(width)}"${extra ? ' ' + extra : ''}/>`;
  }

  polyline(pts: V3[], stroke: string, width: number, extra = '') {
    const s = pts.map((q) => {
      const P = this.p(q[0], q[1], q[2]);
      return f1(P.x) + ',' + f1(P.y);
    });
    return `<polyline points="${s.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${f1(width)}"${extra ? ' ' + extra : ''}/>`;
  }

  /**
   * Boîte orientée : origine o, axes u (largeur), v (profondeur), w (hauteur).
   * Renvoie les faces visibles, ombrées selon la lumière.
   */
  obox(o: V3, u: V3, v: V3, w: V3, opts: BoxOpts): string {
    const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const neg = (a: V3): V3 => [-a[0], -a[1], -a[2]];
    const norm = (a: V3): V3 => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };
    const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const c000 = o;
    const c100 = add(o, u);
    const c010 = add(o, v);
    const c110 = add(c100, v);
    const c001 = add(o, w);
    const c101 = add(c100, w);
    const c011 = add(c010, w);
    const c111 = add(c110, w);
    const nu = norm(u);
    const nv = norm(v);
    const nw = norm(cross(u, v));
    const faces: [V3[], V3, boolean][] = [
      [[c001, c101, c111, c011], nw, true],
      [[c000, c010, c011, c001], neg(nu), false],
      [[c100, c110, c111, c101], nu, false],
      [[c000, c100, c101, c001], neg(nv), false],
      [[c010, c110, c111, c011], nv, false],
      [[c000, c100, c110, c010], neg(nw), false],
    ];
    const op = opts.opacity ?? 1;
    if (op <= 0.01) return '';
    let out = '';
    const sw = opts.strokeWidth ?? 0.6;
    for (const [pts, n, isTop] of faces) {
      if (!this.facing(n)) continue;
      const base = isTop && opts.top ? opts.top : opts.fill;
      const fill = opts.noFill ? 'none' : this.shade(base, n);
      const stroke = opts.outline ?? opts.stroke ?? mix(NIGHT, opts.fill, 0.45);
      const swidth = opts.outline ? opts.outlineWidth ?? 1.6 : sw;
      let attrs = `fill="${fill}" stroke="${stroke}" stroke-width="${f1(swidth)}" stroke-linejoin="round"`;
      if (op < 1) attrs += ` opacity="${op.toFixed(3)}"`;
      if (opts.dash) attrs += ` stroke-dasharray="${opts.dash}"`;
      out += this.poly(
        pts.map((q) => this.p(q[0], q[1], q[2])),
        attrs,
      );
    }
    return out;
  }

  /** Boîte alignée sur les axes : coin min (x, y, z), dimensions w × d × h. */
  box(x: number, y: number, z: number, w: number, d: number, h: number, opts: BoxOpts) {
    return this.obox([x, y, z], [w, 0, 0], [0, d, 0], [0, 0, h], opts);
  }

  /** Ombre douce projetée au sol d'une boîte posée à hauteur z0. */
  shadow(x: number, y: number, w: number, d: number, h: number, alpha = 0.32) {
    if (h <= 0.05) return '';
    const sx = SHADOW_DIR[0] * h * 0.55;
    const sy = SHADOW_DIR[1] * h * 0.55;
    const pts: [number, number][] = [
      [x, y], [x + w, y], [x + w, y + d], [x, y + d],
      [x + sx, y + sy], [x + w + sx, y + sy], [x + w + sx, y + d + sy], [x + sx, y + d + sy],
    ];
    const proj = pts.map(([a, b]) => this.p(a, b, 0.02));
    return this.poly(hull(proj), `fill="${NIGHT}" opacity="${alpha}"`);
  }

  circle(c: V3, rPx: number, fill: string, extra = '') {
    const P = this.p(c[0], c[1], c[2]);
    return `<circle cx="${f1(P.x)}" cy="${f1(P.y)}" r="${f1(rPx)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
  }

  /** Ellipse au sol (cercle dans le plan z) en polyline. */
  groundCircle(cx: number, cy: number, r: number, z: number, from = 0, to = 1, segments = 96) {
    const pts: V3[] = [];
    const n = Math.max(2, Math.ceil(segments * Math.abs(to - from)));
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      const a = -Math.PI / 2 + t * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r, z]);
    }
    return pts;
  }

  /**
   * Matrice SVG pour écrire du texte à plat sur une face verticale.
   * origin = coin bas-gauche, along = direction horizontale (unitaire), 1 unité locale = 1 m.
   */
  faceMatrix(origin: V3, along: V3) {
    const O = this.p(origin[0], origin[1], origin[2]);
    const U = this.p(origin[0] + along[0], origin[1] + along[1], origin[2] + along[2]);
    const Vt = this.p(origin[0], origin[1], origin[2] - 1);
    return `matrix(${[U.x - O.x, U.y - O.y, Vt.x - O.x, Vt.y - O.y, O.x, O.y].map((n) => n.toFixed(3)).join(' ')})`;
  }

  toSVG(width: number, height: number, defs: string, layerAttrs: Partial<Record<number, string>> = {}) {
    const sorted = [...this.units].sort((a, b) => a.layer - b.layer || b.key - a.key || a.seq - b.seq);
    let out = '';
    let current = -1;
    for (const u of sorted) {
      if (u.layer !== current) {
        if (current !== -1) out += '</g>';
        current = u.layer;
        out += `<g data-layer="${current}" ${layerAttrs[current] ?? ''}>`;
      }
      out += u.svg;
    }
    if (current !== -1) out += '</g>';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${out}</svg>`;
  }
}

/** Enveloppe convexe (monotone chain) de points écran. */
export function hull(points: P2[]): P2[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (pts.length < 3) return pts;
  const cross = (o: P2, a: P2, b: P2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: P2[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: P2[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

/** Pseudo-aléatoire déterministe (hash entier → [0,1)). */
export function hash01(n: number) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
