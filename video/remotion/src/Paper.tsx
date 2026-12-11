import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INK, PAPER, RED, ELITE, SERIF } from "./theme";

// Feuille de papier facon 1928 : grain, bords brunis, double cadre, ombre
export const Paper: React.FC<{ w: number; h: number; seed?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, seed = 1, children, style }) => (
  <div style={{ position: "relative", width: w, height: h, background: PAPER, boxShadow: "0 30px 60px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.35)", overflow: "hidden", ...style }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55 }}>
      <filter id={`grain${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={seed} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.55 0" />
      </filter>
      <filter id={`blot${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={seed + 7} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.4  0 0 0 0 0.22  0 0 0 0.35 -0.05" />
      </filter>
      <rect width={w} height={h} filter={`url(#grain${seed})`} />
      <rect width={w} height={h} filter={`url(#blot${seed})`} />
    </svg>
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 70px rgba(110,70,30,0.45)" }} />
    <div style={{ position: "absolute", inset: 18, border: `3px solid ${INK}` }} />
    <div style={{ position: "absolute", inset: 28, border: `1px solid ${INK}` }} />
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

// Tampon encreur : arrive en grand et frappe la feuille
export const Stamp: React.FC<{ at: number; text: string; size?: number; rot?: number; x: number; y: number; font?: string; color?: string }> = ({ at, text, size = 80, rot = -10, x, y, font, color = RED }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at) return null;
  const p = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 260, mass: 0.6 } });
  const sc = interpolate(p, [0, 1], [2.6, 1]); const op = interpolate(f - at, [0, 3], [0, 0.92], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: op,
      color, border: `6px solid ${color}`, padding: "6px 22px", fontFamily: font ?? SERIF, fontWeight: 900, fontSize: size, letterSpacing: 2,
      whiteSpace: "nowrap", mixBlendMode: "multiply", maskImage: "url(#stampmask)", WebkitMaskImage: "radial-gradient(circle at 30% 40%, black 60%, rgba(0,0,0,0.75) 100%)" }}>
      {text}
    </div>
  );
};
// secousse de la feuille quand un tampon frappe
export const impact = (f: number, hits: number[]) => {
  let dx = 0, dy = 0, r = 0;
  for (const h of hits) {
    const k = f - h - 3;
    if (k >= 0 && k < 14) { const e = Math.exp(-k / 3.5); dy += 14 * e * Math.cos(k * 1.9); dx += 5 * e * Math.sin(k * 2.7); r += 0.6 * e * Math.sin(k * 2.2); }
  }
  return { dx, dy, r };
};
// texte qui se tape a la machine
export const Typed: React.FC<{ at: number; text: string; cps?: number; style?: React.CSSProperties }> = ({ at, text, cps = 40, style }) => {
  const f = useCurrentFrame(); const n = Math.max(0, Math.floor(((f - at) / 30) * cps));
  if (f < at) return null;
  return <div style={{ fontFamily: ELITE, color: INK, ...style }}>{text.slice(0, n)}<span style={{ opacity: n < text.length && f % 10 < 5 ? 1 : 0 }}>▌</span></div>;
};
