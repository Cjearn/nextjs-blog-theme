// Animated collage pieces: cut-outs that move, trackers, birds, waves, counters, TV, newspaper...
import React from 'react';
import {AbsoluteFill, Img, interpolate, random, spring, staticFile, Easing} from 'remotion';
import {PAL, Photo, tornClip, useLocal} from './kit';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** sticker outline + shadow for transparent PNG cut-outs */
const sticker = (px = 6) =>
  [
    `drop-shadow(${px}px 0 0 #F4EBD8)`,
    `drop-shadow(-${px}px 0 0 #F4EBD8)`,
    `drop-shadow(0 ${px}px 0 #F4EBD8)`,
    `drop-shadow(0 -${px}px 0 #F4EBD8)`,
    'drop-shadow(10px 18px 14px rgba(20,12,4,.45))',
  ].join(' ');

export const Cutout: React.FC<{
  src: string; x: number; y: number; w: number; rot?: number; delay?: number; outline?: boolean; tone?: string;
  enter?: 'pop' | 'rise' | 'none'; style?: React.CSSProperties; children?: React.ReactNode; scale?: number; grow?: [number, number, number]; drift?: number;
}> = ({src, x, y, w, rot = 0, delay = 0, outline = true, tone = 'grayscale(1) sepia(.35) contrast(1.15)', enter = 'pop', style, children, scale = 1, grow, drift = 0}) => {
  const {frame, fps, t} = useLocal();
  if (grow) scale = grow[0] + (grow[1] - grow[0]) * interpolate(t, [0, grow[2]], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const dx = drift * t;
  const breathe = 1 + Math.sin(t * 2.2) * 0.006;
  const s = enter === 'none' ? 1 : spring({frame: frame - delay * fps, fps, config: {damping: 11, stiffness: 160}});
  const tf = enter === 'rise' ? `translateY(${(1 - s) * 700}px)` : `scale(${s})`;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: (w / 100) * 1080, transform: `translate(-50%,-50%) translateX(${dx}px) rotate(${rot + Math.sin(t * 1.7) * 0.6}deg) scale(${scale * breathe})`, ...style}}>
      <div style={{transform: tf, opacity: s > 0.01 ? 1 : 0, position: 'relative'}}>
        <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: `${tone} ${outline ? sticker() : 'drop-shadow(10px 18px 14px rgba(20,12,4,.45))'}`}} />
        {children}
      </div>
    </div>
  );
};

/** puffs of smoke rising from a point (in px within parent) */
export const Smoke: React.FC<{x: number; y: number; scale?: number; seed?: string; dark?: boolean}> = ({x, y, scale = 1, seed = 's', dark}) => {
  const {frame} = useLocal();
  const puffs = Array.from({length: 9}).map((_, i) => {
    const life = 54;
    const age = (frame + i * (life / 9)) % life;
    const p = age / life;
    const sz = (26 + p * 90) * scale;
    const dx = (-p * 150 + Math.sin(p * 5 + i) * 10) * scale;
    const dy = -p * 200 * scale;
    return (
      <div key={i} style={{
        position: 'absolute', left: x + dx - sz / 2, top: y + dy - sz / 2, width: sz, height: sz, borderRadius: '50%',
        background: dark ? 'rgba(40,34,28,.55)' : 'rgba(70,62,52,.45)', filter: `blur(${4 + p * 10}px)`, opacity: (1 - p) * 0.9,
      }} />
    );
  });
  return <>{puffs}</>;
};

