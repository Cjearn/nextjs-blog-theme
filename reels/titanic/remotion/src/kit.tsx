// Collage kit: editorial paper-collage primitives for Remotion.
import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';

export const PAL = {
  paper: '#EDE3CF',
  paperDark: '#D9CBAE',
  ink: '#17140F',
  accent: '#E0452B',
  night: '#14202A',
  sepiaDark: '#2A2118',
};

export const FONTS = `
@font-face{font-family:Anton;src:url(${staticFile('fonts/Anton-Regular.ttf')})}
@font-face{font-family:Abril;src:url(${staticFile('fonts/AbrilFatface-Regular.ttf')})}
@font-face{font-family:Archivo;src:url(${staticFile('fonts/ArchivoBlack-Regular.ttf')})}
@font-face{font-family:Elite;src:url(${staticFile('fonts/SpecialElite-Regular.ttf')})}
`;

// ---------- helpers ----------
export const useLocal = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

export const pop = (frame: number, fps: number, delay = 0, damping = 11) =>
  spring({frame: frame - Math.round(delay * fps), fps, config: {damping, stiffness: 170, mass: 0.8}});

/** ragged torn-paper polygon, deterministic */
export const tornClip = (seed: string, rough = 1.6, steps = 26) => {
  const pts: string[] = [];
  const edge = (fromX: number, fromY: number, toX: number, toY: number, nx: number, ny: number, k: string) => {
    let off = 0;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      off = off * 0.55 + (random(`${seed}${k}${i}`) - 0.5) * rough * 1.6;
      const jag = random(`${seed}${k}j${i}`) < 0.12 ? random(`${seed}${k}J${i}`) * rough : 0;
      const x = fromX + (toX - fromX) * t + nx * (Math.abs(off) + jag);
      const y = fromY + (toY - fromY) * t + ny * (Math.abs(off) + jag);
      pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
  };
  edge(0, 0, 100, 0, 0, 1, 't');
  edge(100, 0, 100, 100, -1, 0, 'r');
  edge(100, 100, 0, 100, 0, -1, 'b');
  edge(0, 100, 0, 0, 1, 0, 'l');
  return `polygon(${pts.join(',')})`;
};

const paperBg = (base = PAL.paper) =>
  `radial-gradient(circle at 30% 20%, rgba(255,255,255,.35), transparent 60%),
   radial-gradient(circle at 80% 90%, rgba(120,90,50,.18), transparent 55%), ${base}`;

