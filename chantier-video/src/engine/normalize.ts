import type {
  Audio, Brand, Building, CompletedWork, Issue, IssueLevel, NextStep, Photo, Project,
  ProjectInput, StepStatus, WorkCategory, WorkStatus,
} from '../types';
import { palette, fonts } from '../styles/theme';

const str = (v: unknown, max = 140): string | null => {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).replace(/\s+/g, ' ').trim();
  if (!s) return null;
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
};

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v.replace(',', '.').replace('%', '')) : Number(v);
  return typeof v === 'boolean' || v === null || v === undefined || v === '' || !Number.isFinite(n) ? null : n;
};

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pct = (v: unknown): number | null => {
  const n = num(v);
  return n === null ? null : clamp(Math.round(n * 10) / 10, 0, 100);
};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const color = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v.trim()) ? v.trim() : fallback);

const CATEGORY_ALIASES: Record<string, WorkCategory> = {
  structure: 'structure', 'gros-oeuvre': 'structure', 'gros oeuvre': 'structure', 'gros œuvre': 'structure',
  facade: 'facade', façade: 'facade', enveloppe: 'facade',
  plumbing: 'plumbing', plomberie: 'plumbing', cvc: 'plumbing',
  electricity: 'electricity', electrical: 'electricity', electricite: 'electricity', électricité: 'electricity',
  partitions: 'partitions', partition: 'partitions', cloisons: 'partitions', cloison: 'partitions',
  finishing: 'finishing', finishes: 'finishing', finitions: 'finishing', finition: 'finishing',
};

export const normalizeCategory = (v: unknown): WorkCategory | null => {
  if (typeof v !== 'string') return null;
  return CATEGORY_ALIASES[v.trim().toLowerCase()] ?? null;
};

const workStatus = (v: unknown, progress: number | null): WorkStatus => {
  const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (['completed', 'done', 'terminé', 'termine', 'terminée'].includes(s)) return 'completed';
  if (['planned', 'prévu', 'prevu', 'à venir'].includes(s)) return 'planned';
  if (s) return 'in-progress';
  return progress === 100 ? 'completed' : 'in-progress';
};

const stepStatus = (v: unknown): StepStatus => {
  const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (['done', 'completed', 'terminé', 'termine'].includes(s)) return 'done';
  if (['next', 'active', 'current', 'in-progress', 'en cours', 'prochain'].includes(s)) return 'next';
  return 'planned';
};

const issueLevel = (status: unknown, severity: unknown): IssueLevel => {
  const s = typeof status === 'string' ? status.trim().toLowerCase() : '';
  const sev = typeof severity === 'string' ? severity.trim().toLowerCase() : '';
  if (['resolved', 'résolu', 'resolu', 'closed', 'done'].includes(s)) return 'resolved';
  if (['attention', 'blocked', 'bloqué', 'critical', 'critique'].includes(s)) return 'attention';
  if (['high', 'critical', 'haute', 'élevée', 'critique'].includes(sev)) return 'attention';
  return 'in-progress';
};

const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/**
 * Transforme un JSON utilisateur (potentiellement incomplet) en projet sûr à afficher.
 * Aucune valeur n'est inventée : une donnée absente devient `null` et l'interface
 * affiche alors un état neutre (« — », « non renseigné »).
 */
export function normalizeProject(raw: ProjectInput | null | undefined): Project {
  const r: ProjectInput = raw && typeof raw === 'object' ? raw : {};
  const overall = pct(r.overallProgress);

  const completedWorks: CompletedWork[] = arr<any>(r.completedWorks)
    .map((w) => {
      const progress = pct(w?.progress);
      return {
        label: str(w?.label, 90) ?? '',
        category: normalizeCategory(w?.category),
        status: workStatus(w?.status, progress),
        progress,
        building: str(w?.building, 40),
      };
    })
    .filter((w) => w.label);

  const nextSteps: NextStep[] = arr<any>(r.nextSteps)
    .map((s) => ({ label: str(s?.label, 60) ?? '', date: str(s?.date, 40), status: stepStatus(s?.status) }))
    .filter((s) => s.label);

  const issues: Issue[] = arr<any>(r.issues)
    .map((i) => ({
      label: str(i?.label, 70) ?? '',
      level: issueLevel(i?.status, i?.severity),
      description: str(i?.description, 110),
    }))
    .filter((i) => i.label);

  const photos: Photo[] = arr<any>(r.photos)
    .map((p) => ({ src: str(p?.src, 400) ?? '', label: str(p?.label, 60), date: str(p?.date, 40), zone: str(p?.zone, 40) }))
    .filter((p) => p.src);

  const rawBuildings = arr<any>(r.buildings).slice(0, 4);
  const defaultFloors = clamp(Math.round(num(r.floors) ?? 6), 2, 12);
  const fallbackProgress = (overall ?? 0) / 100;
  const buildings: Building[] = rawBuildings.length
    ? rawBuildings.map((b) => ({
        name: str(b?.name, 30),
        floors: clamp(Math.round(num(b?.floors) ?? defaultFloors), 2, 12),
        progress: (pct(b?.progress) ?? overall ?? 0) / 100,
      }))
    : [{ name: null, floors: defaultFloors, progress: fallbackProgress }];

  const b = (r.brand ?? {}) as Record<string, unknown>;
  const brand: Brand = {
    logo: str(b.logo, 400),
    primaryColor: color(b.primaryColor, palette.construction),
    accentColor: color(b.accentColor, palette.safety),
    fontFamily: (str(b.fontFamily, 60)?.replace(/[;{}<>"]/g, '') ?? '').length
      ? `"${str(b.fontFamily, 60)!.replace(/[;{}<>"]/g, '')}", ${fonts.fallback}`
      : fonts.fallback,
  };

  const a = (r.audio ?? {}) as Record<string, unknown>;
  const audio: Audio = {
    music: str(a.music, 400),
    whoosh: str(a.whoosh, 400),
    click: str(a.click, 400),
    alert: str(a.alert, 400),
    voiceover: str(a.voiceover, 400),
    musicVolume: clamp(num(a.musicVolume) ?? 0.35, 0, 1),
  };

  const days = num(r.daysElapsed);

  return {
    projectName: str(r.projectName, 60),
    clientName: str(r.clientName, 60),
    week: str(r.week, 30),
    reportDate: str(r.reportDate, 40),
    overallProgress: overall,
    estimatedDelivery: str(r.estimatedDelivery, 40),
    nextUpdate: str(r.nextUpdate, 40),
    location: str(r.location, 60),
    daysElapsed: days === null || days < 0 ? null : Math.round(days),
    buildings,
    completedWorks,
    nextSteps,
    issues,
    photos,
    brand,
    audio,
  };
}

/** Échappement pour les chaînes injectées dans du SVG/HTML généré en texte. */
export const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Formatage « 68 % » à la française (espace insécable fine). */
export const formatPercent = (v: number) => `${Math.round(v)} %`;