/** the Titanic cut-out sailing: moves from x0 to x1 (%), bobs, smokes from the 3 working funnels */
export const Ship: React.FC<{x0: number; x1: number; y: number; w: number; dur: number; delay?: number; tone?: string; smoke?: boolean; tilt?: number; children?: React.ReactNode}> = ({
  x0, x1, y, w, dur, delay = 0, tone, smoke = true, tilt = 0, children,
}) => {
  const {frame, fps} = useLocal();
  const p = interpolate(frame, [delay * fps, dur], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const x = x0 + (x1 - x0) * p;
  const W = (w / 100) * 1080;
  const H = W * (1148 / 2020);
  const bob = Math.sin(frame / 9) * 5;
  const roll = Math.sin(frame / 13) * 0.8 + tilt;
  // funnel tops in the cut-out (fractions of width/height); the 4th funnel was a dummy
  const funnels = [0.31, 0.41, 0.56];
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: W, height: H, transform: `translate(-50%,-50%) translateY(${bob}px) rotate(${roll}deg)`}}>
      {smoke && funnels.map((f, i) => <Smoke key={i} x={W * f} y={H * 0.4} scale={W / 1000} seed={`f${i}`} />)}
      <Img src={staticFile('cut/ship.png')} style={{position: 'absolute', inset: 0, width: '100%', filter: `${tone ?? 'grayscale(1) sepia(.3) contrast(1.15)'} drop-shadow(10px 16px 12px rgba(20,12,4,.4))`}} />
      {children}
    </div>
  );
};

/** motion-tracking bracket box with live readout */
export const Tracker: React.FC<{x: number; y: number; w: number; h: number; label: string; read?: (t: number) => string; delay?: number; color?: string}> = ({
  x, y, w, h, label, read, delay = 0.4, color = '#FFD84A',
}) => {
  const {frame, fps, t} = useLocal();
  const s = spring({frame: frame - delay * fps, fps, config: {damping: 14, stiffness: 200}});
  if (s < 0.01) return null;
  const W = w * (1.25 - 0.25 * s);
  const H = h * (1.25 - 0.25 * s);
  const c = 56;
  const corner = (rx: number, ry: number) => (
    <div style={{position: 'absolute', [rx ? 'right' : 'left']: 0, [ry ? 'bottom' : 'top']: 0, width: c, height: c,
      [`border${ry ? 'Bottom' : 'Top'}`]: `8px solid ${color}`, [`border${rx ? 'Right' : 'Left'}`]: `8px solid ${color}`} as any} />
  );
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: W, height: H, transform: 'translate(-50%,-50%)', opacity: s}}>
      {corner(0, 0)}{corner(1, 0)}{corner(0, 1)}{corner(1, 1)}
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 14, height: 14, marginLeft: -7, marginTop: -7, border: `3px solid ${color}`, borderRadius: '50%'}} />
      <div style={{position: 'absolute', left: 0, top: -78, background: color, color: PAL.ink, fontFamily: 'Archivo', fontSize: 40, padding: '8px 16px', whiteSpace: 'nowrap'}}>
        {label}{read ? <span style={{fontFamily: 'Elite', marginLeft: 12}}>{read(t)}</span> : null}
      </div>
    </div>
  );
};

/** flock of gulls flapping across */
export const Gulls: React.FC<{n?: number; y?: number; dir?: 1 | -1; seed?: string; dark?: boolean}> = ({n = 5, y = 18, dir = 1, seed = 'g', dark}) => {
  const {frame} = useLocal();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const sp = 2.2 + random(seed + i) * 1.6;
        const x0 = -15 - random(seed + 'x' + i) * 40;
        const x = x0 + frame * sp * 0.18;
        const px = dir === 1 ? x : 100 - x;
        const yy = y + random(seed + 'y' + i) * 14 + Math.sin(frame / 14 + i) * 1.2;
        const flap = Math.sin(frame / 3 + i * 2);
        const s = 0.6 + random(seed + 's' + i) * 0.7;
        return (
          <svg key={i} style={{position: 'absolute', left: `${px}%`, top: `${yy}%`, overflow: 'visible'}} width={60 * s} height={30 * s} viewBox="0 0 60 30">
            <path d={`M0 ${15 - flap * 10} Q 15 ${5 + flap * 6} 30 18 Q 45 ${5 + flap * 6} 60 ${15 - flap * 10}`} fill="none" stroke={dark ? '#F3E7CC' : PAL.ink} strokeWidth={4} strokeLinecap="round" />
          </svg>
        );
      })}
    </>
  );
};