// ---------- global overlays ----------
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.14}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g${frame % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 6} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${frame % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const specks = Array.from({length: 7}).map((_, i) => {
    const s = `${Math.floor(frame / 2)}-${i}`;
    if (random(s + 'on') > 0.45) return null;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${random(s + 'x') * 100}%`,
          top: `${random(s + 'y') * 100}%`,
          width: 2 + random(s + 'w') * 5,
          height: 2 + random(s + 'h') * (random(s + 'l') > 0.8 ? 60 : 5),
          background: random(s + 'c') > 0.5 ? 'rgba(20,15,10,.55)' : 'rgba(255,250,235,.6)',
          borderRadius: 3,
        }}
      />
    );
  });
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{specks}</AbsoluteFill>;
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 45%, rgba(10,6,2,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

export const Flicker: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 0.03 + 0.03 * Math.sin(frame * 2.1) * Math.sin(frame * 0.37);
  return <AbsoluteFill style={{background: '#fff8e6', opacity: Math.max(0, o), mixBlendMode: 'overlay'}} />;
};

// ---------- photo treatment ----------
type Tone = 'sepia' | 'bw' | 'night' | 'color';
const toneFilter = (tone: Tone) =>
  tone === 'bw'
    ? 'grayscale(1) contrast(1.2) brightness(.97)'
    : tone === 'night'
    ? 'grayscale(1) contrast(1.25) brightness(.75) sepia(.4) hue-rotate(170deg) saturate(1.6)'
    : tone === 'color'
    ? 'saturate(.7) contrast(1.1) sepia(.2)'
    : 'grayscale(1) sepia(.45) contrast(1.18) brightness(.96)';

/** move: Ken-Burns drift so still photos feel alive (0 = static; sign flips the pan direction) */
export const Photo: React.FC<{src: string; tone?: Tone; pos?: string; halftone?: boolean; style?: React.CSSProperties; move?: number}> = ({
  src,
  tone = 'sepia',
  pos = 'center',
  halftone = true,
  style,
  move = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = move ? Math.min(1, frame / (fps * 7)) : 0;
  const e = p * (2 - p);
  const kb = move ? `scale(${1.06 + 0.14 * e * Math.abs(move)}) translateX(${(e - 0.5) * 4 * Math.sign(move)}%)` : undefined;
  return (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...style}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: toneFilter(tone), transform: kb}} />
    {halftone && (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(20,12,4,.55) 32%, transparent 36%)',
          backgroundSize: '7px 7px',
          mixBlendMode: 'multiply',
          opacity: 0.32,
        }}
      />
    )}
  </div>
  );
};

// ---------- 3D camera ----------
export type Cam = {z0?: number; z1?: number; rx0?: number; rx1?: number; ry0?: number; ry1?: number; x0?: number; x1?: number; y0?: number; y1?: number};

/** Wraps the scene in a perspective world; children place themselves with `depth` (px, + = closer). */
export const World: React.FC<{dur: number; cam?: Cam; children: React.ReactNode}> = ({dur, cam = {}, children}) => {
  const {frame} = useLocal();
  const p = interpolate(frame, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const L = (a = 0, b = 0) => a + (b - a) * p;
  const z = L(cam.z0 ?? 0, cam.z1 ?? 160);
  return (
    <AbsoluteFill style={{perspective: 1400, perspectiveOrigin: '50% 45%', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          // flat camera: zoom + pan only (no rotation, which read as a page folding)
          transform: `translate3d(${L(cam.x0, cam.x1)}px, ${L(cam.y0, cam.y1)}px, ${z}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** layer at a given depth; scale-compensated so its on-screen size at z=0 matches its CSS size */
export const Layer: React.FC<{depth?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth = 0, children, style}) => {
  const comp = (1400 - depth) / 1400;
  return (
    <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `translateZ(${depth}px) scale(${comp})`, ...style}}>{children}</AbsoluteFill>
  );
};

export const Backdrop: React.FC<{src?: string; color?: string; tone?: Tone; pos?: string; dim?: number; blur?: number; move?: number}> = ({
  move = 0,
  src,
  color = PAL.paper,
  tone,
  pos,
  dim = 0,
  blur = 0,
}) => (
  <Layer depth={-500}>
    <AbsoluteFill style={{transform: 'scale(1.12)', background: paperBg(color)}}>
      {src && <Photo src={src} tone={tone} pos={pos} move={move} style={{filter: blur ? `blur(${blur}px)` : undefined}} />}
      {dim > 0 && <AbsoluteFill style={{background: `rgba(15,10,5,${dim})`}} />}
    </AbsoluteFill>
  </Layer>
);

// ---------- collage elements ----------
type Anim = 'pop' | 'drop' | 'slideL' | 'slideR' | 'rise' | 'fade';

const useEnter = (anim: Anim, delay: number) => {
  const {frame, fps} = useLocal();
  const s = pop(frame, fps, delay, anim === 'drop' ? 9 : 11);
  const o = interpolate(frame - delay * fps, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  let tf = '';
  if (anim === 'pop') tf = `scale(${s})`;
  if (anim === 'drop') tf = `translateY(${(1 - s) * -700}px) rotate(${(1 - s) * 8}deg)`;
  if (anim === 'slideL') tf = `translateX(${(1 - s) * -1200}px)`;
  if (anim === 'slideR') tf = `translateX(${(1 - s) * 1200}px)`;
  if (anim === 'rise') tf = `translateY(${(1 - s) * 500}px)`;
  return {transform: tf, opacity: anim === 'fade' ? interpolate(frame - delay * fps, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : o};
};

export const Card: React.FC<{
  src: string;
  x: number; // center, % of width
  y: number; // center, % of height
  w: number; // % of width
  ratio?: number; // h / w of photo area
  rot?: number;
  delay?: number;
  anim?: Anim;
  frame?: 'torn' | 'polaroid' | 'clean';
  tone?: Tone;
  pos?: string;
  seed?: string;
  caption?: string;
  move?: number;
}> = ({src, x, y, w, ratio = 0.72, rot = 0, delay = 0, anim = 'pop', frame = 'torn', tone = 'sepia', pos, seed = src, caption, move = 0}) => {
  const enter = useEnter(anim, delay);
  const W = (w / 100) * 1080;
  const rim = frame === 'polaroid' ? W * 0.05 : W * 0.035;
  const bottom = frame === 'polaroid' ? W * 0.17 : rim;
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: W,
        transform: `translate(-50%,-50%) rotate(${rot}deg)`,
        filter: 'drop-shadow(10px 18px 14px rgba(20,12,4,.5))',
        ...{opacity: enter.opacity},
      }}
    >
      <div style={{transform: enter.transform}}>
        <div
          style={{
            background: paperBg(),
            padding: `${rim}px ${rim}px ${bottom}px ${rim}px`,
            clipPath: frame === 'torn' ? tornClip(seed, 1.4) : undefined,
          }}
        >
          <div style={{position: 'relative', width: '100%', height: W * ratio, clipPath: frame === 'torn' ? tornClip(seed + 'in', 0.9) : undefined}}>
            <Photo src={src} tone={tone} pos={pos} move={move} />
          </div>
          {caption && (
            <div style={{fontFamily: 'Elite', fontSize: W * 0.055, color: PAL.ink, textAlign: 'center', marginTop: W * 0.03}}>{caption}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Title: React.FC<{
  text: string;
  y: number;
  size: number; // px
  x?: number;
  delay?: number;
  style?: 'block' | 'serif' | 'night';
  anim?: Anim;
  rot?: number;
  maxW?: number;
}> = ({text, y, size, x = 50, delay = 0.15, style = 'block', anim = 'pop', rot = 0, maxW = 940}) => {
  const enter = useEnter(anim, delay);
  const depth = Math.round(size * 0.07);
  const shadow = Array.from({length: depth})
    .map((_, i) => `${(i + 1) * 0.6}px ${i + 1}px 0 ${PAL.accent}`)
    .join(',');
  const common: React.CSSProperties = {
    position: 'absolute',
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(-50%,-50%) rotate(${rot}deg)`,
    width: maxW,
    textAlign: 'center',
    lineHeight: 0.95,
    opacity: enter.opacity,
  };
  if (style === 'serif')
    return (
      <div style={common}>
        <div style={{transform: enter.transform, fontFamily: 'Abril', fontSize: size, color: PAL.ink, textShadow: '0 6px 18px rgba(0,0,0,.25)'}}>{text}</div>
      </div>
    );
  return (
    <div style={common}>
      <div
        style={{
          transform: enter.transform,
          fontFamily: 'Anton',
          fontSize: size,
          textTransform: 'uppercase',
          color: style === 'night' ? '#F3E7CC' : PAL.paper,
          WebkitTextStroke: `${Math.max(3, size / 40)}px ${PAL.ink}`,
          paintOrder: 'stroke fill',
          textShadow: `${shadow}, ${depth}px ${depth * 1.6}px 22px rgba(0,0,0,.45)`,
          letterSpacing: size * 0.01,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Tag: React.FC<{text: string; x: number; y: number; delay?: number; rot?: number; size?: number; anim?: Anim; bg?: string}> = ({
  text,
  x,
  y,
  delay = 0.5,
  rot = -2,
  size = 46,
  anim = 'slideR',
  bg = PAL.accent,
}) => {
  const enter = useEnter(anim, delay);
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${rot}deg)`, opacity: enter.opacity}}>
      <div
        style={{
          transform: enter.transform,
          background: bg,
          color: '#fff',
          fontFamily: 'Archivo',
          fontSize: size,
          padding: `${size * 0.28}px ${size * 0.5}px`,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          boxShadow: '6px 10px 14px rgba(0,0,0,.4)',
          clipPath: tornClip(text, 0.8, 18),
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Stamp: React.FC<{text: string; x?: number; y: number; size?: number; delay?: number; rot?: number}> = ({
  text,
  x = 50,
  y,
  size = 110,
  delay = 0.2,
  rot = -7,
}) => {
  const {frame, fps} = useLocal();
  const s = spring({frame: frame - delay * fps, fps, config: {damping: 14, stiffness: 260}});
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`,
        opacity: s > 0.02 ? 0.92 : 0,
        border: `${size / 12}px solid ${PAL.accent}`,
        padding: `${size * 0.12}px ${size * 0.3}px`,
        color: PAL.accent,
        fontFamily: 'Abril',
        fontSize: size,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        maskImage: 'radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,.75) 100%)',
      }}
    >
      {text}
    </div>
  );
};

/** typed telegram / document card */
export const Telegram: React.FC<{lines: string[]; x: number; y: number; w: number; rot?: number; delay?: number; header?: string; cps?: number}> = ({
  lines,
  x,
  y,
  w,
  rot = 2,
  delay = 0.1,
  header = 'MARCONI WIRELESS',
  cps = 42,
}) => {
  const {frame, fps} = useLocal();
  const enter = useEnter('rise', delay);
  const full = lines.join('\n');
  const n = Math.max(0, Math.floor((frame / fps - delay - 0.35) * cps));
  const shown = full.slice(0, n);
  const W = (w / 100) * 1080;
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: W,
        transform: `translate(-50%,-50%) rotate(${rot}deg)`,
        filter: 'drop-shadow(10px 18px 14px rgba(20,12,4,.5))',
        opacity: enter.opacity,
      }}
    >
      <div style={{transform: enter.transform, background: paperBg('#E9DDC2'), padding: W * 0.07, clipPath: tornClip('tg' + header, 1.1)}}>
        <div style={{fontFamily: 'Archivo', fontSize: W * 0.055, color: PAL.accent, borderBottom: `4px double ${PAL.ink}`, paddingBottom: 12, marginBottom: 18}}>
          {header}
        </div>
        <div style={{fontFamily: 'Elite', fontSize: W * 0.058, color: PAL.ink, whiteSpace: 'pre-wrap', lineHeight: 1.35, minHeight: W * 0.058 * 1.35 * lines.length}}>
          {shown}
          <span style={{opacity: frame % 16 < 8 ? 1 : 0}}>▌</span>
        </div>
      </div>
    </div>
  );
};

// ---------- word-synced captions ----------
export type Word = {w: string; s: number; e: number};

export const Captions: React.FC<{words: Word[]; y?: number}> = ({words, y = 80}) => {
  const {frame, fps} = useLocal();
  const t = frame / fps;
  // chunk into groups of <=3 words, break on sentence punctuation
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.!?,]$/.test(w.w) || cur.length >= 3 || (words[i + 1] && words[i + 1].s - w.e > 0.35);
    if (end) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const active = chunks.find((c, i) => t >= c[0].s - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0].s - 0.05 : c[c.length - 1].e + 0.4));
  if (!active) return null;
  const s = spring({frame: frame - Math.round(active[0].s * fps), fps, config: {damping: 12, stiffness: 220}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y}%`, display: 'flex', justifyContent: 'center', transform: `scale(${0.85 + 0.15 * s})`}}>
      <div style={{display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 920}}>
        {active.map((w, i) => {
          const on = t >= w.s - 0.03;
          return (
            <span
              key={i}
              style={{
                fontFamily: 'Anton',
                fontSize: 82,
                textTransform: 'uppercase',
                color: on && t < w.e + 0.05 ? '#FFD84A' : '#FFFFFF',
                WebkitTextStroke: '9px #120d08',
                paintOrder: 'stroke fill',
                textShadow: '0 8px 18px rgba(0,0,0,.5)',
                opacity: on ? 1 : 0.35,
              }}
            >
              {w.w.replace(/[.,!?]+$/, '')}
            </span>
          );
        })}
      </div>
    </div>
  );
};
