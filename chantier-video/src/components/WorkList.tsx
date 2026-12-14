import React from 'react';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette, categoryLabels } from '../styles/theme';
import { scene, workSchedule, clamp01, MAX_VISIBLE_WORKS } from '../engine/timing';
import { AnimatedCheck, Icon, SceneHeader, cardStyle, clampLines, fadeUp, fadeOut } from './ui';
import { ProgressBar } from './ProgressCounter';

/** Scène 3 — travaux réalisés : 3 lignes maximum à l'écran, par pages. */
export const WorkList: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const s = scene('completed-works');
  const end = s.start + s.duration;
  const L = layout.works;
  const sched = workSchedule(project);
  const accent = project.brand.accentColor;

  return (
    <>
      <SceneHeader t={t} start={s.start + 0.1} eyebrow={project.week ? `Travaux réalisés · ${project.week}` : 'Travaux réalisés'} title="Cette semaine sur le chantier" x={L.header.x} y={L.header.y} w={L.header.w} exit={end - 0.4} />
      {project.completedWorks.length === 0 && (
        <div style={{ ...cardStyle, left: L.list.x, top: L.list.y, width: L.list.w, padding: 36, ...fadeUp(t, s.start + 0.8), opacity: (fadeUp(t, s.start + 0.8).opacity as number) * fadeOut(t, end - 0.4) }}>
          <div style={{ fontSize: 34, color: palette.textGrey }}>Aucun travail renseigné pour cette période</div>
        </div>
      )}
      {project.completedWorks.map((w, i) => {
        const sl = sched[i];
        if (t < sl.enter - 0.05 || t > sl.exit + 0.05) return null;
        const row = i % MAX_VISIBLE_WORKS;
        const focus = clamp01((t - sl.focus) / 0.35) * (1 - clamp01((t - sl.focusEnd) / 0.4));
        const appear = fadeUp(t, sl.enter, 0.55, 30);
        const out = fadeOut(t, sl.exit - 0.4, 0.4);
        const done = w.status === 'completed';
        const color = done ? palette.progress : palette.safety;
        const statusLabel = done ? 'Terminé' : w.status === 'planned' ? 'Prévu' : 'En cours';
        return (
          <div
            key={i}
            style={{
              ...cardStyle,
              left: L.list.x,
              top: L.list.y + row * L.rowH,
              width: L.list.w,
              height: L.rowH - 22,
              padding: '22px 30px',
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              opacity: (appear.opacity as number) * out,
              transform: `${appear.transform} translateX(${(-14 * focus).toFixed(1)}px)`,
              borderColor: focus > 0.05 ? `${accent}` : 'rgba(245,241,232,0.13)',
              boxShadow: focus > 0.05 ? `0 0 0 1px ${accent}55, 0 20px 50px rgba(242,140,40,${(0.18 * focus).toFixed(3)})` : cardStyle.boxShadow,
            }}
          >
            <div style={{ width: 76, height: 76, borderRadius: 16, background: focus > 0.05 ? `${accent}2A` : 'rgba(31,78,121,0.55)', display: 'grid', placeItems: 'center', flex: 'none' }}>
              <Icon name={w.category ?? 'work'} size={40} color={focus > 0.05 ? accent : palette.paper} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 31, fontWeight: 650, lineHeight: 1.18, ...clampLines(2) }}>{w.label}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12 }}>
                <span style={{ fontSize: 24, letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textGrey, whiteSpace: 'nowrap' }}>
                  {w.category ? categoryLabels[w.category] : 'Chantier'}
                </span>
                {w.progress !== null && (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1 }}><ProgressBar t={t} start={sl.focus} duration={1.1} value={w.progress} color={color} height={8} /></div>
                    <span style={{ fontSize: 24, color: palette.paper, fontVariantNumeric: 'tabular-nums', width: 76, textAlign: 'right' }}>{Math.round(w.progress)}&nbsp;%</span>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 128, flex: 'none' }}>
              {done ? (
                <AnimatedCheck k={clamp01((t - sl.focus - 0.2) / 0.6)} size={54} />
              ) : (
                <div style={{ width: 54, height: 54, display: 'grid', placeItems: 'center' }}>
                  <div style={{ width: 20, height: 20, borderRadius: 20, background: color, boxShadow: `0 0 0 ${(6 + 5 * Math.abs(Math.sin((t - sl.focus) * 3))).toFixed(1)}px ${color}33` }} />
                </div>
              )}
              <span style={{ fontSize: 22, fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{statusLabel}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};