/** layered animated paper-cut waves at the bottom */
export const Waves: React.FC<{top?: number; colors?: string[]; amp?: number}> = ({top = 72, colors = ['#3E6E86', '#2C5A70', '#1F4456'], amp = 18}) => {
  const {frame} = useLocal();
  return (
    <AbsoluteFill style={{top: `${top}%`, height: 'auto', bottom: 0}}>
      {colors.map((c, k) => {
        const pts: string[] = [];
        for (let x = 0; x <= 1080; x += 30) {
          const y = 30 + k * 55 + Math.sin(x / (90 + k * 30) + frame / (18 - k * 3) + k) * amp;
          pts.push(`${x},${y.toFixed(1)}`);
        }
        return (
          <svg key={k} style={{position: 'absolute', inset: 0}} width={1080} height={700} viewBox="0 0 1080 700">
            <polygon points={`0,700 ${pts.join(' ')} 1080,700`} fill={c} style={{filter: 'drop-shadow(0 -6px 6px rgba(0,0,0,.25))'}} />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

/** number counting up */
export const Counter: React.FC<{to: number; y: number; size: number; delay?: number; dur?: number; suffix?: string; prefix?: string; color?: string; plain?: boolean}> = ({
  to, y, size, delay = 0.1, dur = 1.6, suffix = '', prefix = '', color = PAL.paper, plain,
}) => {
  const {t} = useLocal();
  const p = interpolate(t, [delay, delay + dur], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (t < delay) return null;
  const v = plain ? String(Math.round(to * p)) : Math.round(to * p).toLocaleString('en-US');
  const depth = Math.round(size * 0.07);
  const shadow = Array.from({length: depth}).map((_, i) => `${(i + 1) * 0.6}px ${i + 1}px 0 ${PAL.accent}`).join(',');
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y}%`, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Anton', fontSize: size, color,
      WebkitTextStroke: `${size / 40}px ${PAL.ink}`, paintOrder: 'stroke fill', textShadow: `${shadow}, 0 18px 24px rgba(0,0,0,.4)`}}>
      {prefix}{v}{suffix}
    </div>
  );
};

/** clock whose hands sweep to a time */
export const Clock: React.FC<{h: number; m: number; x?: number; y?: number; size?: number; delay?: number}> = ({h, m, x = 50, y = 50, size = 520, delay = 0.1}) => {
  const {t, frame} = useLocal();
  const p = interpolate(t, [delay, delay + 1.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const mins = (h % 12) * 60 + m;
  const cur = mins - 240 * (1 - p); // sweep the last 4 hours
  const ma = (cur % 60) * 6, ha = (cur / 60) * 30;
  const r = size / 2;
  return (
    <svg style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', filter: 'drop-shadow(10px 18px 14px rgba(0,0,0,.5))'}} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={r} cy={r} r={r - 8} fill="#E9DDC2" stroke={PAL.ink} strokeWidth={12} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={r + Math.sin(a) * (r - 30)} y1={r - Math.cos(a) * (r - 30)} x2={r + Math.sin(a) * (r - 60)} y2={r - Math.cos(a) * (r - 60)} stroke={PAL.ink} strokeWidth={i % 3 === 0 ? 12 : 6} />;
      })}
      <line x1={r} y1={r} x2={r + Math.sin((ha * Math.PI) / 180) * r * 0.5} y2={r - Math.cos((ha * Math.PI) / 180) * r * 0.5} stroke={PAL.ink} strokeWidth={16} strokeLinecap="round" />
      <line x1={r} y1={r} x2={r + Math.sin((ma * Math.PI) / 180) * r * 0.75} y2={r - Math.cos((ma * Math.PI) / 180) * r * 0.75} stroke={PAL.accent} strokeWidth={10} strokeLinecap="round" />
      <circle cx={r} cy={r} r={14} fill={PAL.ink} />
      {p >= 1 && frame % 30 < 15 && <circle cx={r} cy={r} r={r - 8} fill="none" stroke={PAL.accent} strokeWidth={6} opacity={0.7} />}
    </svg>
  );
};

/** thermometer dropping to a temperature */
export const Thermo: React.FC<{to: number; x?: number; y?: number; delay?: number}> = ({to, x = 78, y = 52, delay = 0.2}) => {
  const {t} = useLocal();
  const p = interpolate(t, [delay, delay + 1.4], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const val = 20 + (to - 20) * p; // from 20°C down
  const lvl = (val + 10) / 40; // -10..30 scale
  return (
    <svg style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%) rotate(4deg)', filter: 'drop-shadow(8px 14px 12px rgba(0,0,0,.5))'}} width={170} height={640} viewBox="0 0 170 640">
      <rect x={45} y={10} width={80} height={520} rx={40} fill="#E9DDC2" stroke={PAL.ink} strokeWidth={8} />
      <circle cx={85} cy={560} r={70} fill="#2C6E8F" stroke={PAL.ink} strokeWidth={8} />
      <rect x={68} y={40 + 470 * (1 - lvl)} width={34} height={470 * lvl + 30} fill="#2C6E8F" />
      {[30, 20, 10, 0, -10].map((v, i) => (
        <g key={v}><line x1={125} x2={150} y1={40 + 470 * (1 - (v + 10) / 40)} y2={40 + 470 * (1 - (v + 10) / 40)} stroke={PAL.ink} strokeWidth={5} />
          <text x={155} y={48 + 470 * (1 - (v + 10) / 40)} fontFamily="Archivo" fontSize={22} fill="#F3E7CC">{v}</text></g>
      ))}
    </svg>
  );
};

/** old CRT television playing a photo as a "film" */
export const OldTV: React.FC<{src: string; x?: number; y?: number; w?: number; delay?: number; tone?: any}> = ({src, x = 50, y = 50, w = 86, delay = 0.1, tone = 'bw'}) => {
  const {frame, fps} = useLocal();
  const s = spring({frame: frame - delay * fps, fps, config: {damping: 12, stiffness: 150}});
  const W = (w / 100) * 1080;
  const on = interpolate(frame - delay * fps, [6, 14], [0, 1], clamp);
  const kb = 1.08 + (frame / fps) * 0.03;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: W, transform: `translate(-50%,-50%) scale(${s})`, filter: 'drop-shadow(14px 24px 18px rgba(0,0,0,.55))'}}>
      <div style={{background: 'linear-gradient(160deg,#6b4a2e,#3d2716)', borderRadius: 40, padding: W * 0.06, paddingRight: W * 0.2, position: 'relative'}}>
        <div style={{position: 'relative', height: W * 0.6, borderRadius: '18% / 22%', overflow: 'hidden', background: '#111', boxShadow: 'inset 0 0 60px rgba(0,0,0,.9)'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${kb})`, opacity: on}}>
            <Photo src={src} tone={tone} halftone={false} />
          </div>
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 2px, transparent 2px 5px)', mixBlendMode: 'multiply'}} />
          <div style={{position: 'absolute', inset: 0, background: `rgba(255,255,255,${0.04 + 0.04 * Math.sin(frame * 1.7)})`}} />
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.75) 100%)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: `${(frame * 7) % 120 - 10}%`, height: 30, background: 'rgba(255,255,255,.06)'}} />
        </div>
        {[0.32, 0.55].map((f, i) => (
          <div key={i} style={{position: 'absolute', right: W * 0.06, top: `${f * 100}%`, width: W * 0.09, height: W * 0.09, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#d9c7a0,#6e5638)', transform: `rotate(${frame * (i ? 2 : -1)}deg)`}} />
        ))}
      </div>
    </div>
  );
};

