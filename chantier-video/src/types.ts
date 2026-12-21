/**
 * Types du générateur.
 *
 * `ProjectInput` décrit le JSON tel qu'il est écrit par l'utilisateur
 * (tous les champs sont optionnels : un JSON incomplet doit quand même rendre).
 * `Project` est la version normalisée (valeurs bornées, listes toujours présentes)
 * produite par `normalizeProject()` dans `src/engine/normalize.ts`.
 */

export type WorkCategory =
  | 'structure'
  | 'facade'
  | 'plumbing'
  | 'electricity'
  | 'partitions'
  | 'finishing';

export type WorkStatus = 'completed' | 'in-progress' | 'planned';
export type StepStatus = 'done' | 'next' | 'planned';
export type IssueLevel = 'resolved' | 'in-progress' | 'attention';

export interface CompletedWorkInput {
  label?: string;
  category?: string;
  status?: string;
  progress?: number;
  /** Nom du bâtiment concerné (projets multi-bâtiments). Absent = tous. */
  building?: string;
}

export interface NextStepInput {
  label?: string;
  date?: string;
  status?: string;
}

export interface IssueInput {
  label?: string;
  status?: string;
  severity?: string;
  description?: string;
}

export interface PhotoInput {
  src?: string;
  label?: string;
  date?: string;
  zone?: string;
}

export interface BuildingInput {
  name?: string;
  floors?: number;
  progress?: number;
}

export interface AudioInput {
  music?: string;
  whoosh?: string;
  click?: string;
  alert?: string;
  voiceover?: string;
  musicVolume?: number;
}

export interface BrandInput {
  logo?: string;
  primaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
}

export interface ProjectInput {
  projectName?: string;
  clientName?: string;
  week?: string;
  reportDate?: string;
  overallProgress?: number;
  estimatedDelivery?: string;
  nextUpdate?: string;
  location?: string;
  currency?: string;
  /** Nombre de jours écoulés depuis le démarrage du chantier (optionnel). */
  daysElapsed?: number;
  /** Nombre d'étages par défaut du bâtiment unique (optionnel, visuel). */
  floors?: number;
  buildings?: BuildingInput[];
  completedWorks?: CompletedWorkInput[];
  nextSteps?: NextStepInput[];
  issues?: IssueInput[];
  photos?: PhotoInput[];
  brand?: BrandInput;
  audio?: AudioInput;
}

export interface CompletedWork {
  label: string;
  category: WorkCategory | null;
  status: WorkStatus;
  progress: number | null;
  building: string | null;
}

export interface NextStep {
  label: string;
  date: string | null;
  status: StepStatus;
}

export interface Issue {
  label: string;
  level: IssueLevel;
  description: string | null;
}

export interface Photo {
  src: string;
  label: string | null;
  date: string | null;
  zone: string | null;
}

export interface Building {
  name: string | null;
  floors: number;
  /** 0..1 – sert uniquement à la représentation visuelle du bâtiment. */
  progress: number;
}

export interface Brand {
  logo: string | null;
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
}

export interface Audio {
  music: string | null;
  whoosh: string | null;
  click: string | null;
  alert: string | null;
  voiceover: string | null;
  musicVolume: number;
}

export interface Project {
  projectName: string | null;
  clientName: string | null;
  week: string | null;
  reportDate: string | null;
  /** 0..100 ou null si absent. */
  overallProgress: number | null;
  estimatedDelivery: string | null;
  nextUpdate: string | null;
  location: string | null;
  daysElapsed: number | null;
  buildings: Building[];
  completedWorks: CompletedWork[];
  nextSteps: NextStep[];
  issues: Issue[];
  photos: Photo[];
  brand: Brand;
  audio: Audio;
}

export type Orientation = 'landscape' | 'portrait';

export interface ProjectProgressProps {
  data: ProjectInput;
  /** Préfixe pour les chemins relatifs (photos, logo). Défaut : dossier public/. */
  assetBase?: string;
  [key: string]: unknown;
}
