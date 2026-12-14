import React from 'react';
import { palette } from '../styles/theme';
import { clamp01, easeOut } from '../engine/timing';

/** Apparition verticale douce, pilotée par le temps absolu t (secondes). */
export function fadeUp(t: number, start: number, dur = 0.6, dist = 26): React.CSSProperties {
  const k = easeOut(clamp01((t - start) / dur));
  return { opacity: k, transform: `translateY(${((1 - k) * dist).toFixed(2)}px)` };
}

export function fadeOut(t: number, start: number, dur = 0.4): number {
  return 1 - clamp01((t - start) / dur);
}

/** Révélation par masque (le texte monte depuis une ligne de base). */
export const MaskReveal: React.FC<{ t: number; start: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, start, dur = 0.8, children, style }) => {
  const k = easeOut(clamp01((t - start) / dur));
  return (
    <div style={{ overflow: 'hidden', paddingBottom: 6, ...style }}>
      <div style={{ transform: `translateY(${((1 - k) * 105).toFixed(2)}%)`, opacity: Math.min(1, k * 1.6) }}>{children}</div>
    </div>
  );
};

export const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = palette.textGrey, style }) => (
  <div style={{ fontSize: 24, letterSpacing: '0.12em', whiteSpace: 'nowrap', textTransform: 'uppercase', fontWeight: 600, color, ...style }}>{children}</div>
);

export const cardStyle: React.CSSProperties = {
  position: 'absolute',
  background: 'linear-gradient(160deg, rgba(20,38,72,0.94), rgba(11,23,48,0.94))',
  border: '1px solid rgba(245,241,232,0.13)',
  borderRadius: 20,
  boxShadow: '0 24px 60px rgba(3,8,20,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
  color: palette.paper,
  boxSizing: 'border-box',
};

/** Texte limité à n lignes, sans débordement. */
export const clampLines = (n: number): React.CSSProperties => ({
  display: '-webkit-box',
  WebkitLineClamp: n,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  overflowWrap: 'anywhere',
});

export const SceneHeader: React.FC<{ t: number; start: number; eyebrow: string; title: string; x: number; y: number; w: number; exit?: number }> = ({ t, start, eyebrow, title, x, y, w, exit }) => {
  const out = exit !== undefined ? fadeOut(t, exit, 0.4) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: out }}>
      <div style={fadeUp(t, start, 0.5, 14)}>
        <Eyebrow color={palette.safety}>{eyebrow}</Eyebrow>
      </div>
      <MaskReveal t={t} start={start + 0.15}>
        <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, color: palette.paper, ...clampLines(1) }}>{title}</div>
      </MaskReveal>
    </div>
  );
};

/** Icônes simples (trait 2.2px, 24×24). */
export const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 34, color = palette.paper }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const paths: Record<string, React.ReactNode> = {
    structure: (<><path d="M4 20h16M6 20V9M12 20V9M18 20V9M3 9h18M5 9l7-5 7 5" {...p} /></>),
    facade: (<><rect x="4" y="3" width="16" height="18" rx="1" {...p} /><path d="M8 7h3v3H8zM13 7h3v3h-3zM8 13h3v3H8zM13 13h3v3h-3z" {...p} /></>),
    plumbing: (<><path d="M12 3c3 4.2 5 7 5 9.5a5 5 0 0 1-10 0C7 10 9 7.2 12 3z" {...p} /></>),
    electricity: (<><path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z" {...p} /></>),
    partitions: (<><path d="M4 20V5h16v15M4 12h7M15 12h5M11 5v15" {...p} /></>),
    finishing: (<><rect x="4" y="3" width="13" height="6" rx="1.5" {...p} /><path d="M17 6h3v5h-8v3M12 14v7" {...p} /></>),
    check: (<path d="M5 12.5l4.5 4.5L19 7.5" {...p} />),
    clock: (<><circle cx="12" cy="12" r="8.5" {...p} /><path d="M12 7.5V12l3 2" {...p} /></>),
    alert: (<><path d="M12 3.5l9.5 16.5h-19z" {...p} /><path d="M12 10v4.5M12 17.4v.1" {...p} /></>),
    camera: (<><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z" {...p} /><circle cx="12" cy="13" r="3.5" {...p} /></>),
    calendar: (<><rect x="4" y="5" width="16" height="15" rx="2" {...p} /><path d="M4 10h16M9 3v4M15 3v4" {...p} /></>),
    flag: (<><path d="M6 21V4M6 4h11l-2 4 2 4H6" {...p} /></>),
    work: (<><circle cx="12" cy="12" r="8.5" {...p} /><path d="M8 12.5l2.7 2.7L16.5 9" {...p} /></>),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flex: 'none' }}>
      {paths[name] ?? paths.work}
    </svg>
  );
};

/** Coche qui se dessine (validation d'une tâche). */
export const AnimatedCheck: React.FC<{ k: number; size?: number; color?: string }> = ({ k, size = 46, color = palette.progress }) => {
  const ring = clamp01(k * 1.6);
  const tick = clamp01((k - 0.45) / 0.55);
  const C = 2 * Math.PI * 10;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flex: 'none' }}>
      <circle cx="12" cy="12" r="10" fill={color} opacity={0.14 * ring} />
      <circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1.8" strokeDasharray={`${(C * ring).toFixed(2)} ${C.toFixed(2)}`} transform="rotate(-90 12 12)" strokeLinecap="round" />
      <path d="M7.5 12.4l3 3 6-6.4" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${(13 * tick).toFixed(2)} 13`} />
    </svg>
  );
};