/** spinning-in newspaper front page (fictional masthead) */
export const Newspaper: React.FC<{headline: string; sub: string; date: string; delay?: number; photo?: string; y?: number}> = ({headline, sub, date, delay = 0.1, photo, y = 50}) => {
  const {frame, fps} = useLocal();
  const s = spring({frame: frame - delay * fps, fps, config: {damping: 16, stiffness: 90}});
  const rot = (1 - s) * 720 - 4;
  const sc = 0.1 + 0.9 * s;
  return (
    <div style={{position: 'absolute', left: '50%', top: `${y}%`, width: 900, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: s > 0.02 ? 1 : 0,
      filter: 'drop-shadow(14px 24px 18px rgba(0,0,0,.5))'}}>
      <div style={{background: '#EFE6D3', padding: 40, clipPath: tornClip('news', 0.9)}}>
        <div style={{fontFamily: 'Abril', fontSize: 74, textAlign: 'center', color: PAL.ink, borderBottom: `6px double ${PAL.ink}`, paddingBottom: 6}}>The Evening Chronicle</div>
        <div style={{fontFamily: 'Elite', fontSize: 24, display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `2px solid ${PAL.ink}`, color: PAL.ink}}>
          <span>EXTRA</span><span>{date}</span><span>ONE CENT</span>
        </div>
        <div style={{fontFamily: 'Anton', fontSize: 118, lineHeight: 1, textAlign: 'center', color: PAL.ink, margin: '18px 0 8px'}}>{headline}</div>
        <div style={{fontFamily: 'Archivo', fontSize: 34, textAlign: 'center', color: PAL.accent, marginBottom: 18}}>{sub}</div>
        <div style={{display: 'flex', gap: 22}}>
          {photo && <div style={{position: 'relative', width: 380, height: 280, flexShrink: 0}}><Photo src={photo} tone="bw" /></div>}
          <div style={{flex: 1}}>
            {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 12, background: 'rgba(23,20,15,.55)', margin: '0 0 17px', width: `${70 + random('l' + i) * 30}%`}} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

/** two bars comparing people vs lifeboat seats */
export const Bars: React.FC<{delay?: number}> = ({delay = 0.3}) => {
  const {t} = useLocal();
  const a = interpolate(t, [delay, delay + 1.0], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const b = interpolate(t, [delay + 0.6, delay + 1.6], [0, 1178 / 2224], {...clamp, easing: Easing.out(Easing.cubic)});
  const row = (label: string, val: string, p: number, col: string) => (
    <div style={{marginBottom: 34}}>
      <div style={{fontFamily: 'Archivo', fontSize: 40, color: '#F3E7CC', marginBottom: 10, display: 'flex', justifyContent: 'space-between', width: 860}}>
        <span>{label}</span><span>{val}</span>
      </div>
      <div style={{width: 860, height: 78, background: 'rgba(243,231,204,.18)', border: '4px solid #F3E7CC'}}>
        <div style={{width: `${p * 100}%`, height: '100%', background: col}} />
      </div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}}>
      {row('PEOPLE ON BOARD', '≈2,224', a, PAL.accent)}
      {row('LIFEBOAT SEATS', '1,178', b, '#F3E7CC')}
    </div>
  );
};

