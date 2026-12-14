import React from 'react';
import { Img } from 'remotion';
import type { Project } from '../types';
import type { Layout } from '../engine/layout';
import { photoRects } from '../engine/layout';
import { palette } from '../styles/theme';
import { scene, photoSchedule, clamp01, easeOut } from '../engine/timing';
import { Icon, SceneHeader, clampLines, fadeOut } from './ui';

/**
 * Scène 4 — photos du chantier présentées comme des panneaux inclinés en
 * perspective. Les photos ne sont jamais déformées (object-fit: cover, cadre 4:3).
 */
export const PhotoCards: React.FC<{ project: Project; t: number; layout: Layout; resolve: (src: string) => string }> = ({ project, t, layout, resolve }) => {
  const s = scene('site-photos');
  const end = s.start + s.duration;
  const sched = photoSchedule(project);
  const H = layout.photos.header;

  if (!project.photos.length) {
    const r = photoRects(layout, 1)[0];
    const k = easeOut(clamp01((t - s.start - 0.5) / 0.7)) * fadeOut(t, end - 0.4);
    return (
      <>
        <SceneHeader t={t} start={s.start + 0.1} eyebrow="Photos du chantier" title="Visite du site" x={H.x} y={H.y} w={H.w} exit={end - 0.4} />
        <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 22, border: '2px dashed rgba(245,241,232,0.35)', background: 'rgba(31,78,121,0.25)', display: 'grid', placeItems: 'center', opacity: k, transform: `perspective(1600px) rotateX(${(8 * (1 - k)).toFixed(2)}deg)` }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-block', marginBottom: 18 }}><Icon name="camera" size={72} color={palette.textGrey} /></div>
            <div style={{ fontSize: 38, fontWeight: 600, color: palette.paper }}>Photos du chantier à ajouter</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SceneHeader t={t} start={s.start + 0.1} eyebrow="Photos du chantier" title="Visite du site" x={H.x} y={H.y} w={H.w} exit={end - 0.4} />
      {project.photos.map((ph, i) => {
        const sl = sched[i];
        if (t < sl.enter - 0.05 || t > sl.exit + 0.05) return null;
        const r = photoRects(layout, sl.count)[sl.slot];
        const k = easeOut(clamp01((t - sl.enter) / 0.8));
        const out = fadeOut(t, sl.exit - 0.45, 0.45);
        const tilt = sl.count === 1 ? 0 : (sl.slot - (sl.count - 1) / 2) * -7;
        const float = Math.sin((t - sl.enter) * 0.9 + i) * 6;
        const kb = 1.04 + 0.06 * clamp01((t - sl.enter) / 6);
        const meta = [ph.zone, ph.date].filter(Boolean).join(' · ');
        return (
          <div key={i} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, opacity: k * out, transform: `perspective(1800px) translateY(${((1 - k) * 60 + float).toFixed(1)}px) rotateY(${(tilt * (0.6 + 0.4 * k)).toFixed(2)}deg) rotateX(${(4 * (1 - k)).toFixed(2)}deg)`, transformOrigin: '50% 100%' }}>
            <div style={{ background: palette.paper, padding: 14, paddingBottom: 18, borderRadius: 16, boxShadow: '0 40px 80px rgba(3,8,20,0.55)' }}>
              <div style={{ width: '100%', height: r.h, overflow: 'hidden', borderRadius: 8, background: '#1A2A4A', position: 'relative' }}>
                <Img src={resolve(ph.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb.toFixed(4)})` }} />
                {ph.date && (
                  <div style={{ position: 'absolute', top: 14, left: 14, padding: '6px 12px', borderRadius: 8, background: 'rgba(11,23,48,0.78)', color: palette.paper, fontSize: 22, fontWeight: 600 }}>{ph.date}</div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, marginTop: 14, color: '#0B1730' }}>
                <div style={{ fontSize: 28, fontWeight: 700, ...clampLines(1) }}>{ph.label ?? ''}</div>
                {ph.zone && <div style={{ fontSize: 24, fontWeight: 600, color: palette.construction, whiteSpace: 'nowrap' }}>{ph.zone}</div>}
              </div>
              {!ph.label && meta && <div style={{ fontSize: 21, color: '#4A5A78' }}>{meta}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
};
