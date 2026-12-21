// "Vox" collage reel, French: the marshmallow test and what it really measured.
// Voice only (public/mm/vo.mp3, Paul K, 89.7 s). No music, no whoosh / paper SFX.
// Times below are in SECONDS, taken from public/mm/words.json (faster-whisper).
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Grain, Photo, Vignette, tornClip} from './kit';
import {Tracker} from './anim';

const FPS = 30;
export const MM_SECONDS = 90.6;
export const MM_FRAMES = Math.round(MM_SECONDS * FPS);

const C = {paper: '#EDE3CF', paper2: '#E4D7BC', ink: '#17140F', red: '#E0452B', deepRed: '#B8321D', yellow: '#FFD84A', white: '#FFFDF7', blue: '#2E5D8C'};

const MM_FONTS = `
@font-face{font-family:Anton;src:url(${staticFile('fonts/Anton-Regular.ttf')})}
@font-face{font-family:Abril;src:url(${staticFile('fonts/AbrilFatface-Regular.ttf')})}
@font-face{font-family:Archivo;src:url(${staticFile('fonts/ArchivoBlack-Regular.ttf')})}
@font-face{font-family:Elite;src:url(${staticFile('fonts/SpecialElite-Regular.ttf')})}
@font-face{font-family:Inter;src:url(${staticFile('fonts/Inter.ttf')});font-weight:100 900}
`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};
const sp = (frame: number, fps: number, at: number, damping = 11, stiffness = 260) =>
  spring({frame: frame - at * fps, fps, config: {damping, stiffness, mass: 0.7}});

// ---------------------------------------------------------------------------
// kinetic headline word (local time: seconds since shot start)
// ---------------------------------------------------------------------------
type Font = 'anton' | 'abril' | 'elite' | 'archivo';
type W = {t: number; text: string; y: number; x?: number; size?: number; font?: Font; color?: string; mark?: string; pill?: string; rot?: number; strike?: number};
const WIDTH_K: Record<Font, number> = {anton: 0.47, abril: 0.6, elite: 0.6, archivo: 0.8};

const Word: React.FC<W> = ({t: at, text, y, x = 50, size = 130, font = 'anton', color = C.ink, mark, pill, rot = 0, strike}) => {
  const {frame, fps, t} = useT();
  if (t < at - 0.001) return null;
  const s = sp(frame, fps, at, 10, 300);
  const maxW = Math.min(940, (2 * Math.min(x, 100 - x) / 100) * 1080 - 50);
  const fs = Math.min(size, maxW / Math.max(1, text.length * WIDTH_K[font]));
  const fam = font === 'anton' ? 'Anton' : font === 'abril' ? 'Abril' : font === 'elite' ? 'Elite' : 'Archivo';
  const mk = interpolate(t, [at + 0.05, at + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const st = strike !== undefined ? interpolate(t, [strike, strike + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}) : 0;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, whiteSpace: 'nowrap',
      transform: `translate(-50%,-50%) translateY(${(1 - s) * 40}px) rotate(${rot + (1 - s) * 6}deg) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 3)}}>
      <div style={{position: 'relative', display: 'inline-block', padding: pill ? `${fs * 0.08}px ${fs * 0.26}px ${fs * 0.12}px` : `0 ${fs * 0.08}px`, background: pill,
        clipPath: pill ? tornClip(text, 0.7, 16) : undefined, boxShadow: pill ? '6px 10px 14px rgba(0,0,0,.35)' : undefined}}>
        {mark && <div style={{position: 'absolute', left: -fs * 0.06, right: -fs * 0.06, top: '38%', bottom: '4%', background: mark, transformOrigin: 'left center', transform: `scaleX(${mk}) skewX(-8deg)`, opacity: 0.95}} />}
        <div style={{position: 'relative', fontFamily: fam, fontSize: fs, lineHeight: 1.02, color, textTransform: font === 'elite' ? undefined : 'uppercase',
          textShadow: pill || mark ? undefined : '0 6px 18px rgba(0,0,0,.18)'}}>{text}</div>
        {strike !== undefined && <div style={{position: 'absolute', left: -fs * 0.1, top: '50%', height: Math.max(8, fs * 0.09), width: `calc(${st * 100}% + ${fs * 0.2 * st}px)`, background: C.red, transform: 'rotate(-3deg)', borderRadius: 6}} />}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// collage primitives
// ---------------------------------------------------------------------------
const Paper: React.FC<{c?: string}> = ({c = C.paper}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 25% 15%, rgba(255,255,255,.35), transparent 55%), radial-gradient(circle at 85% 90%, rgba(120,90,50,.2), transparent 55%), ${c}`}}>
    <AbsoluteFill style={{backgroundImage: `radial-gradient(${c === C.ink ? 'rgba(255,255,255,.06)' : 'rgba(23,20,15,.09)'} 1.6px, transparent 2px)`, backgroundSize: '22px 22px'}} />
  </AbsoluteFill>
);

