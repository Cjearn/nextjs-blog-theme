import type { Project } from '../types';
import { scene, workSchedule, MAX_STEPS, activeStepIndex } from './timing';

export interface Cue { start: number; end: number; text: string }

const LEVEL = { resolved: 'résolu', 'in-progress': 'en cours', attention: 'attention' } as const;

/** Sous-titres construits uniquement à partir des données du JSON. */
export function buildSubtitles(p: Project): Cue[] {
  const cues: Cue[] = [];
  const name = p.projectName ?? 'Projet';
  cues.push({ start: 0.5, end: 4.7, text: `Rapport d’avancement — ${name}${p.week ? `, ${p.week}` : ''}` });

  const ov = scene('project-overview');
  const parts: string[] = [];
  if (p.overallProgress !== null) parts.push(`Avancement global : ${String(p.overallProgress).replace('.', ',')} %`);
  if (p.daysElapsed !== null) parts.push(`${p.daysElapsed} jours écoulés`);
  if (p.estimatedDelivery) parts.push(`Livraison estimée : ${p.estimatedDelivery}`);
  const span = (ov.duration - 0.8) / Math.max(1, parts.length);
  parts.forEach((text, i) => cues.push({ start: ov.start + 0.5 + i * span, end: ov.start + 0.5 + (i + 1) * span - 0.05, text }));

  const ws = workSchedule(p);
  p.completedWorks.forEach((w, i) => {
    const s = ws[i];
    const pct = w.progress !== null ? ` (${Math.round(w.progress)} %)` : '';
    cues.push({ start: s.enter, end: Math.min(s.focusEnd, s.exit) - 0.05, text: `${w.label}${pct}` });
  });
  if (!p.completedWorks.length) {
    const s = scene('completed-works');
    cues.push({ start: s.start + 0.8, end: s.start + s.duration - 0.3, text: 'Aucun travail renseigné pour cette période' });
  }

  const ph = scene('site-photos');
  const labels = p.photos.map((x) => x.label).filter(Boolean) as string[];
  cues.push({ start: ph.start + 0.5, end: ph.start + ph.duration - 0.3, text: p.photos.length ? `Photos du chantier${labels.length ? ' : ' + labels.join(', ') : ''}` : 'Photos du chantier à ajouter' });

  const is = scene('issues');
  if (!p.issues.length) cues.push({ start: is.start + 0.7, end: is.start + is.duration - 0.3, text: 'Aucun blocage critique signalé' });
  else {
    const n = Math.min(p.issues.length, 4);
    const span = (is.duration - 1) / n;
    p.issues.slice(0, n).forEach((iss, i) => {
      cues.push({ start: is.start + 0.7 + i * span, end: is.start + 0.7 + (i + 1) * span - 0.05, text: `${iss.label} — ${LEVEL[iss.level]}${iss.description ? ` : ${iss.description}` : ''}` });
    });
  }

  const ns = scene('next-steps');
  const steps = p.nextSteps.slice(0, MAX_STEPS);
  if (steps.length) {
    const a = Math.max(0, activeStepIndex(p));
    const act = steps[a];
    cues.push({ start: ns.start + 1, end: ns.start + 3.4, text: `Prochaine étape : ${act.label}${act.date ? ` — ${act.date}` : ''}` });
    const rest = steps.filter((_, i) => i !== a).map((s) => `${s.label}${s.date ? ` (${s.date})` : ''}`);
    if (rest.length) cues.push({ start: ns.start + 3.45, end: ns.start + ns.duration - 0.2, text: `Ensuite : ${rest.join(', ')}` });
  } else cues.push({ start: ns.start + 1, end: ns.start + ns.duration - 0.2, text: 'Aucune étape planifiée renseignée' });

  if (p.nextUpdate) cues.push({ start: 41.4, end: 42.5, text: `Prochaine mise à jour : ${p.nextUpdate}` });
  cues.push({ start: 42.7, end: 45, text: `${name} — Rapport d’avancement hebdomadaire` });
  return cues;
}

const ts = (s: number) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p2 = (n: number) => String(n).padStart(2, '0');
  return `${p2(h)}:${p2(m)}:${p2(sec)},${String(r).padStart(3, '0')}`;
};

export const toSRT = (cues: Cue[]) => cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n');
