// "Studio" style reel: beat-synced kinetic type + collage cut-outs, cream / emerald / lime palette.
// Story: the 1911 theft of the Mona Lisa. Music: public/ml/music.wav (120 bpm, make_beat.py).
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Grain, Photo, tornClip} from './kit';
import {Counter, OldTV, Newspaper, Tracker} from './anim';
import words from '../public/ml/words.json';

const FPS = 30;
const BPM = 120;
const BF = (60 / BPM) * FPS; // 15 frames per beat
export const ML_BEATS = 84; // 42 s at 120 bpm
export const ML_FRAMES = ML_BEATS * BF;

const C = {cream: '#F4F1EA', green: '#1F5C45', deep: '#123A2C', sage: '#8FB39A', ink: '#111111', lime: '#C8F560', white: '#FFFFFF'};

const ML_FONTS = `
@font-face{font-family:Inter;src:url(${staticFile('fonts/Inter.ttf')});font-weight:100 900}
@font-face{font-family:SerifI;src:url(${staticFile('fonts/InstrumentSerif-Italic.ttf')})}
@font-face{font-family:Anton;src:url(${staticFile('fonts/Anton-Regular.ttf')})}
@font-face{font-family:Abril;src:url(${staticFile('fonts/AbrilFatface-Regular.ttf')})}
@font-face{font-family:Archivo;src:url(${staticFile('fonts/ArchivoBlack-Regular.ttf')})}
@font-face{font-family:Elite;src:url(${staticFile('fonts/SpecialElite-Regular.ttf')})}
`;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const useF = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps};
};

// ---------------------------------------------------------------------------
// kinetic word: snaps in exactly on its beat with an elastic overshoot
// ---------------------------------------------------------------------------
type W = {b: number; text: string; y: number; size?: number; font?: 'sans' | 'serif' | 'display'; color?: string; pill?: string; x?: number; rot?: number};

