import React, { useMemo } from 'react';
import type { Project } from '../types';
import { renderSite } from '../engine/site';
import type { Layout } from '../engine/layout';

/**
 * Maquette 3D isométrique du chantier. Le SVG est recalculé à chaque image
 * à partir du temps : aucune horloge système, aucun état interne.
 */
export const IsometricSite: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const svg = useMemo(() => renderSite(project, t, layout), [project, t, layout]);
  return <div style={{ position: 'absolute', inset: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />;
};
