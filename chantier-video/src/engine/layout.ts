/**
 * Mise en page partagée (positions des cartes, panneaux, timeline) et
 * trajectoire caméra, pour le 16:9 et le 9:16. Toutes les valeurs sont en
 * pixels du canevas de référence (1920×1080 ou 1080×1920).
 */
import type { Orientation } from '../types';

export interface Rect { x: number; y: number; w: number; h: number }

export interface CamKey {
  t: number;
  az: number;
  el: number;
  /** px / m */
  scale: number;
  target: [number, number, number];
  /** position écran de la cible, en fraction du canevas */
  fx: number;
  fy: number;
}

export interface Layout {
  orientation: Orientation;
  W: number;
  H: number;
  safe: number;
  camera: CamKey[];
  intro: { x: number; y: number; w: number; align: 'left' | 'center' };
  overview: { progress: Rect; days: Rect; delivery: Rect };
  works: { header: Rect; list: Rect; rowH: number };
  photos: { header: Rect; area: Rect };
  issues: { header: Rect; list: Rect; rowH: number };
  steps: { header: Rect; line: Rect; vertical: boolean };
  outro: { y: number };
}

const landscape: Layout = {
  orientation: 'landscape',
  W: 1920,
  H: 1080,
  safe: 96,
  camera: [
    { t: 0.0, az: 18, el: 44, scale: 1.55, target: [0, 0, 0], fx: 0.5, fy: 0.52 },
    { t: 4.7, az: 36, el: 33, scale: 9.6, target: [-3, 2, 7], fx: 0.64, fy: 0.6 },
    { t: 5.6, az: 40, el: 32, scale: 10.2, target: [-3, 2, 8], fx: 0.5, fy: 0.6 },
    { t: 11.7, az: 74, el: 32, scale: 10.8, target: [-3, 2, 8], fx: 0.5, fy: 0.6 },
    { t: 12.8, az: 66, el: 31, scale: 13.2, target: [-3, 2, 8], fx: 0.3, fy: 0.62 },
    { t: 21.6, az: 54, el: 31, scale: 13.6, target: [-3, 2, 8], fx: 0.3, fy: 0.62 },
    { t: 22.7, az: 48, el: 40, scale: 8.2, target: [-3, 2, 4], fx: 0.5, fy: 0.8 },
    { t: 28.6, az: 42, el: 40, scale: 8.6, target: [-3, 2, 4], fx: 0.5, fy: 0.8 },
    { t: 29.7, az: 38, el: 34, scale: 9.4, target: [-2, 0, 4], fx: 0.33, fy: 0.6 },
    { t: 34.7, az: 33, el: 34, scale: 9.8, target: [-2, 0, 4], fx: 0.33, fy: 0.6 },
    { t: 35.8, az: 30, el: 28, scale: 15.5, target: [-3, 2, 16], fx: 0.5, fy: 0.44 },
    { t: 40.7, az: 24, el: 28, scale: 16.5, target: [-3, 2, 17], fx: 0.5, fy: 0.44 },
    { t: 42.3, az: 42, el: 36, scale: 7.4, target: [-1, 0, 4], fx: 0.5, fy: 0.6 },
    { t: 45.0, az: 47, el: 38, scale: 6.6, target: [-1, 0, 4], fx: 0.5, fy: 0.5 },
  ],
  intro: { x: 128, y: 300, w: 760, align: 'left' },
  overview: {
    progress: { x: 110, y: 330, w: 470, h: 380 },
    days: { x: 1330, y: 250, w: 480, h: 200 },
    delivery: { x: 1330, y: 560, w: 480, h: 200 },
  },
  works: { header: { x: 1040, y: 150, w: 780, h: 90 }, list: { x: 1040, y: 290, w: 780, h: 560 }, rowH: 176 },
  photos: { header: { x: 110, y: 72, w: 900, h: 70 }, area: { x: 110, y: 170, w: 1700, h: 520 } },
  issues: { header: { x: 1060, y: 160, w: 760, h: 90 }, list: { x: 1060, y: 290, w: 760, h: 620 }, rowH: 150 },
  steps: { header: { x: 128, y: 96, w: 900, h: 90 }, line: { x: 200, y: 850, w: 1520, h: 150 }, vertical: false },
  outro: { y: 0 },
};

