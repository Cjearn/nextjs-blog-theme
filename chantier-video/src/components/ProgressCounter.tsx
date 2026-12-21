import React from 'react';
import { palette } from '../styles/theme';
import { clamp01, easeInOut } from '../engine/timing';

/**
 * Compteur numérique animé de 0 à `value` entre `start` et `start + duration`.
 * `value === null` → état neutre « — ».
 */
export const ProgressCounter: React.FC<{
  t: number;
  start: number;
  duration?: number;
  value: number | null;
  suffix?: string;
  decimals?: number;
  size?: number;
  color?: string;
}> = ({ t, start, duration = 2.4, value, suffix = '', decimals = 0, size = 120, color = palette.paper }) => {
  if (value === null) {
    return <span style={{ fontSize: size, fontWeight: 700, color: palette.textGrey, lineHeight: 1 }}>—</span>;
  }
  const k = easeInOut(clamp01((t - start) / duration));
  const shown = (value * k).toFixed(decimals).replace('.', ',');
  return (
    <span style={{ fontSize: size, fontWeight: 700, letterSpacing: '-0.03em', color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
      {shown}
      {suffix && <span style={{ fontSize: size * 0.45, fontWeight: 600, marginLeft: size * 0.06 }}>{suffix}</span>}
    </span>
  );
};

/** Barre de progression intégrée (valeur 0..100). */
export const ProgressBar: React.FC<{ t: number; start: number; duration?: number; value: number | null; color?: string; height?: number }> = ({ t, start, duration = 2.4, value, color = palette.progress, height = 10 }) => {
  const k = easeInOut(clamp01((t - start) / duration));
  const w = value === null ? 0 : Math.max(0, Math.min(100, value)) * k;
  return (
    <div style={{ position: 'relative', height, borderRadius: height, background: 'rgba(158,172,193,0.18)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, width: `${w}%`, borderRadius: height, background: `linear-gradient(90deg, ${color}CC, ${color})`, boxShadow: `0 0 18px ${color}66` }} />
      {w > 1 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(${w}% - 3px)`, width: 3, background: '#fff', opacity: 0.85, borderRadius: 2 }} />}
    </div>
  );
};