const Tape: React.FC<{x: number; y: number; rot?: number; w?: number}> = ({x, y, rot = -8, w = 170}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 46, background: 'rgba(240,228,190,.78)', transform: `translate(-50%,-50%) rotate(${rot}deg)`,
    boxShadow: '0 2px 4px rgba(0,0,0,.15)', clipPath: tornClip(`tape${x}${y}`, 2, 10)}} />
);

/** torn paper photo card with tape, slaps in */
const TornCard: React.FC<{src: string; x: number; y: number; w: number; h: number; at?: number; rot?: number; tone?: any; pos?: string; halftone?: boolean; children?: React.ReactNode}> = ({
  src, x, y, w, h, at = 0, rot = 0, tone = 'color', pos, halftone = true, children,
}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const s = at === 0 ? 1 : sp(frame, fps, at, 12, 240);
  const W = (w / 100) * 1080, H = (h / 100) * 1920;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: W, height: H,
      transform: `translate(-50%,-50%) rotate(${rot + (1 - s) * -8 + Math.sin(t * 0.8) * 0.5}deg) scale(${interpolate(s, [0, 1], [1.4, 1])})`, opacity: Math.min(1, s * 4),
      filter: 'drop-shadow(0 22px 22px rgba(0,0,0,.35))'}}>
      <div style={{position: 'absolute', inset: 0, background: C.white, padding: 16, clipPath: tornClip(src + x, 1.1)}}>
        <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
          <Photo src={src} tone={tone} halftone={halftone} move={1} pos={pos} />
        </div>
      </div>
      <Tape x={W * 0.18} y={6} rot={-10} />
      <Tape x={W * 0.84} y={10} rot={8} />
      {children}
    </div>
  );
};

/** vector marshmallow sticker: drops in with a squash */
const Marsh: React.FC<{x: number; y: number; w: number; at?: number; rot?: number; pink?: boolean}> = ({x, y, w, at = 0, rot = 0, pink}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const s = at === 0 ? 1 : spring({frame: frame - at * fps, fps, config: {damping: 7, stiffness: 220, mass: 0.8}});
  const sq = 1 + (s - 1) * 1.2; // overshoot -> squash
  const id = `g${x}${y}${w}`.replace(/\./g, '');
  const body = pink ? ['#F2C9D3', '#FFF0F3', '#E3AFBD'] : ['#E6DFD2', '#FFFFFF', '#D3CAB9'];
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: w, height: w * 1.05,
      transform: `translate(-50%,-50%) translateY(${(1 - Math.min(s, 1)) * -900 + Math.sin(t * 1.6 + x) * 8}px) rotate(${rot + Math.sin(t * 1.1 + y) * 2}deg) scale(${1 / Math.max(0.8, sq)}, ${Math.max(0.8, sq)})`,
      transformOrigin: '50% 100%', filter: 'drop-shadow(0 24px 18px rgba(0,0,0,.35))'}}>
      <svg viewBox="0 0 200 210" width="100%" height="100%">
        <defs>
          <linearGradient id={id} x1="0" x2="1">
            <stop offset="0" stopColor={body[0]} /><stop offset="0.45" stopColor={body[1]} /><stop offset="1" stopColor={body[2]} />
          </linearGradient>
        </defs>
        <path d="M18 50 L18 165 Q18 200 100 200 Q182 200 182 165 L182 50 Z" fill={`url(#${id})`} stroke={C.white} strokeWidth={8} />
        <ellipse cx={100} cy={50} rx={82} ry={34} fill={pink ? '#FFE6EC' : '#FBF8F2'} stroke={C.white} strokeWidth={8} />
        {Array.from({length: 22}).map((_, i) => (
          <circle key={i} cx={40 + random(`mx${i}`) * 120} cy={34 + random(`my${i}`) * 32} r={1.5 + random(`mr${i}`) * 2.2} fill="rgba(160,145,120,.35)" />
        ))}
      </svg>
    </div>
  );
};