const Word: React.FC<W & {shotB: number}> = ({b, text, y, size = 120, font = 'sans', color = C.ink, pill, x = 50, rot = 0, shotB}) => {
  const {frame, fps} = useF();
  const at = (b - shotB) * BF;
  const s = b === 0 ? 1 : spring({frame: frame - at, fps, config: {damping: 9, stiffness: 320, mass: 0.6}});
  if (frame < at && b !== 0) return null;
  const fam = font === 'serif' ? 'SerifI' : font === 'display' ? 'Anton' : 'Inter';
  const weight = font === 'sans' ? 900 : 400;
  const wob = Math.sin((frame - at) / 9) * 0.8;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${rot + wob * 0.3}deg) scale(${s})`, whiteSpace: 'nowrap'}}>
      <div style={{
        fontFamily: fam, fontWeight: weight, fontSize: size, lineHeight: 1, color, letterSpacing: font === 'sans' ? -size * 0.04 : 0,
        textTransform: font === 'display' ? 'uppercase' : undefined,
        background: pill, padding: pill ? `${size * 0.1}px ${size * 0.25}px ${size * 0.14}px` : undefined, borderRadius: pill ? size * 0.2 : undefined,
        textShadow: pill ? undefined : '0 10px 30px rgba(0,0,0,.18)',
      }}>{text}</div>
    </div>
  );
};

// floating cut-out with slow 3D sway + entrance slam
const Float: React.FC<{src: string; x: number; y: number; w: number; at?: number; from?: 'up' | 'down' | 'pop' | 'left' | 'right'; sway?: number; tone?: string; children?: React.ReactNode}> = ({
  src, x, y, w, at = 0, from = 'pop', sway = 10, tone = 'none', children,
}) => {
  const {frame, fps} = useF();
  const s = at === 0 && from === 'pop' ? 1 : spring({frame: frame - at * BF, fps, config: {damping: 12, stiffness: 220, mass: 0.7}});
  const t = frame / fps;
  const enter = from === 'up' ? `translateY(${(1 - s) * -1400}px)` : from === 'down' ? `translateY(${(1 - s) * 1400}px)` : from === 'left' ? `translateX(${(1 - s) * -1200}px)` : from === 'right' ? `translateX(${(1 - s) * 1200}px)` : `scale(${s})`;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: (w / 100) * 1080, transform: 'translate(-50%,-50%)', perspective: 1200}}>
      <div style={{transform: `${enter} rotateY(${Math.sin(t * 1.3) * sway}deg) rotateZ(${Math.sin(t * 0.9) * 1.5}deg) translateY(${Math.sin(t * 1.8) * 12}px)`, opacity: frame < at * BF ? 0 : 1, position: 'relative'}}>
        <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: `${tone} drop-shadow(0 30px 30px rgba(0,0,0,.35))`}} />
        {children}
      </div>
    </div>
  );
};

const Card: React.FC<{src: string; x: number; y: number; w: number; h: number; at?: number; rot?: number; tone?: any; torn?: boolean; pos?: string}> = ({src, x, y, w, h, at = 0, rot = 0, tone = 'color', torn, pos}) => {
  const {frame, fps} = useF();
  const s = at === 0 ? 1 : spring({frame: frame - at * BF, fps, config: {damping: 11, stiffness: 240}});
  const t = frame / fps;
  if (frame < at * BF) return null;
  return (
    <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: (w / 100) * 1080, height: (h / 100) * 1920,
      transform: `translate(-50%,-50%) rotate(${rot + Math.sin(t) * 0.6}deg) scale(${s})`, filter: 'drop-shadow(0 26px 26px rgba(0,0,0,.35))'}}>
      <div style={{position: 'absolute', inset: 0, background: C.white, padding: 14, clipPath: torn ? tornClip(src, 1.2) : undefined, borderRadius: torn ? 0 : 18}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: torn ? 0 : 10, overflow: 'hidden'}}>
          <Photo src={src} tone={tone} halftone={false} move={1} pos={pos} />
        </div>
      </div>
    </div>
  );
};

const Bg: React.FC<{c: string; dots?: boolean}> = ({c, dots = true}) => (
  <AbsoluteFill style={{background: c}}>
    {dots && <AbsoluteFill style={{backgroundImage: `radial-gradient(${c === C.cream ? 'rgba(31,92,69,.13)' : 'rgba(255,255,255,.07)'} 2px, transparent 2.5px)`, backgroundSize: '36px 36px'}} />}
  </AbsoluteFill>
);

// rotating sunburst behind a hero
const Rays: React.FC<{color: string; opacity?: number}> = ({color, opacity = 0.6}) => {
  const {frame} = useF();
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1080} height={1920} viewBox="-540 -960 1080 1920" style={{transform: `rotate(${frame * 0.4}deg)`}}>
        {Array.from({length: 18}).map((_, i) => {
          const a0 = (i / 18) * Math.PI * 2, a1 = a0 + Math.PI / 18;
          return <path key={i} d={`M0 0 L${Math.cos(a0) * 1600} ${Math.sin(a0) * 1600} L${Math.cos(a1) * 1600} ${Math.sin(a1) * 1600} Z`} fill={color} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** the famous empty wall: frame outline + four iron hooks popping one per beat */
const EmptyWall: React.FC<{hooks: number[]; shotB: number}> = ({hooks: hb, shotB}) => {
  const {frame, fps} = useF();
  const hooks = [[-210, -300], [210, -300], [-210, 300], [210, 300]];
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}}>
      <svg width={760} height={980} viewBox="-380 -490 760 980" style={{overflow: 'visible'}}>
        <rect x={-300} y={-400} width={600} height={800} fill="rgba(0,0,0,.07)" stroke={C.green} strokeWidth={6} strokeDasharray="26 18" />
        {hooks.map(([hx, hy], i) => {
          const s = spring({frame: frame - (hb[i] - shotB) * BF, fps, config: {damping: 8, stiffness: 300}});
          return (
            <g key={i} transform={`translate(${hx} ${hy}) scale(${s})`}>
              <circle r={22} fill={C.ink} />
              <path d="M0 0 L0 50 Q0 80 -26 80" fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** hourglass with running sand */
const Hourglass: React.FC<{x?: number; y?: number}> = ({x = 50, y = 45}) => {
  const {frame} = useF();
  const p = (frame % 120) / 120;
  const flip = Math.floor(frame / 120) % 2 ? 180 : 0;
  return (
    <svg style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${flip + Math.sin(frame / 20) * 4}deg)`, filter: 'drop-shadow(0 24px 24px rgba(0,0,0,.35))'}} width={420} height={620} viewBox="-210 -310 420 620">
      <rect x={-200} y={-310} width={400} height={40} rx={12} fill="#8A5A2B" />
      <rect x={-200} y={270} width={400} height={40} rx={12} fill="#8A5A2B" />
      <path d="M-160 -270 Q-160 -40 -14 0 Q-160 40 -160 270 L160 270 Q160 40 14 0 Q160 -40 160 -270 Z" fill="rgba(255,255,255,.55)" stroke={C.ink} strokeWidth={8} />
      <path d={`M${-150 + 140 * p} ${-250 + 240 * p} Q0 ${-20 + 10 * p} ${150 - 140 * p} ${-250 + 240 * p} Z`} fill="#E3B25C" />
      <path d={`M-150 260 Q0 ${260 - 230 * p} 150 260 Z`} fill="#E3B25C" />
      <line x1={0} y1={0} x2={0} y2={250} stroke="#E3B25C" strokeWidth={6} strokeDasharray="8 8" strokeDashoffset={-frame * 3} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// shots (beats)
