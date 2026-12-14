import React from 'react';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette } from '../styles/theme';
import { clamp01, easeOut } from '../engine/timing';
import { Eyebrow, MaskReveal, clampLines, fadeOut, fadeUp } from '../components/ui';

const titleSize = (name: string, portrait: boolean) => {
  const n = name.length;
  const base = portrait ? 92 : 108;
  return n <= 16 ? base : n <= 24 ? Math.round(base * 0.84) : Math.round(base * 0.7);
};

/** Scène 1 — titre typographique sobre sur la vue aérienne. */
export const IntroTitle: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const L = layout.intro;
  const out = fadeOut(t, 4.45, 0.5);
  const center = L.align === 'center';
  const rule = easeOut(clamp01((t - 0.5) / 0.9));
  const meta = [project.week, project.reportDate].filter(Boolean) as string[];
  return (
    <div style={{ position: 'absolute', left: L.x, top: L.y, width: L.w, textAlign: center ? 'center' : 'left', opacity: out }}>
      <div style={{ ...fadeUp(t, 0.45, 0.6, 12) }}>
        <Eyebrow color={palette.safety} style={{ fontSize: 26 }}>Rapport d’avancement</Eyebrow>
      </div>
      <div style={{ height: 3, width: 140 * rule, background: palette.safety, margin: center ? '18px auto 22px' : '18px 0 22px', borderRadius: 2 }} />
      <MaskReveal t={t} start={1.1} dur={0.9}>
        <div style={{ fontSize: titleSize(project.projectName ?? '', layout.orientation === 'portrait'), fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.02, color: palette.paper, ...clampLines(2) }}>
          {project.projectName ?? 'Projet sans nom'}
        </div>
      </MaskReveal>
      {meta.length > 0 && (
        <MaskReveal t={t} start={1.75} dur={0.7}>
          <div style={{ fontSize: 40, fontWeight: 500, color: palette.paper, marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start' }}>
            {meta.map((m, i) => (
              <span key={i} style={{ color: i === 0 ? palette.paper : palette.textGrey, fontWeight: i === 0 ? 700 : 500 }}>
                {i > 0 && <span style={{ color: palette.safety, marginRight: 18 }}>·</span>}
                {m}
              </span>
            ))}
          </div>
        </MaskReveal>
      )}
      {project.location && (
        <div style={{ ...fadeUp(t, 2.1, 0.6, 10), fontSize: 30, color: palette.textGrey, marginTop: 10 }}>{project.location}</div>
      )}
      {project.clientName && (
        <div style={{ ...fadeUp(t, 2.4, 0.6, 10), fontSize: 26, color: palette.textGrey, marginTop: 26 }}>Maître d’ouvrage : <span style={{ color: palette.paper }}>{project.clientName}</span></div>
      )}
    </div>
  );
};