/** hand-drawn arrow that draws itself on */
const Arrow: React.FC<{d: string; at: number; color?: string; width?: number; head?: [number, number, number]}> = ({d, at, color = C.red, width = 12, head}) => {
  const {t} = useT();
  const p = interpolate(t, [at, at + 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (p <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {head && p > 0.95 && <g transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`}><path d="M-34 -26 L0 0 L-34 26" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /></g>}
    </svg>
  );
};

/** stopwatch that fast-forwards to a time (seconds) */
const Stopwatch: React.FC<{x: number; y: number; size: number; at: number; dur: number; to: number; color?: string}> = ({x, y, size, at, dur, to, color = C.red}) => {
  const {frame, fps, t} = useT();
  if (t < at - 0.4) return null;
  const s = sp(frame, fps, at - 0.4, 12, 220);
  const p = interpolate(t, [at, at + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const secs = to * p;
  const mm = Math.floor(secs / 60), ss = Math.floor(secs % 60);
  const r = size / 2 - 30;
  const lap = (secs % 60) / 60;
  const done = p >= 1;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scale(${s})`, filter: 'drop-shadow(0 20px 18px rgba(0,0,0,.35))'}}>
      <svg width={size} height={size * 1.12} viewBox={`0 ${-size * 0.12} ${size} ${size * 1.12}`}>
        <rect x={size / 2 - 26} y={-size * 0.12} width={52} height={size * 0.1} rx={10} fill={C.ink} />
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 8} fill={C.white} stroke={C.ink} strokeWidth={14} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(23,20,15,.12)" strokeWidth={22} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={22} pathLength={1} strokeDasharray={`${p < 1 ? lap : 1} 1`} transform={`rotate(-90 ${size / 2} ${size / 2})`} strokeLinecap="round" />
        <text x={size / 2} y={size / 2 + size * 0.09} textAnchor="middle" fontFamily="Anton" fontSize={size * 0.26} fill={done && frame % 20 < 10 ? color : C.ink}>{`${mm}:${String(ss).padStart(2, '0')}`}</text>
      </svg>
    </div>
  );
};

/** grid of dots = children; `hl` of them turn red at `hlAt`, the others fade */
const DotGrid: React.FC<{n: number; cols: number; cx: number; cy: number; dot: number; at: number; dur?: number; hl?: number; hlAt?: number; multi?: boolean; seed?: string}> = ({
  n, cols, cx, cy, dot, at, dur = 1.3, hl = 0, hlAt = 999, multi, seed = 'd',
}) => {
  const {t} = useT();
  const order = useMemo(() => Array.from({length: n}, (_, i) => i).sort((a, b) => random(`${seed}${a}`) - random(`${seed}${b}`)), [n, seed]);
  const rank = useMemo(() => { const r: number[] = []; order.forEach((v, i) => (r[v] = i)); return r; }, [order]);
  const rows = Math.ceil(n / cols);
  const gap = dot * 1.3;
  const W = cols * gap, H = rows * gap;
  const pal = ['#E0452B', '#2E5D8C', '#E3A33B', '#3C8A5A', '#8A4FA0', '#17140F'];
  const h = interpolate(t, [hlAt, hlAt + 0.6], [0, 1], clamp);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: (cx / 100) * 1080 - W / 2, top: (cy / 100) * 1920 - H / 2, overflow: 'visible'}}>
      {Array.from({length: n}).map((_, i) => {
        const appear = interpolate(t, [at + (rank[i] / n) * dur, at + (rank[i] / n) * dur + 0.18], [0, 1], clamp);
        if (appear <= 0) return null;
        const isHl = rank[i] < hl;
        const base = multi ? pal[Math.floor(random(`${seed}c${i}`) * pal.length)] : C.ink;
        const fill = isHl && h > 0 ? C.red : base;
        const op = isHl ? 1 : 1 - 0.8 * h;
        const r = (dot / 2) * appear * (isHl ? 1 + 0.25 * Math.sin(Math.min(1, h) * Math.PI) : 1);
        return <circle key={i} cx={(i % cols) * gap + gap / 2} cy={Math.floor(i / cols) * gap + gap / 2} r={r} fill={fill} opacity={op} />;
      })}
    </svg>
  );
};

/** vertical bar that grows (and can drop) */
const Bar: React.FC<{x: number; base: number; w: number; h: number; at: number; color: string; label: string; dropAt?: number; dropTo?: number}> = ({x, base, w, h, at, color, label, dropAt, dropTo = 1}) => {
  const {t} = useT();
  const g = interpolate(t, [at, at + 0.7], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const d = dropAt !== undefined ? interpolate(t, [dropAt, dropAt + 0.6], [1, dropTo], {...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1.3)}) : 1;
  const H = h * g * d;
  return (
    <>
      {dropAt !== undefined && t > dropAt && (
        <div style={{position: 'absolute', left: x - w / 2, top: base - h, width: w, height: h, border: `6px dashed ${C.ink}`, opacity: 0.35}} />
      )}
      <div style={{position: 'absolute', left: x - w / 2, top: base - H, width: w, height: H, background: color, boxShadow: '8px 12px 0 rgba(23,20,15,.25)',
        backgroundImage: 'radial-gradient(rgba(0,0,0,.18) 30%, transparent 34%)', backgroundSize: '9px 9px'}} />
      <div style={{position: 'absolute', left: x, top: base + 24, transform: 'translateX(-50%)', fontFamily: 'Archivo', fontSize: 34, color: C.ink, whiteSpace: 'nowrap', opacity: g}}>{label}</div>
    </>
  );
};

