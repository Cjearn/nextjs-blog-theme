import React from 'react';
import type { Issue, Project } from '../types';
import type { Layout } from '../engine/layout';
import { palette, statusColors } from '../styles/theme';
import { scene, issueSchedule, MAX_VISIBLE_ISSUES } from '../engine/timing';
import { Icon, SceneHeader, cardStyle, clampLines, fadeUp, fadeOut } from './ui';

const LEVEL_LABEL: Record<Issue['level'], string> = { resolved: 'résolu', 'in-progress': 'en cours', attention: 'attention' };
const LEVEL_ICON: Record<Issue['level'], string> = { resolved: 'check', 'in-progress': 'clock', attention: 'alert' };

/** Scène 5 — problèmes et risques, ton factuel, code couleur vert / orange / rouge. */
export const IssuesPanel: React.FC<{ project: Project; t: number; layout: Layout }> = ({ project, t, layout }) => {
  const s = scene('issues');
  const end = s.start + s.duration;
  const L = layout.issues;
  const sched = issueSchedule(project);
  const hidden = project.issues.length - MAX_VISIBLE_ISSUES;

  return (
    <>
      <SceneHeader t={t} start={s.start + 0.1} eyebrow="Problèmes et risques" title="Points de vigilance" x={L.header.x} y={L.header.y} w={L.header.w} exit={end - 0.4} />
      {project.issues.length === 0 && (
        <div style={{ ...cardStyle, left: L.list.x, top: L.list.y, width: L.list.w, padding: '30px 34px', display: 'flex', alignItems: 'center', gap: 24, borderColor: `${palette.progress}88`, ...fadeUp(t, s.start + 0.7), opacity: (fadeUp(t, s.start + 0.7).opacity as number) * fadeOut(t, end - 0.4) }}>
          <div style={{ width: 64, height: 64, borderRadius: 64, background: `${palette.progress}26`, display: 'grid', placeItems: 'center' }}><Icon name="check" size={38} color={palette.progress} /></div>
          <div style={{ fontSize: 34, fontWeight: 650 }}>Aucun blocage critique signalé</div>
        </div>
      )}
      {project.issues.slice(0, MAX_VISIBLE_ISSUES).map((iss, i) => {
        const c = statusColors[iss.level];
        const a = fadeUp(t, sched[i].enter, 0.55, 24);
        return (
          <div key={i} style={{ ...cardStyle, left: L.list.x, top: L.list.y + i * L.rowH, width: L.list.w, height: L.rowH - 20, padding: '20px 28px 20px 34px', display: 'flex', alignItems: 'center', gap: 22, overflow: 'hidden', opacity: (a.opacity as number) * fadeOut(t, end - 0.4), transform: a.transform }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, background: c }} />
            <div style={{ width: 60, height: 60, borderRadius: 60, background: `${c}24`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={LEVEL_ICON[iss.level]} size={34} color={c} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 30, fontWeight: 650, lineHeight: 1.2, ...clampLines(1) }}>
                {iss.label} <span style={{ color: c, fontWeight: 600 }}>— {LEVEL_LABEL[iss.level]}</span>
              </div>
              {iss.description && <div style={{ fontSize: 24, color: palette.textGrey, marginTop: 6, lineHeight: 1.3, ...clampLines(2) }}>{iss.description}</div>}
            </div>
          </div>
        );
      })}
      {hidden > 0 && (
        <div style={{ position: 'absolute', left: L.list.x, top: L.list.y + MAX_VISIBLE_ISSUES * L.rowH, fontSize: 24, color: palette.textGrey, ...fadeUp(t, s.start + 2.8) }}>
          + {hidden} autre{hidden > 1 ? 's' : ''} point{hidden > 1 ? 's' : ''} dans le rapport écrit
        </div>
      )}
    </>
  );
};
