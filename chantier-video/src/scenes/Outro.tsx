import React from 'react';
import { Img } from 'remotion';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette } from '../styles/theme';
import { clamp01, easeInOut, easeOut, ramp } from '../engine/timing';
import { Eyebrow, MaskReveal, clampLines, fadeOut, fadeUp } from '../components/ui';

/** Scène 7 — conclusion : prochaine mise à jour, puis carton final avec logo. */
export const Outro: React.FC<{ project: Project; t: number; layout: Layout; resolve: (s: string) => string }> = ({ project, t, layout, resolve }) => {
  const portrait = layout.orientation === 'portrait';
  const endCard = 42.6;
  const nuOut = fadeOut(t, 42.3, 0.4);
  const logoK = easeOut(clamp01((t - endCard - 0.1) / 0.8));
  const sweep = easeInOut(clamp01((t - endCard - 0.6) / 1.1));
  const legend = ramp(t, 41.6, 42.2) * nuOut;
  return (
    <>
      {project.nextUpdate && t < endCard && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: portrait ? 1300 : 120, textAlign: 'center', opacity: nuOut, textShadow: '0 4px 30px rgba(11,23,48,0.9)' }}>
          <div style={fadeUp(t, 41.3, 0.6, 18)}>
            <Eyebrow color={palette.textGrey}>Prochaine mise à jour</Eyebrow>
          </div>
          <MaskReveal t={t} start={41.5} dur={0.7}>
            <div style={{ fontSize: 64, fontWeight: 700, color: palette.paper, marginTop: 10 }}>{project.nextUpdate}</div>
          </MaskReveal>
        </div>
      )}
      {t < endCard && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: portrait ? 260 : 64, display: 'flex', justifyContent: 'center', gap: 44, opacity: legend, fontSize: 28, color: palette.paper }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><i style={{ width: 18, height: 18, borderRadius: 4, background: palette.progress, display: 'inline-block' }} />Terminé cette semaine</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><i style={{ width: 18, height: 18, borderRadius: 4, background: palette.safety, display: 'inline-block' }} />En cours</span>
        </div>
      )}
      {t >= endCard - 0.2 && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(11,23,48,0.55), rgba(11,23,48,0.92))', opacity: ramp(t, endCard - 0.2, endCard + 0.4) }} />
          {project.brand.logo && (
            <div style={{ position: 'relative', marginBottom: 36, opacity: logoK, transform: `scale(${(0.86 + 0.14 * logoK).toFixed(3)})` }}>
              <Img src={resolve(project.brand.logo)} style={{ height: portrait ? 120 : 110, maxWidth: portrait ? 700 : 560, objectFit: 'contain' }} />
            </div>
          )}
          <div style={{ position: 'relative', width: portrait ? 900 : 1400 }}>
            <MaskReveal t={t} start={endCard + 0.25} dur={0.8}>
              <div style={{ fontSize: portrait ? 76 : 88, fontWeight: 800, letterSpacing: '-0.03em', color: palette.paper, ...clampLines(2) }}>{project.projectName ?? 'Projet sans nom'}</div>
            </MaskReveal>
            <div style={{ ...fadeUp(t, endCard + 0.6, 0.6, 12), fontSize: 34, color: palette.textGrey, marginTop: 12 }}>Rapport d’avancement hebdomadaire</div>
            <div style={{ position: 'relative', height: 3, margin: '38px auto 0', width: portrait ? 640 : 760, background: 'rgba(158,172,193,0.15)', overflow: 'hidden', borderRadius: 3 }}>
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(-30 + 130 * sweep).toFixed(2)}%`, width: '30%', background: `linear-gradient(90deg, transparent, ${project.brand.accentColor}, #FFE3B0, transparent)`, boxShadow: `0 0 24px ${project.brand.accentColor}` }} />
            </div>
            {(project.clientName || project.week) && (
              <div style={{ ...fadeUp(t, endCard + 0.9, 0.6, 10), fontSize: 26, color: palette.textGrey, marginTop: 26 }}>{[project.clientName, project.week, project.reportDate].filter(Boolean).join('  ·  ')}</div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