// ---------------------------------------------------------------------------
type Shot = {b: number; e: number; bg: string; words: W[]; body?: React.ReactNode; shakeAt?: number};

const SHOTS: Shot[] = [
  {b: 0, e: 7.0, bg: C.green, body: (<>
    <Rays color={C.deep} opacity={0.5} />
    <Float src="ml/cut_monalisa.webp" x={50} y={66} w={74} sway={14} />
  </>), words: [
    {b: 0, text: 'In 1911,', y: 17, font: 'serif', size: 150, color: C.cream},
    {b: 2.68, text: 'someone stole', y: 25.5, size: 118, color: C.cream},
    {b: 4.44, text: 'THE MONA LISA', y: 35, font: 'display', size: 148, color: C.ink, pill: C.lime, rot: -3},
  ]},
  {b: 7.0, e: 11.0, bg: C.cream, body: (<>
    <Card src="ml/louvre2.jpg" x={50} y={55} w={90} h={34} rot={2} torn />
  </>), words: [
    {b: 7.24, text: 'Right off', y: 18, size: 140},
    {b: 8.24, text: 'the wall', y: 28, font: 'serif', size: 170, color: C.green},
    {b: 8.92, text: 'of the Louvre.', y: 80, size: 110, color: C.cream, pill: C.green, rot: -2},
  ]},
  {b: 11.0, e: 21.6, bg: C.sage, body: <EmptyWall hooks={[16.08, 16.76, 17.72, 18.56]} shotB={11} />, words: [
    {b: 11.28, text: 'Nobody noticed', y: 12, size: 112, color: C.ink},
    {b: 12.8, text: 'for over a day.', y: 20, font: 'serif', size: 140, color: C.cream},
    {b: 16.0, text: 'Just four', y: 80, size: 110, color: C.ink},
    {b: 17.64, text: 'iron hooks.', y: 87, font: 'serif', size: 130, color: C.cream},
  ]},
  {b: 21.6, e: 29.6, bg: C.cream, body: (<>
    <Card src="ml/picasso.jpg" x={50} y={50} w={64} h={42} rot={-3} at={1.92} tone="bw" pos="50% 40%" />
  </>), words: [
    {b: 21.92, text: 'Police', y: 13, size: 130},
    {b: 22.2, text: 'questioned…', y: 21, font: 'serif', size: 140, color: C.green},
    {b: 23.44, text: 'PABLO PICASSO', y: 78, font: 'display', size: 150, pill: C.lime, rot: 2},
    {b: 26.76, text: '(he was innocent)', y: 86, font: 'serif', size: 80, color: C.green},
  ]},
  {b: 29.6, e: 34.3, bg: C.green, body: <Rays color={C.deep} opacity={0.6} />, words: [
    {b: 29.84, text: 'So', y: 26, font: 'display', size: 300, color: C.cream},
    {b: 30.2, text: 'who', y: 41, font: 'display', size: 300, color: C.cream},
    {b: 31.72, text: 'did', y: 56, font: 'display', size: 300, color: C.cream},
    {b: 32.96, text: 'it?', y: 72, font: 'serif', size: 340, color: C.lime},
  ]},
  {b: 34.3, e: 41.3, bg: C.cream, shakeAt: 34.64, body: (<>
    <Rays color="#E9E3D3" opacity={1} />
    <Float src="ml/cut_peruggia.webp" x={50} y={58} w={88} at={0} from="up" sway={8} tone="grayscale(1) contrast(1.1)">
      <Tracker x={46} y={24} w={360} h={420} label="SUSPECT" read={() => '#378.699'} delay={0.3} color={C.lime} />
    </Float>
  </>), words: [
    {b: 34.56, text: 'A Louvre', y: 11, size: 130},
    {b: 35.88, text: 'handyman.', y: 20, font: 'serif', size: 170, color: C.green},
    {b: 38.2, text: 'Vincenzo Peruggia', y: 87, size: 96, color: C.cream, pill: C.ink, rot: -2},
  ]},
  {b: 41.3, e: 48.5, bg: C.green, body: (<>
    <Card src="ml/mugshot.jpg" x={50} y={52} w={88} h={44} rot={-2} tone="bw" />
  </>), words: [
    {b: 41.6, text: 'He hid in a closet,', y: 12, size: 92, color: C.cream},
    {b: 44.32, text: 'walked out', y: 20, font: 'serif', size: 140, color: C.lime},
    {b: 45.36, text: 'with it', y: 80, size: 120, color: C.cream},
    {b: 45.96, text: 'under his smock.', y: 87, font: 'serif', size: 120, color: C.cream},
  ]},
  {b: 48.5, e: 56.0, bg: C.cream, body: <Hourglass y={52} />, words: [
    {b: 48.76, text: 'For', y: 13, font: 'serif', size: 150, color: C.green},
    {b: 49.08, text: '2 YEARS', y: 22, font: 'display', size: 220, pill: C.lime, rot: -2},
    {b: 50.92, text: 'she sat in a trunk', y: 79, size: 96},
    {b: 53.08, text: 'in his Paris room.', y: 86, font: 'serif', size: 120, color: C.green},
  ]},
  {b: 56.0, e: 63.1, bg: C.green, body: (<>
    <OldTV src="ml/monalisa.jpg" y={52} w={86} tone="color" delay={0} />
  </>), words: [
    {b: 56.24, text: '1913:', y: 15, font: 'display', size: 200, color: C.lime},
    {b: 59.4, text: 'caught in Florence', y: 80, size: 100, color: C.cream},
    {b: 61.44, text: 'selling it.', y: 87, font: 'serif', size: 130, color: C.cream},
  ]},
  {b: 63.1, e: 64.0, bg: C.ink, words: [
    {b: 63.22, text: 'But…', y: 50, font: 'serif', size: 220, color: C.cream},
  ]},
  {b: 64.0, e: 76.1, bg: C.cream, shakeAt: 64.16, body: (<>
    <Rays color={C.lime} opacity={0.55} />
    <Float src="ml/cut_monalisa.webp" x={50} y={47} w={58} at={0} from="up" sway={16} />
  </>), words: [
    {b: 64.08, text: 'Before:', y: 10, font: 'serif', size: 120, color: C.green},
    {b: 66.48, text: 'just a painting.', y: 17, size: 100},
    {b: 69.24, text: 'After:', y: 74, font: 'serif', size: 120, color: C.green},
    {b: 70.84, text: 'the most famous', y: 81, size: 96, pill: C.lime},
    {b: 72.44, text: 'painting on Earth.', y: 88, font: 'serif', size: 90, color: C.ink},
  ]},
  {b: 76.1, e: 84.0, bg: C.green, body: (<>
    <Rays color={C.deep} opacity={0.6} />
    <Float src="ml/cut_monalisa.webp" x={50} y={66} w={52} sway={12} />
  </>), words: [
    {b: 76.36, text: 'Follow', y: 18, font: 'display', size: 260, color: C.ink, pill: C.lime, rot: -3},
    {b: 77.12, text: 'for more untold', y: 30, size: 100, color: C.cream},
    {b: 78.76, text: 'history.', y: 37, font: 'serif', size: 150, color: C.cream},
  ]},
];

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const {frame} = useF();
  const g = frame + Math.round(s.b * BF);
  // snap-zoom at each cut and micro punch on every beat
  const snap = interpolate(frame, [0, 5], [1.14, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const sinceBeat = g % BF;
  const strong = Math.floor(g / BF) % 4 === 0;
  let lastWord = 99;
  for (const w of s.words) { const d = frame - (w.b - s.b) * BF; if (d >= 0) lastWord = Math.min(lastWord, d); }
  const punch = 1 + (strong ? 0.014 : 0.007) * Math.exp(-sinceBeat / 3) + 0.03 * Math.exp(-lastWord / 3);
  let sx = 0, sy = 0;
  if (s.shakeAt !== undefined) {
    const k = (frame - (s.shakeAt - s.b) * BF) / FPS;
    if (k >= 0 && k < 0.6) {
      const e = Math.exp(-k * 7) * 34;
      sx = Math.sin(k * 95) * e; sy = Math.cos(k * 80) * e;
    }
  }
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${snap * punch})`}}>
      <Bg c={s.bg} />
      {s.body}
      {s.words.map((w, i) => <Word key={i} {...w} shotB={s.b} />)}
    </AbsoluteFill>
  );
};

/** persistent top badge, like a studio overlay */
const Badge: React.FC = () => {
  const {frame} = useF();
  const dark = SHOTS.find((s) => frame >= s.b * BF && frame < s.e * BF)?.bg !== C.cream;
  return (
    <div style={{position: 'absolute', top: 56, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 16, opacity: frame > 10.8 * FPS ? 0 : 1}}>
      <div style={{width: 56, height: 56, borderRadius: 14, background: C.lime, display: 'grid', placeItems: 'center', fontFamily: 'Anton', fontSize: 38, color: C.ink}}>★</div>
      <div style={{background: dark ? C.cream : C.ink, color: dark ? C.ink : C.cream, fontFamily: 'Inter', fontWeight: 800, fontSize: 30, padding: '10px 22px', borderRadius: 14, whiteSpace: 'nowrap'}}>The greatest art heist in history</div>
    </div>
  );
};

export const MonaLisa: React.FC = () => {
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <style>{ML_FONTS}</style>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.round(s.b * BF)} durationInFrames={Math.round(s.e * BF) - Math.round(s.b * BF)} name={`s${i}`}>
          <ShotView s={s} />
          {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.12} />}
        </Sequence>
      ))}
      <Badge />
      <Grain opacity={0.08} />
      <Audio src={staticFile('ml/vo.mp3')} volume={1} />
      <Audio
        src={staticFile('ml/music.wav')}
        volume={(f) => {
          const t = f / FPS;
          let d = 99;
          for (const w of words as {s: number; e: number}[]) d = Math.min(d, t < w.s ? w.s - t : t > w.e ? t - w.e : 0);
          return 0.28 + 0.3 * Math.min(1, Math.max(0, (d - 0.15) / 0.5));
        }}
      />
    </AbsoluteFill>
  );
};