/** spotlight cone on a dark stage */
const Spot: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs>
        <radialGradient id="spotg" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="rgba(255,236,190,.55)" /><stop offset="1" stopColor="rgba(255,236,190,0)" /></radialGradient>
      </defs>
      <path d="M440 0 L640 0 L1020 1400 L60 1400 Z" fill="url(#spotg)" />
      <ellipse cx={540} cy={1330} rx={470} ry={70} fill="rgba(255,236,190,.18)" />
    </svg>
  </AbsoluteFill>
);

const Table: React.FC<{at: number}> = ({at}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const s = sp(frame, fps, at, 13, 200);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - s) * 500}px)`}}>
      <rect x={170} y={1140} width={740} height={44} rx={8} fill="#8A5A2B" />
      <rect x={210} y={1184} width={36} height={300} fill="#6B4320" />
      <rect x={834} y={1184} width={36} height={300} fill="#6B4320" />
      <ellipse cx={540} cy={1128} rx={210} ry={34} fill={C.white} stroke="#CFC4AE" strokeWidth={6} />
    </svg>
  );
};

const Hourglass: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => {
  const {frame} = useT();
  const p = (frame % 120) / 120;
  const flip = Math.floor(frame / 120) % 2 ? 180 : 0;
  return (
    <svg style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) scale(${scale}) rotate(${flip + Math.sin(frame / 20) * 4}deg)`, filter: 'drop-shadow(0 24px 24px rgba(0,0,0,.35))'}} width={420} height={620} viewBox="-210 -310 420 620">
      <rect x={-200} y={-310} width={400} height={40} rx={12} fill="#8A5A2B" />
      <rect x={-200} y={270} width={400} height={40} rx={12} fill="#8A5A2B" />
      <path d="M-160 -270 Q-160 -40 -14 0 Q-160 40 -160 270 L160 270 Q160 40 14 0 Q160 -40 160 -270 Z" fill="rgba(255,255,255,.6)" stroke={C.ink} strokeWidth={8} />
      <path d={`M${-150 + 140 * p} ${-250 + 240 * p} Q0 ${-20 + 10 * p} ${150 - 140 * p} ${-250 + 240 * p} Z`} fill="#F2EBDD" stroke="#CFC4AE" strokeWidth={3} />
      <path d={`M-150 260 Q0 ${260 - 230 * p} 150 260 Z`} fill="#F2EBDD" stroke="#CFC4AE" strokeWidth={3} />
    </svg>
  );
};

const Rays: React.FC<{color: string; opacity?: number}> = ({color, opacity = 0.5}) => {
  const {frame} = useT();
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1080} height={1920} viewBox="-540 -960 1080 1920" style={{transform: `rotate(${frame * 0.25}deg)`}}>
        {Array.from({length: 16}).map((_, i) => {
          const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16;
          return <path key={i} d={`M0 0 L${Math.cos(a0) * 1700} ${Math.sin(a0) * 1700} L${Math.cos(a1) * 1700} ${Math.sin(a1) * 1700} Z`} fill={color} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** cut-out person with slow 3D sway */
const Cut: React.FC<{src: string; x: number; y: number; w: number; at?: number; tone?: string; children?: React.ReactNode}> = ({src, x, y, w, at = 0, tone = 'none', children}) => {
  const {frame, fps, t} = useT();
  const s = at === 0 ? 1 : sp(frame, fps, at, 12, 200);
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: (w / 100) * 1080, transform: 'translate(-50%,-50%)', perspective: 1200}}>
      <div style={{position: 'relative', transform: `translateY(${(1 - s) * 1300}px) rotateY(${Math.sin(t * 1.2) * 9}deg) rotateZ(${Math.sin(t * 0.8) * 1.2}deg)`}}>
        <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: `${tone} drop-shadow(0 0 0 #fff) drop-shadow(8px 0 0 #fff) drop-shadow(-8px 0 0 #fff) drop-shadow(0 -8px 0 #fff) drop-shadow(0 30px 30px rgba(0,0,0,.4))`}} />
        {children}
      </div>
    </div>
  );
};

