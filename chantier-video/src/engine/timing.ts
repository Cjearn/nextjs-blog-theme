import type { Project } from '../types';

export const FPS = 30;
export const DURATION_S = 45;

/** Découpage officiel de la vidéo (secondes). Partagé par Remotion et HyperFrames. */
export const SCENES = [
  { id: 'intro', start: 0, duration: 5, title: 'Introduction' },
  { id: 'project-overview', start: 5, duration: 7, title: 'Vue globale du projet' },
  { id: 'completed-works', start: 12, duration: 10, title: 'Travaux réalisés' },
  { id: 'site-photos', start: 22, duration: 7, title: 'Photos du chantier' },
  { id: 'issues', start: 29, duration: 6, title: 'Problèmes et risques' },
  { id: 'next-steps', start: 35, duration: 6, title: 'Prochaines étapes' },
  { id: 'outro', start: 41, duration: 4, title: 'Conclusion' },
] as const;

export type SceneId = (typeof SCENES)[number]['id'];
export const scene = (id: SceneId) => SCENES.find((s) => s.id === id)!;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** 0→1 entre a et b (secondes), lissé. */
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
/** Fenêtre 0→1→0 : entrée [a, a+fi], sortie [b-fo, b]. */
export const windowed = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) =>
  Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));

export const MAX_VISIBLE_WORKS = 3;

export interface WorkSlot {
  index: number;
  page: number;
  /** apparition de la ligne (s, temps absolu) */
  enter: number;
  /** moment de la validation / highlight */
  focus: number;
  /** fin du highlight */
  focusEnd: number;
  /** sortie de la page */
  exit: number;
}

/**
 * Planning de la scène « Travaux réalisés » : 3 éléments maximum à l'écran.
 * Au-delà, les éléments sont présentés par pages successives.
 */
export function workSchedule(project: Project): WorkSlot[] {
  const s = scene('completed-works');
  const works = project.completedWorks;
  if (!works.length) return [];
  const pages = Math.ceil(works.length / MAX_VISIBLE_WORKS);
  const t0 = s.start + 0.9;
  const t1 = s.start + s.duration - 0.5;
  const pageLen = (t1 - t0) / pages;
  return works.map((_, i) => {
    const page = Math.floor(i / MAX_VISIBLE_WORKS);
    const inPage = i % MAX_VISIBLE_WORKS;
    const count = Math.min(MAX_VISIBLE_WORKS, works.length - page * MAX_VISIBLE_WORKS);
    const pStart = t0 + page * pageLen;
    const step = (pageLen - 0.8) / count;
    const enter = pStart + inPage * step;
    return {
      index: i,
      page,
      enter,
      focus: enter + 0.35,
      focusEnd: enter + step,
      exit: page === pages - 1 ? s.start + s.duration : pStart + pageLen,
    };
  });
}

export const MAX_VISIBLE_PHOTOS = 3;
export interface PhotoSlot { index: number; page: number; enter: number; exit: number; slot: number; count: number }

export function photoSchedule(project: Project): PhotoSlot[] {
  const s = scene('site-photos');
  const photos = project.photos;
  if (!photos.length) return [];
  const pages = Math.ceil(photos.length / MAX_VISIBLE_PHOTOS);
  const t0 = s.start + 0.5;
  const pageLen = (s.duration - 0.7) / pages;
  return photos.map((_, i) => {
    const page = Math.floor(i / MAX_VISIBLE_PHOTOS);
    const slot = i % MAX_VISIBLE_PHOTOS;
    const count = Math.min(MAX_VISIBLE_PHOTOS, photos.length - page * MAX_VISIBLE_PHOTOS);
    const enter = t0 + page * pageLen + slot * 0.45;
    return { index: i, page, slot, count, enter, exit: page === pages - 1 ? s.start + s.duration : t0 + (page + 1) * pageLen };
  });
}

export const MAX_VISIBLE_ISSUES = 4;
export function issueSchedule(project: Project) {
  const s = scene('issues');
  return project.issues.slice(0, MAX_VISIBLE_ISSUES).map((_, i) => ({ index: i, enter: s.start + 0.7 + i * 0.55 }));
}

export const MAX_STEPS = 5;
export function stepSchedule(project: Project) {
  const s = scene('next-steps');
  const steps = project.nextSteps.slice(0, MAX_STEPS);
  const span = Math.min(0.7, 3.2 / Math.max(1, steps.length));
  return steps.map((_, i) => ({ index: i, enter: s.start + 1.0 + i * span }));
}

/** Index de l'étape « active » (status next, sinon la première non terminée). */
export function activeStepIndex(project: Project) {
  const steps = project.nextSteps.slice(0, MAX_STEPS);
  const n = steps.findIndex((s) => s.status === 'next');
  if (n >= 0) return n;
  return steps.findIndex((s) => s.status !== 'done');
}

/** Repères son : instants (s) où placer whoosh / clic / alerte. */
export function audioCues(project: Project) {
  const whoosh = SCENES.slice(1).map((s) => s.start - 0.15);
  const click = workSchedule(project).map((w) => w.focus + 0.25);
  const alert = project.issues
    .slice(0, MAX_VISIBLE_ISSUES)
    .map((iss, i) => ({ iss, t: issueSchedule(project)[i].enter }))
    .filter((x) => x.iss.level === 'attention')
    .map((x) => x.t);
  return { whoosh, click, alert };
}
