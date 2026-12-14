import React from 'react';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette } from '../styles/theme';
import { SCENES, clamp01, windowed } from '../engine/timing';

/** Bandeau discret : projet · semaine + progression dans le rapport (7 segments). */
export const TopBar: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const a = windowed(t, 5.2, 41.2, 0.6, 0.5);
  if (a <= 0) return null;
  const label = [project.projectName, project.week].filter(Boolean).join('  ·  ');
  const portrait = layout.orientation === 'portrait';
  return (
    <div style={{ position: 'absolute', top: portrait ? 40 : 44, right: portrait ? undefined : 64, left: portrait ? 72 : undefined, opacity: a, display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ fontSize: 24, fontWeight: 600, color: palette.paper, letterSpacing: '0.02em', maxWidth: 560, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        {SCENES.slice(1, 6).map((s) => {
          const k = clamp01((t - s.start) / s.duration);
          return (
            <div key={s.id} style={{ width: 38, height: 5, borderRadius: 5, background: 'rgba(158,172,193,0.25)', overflow: 'hidden' }}>
              <div style={{ width: `${k * 100}%`, height: '100%', background: palette.safety }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
