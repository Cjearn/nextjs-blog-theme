import React from 'react';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette } from '../styles/theme';
import { scene, stepSchedule, activeStepIndex, clamp01, easeInOut, easeOut } from '../engine/timing';
import { SceneHeader, clampLines, fadeOut, fadeUp, Icon } from './ui';

/** Scène 6 — prochaines étapes, timeline horizontale (16:9) ou verticale (9:16). */
export const NextStepsTimeline: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const s = scene('next-steps');
  const end = s.start + s.duration;
  const L = layout.steps;
  const sched = stepSchedule(project);
  const steps = project.nextSteps.slice(0, sched.length);
  const active = activeStepIndex(project);
  const accent = project.brand.accentColor;
  const out = fadeOut(t, end - 0.4);
  const draw = easeInOut(clamp01((t - s.start - 0.6) / 2.6));
  const n = steps.length;
  const scrim = layout.orientation === 'landscape'
    ? 'linear-gradient(180deg, rgba(11,23,48,0) 58%, rgba(11,23,48,0.9) 82%)'
    : 'linear-gradient(180deg, rgba(11,23,48,0) 44%, rgba(11,23,48,0.92) 60%)';

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <div style={{ position: 'absolute', inset: 0, background: scrim, opacity: easeOut(clamp01((t - s.start) / 0.6)) }} />
      <SceneHeader t={t} start={s.start + 0.1} eyebrow="Prochaines étapes" title="Ce qui arrive ensuite" x={L.header.x} y={L.header.y} w={L.header.w} />
      {n === 0 && (
        <div style={{ position: 'absolute', left: L.line.x, top: L.line.y, fontSize: 34, color: palette.textGrey, ...fadeUp(t, s.start + 0.8) }}>Aucune étape planifiée renseignée</div>
      )}
      {n > 0 && !L.vertical && (
        <>
          <div style={{ position: 'absolute', left: L.line.x, top: L.line.y, width: L.line.w, height: 4, borderRadius: 4, background: 'rgba(158,172,193,0.2)' }} />
          <div style={{ position: 'absolute', left: L.line.x, top: L.line.y, width: L.line.w * draw, height: 4, borderRadius: 4, background: `linear-gradient(90deg, ${palette.construction}, #7FB2E5)`, boxShadow: '0 0 16px rgba(127,178,229,0.7)' }} />
          {steps.map((st, i) => {
            const x = n === 1 ? L.line.x + L.line.w / 2 : L.line.x + (L.line.w * i) / (n - 1);
            const isActive = i === active;
            const k = easeOut(clamp01((t - sched[i].enter) / 0.5));
            const c = isActive ? accent : st.status === 'done' ? palette.progress : '#7FB2E5';
            const w = Math.min(340, L.line.w / Math.max(1, n - 1) - 20);
            const align = n === 1 ? 'center' : i === 0 ? 'left' : i === n - 1 ? 'right' : 'center';
            const left = align === 'left' ? x - 20 : align === 'right' ? x - w + 20 : x - w / 2;
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: x - 17, top: L.line.y - 15, width: 34, height: 34, borderRadius: 34, background: isActive ? accent : '#0B1730', border: `3px solid ${c}`, boxSizing: 'border-box', transform: `scale(${k.toFixed(3)})`, boxShadow: isActive ? `0 0 0 ${(8 + 6 * Math.abs(Math.sin((t - s.start) * 2.2))).toFixed(1)}px ${accent}33` : 'none' }} />
                <div style={{ position: 'absolute', left, top: L.line.y + 38, width: w, textAlign: align, ...fadeUp(t, sched[i].enter + 0.1, 0.5, 18) }}>
                  {isActive && <div style={{ display: 'inline-block', fontSize: 20, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#0B1730', background: accent, borderRadius: 6, padding: '4px 10px', marginBottom: 10 }}>Prochaine étape</div>}
                  <div style={{ fontSize: isActive ? 32 : 28, fontWeight: isActive ? 700 : 600, color: palette.paper, lineHeight: 1.15, ...clampLines(2) }}>{st.label}</div>
                  <div style={{ fontSize: 24, color: isActive ? accent : palette.textGrey, marginTop: 6 }}>{st.date ?? 'Date à confirmer'}</div>
                </div>
              </React.Fragment>
            );
          })}
        </>
      )}
      {n > 0 && L.vertical && (
        <>
          <div style={{ position: 'absolute', left: L.line.x, top: L.line.y, width: 4, height: L.line.h, background: 'rgba(158,172,193,0.2)', borderRadius: 4 }} />
          <div style={{ position: 'absolute', left: L.line.x, top: L.line.y, width: 4, height: L.line.h * draw, background: `linear-gradient(180deg, ${palette.construction}, #7FB2E5)`, borderRadius: 4, boxShadow: '0 0 16px rgba(127,178,229,0.7)' }} />
          {steps.map((st, i) => {
            const y = n === 1 ? L.line.y + 30 : L.line.y + 30 + ((L.line.h - 90) * i) / (n - 1);
            const isActive = i === active;
            const k = easeOut(clamp01((t - sched[i].enter) / 0.5));
            const c = isActive ? accent : st.status === 'done' ? palette.progress : '#7FB2E5';
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: L.line.x - 15, top: y - 17, width: 34, height: 34, borderRadius: 34, background: isActive ? accent : '#0B1730', border: `3px solid ${c}`, boxSizing: 'border-box', transform: `scale(${k.toFixed(3)})` }} />
                <div style={{ position: 'absolute', left: L.line.x + 50, top: y - 26, width: L.line.w - 60, ...fadeUp(t, sched[i].enter + 0.1, 0.5, 18) }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <div style={{ fontSize: isActive ? 34 : 30, fontWeight: isActive ? 700 : 600, color: palette.paper, ...clampLines(1) }}>{st.label}</div>
                  </div>
                  <div style={{ fontSize: 24, color: isActive ? accent : palette.textGrey, marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="calendar" size={24} color={isActive ? accent : palette.textGrey} />
                    {st.date ?? 'Date à confirmer'}
                    {isActive && <span style={{ marginLeft: 10, fontSize: 18, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0B1730', background: accent, borderRadius: 6, padding: '3px 9px' }}>Prochaine étape</span>}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </>
      )}
    </div>
  );
};