/** red label tag, torn edges */
const Label: React.FC<{text: string; x: number; y: number; at: number; rot?: number; size?: number; bg?: string; color?: string}> = ({text, x, y, at, rot = -3, size = 44, bg = C.red, color = '#fff'}) => {
  const {frame, fps, t} = useT();
  if (t < at) return null;
  const s = sp(frame, fps, at, 12, 260);
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${rot}deg) translateX(${(1 - s) * 160}px)`, opacity: Math.min(1, s * 3)}}>
      <div style={{background: bg, color, fontFamily: 'Archivo', fontSize: size, padding: `${size * 0.26}px ${size * 0.5}px`, textTransform: 'uppercase', whiteSpace: 'nowrap',
        clipPath: tornClip(text, 0.8, 18), boxShadow: '6px 10px 14px rgba(0,0,0,.4)'}}>{text}</div>
    </div>
  );
};

/** typed quote on a torn white sheet; red strike drawn across at `strike` */
const QuoteSheet: React.FC<{lines: string[]; at: number; strike: number; y: number}> = ({lines, at, strike, y}) => {
  const {frame, fps, t} = useT();
  if (t < at - 0.2) return null;
  const s = sp(frame, fps, at - 0.2, 12, 220);
  const all = lines.join('\n');
  const n = Math.floor(interpolate(t, [at, at + 1.6], [0, all.length], clamp));
  const shown = all.slice(0, n).split('\n');
  const st = interpolate(t, [strike, strike + 0.4], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: '50%', top: `${y}%`, width: 900, transform: `translate(-50%,-50%) rotate(${-2 + (1 - s) * 6}deg) scale(${0.7 + 0.3 * s})`, filter: 'drop-shadow(0 22px 22px rgba(0,0,0,.3))'}}>
      <div style={{background: C.white, clipPath: tornClip('quote', 1), padding: '70px 60px', minHeight: 330}}>
        {shown.map((l, i) => (
          <div key={i} style={{fontFamily: 'Elite', fontSize: 80, lineHeight: '104px', whiteSpace: 'nowrap', color: C.ink}}>{l}</div>
        ))}
      </div>
      <svg width={900} height={480} style={{position: 'absolute', left: 0, top: 0}}>
        {[[124, 650], [228, 420], [332, 830]].map(([yy, x2], i) => (
          <path key={i} d={`M45 ${yy + 4} L${x2} ${yy - 6}`} stroke={C.red} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray="1 1"
            strokeDashoffset={1 - interpolate(t, [strike + i * 0.15, strike + i * 0.15 + 0.3], [0, 1], clamp)} fill="none" />
        ))}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// shots (absolute seconds)
// ---------------------------------------------------------------------------
type Shot = {s: number; e: number; bg: string; words: W[]; body?: React.ReactNode; shakeAt?: number};

const SHOTS: Shot[] = [
  // HOOK
  {s: 0, e: 3.6, bg: C.paper, body: (<>
    <Marsh x={27} y={45} w={260} at={0.15} rot={-6} />
    <Label text="1 MAINTENANT" x={27} y={56} at={0.82} rot={-4} size={40} bg={C.ink} />
    <Marsh x={66} y={45} w={220} at={2.16} rot={5} />
    <Marsh x={82} y={43} w={200} at={2.3} rot={-4} pink />
    <Label text="2 SI TU ATTENDS" x={73} y={56} at={2.72} rot={3} size={40} />
  </>), words: [
    {t: 0, text: 'UN BONBON', y: 13, size: 190},
    {t: 0.82, text: 'MAINTENANT…', y: 22, size: 150, mark: C.yellow},
    {t: 1.92, text: 'OU DEUX', y: 70, size: 200, color: C.red},
    {t: 2.72, text: 'SI TU ATTENDS.', y: 79, size: 120},
  ]},
  {s: 3.6, e: 5.2, bg: C.red, shakeAt: 4.08, body: <Rays color={C.deepRed} opacity={0.6} />, words: [
    {t: 3.66, text: "QU'EST-CE QUE", y: 40, size: 150, color: C.white},
    {t: 4.08, text: 'TU CHOISIS ?', y: 52, size: 230, color: C.ink, pill: C.yellow, rot: -3},
  ]},
  // BELIEF
  {s: 5.2, e: 9.7, bg: C.paper, body: (<>
    <TornCard src="mm/marsh_white.jpg" x={50} y={46} w={86} h={30} rot={2} tone="color" />
    <Arrow d="M170 1010 C 380 980, 560 860, 880 640" at={7.86} width={16} head={[880, 640, -38]} />
  </>), words: [
    {t: 5.36, text: 'PENDANT DES', y: 11, size: 140},
    {t: 6.0, text: 'décennies,', y: 19, font: 'abril', size: 150, color: C.red},
    {t: 7.36, text: 'ta réponse', y: 69, font: 'abril', size: 120},
    {t: 7.86, text: 'PRÉDISAIT TA RÉUSSITE', y: 77, size: 120, mark: C.yellow},
  ]},
  // SETTING
  {s: 9.7, e: 13.05, bg: C.ink, body: (<>
    <Rays color="#221E17" opacity={1} />
    <Label text="UNIVERSITÉ STANFORD" x={50} y={62} at={11.36} rot={-3} size={60} />
    <Label text="CALIFORNIE · USA" x={50} y={70} at={12.02} rot={2} size={36} bg={C.paper} color={C.ink} />
  </>), words: [
    {t: 9.9, text: 'FIN DES', y: 30, size: 150, color: C.paper},
    {t: 10.3, text: 'années 60', y: 42, font: 'abril', size: 210, color: C.yellow},
  ]},
  // MISCHEL
  {s: 13.05, e: 14.6, bg: C.paper, body: (<>
    <Rays color={C.paper2} opacity={1} />
    <Cut src="mm/cut_mischel.webp" x={50} y={56} w={76} at={0} tone="grayscale(1) contrast(1.15)">
      <Tracker x={50} y={36} w={420} h={480} label="WALTER MISCHEL" delay={0.6} color={C.yellow} />
    </Cut>
  </>), words: [
    {t: 13.18, text: 'LE PSYCHOLOGUE', y: 11, size: 140},
  ]},
  // THE ROOM
  {s: 14.6, e: 20.55, bg: C.ink, body: (<>
    <Spot />
    <Table at={17.14} />
    <Marsh x={50} y={55.2} w={190} at={19.6} />
    <Label text="SEULS" x={78} y={30} at={16.5} rot={6} size={70} />
  </>), words: [
    {t: 14.62, text: 'IL INSTALLE', y: 12, size: 120, color: C.paper},
    {t: 15.44, text: 'des enfants de maternelle', y: 19, font: 'abril', size: 110, color: C.yellow},
    {t: 17.14, text: 'DEVANT UNE FRIANDISE.', y: 81, size: 110, color: C.paper},
    {t: 18.86, text: 'souvent… une guimauve', y: 88, font: 'abril', size: 90, color: C.yellow},
  ]},
  // THE RULE
  {s: 20.55, e: 27.0, bg: C.paper, body: (<>
    <Marsh x={27} y={33} w={200} at={22.66} rot={-5} />
    <Hourglass x={27} y={55} scale={0.42} />
    <Marsh x={20} y={77} w={170} at={26.28} rot={-6} />
    <Marsh x={36} y={77} w={170} at={26.4} rot={6} pink />
  </>), words: [
    {t: 20.64, text: 'LA RÈGLE EST SIMPLE', y: 11, size: 130, mark: C.yellow},
    {t: 22.22, text: 'MANGE-LA', y: 30, x: 68, size: 120},
    {t: 22.92, text: 'tout de suite', x: 68, y: 36, font: 'abril', size: 80, color: C.red},
    {t: 24.04, text: 'OU ATTENDS', y: 52, x: 68, size: 120},
    {t: 25.0, text: "le retour de l'adulte", x: 68, y: 58, font: 'abril', size: 70, color: C.red},
    {t: 26.28, text: '= DEUX', y: 77, x: 70, size: 190, color: C.red},
  ]},
  // YEARS LATER
  {s: 27.0, e: 32.0, bg: C.paper2, body: (<>
    <Hourglass x={50} y={46} scale={0.9} />
  </>), words: [
    {t: 27.08, text: 'DES ANNÉES', y: 11, size: 160},
    {t: 28.56, text: 'plus tard…', y: 19, font: 'abril', size: 140, color: C.red},
    {t: 29.4, text: 'SON ÉQUIPE RETROUVE', y: 74, size: 110},
    {t: 30.22, text: 'UNE PARTIE DES ENFANTS', y: 81, size: 100, mark: C.yellow},
  ]},
  // RESULTS
  {s: 32.0, e: 37.35, bg: C.paper, body: (<>
    <Bar x={330} base={1230} w={220} h={300} at={32.3} color={C.ink} label="ONT MANGÉ VITE" />
    <Bar x={750} base={1230} w={220} h={560} at={33.44} color={C.red} label="ONT ATTENDU" />
  </>), words: [
    {t: 32.1, text: 'CEUX QUI ONT ATTENDU', y: 11, size: 120},
    {t: 33.24, text: 'le plus longtemps', y: 18, font: 'abril', size: 110, color: C.red},
    {t: 34.38, text: 'en moyenne :', y: 74, font: 'elite', size: 70},
    {t: 35.22, text: 'MEILLEURS RÉSULTATS SCOLAIRES', y: 80, size: 100, mark: C.yellow},
  ]},
  // FAMOUS + LESSON
  {s: 37.35, e: 44.0, bg: C.red, body: (<>
    <Rays color={C.deepRed} opacity={0.7} />
    <Marsh x={50} y={45} w={260} at={38.46} />
  </>), words: [
    {t: 37.46, text: 'LE TEST DEVIENT', y: 13, size: 130, color: C.white},
    {t: 38.0, text: 'CÉLÈBRE', y: 23, size: 230, color: C.ink, pill: C.yellow, rot: -3},
    {t: 39.54, text: 'la leçon semble claire :', y: 63, font: 'abril', size: 90, color: C.white},
    {t: 41.26, text: 'SAVOIR ATTENDRE', y: 72, size: 150, color: C.white},
    {t: 42.58, text: "= RÉUSSIR", y: 81, size: 170, color: C.ink, pill: C.white, rot: 2},
  ]},
  // TWIST
  {s: 44.0, e: 46.1, bg: C.ink, shakeAt: 45.22, words: [
    {t: 44.1, text: 'Mais…', y: 40, font: 'abril', size: 240, color: C.paper},
    {t: 44.78, text: 'IL Y A UN DÉTAIL.', y: 54, size: 150, color: C.ink, pill: C.red},
  ]},
  // 600 -> 185
  {s: 46.1, e: 53.2, bg: C.paper, body: (<>
    <DotGrid n={653} cols={23} cx={50} cy={42} dot={26} at={46.3} dur={1.3} hl={185} hlAt={48.5} seed="six" />
    <Label text="ENTOURAGE DE STANFORD" x={50} y={42} at={50.94} rot={-4} size={56} />
  </>), words: [
    {t: 46.26, text: 'PLUS DE 600 ENFANTS', y: 12, size: 130},
    {t: 48.3, text: 'SEULS 185', y: 72, size: 170, color: C.red},
    {t: 49.5, text: 'ont été suivis.', y: 80, font: 'abril', size: 110},
  ]},
  // 2018
  {s: 53.2, e: 59.2, bg: C.paper2, body: (<>
    <DotGrid n={900} cols={30} cx={50} cy={47} dot={22} at={56.46} dur={1.8} multi seed="big" />
  </>), words: [
    {t: 53.36, text: 'EN 2018', y: 12, size: 220, color: C.red},
    {t: 54.92, text: "des chercheurs refont l'expérience", y: 21, font: 'abril', size: 80},
    {t: 57.54, text: 'PLUS GRAND', y: 74, size: 140, mark: C.yellow},
    {t: 58.3, text: 'PLUS VARIÉ', y: 82, size: 140, mark: C.yellow},
  ]},
  // EFFECT DROPS
  {s: 59.2, e: 64.15, bg: C.paper, shakeAt: 62.38, body: (<>
    <Bar x={540} base={1260} w={360} h={660} at={59.3} color={C.red} label="L'EFFET « GUIMAUVE »" dropAt={62.38} dropTo={1 / 3} />
  </>), words: [
    {t: 59.3, text: 'EN TENANT COMPTE', y: 11, size: 130},
    {t: 60.52, text: 'du milieu familial', y: 18, font: 'abril', size: 120, color: C.red},
    {t: 62.38, text: '− 2/3', y: 78, x: 50, size: 260, color: C.ink, pill: C.yellow, rot: -4},
  ]},
  // ANOTHER STUDY
  {s: 64.15, e: 66.0, bg: C.ink, words: [
    {t: 64.3, text: 'UNE AUTRE ÉTUDE', y: 42, size: 150, color: C.paper},
    {t: 65.0, text: 'VA PLUS LOIN.', y: 53, size: 160, color: C.ink, pill: C.yellow, rot: -2},
  ]},
  // 3 MIN vs 12 MIN
  {s: 66.0, e: 75.0, bg: C.paper, body: (<>
    <AbsoluteFill style={{left: 0, width: 540, background: 'rgba(224,69,43,.12)'}} />
    <div style={{position: 'absolute', left: 538, top: 380, width: 6, height: 1050, background: C.ink, opacity: 0.6}} />
    <Label text="PROMESSE NON TENUE" x={26} y={27} at={68.24} rot={-3} size={38} />
    <Stopwatch x={26} y={44} size={400} at={69.28} dur={1.3} to={182} />
    <Label text="ADULTE FIABLE" x={74} y={27} at={71.4} rot={3} size={42} bg={C.blue} />
    <Stopwatch x={74} y={44} size={400} at={72.26} dur={1.6} to={722} color={C.blue} />
  </>), words: [
    {t: 66.14, text: 'DES ENFANTS À QUI UN ADULTE', y: 10, size: 100},
    {t: 67.56, text: 'vient de faire une promesse…', y: 16, font: 'abril', size: 80, color: C.red},
    {t: 70.14, text: '≈ 3 MIN', y: 62, x: 26, size: 150, color: C.red},
    {t: 73.52, text: '12 MIN', y: 62, x: 74, size: 190, color: C.blue},
  ]},
  // THE REAL QUESTION
  {s: 75.0, e: 79.85, bg: C.paper2, body: (<>
    <QuoteSheet lines={['« Cet enfant', 'sait-il', 'se contrôler ? »']} at={77.18} strike={79.3} y={52} />
  </>), words: [
    {t: 75.0, text: 'ALORS, LA VRAIE QUESTION', y: 13, size: 120},
    {t: 76.14, text: "n'était peut-être pas…", y: 21, font: 'abril', size: 110, color: C.red},
  ]},
  {s: 79.85, e: 83.65, bg: C.yellow, body: <Rays color="#F5C93A" opacity={0.9} />, words: [
    {t: 79.92, text: 'Mais :', y: 17, font: 'abril', size: 150},
    {t: 80.78, text: 'A-T-IL UNE RAISON', y: 33, size: 150},
    {t: 81.38, text: 'DE CROIRE', y: 43, size: 170},
    {t: 82.02, text: "QU'ON TIENDRA", y: 55, size: 160},
    {t: 82.66, text: 'PAROLE ?', y: 67, size: 240, color: C.white, pill: C.red, rot: -3},
  ]},
  // CLOSE
  {s: 83.65, e: MM_SECONDS, bg: C.paper, body: (<>
    <Rays color={C.paper2} opacity={1} />
    <Marsh x={50} y={40} w={230} at={83.9} />
  </>), words: [
    {t: 83.78, text: "L'INTELLIGENCE", y: 12, size: 170},
    {t: 84.44, text: 'émotionnelle,', y: 21, font: 'abril', size: 150, color: C.red},
    {t: 85.36, text: "ce n'est pas seulement", y: 58, font: 'abril', size: 80},
    {t: 86.12, text: "RÉSISTER À L'ENVIE", y: 65, size: 130, strike: 87.2},
    {t: 87.62, text: "C'EST COMPRENDRE", y: 74, size: 140},
    {t: 88.44, text: "D'OÙ ELLE VIENT.", y: 82, size: 150, color: C.white, pill: C.red, rot: -2},
  ]},
];

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const {frame, t: lt} = useT();
  const t = lt + s.s; // absolute seconds
  const snap = interpolate(frame, [0, 6], [1.08, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const push = 1 + 0.035 * (lt / Math.max(1, s.e - s.s));
  let last = 99;
  for (const w of s.words) { const d = t - w.t; if (d >= 0) last = Math.min(last, d); }
  const punch = 1 + 0.018 * Math.exp(-last * 10);
  let sx = 0, sy = 0;
  if (s.shakeAt !== undefined) {
    const k = t - s.shakeAt;
    if (k >= 0 && k < 0.6) { const e = Math.exp(-k * 7) * 30; sx = Math.sin(k * 95) * e; sy = Math.cos(k * 80) * e; }
  }
  // 2.5D: background and foreground drift at different speeds
  const drift = Math.sin(lt * 0.7) * 10;
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${snap * push * punch})`}}>
      <AbsoluteFill style={{transform: `translateX(${-drift * 0.4}px) scale(1.04)`}}><Paper c={s.bg} /></AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${drift}px)`}}>
        <TimeShift s={s.s}>{s.body}</TimeShift>
      </AbsoluteFill>
      <TimeShift s={s.s}>{s.words.map((w, i) => <Word key={i} {...w} />)}</TimeShift>
    </AbsoluteFill>
  );
};

/** children use ABSOLUTE seconds: re-base Remotion time by wrapping in a negative-offset Sequence */
const TimeShift: React.FC<{s: number; children: React.ReactNode}> = ({s, children}) => (
  <Sequence from={-Math.round(s * FPS)} layout="absolute-fill">{children}</Sequence>
);

export const Marshmallow: React.FC = () => (
  <AbsoluteFill style={{background: C.ink}}>
    <style>{MM_FONTS}</style>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={Math.round(s.s * FPS)} durationInFrames={Math.round(s.e * FPS) - Math.round(s.s * FPS)} name={`s${i}`}>
        <ShotView s={s} />
      </Sequence>
    ))}
    <Vignette strength={0.35} />
    <Grain opacity={0.1} />
    {/* voice only: no music, no whoosh */}
    <Audio src={staticFile('mm/vo.mp3')} volume={1} />
  </AbsoluteFill>
);