/** floating musical notes */
export const Notes: React.FC<{seed?: string}> = ({seed = 'n'}) => {
  const {frame} = useLocal();
  return (
    <>
      {Array.from({length: 8}).map((_, i) => {
        const life = 70;
        const age = (frame + i * 9) % life;
        const p = age / life;
        const x = 20 + random(seed + i) * 60 + Math.sin(p * 6 + i) * 4;
        const y = 70 - p * 50;
        return (
          <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, fontSize: 70 + random(seed + 's' + i) * 40, color: '#F3E7CC', opacity: Math.sin(p * Math.PI),
            textShadow: '0 6px 14px rgba(0,0,0,.6)', transform: `rotate(${Math.sin(p * 4 + i) * 15}deg)`}}>{i % 2 ? '♪' : '♫'}</div>
        );
      })}
    </>
  );
};

/** water rising over the frame */
export const RisingWater: React.FC<{from: number; to: number; delay?: number; dur?: number}> = ({from, to, delay = 0, dur = 3}) => {
  const {t, frame} = useLocal();
  const p = interpolate(t, [delay, delay + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const top = from + (to - from) * p;
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 30) pts.push(`${x},${(20 + Math.sin(x / 80 + frame / 6) * 12).toFixed(1)}`);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${top}%`, bottom: 0}}>
      <svg width={1080} height={60} style={{position: 'absolute', top: -40}}><polygon points={`0,60 ${pts.join(' ')} 1080,60`} fill="rgba(24,58,76,.82)" /></svg>
      <div style={{position: 'absolute', inset: 0, top: 18, background: 'linear-gradient(rgba(24,58,76,.82), rgba(10,26,36,.95))'}} />
    </div>
  );
};

/** camera shake value for an impact at `at` seconds */
export const shake = (t: number, at: number, amp = 26) => {
  const k = t - at;
  if (k < 0 || k > 0.8) return {x: 0, y: 0};
  const e = Math.exp(-k * 6) * amp;
  return {x: Math.sin(k * 90) * e, y: Math.cos(k * 77) * e};
};

/** wraps children with an impact shake at `at` seconds */
export const Shake: React.FC<{at: number; amp?: number; children: React.ReactNode}> = ({at, amp = 26, children}) => {
  const {t} = useLocal();
  const d = shake(t, at, amp);
  return <AbsoluteFill style={{transform: `translate(${d.x}px, ${d.y}px)`}}>{children}</AbsoluteFill>;
};

/** coloured paper sky with sun and drifting paper clouds */
export const Sky: React.FC<{top?: string; bottom?: string; sun?: boolean; night?: boolean}> = ({top = '#9CCBDB', bottom = '#E8D9B5', sun = true, night}) => {
  const {frame} = useLocal();
  return (
    <AbsoluteFill style={{transform: 'scale(1.15)', background: `linear-gradient(${top}, ${bottom})`}}>
      {sun && !night && <div style={{position: 'absolute', left: '68%', top: '18%', width: 260, height: 260, borderRadius: '50%', background: '#F2B84B', boxShadow: '0 0 0 18px rgba(242,184,75,.35)', clipPath: tornClip('sun', 0.6)}} />}
      {night && Array.from({length: 60}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: `${random('sx' + i) * 100}%`, top: `${random('sy' + i) * 60}%`, width: 5, height: 5, borderRadius: '50%', background: '#F3E7CC',
          opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 12 + i))}} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: `${((i * 37 + frame * (0.08 + i * 0.03)) % 130) - 25}%`, top: `${8 + i * 11}%`, width: 360 - i * 60, height: 90 - i * 10,
          background: night ? 'rgba(60,72,84,.8)' : '#F6EEDC', borderRadius: 60, clipPath: tornClip('cl' + i, 2.2), opacity: night ? 0.6 : 0.95}} />
      ))}
    </AbsoluteFill>
  );
};

/** dimension line that grows between two x positions */
export const Dimension: React.FC<{x0: number; x1: number; y: number; delay?: number; label?: string}> = ({x0, x1, y, delay = 0.2, label}) => {
  const {t} = useLocal();
  const p = interpolate(t, [delay, delay + 1.2], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const a = (x0 / 100) * 1080, b = (x1 / 100) * 1080, m = (a + b) / 2, h = ((b - a) / 2) * p;
  return (
    <svg style={{position: 'absolute', left: 0, top: `${y}%`, overflow: 'visible'}} width={1080} height={10}>
      <line x1={m - h} x2={m + h} y1={0} y2={0} stroke={PAL.ink} strokeWidth={6} />
      <path d={`M${m - h + 26} -16 L${m - h} 0 L${m - h + 26} 16`} fill="none" stroke={PAL.ink} strokeWidth={6} />
      <path d={`M${m + h - 26} -16 L${m + h} 0 L${m + h - 26} 16`} fill="none" stroke={PAL.ink} strokeWidth={6} />
      <line x1={a} x2={a} y1={-40} y2={40} stroke={PAL.ink} strokeWidth={5} opacity={p} />
      <line x1={b} x2={b} y1={-40} y2={40} stroke={PAL.ink} strokeWidth={5} opacity={p} />
      {label && <text x={m} y={-22} textAnchor="middle" fontFamily="Elite" fontSize={36} fill={PAL.ink} opacity={p}>{label}</text>}
    </svg>
  );
};

/** radio waves pulsing out of a point */
export const RadioWaves: React.FC<{x: number; y: number; color?: string}> = ({x, y, color = '#FFD84A'}) => {
  const {frame} = useLocal();
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const p = ((frame + i * 10) % 40) / 40;
        return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: 60 + p * 420, height: 60 + p * 420, transform: 'translate(-50%,-50%)', borderRadius: '50%',
          border: `8px solid ${color}`, opacity: 1 - p, clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)'}} />;
      })}
    </>
  );
};

/** a camera travelling down a tall image (top -> bottom); W = rendered width in px */
export const TallPan: React.FC<{src: string; dur: number; ratio: number; W?: number; tone?: any}> = ({src, dur, ratio, W = 1700, tone = 'sepia'}) => {
  const {frame} = useLocal();
  const p = interpolate(frame, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const H = W * ratio;
  return (
    <div style={{position: 'absolute', left: (1080 - W) / 2, top: -(H - 1920) * p, width: W, height: H}}>
      <Photo src={src} tone={tone} />
    </div>
  );
};
