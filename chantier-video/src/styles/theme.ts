/** Palette et typographie par défaut (surchargées par `brand` dans le JSON). */
export const palette = {
  night: '#0B1730',
  construction: '#1F4E79',
  concrete: '#D8D4CC',
  safety: '#F28C28',
  progress: '#44C486',
  alert: '#E85D5D',
  paper: '#F5F1E8',
  textGrey: '#9EACC1',
} as const;

/** Couleurs dérivées utilisées par la maquette 3D (toutes calculées depuis la palette). */
export const scenePalette = {
  background: '#0B1730',
  ground: '#102041',
  groundEdge: '#0D1A36',
  road: '#16284A',
  roadMark: '#2E4570',
  sidewalk: '#1A2E52',
  cityTop: '#24385E',
  cityAccent: '#2B4470',
  lot: '#C9C4BA',
  lotDark: '#B5AFA3',
  concrete: palette.concrete,
  slab: '#E4E0D8',
  glass: '#3F77A8',
  panel: palette.paper,
  steel: '#8E9BB0',
  crane: palette.safety,
  tree: '#1F3D52',
  plumbing: '#5C9BD1',
  electricity: '#E9B44C',
  partition: '#EDE8DE',
  finishing: '#CFE3F2',
  workerLegs: '#1B2B4B',
};

export const fonts = {
  fallback: '"Inter", "Helvetica Neue", Arial, "Liberation Sans", "DejaVu Sans", sans-serif',
};

export const statusColors = {
  resolved: palette.progress,
  'in-progress': palette.safety,
  attention: palette.alert,
} as const;

export const categoryLabels: Record<string, string> = {
  structure: 'Structure',
  facade: 'Façade',
  plumbing: 'Plomberie',
  electricity: 'Électricité',
  partitions: 'Cloisons',
  finishing: 'Finitions',
};

/** Typographie : tailles minimales pensées pour une lecture sur mobile. */
export const type = {
  hero: 112,
  title: 64,
  h2: 44,
  body: 32,
  small: 24,
  micro: 20,
};
