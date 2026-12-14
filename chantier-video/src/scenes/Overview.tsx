import React from 'react';
import type { Project } from '../types';
import type { Layout, Rect } from '../engine/layout';
import { palette } from '../styles/theme';
import { scene } from '../engine/timing';
import { OVERVIEW_TIMES } from '../engine/site';
import { Eyebrow, Icon, cardStyle, clampLines, fadeOut, fadeUp } from '../components/ui';
import { ProgressBar, ProgressCounter } from '../components/ProgressCounter';

const Card: React.FC<{ r: Rect; t: number; start: number; end: number; children: React.ReactNode }> = ({ r, t, start, end, children }) => {
  const a = fadeUp(t, start, 0.6, 28);
  return (
    <div style={{ ...cardStyle, left: r.x, top: r.y, width: r.w, height: r.h, padding: '30px 34px', opacity: (a.opacity as number) * fadeOut(t, end - 0.45, 0.45), transform: a.transform }}>
      {children}
    </div>
  );
};

/** Scène 2 — trois indicateurs autour du bâtiment. */
export const Overview: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const s = scene('project-overview');
  const end = s.start + s.duration;
  const O = layout.overview;
  const p = project.overallProgress;
  return (
    <>
      <Card r={O.progress} t={t} start={OVERVIEW_TIMES.progress} end={end}>
        <Eyebrow>Progression globale</Eyebrow>
        <div style={{ marginTop: 26, display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <ProgressCounter t={t} start={OVERVIEW_TIMES.progress} duration={2.6} value={p} suffix="%" size={layout.orientation === 'portrait' ? 130 : 150} />
          <span style={{ fontSize: 40, fontWeight: 600, color: p === null ? palette.textGrey : palette.progress }}>{p === null ? 'Non renseignée' : 'terminé'}</span>
        </div>
        <div style={{ marginTop: 30 }}>
          <ProgressBar t={t} start={OVERVIEW_TIMES.progress} duration={2.6} value={p} height={12} />
        </div>
      </Card>
      <Card r={O.days} t={t} start={OVERVIEW_TIMES.days} end={end}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Icon name="clock" size={30} color={palette.textGrey} /><Eyebrow>Jours écoulés</Eyebrow></div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <ProgressCounter t={t} start={OVERVIEW_TIMES.days} duration={1.8} value={project.daysElapsed} size={84} />
          {project.daysElapsed !== null ? <span style={{ fontSize: 30, color: palette.textGrey }}>jours</span> : <span style={{ fontSize: 28, color: palette.textGrey }}>Non renseigné</span>}
        </div>
      </Card>
      <Card r={O.delivery} t={t} start={OVERVIEW_TIMES.delivery} end={end}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Icon name="flag" size={30} color={project.brand.accentColor} /><Eyebrow>Livraison estimée</Eyebrow></div>
        <div style={{ marginTop: 22, fontSize: project.estimatedDelivery ? 50 : 34, fontWeight: 700, letterSpacing: '-0.02em', color: project.estimatedDelivery ? palette.paper : palette.textGrey, ...clampLines(2) }}>
          {project.estimatedDelivery ?? 'Non renseignée'}
        </div>
      </Card>
    </>
  );
};