const portrait: Layout = {
  orientation: 'portrait',
  W: 1080,
  H: 1920,
  safe: 72,
  camera: [
    { t: 0.0, az: 18, el: 44, scale: 1.25, target: [0, 0, 0], fx: 0.5, fy: 0.36 },
    { t: 4.7, az: 36, el: 33, scale: 9, target: [-3, 2, 7], fx: 0.5, fy: 0.34 },
    { t: 5.6, az: 40, el: 32, scale: 8.4, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
    { t: 11.7, az: 74, el: 32, scale: 8.8, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
    { t: 12.8, az: 66, el: 31, scale: 10, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
    { t: 21.6, az: 54, el: 31, scale: 10.4, target: [-3, 2, 8], fx: 0.5, fy: 0.32 },
    { t: 22.7, az: 48, el: 40, scale: 5.4, target: [-3, 2, 4], fx: 0.5, fy: 0.86 },
    { t: 28.6, az: 42, el: 40, scale: 5.8, target: [-3, 2, 4], fx: 0.5, fy: 0.86 },
    { t: 29.7, az: 38, el: 34, scale: 7.4, target: [-2, 0, 4], fx: 0.5, fy: 0.32 },
    { t: 34.7, az: 33, el: 34, scale: 7.8, target: [-2, 0, 4], fx: 0.5, fy: 0.32 },
    { t: 35.8, az: 30, el: 28, scale: 11.5, target: [-3, 2, 16], fx: 0.5, fy: 0.3 },
    { t: 40.7, az: 24, el: 28, scale: 12.5, target: [-3, 2, 17], fx: 0.5, fy: 0.3 },
    { t: 42.3, az: 42, el: 36, scale: 5.4, target: [-1, 0, 4], fx: 0.5, fy: 0.4 },
    { t: 45.0, az: 47, el: 38, scale: 4.8, target: [-1, 0, 4], fx: 0.5, fy: 0.34 },
  ],
  intro: { x: 72, y: 1180, w: 936, align: 'center' },
  overview: {
    progress: { x: 72, y: 1060, w: 936, h: 360 },
    days: { x: 72, y: 1460, w: 448, h: 230 },
    delivery: { x: 560, y: 1460, w: 448, h: 230 },
  },
  works: { header: { x: 72, y: 1080, w: 936, h: 90 }, list: { x: 72, y: 1200, w: 936, h: 600 }, rowH: 186 },
  photos: { header: { x: 72, y: 96, w: 936, h: 70 }, area: { x: 90, y: 200, w: 900, h: 1240 } },
  issues: { header: { x: 72, y: 1080, w: 936, h: 90 }, list: { x: 72, y: 1200, w: 936, h: 640 }, rowH: 156 },
  steps: { header: { x: 72, y: 1050, w: 936, h: 90 }, line: { x: 150, y: 1190, w: 830, h: 620 }, vertical: true },
  outro: { y: 0 },
};

export const getLayout = (o: Orientation): Layout => (o === 'portrait' ? portrait : landscape);

/** Cadres photo (ratio 4:3) pour `count` photos simultanées. */
export function photoRects(layout: Layout, count: number): Rect[] {
  const a = layout.photos.area;
  const n = Math.max(1, Math.min(3, count));
  const ratio = 3 / 4;
  if (layout.orientation === 'landscape') {
    const gap = 56;
    const w = Math.min(640, (a.w - gap * (n - 1)) / n);
    const h = w * ratio;
    const total = n * w + (n - 1) * gap;
    const x0 = a.x + (a.w - total) / 2;
    return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gap), y: a.y + (n === 1 ? 10 : 30) + (i % 2) * 24, w, h }));
  }
  const gap = 40;
  const cap = 110;
  const h = Math.min(560, (a.h - gap * (n - 1)) / n - cap);
  const w = Math.min(a.w, h / ratio);
  return Array.from({ length: n }, (_, i) => ({ x: a.x + (a.w - w) / 2 + (i % 2 ? 24 : -24) * (n > 1 ? 1 : 0), y: a.y + i * (h + cap + gap), w, h }));
}
