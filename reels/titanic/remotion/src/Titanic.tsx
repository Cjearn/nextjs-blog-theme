import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {
  Backdrop, Captions, Card, Dust, FONTS, Flicker, Grain, Layer, PAL, Stamp, Tag, Telegram, Title, Vignette, World, Cam, useLocal,
} from './kit';
import timing from './timing.json';
import words from './words.json';

const FPS = 30;
const TRANS = 10; // frames of overlap between scenes
export const AUDIO_END = 79.8;
export const TOTAL_FRAMES = Math.ceil((AUDIO_END + 0.9) * FPS);

// ---------------------------------------------------------------------------
// Special animated pieces
// ---------------------------------------------------------------------------

/** Ship profile with 16 watertight compartments; the first 5 flood from the bow. */
export const HullDiagram: React.FC<{delay?: number}> = ({delay = 0.4}) => {
  const {frame, fps} = useLocal();
  const t = frame / fps - delay;
  const W = 960, H = 260, x0 = 60, y0 = 60, n = 16;
  const cw = (W - 120) / n;
  const enter = interpolate(t, [0, 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * enter})`, opacity: enter, filter: 'drop-shadow(8px 14px 12px rgba(0,0,0,.45))'}}>
      <svg width={W} height={H + 120} viewBox={`0 0 ${W} ${H + 120}`}>
        <defs>
          <clipPath id="hull">
            <path d={`M${x0 + 20} ${y0} L${W - 40} ${y0} L${W - 60} ${y0 + H - 40} Q${W - 80} ${y0 + H} ${W - 140} ${y0 + H} L${x0 + 90} ${y0 + H} Q${x0 + 30} ${y0 + H - 10} ${x0} ${y0 + 20} Z`} />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={W} height={H + 120} fill="#E9DDC2" />
        <g clipPath="url(#hull)">
          <rect x="0" y="0" width={W} height={H + 120} fill="#D9CBAE" />
          {Array.from({length: n}).map((_, i) => {
            const flooded = i < 5;
            const start = 0.35 + i * 0.28;
            const lvl = flooded ? interpolate(t, [start, start + 1.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)}) : 0;
            const x = x0 + 10 + i * cw;
            const wave = Math.sin(frame / 5 + i) * 4;
            return (
              <g key={i}>
                <rect x={x} y={y0 + H - H * lvl + wave} width={cw} height={H * lvl + 10} fill="#2C6E8F" opacity={0.88} />
              </g>
            );
          })}
          {Array.from({length: n + 1}).map((_, i) => (
            <line key={i} x1={x0 + 10 + i * cw} y1={y0 + 30} x2={x0 + 10 + i * cw} y2={y0 + H} stroke={PAL.ink} strokeWidth={4} />
          ))}
        </g>
        <path d={`M${x0 + 20} ${y0} L${W - 40} ${y0} L${W - 60} ${y0 + H - 40} Q${W - 80} ${y0 + H} ${W - 140} ${y0 + H} L${x0 + 90} ${y0 + H} Q${x0 + 30} ${y0 + H - 10} ${x0} ${y0 + 20} Z`} fill="none" stroke={PAL.ink} strokeWidth={7} />
        {[0.3, 0.42, 0.54, 0.66].map((f, i) => (
          <rect key={i} x={x0 + W * f} y={y0 - 70} width={44} height={70} fill={PAL.accent} stroke={PAL.ink} strokeWidth={5} />
        ))}
        <text x={x0 + 10} y={y0 + H + 60} fontFamily="Elite" fontSize={34} fill={PAL.ink}>BOW</text>
        <text x={W - 150} y={y0 + H + 60} fontFamily="Elite" fontSize={34} fill={PAL.ink}>STERN</text>
        <text x={x0 + 10 + 2.5 * cw} y={y0 + H + 105} textAnchor="middle" fontFamily="Archivo" fontSize={36} fill={PAL.accent} opacity={interpolate(t, [1.8, 2.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
          1 · 2 · 3 · 4 · 5
        </text>
      </svg>
    </div>
  );
};

/** dashed route line Southampton -> New York drawn over time */
export const Route: React.FC<{delay?: number}> = ({delay = 0.6}) => {
  const {frame, fps} = useLocal();
  const p = interpolate(frame / fps - delay, [0, 1.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const L = 900;
  return (
    <svg style={{position: 'absolute', left: 60, top: 1180}} width={960} height={260}>
      <path d="M40 200 Q 480 -40 920 160" fill="none" stroke={PAL.ink} strokeWidth={7} strokeDasharray="22 16" strokeDashoffset={0} pathLength={L} style={{strokeDasharray: `${p * L} ${L}`}} />
      <circle cx={40} cy={200} r={16} fill={PAL.accent} stroke={PAL.ink} strokeWidth={5} />
      <circle cx={920} cy={160} r={16} fill={p > 0.98 ? PAL.accent : '#E9DDC2'} stroke={PAL.ink} strokeWidth={5} />
      <text x={10} y={250} fontFamily="Archivo" fontSize={34} fill={PAL.ink}>SOUTHAMPTON</text>
      <text x={950} y={225} textAnchor="end" fontFamily="Archivo" fontSize={34} fill={PAL.ink} opacity={p}>NEW YORK</text>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Scenes: index matches timing.json (one sentence each)
// ---------------------------------------------------------------------------
export type SceneDef = {cam?: Cam; sfx?: {src: string; at: number; vol?: number}[]; body: React.ReactNode};

const S: SceneDef[] = [
  // 1 They called it unsinkable.
  {cam: {z0: 0, z1: 220, ry0: -3, ry1: 2}, body: (<>
    <Backdrop src="img/ship.jpg" pos="50% 60%" />
    <Layer depth={160}><Title text="Titanic" y={24} size={230} delay={-0.4} /></Layer>
    <Layer depth={240}><Tag text="“Unsinkable”" x={64} y={37} delay={0.45} size={56} rot={-4} /></Layer>
  </>)},
  // 2 In 1912, the largest ship ever built
  {cam: {z0: 40, z1: 180, ry0: 3, ry1: -2}, body: (<>
    <Backdrop color={PAL.paper} />
    <Layer depth={60}><Card src="img/ship.jpg" x={50} y={47} w={92} rot={-2} ratio={0.74} /></Layer>
    <Layer depth={200}><Title text="1912" y={17} size={210} delay={0.2} /></Layer>
    <Layer depth={260}><Tag text="Largest ship ever built" x={50} y={68} delay={0.9} size={44} /></Layer>
  </>)},
  // 3 269 meters of steel built in Belfast
  {cam: {z0: 0, z1: 200, rx0: 2, rx1: -1}, body: (<>
    <Backdrop src="img/build.jpg" pos="40% 50%" />
    <Layer depth={140}><Title text="269 m" y={22} size={240} /></Layer>
    <Layer depth={220}><Card src="img/propellers.jpg" x={70} y={60} w={48} rot={6} frame="polaroid" delay={0.8} anim="drop" ratio={0.78} caption="Belfast, 1911" /></Layer>
    <Layer depth={260}><Tag text="Built in Belfast" x={32} y={41} delay={1.1} /></Layer>
  </>)},
  // 4 April 10th, Southampton for New York
  {cam: {z0: 30, z1: 170, ry0: -2, ry1: 3}, body: (<>
    <Backdrop color={PAL.paper} />
    <Layer depth={50}><Card src="img/ship.jpg" x={50} y={43} w={90} rot={2} ratio={0.62} pos="50% 55%" /></Layer>
    <Layer depth={140}><Route delay={0.6} /></Layer>
    <Layer depth={220}><Title text="April 10" y={14} size={180} delay={0.1} /></Layer>
  </>)},
  // 5 More than 2,200 people were on board
  {cam: {z0: 0, z1: 240}, body: (<>
    <Backdrop src="img/promenade.jpg" dim={0.15} />
    <Layer depth={180}><Title text="2,200+" y={30} size={250} delay={0.25} /></Layer>
    <Layer depth={240}><Tag text="People on board" x={50} y={44} delay={0.8} /></Layer>
  </>)},
  // 6 millionaires in first class, families in third
  {cam: {z0: 20, z1: 160, ry0: 3, ry1: -3}, body: (<>
    <Backdrop color={PAL.paperDark} />
    <Layer depth={60}><Card src="img/staircase.jpg" x={38} y={33} w={70} rot={-4} ratio={0.8} anim="slideL" delay={0.05} /></Layer>
    <Layer depth={140}><Tag text="1st class" x={22} y={14} delay={0.5} rot={-5} /></Layer>
    <Layer depth={120}><Telegram header="PASSENGER LIST" x={60} y={66} w={70} rot={3} delay={1.3} cps={55} lines={['1ST CLASS ....... 324', '2ND CLASS ....... 284', '3RD CLASS ....... 709']} /></Layer>
  </>)},
  // 7 lifeboats for barely half
  {cam: {z0: 0, z1: 200, rx0: -1, rx1: 2}, body: (<>
    <Backdrop src="img/icesea.jpg" tone="night" dim={0.3} blur={3} />
    <Layer depth={70}><Card src="img/lifeboat.jpg" x={50} y={50} w={90} rot={2} ratio={0.74} /></Layer>
    <Layer depth={200}><Title text="Half" y={16} size={240} delay={0.6} /></Layer>
    <Layer depth={260}><Tag text="20 lifeboats · 1,178 seats" x={50} y={72} delay={1.2} size={42} /></Layer>
  </>)},
  // 8 radio received several ice warnings
  {cam: {z0: 20, z1: 170, ry0: -3, ry1: 2}, sfx: [{src: 'sfx/type.wav', at: 0.5, vol: 0.4}, {src: 'sfx/type.wav', at: 1.2, vol: 0.4}, {src: 'sfx/type.wav', at: 1.9, vol: 0.4}], body: (<>
    <Backdrop color={PAL.sepiaDark} />
    <Layer depth={60}><Card src="img/captain.jpg" x={28} y={27} w={46} rot={-5} frame="polaroid" ratio={1.15} pos="50% 25%" caption="Capt. E. J. Smith" /></Layer>
    <Layer depth={150}><Telegram header="S.S. CARONIA → TITANIC" x={56} y={64} w={84} rot={2} delay={0.35} cps={48}
      lines={['WESTBOUND STEAMERS REPORT', 'BERGS, GROWLERS AND FIELD', 'ICE IN 42 N, 49 TO 51 W.']} /></Layer>
    <Layer depth={230}><Tag text="Ice warnings" x={72} y={20} delay={0.7} rot={4} /></Layer>
  </>)},
  // 9 April 14th, 11:40pm
  {cam: {z0: 0, z1: 260}, sfx: [{src: 'sfx/tick.wav', at: 0.2}, {src: 'sfx/tick.wav', at: 0.7}, {src: 'sfx/tick.wav', at: 1.2}, {src: 'sfx/tick.wav', at: 1.7}], body: (<>
    <Backdrop src="img/iceberg_bw.jpg" tone="night" dim={0.45} />
    <Layer depth={180}><Title text="11:40 PM" y={30} size={220} style="night" delay={0.1} /></Layer>
    <Layer depth={240}><Tag text="April 14, 1912" x={50} y={43} delay={0.4} /></Layer>
  </>)},
  // 10 lookout rings the bell. Iceberg, right ahead!
  {cam: {z0: 0, z1: 320, rx0: 0, rx1: 3}, sfx: [{src: 'sfx/bell.wav', at: 0.6, vol: 0.8}, {src: 'sfx/bell.wav', at: 1.0, vol: 0.7}, {src: 'sfx/bell.wav', at: 1.4, vol: 0.6}], body: (<>
    <Backdrop src="img/iceberg_bw.jpg" tone="night" dim={0.25} pos="60% 50%" />
    <Layer depth={200}><Title text="Iceberg, right ahead!" y={26} size={170} style="night" delay={1.3} anim="pop" /></Layer>
  </>)},
  // 11 Too late. The iceberg scrapes the starboard side.
  {cam: {z0: 60, z1: 200, ry0: 4, ry1: -4}, sfx: [{src: 'sfx/boom.wav', at: 0.9, vol: 0.9}], body: (<>
    <Backdrop color={PAL.night} />
    <Layer depth={60}><Card src="img/iceberg.jpg" x={50} y={50} w={92} rot={-2} ratio={0.8} /></Layer>
    <Layer depth={220}><Title text="Too late" y={15} size={210} delay={0.05} /></Layer>
    <Layer depth={260}><Tag text="Starboard side" x={60} y={27} delay={1.4} rot={3} /></Layer>
  </>)},
  // 12 Five compartments flood. She could survive only four.
  {cam: {z0: 0, z1: 120, ry0: -2, ry1: 2}, body: (<>
    <Backdrop color={PAL.paper} />
    <Layer depth={80}><HullDiagram delay={0.2} /></Layer>
    <Layer depth={200}><Title text="5 flooded" y={22} size={200} delay={0.1} /></Layer>
    <Layer depth={240}><Tag text="Max survivable: 4" x={50} y={70} delay={2.0} /></Layer>
  </>)},
  // 13 Her designer knows it. The ship is doomed.
  {cam: {z0: 20, z1: 200}, body: (<>
    <Backdrop src="img/build.jpg" tone="bw" dim={0.35} blur={2} />
    <Layer depth={80}><Card src="img/build.jpg" x={50} y={46} w={84} rot={3} ratio={0.72} /></Layer>
    <Layer depth={160}><Tag text="Designer: Thomas Andrews" x={50} y={21} delay={0.3} size={42} /></Layer>
    <Layer depth={260}><Stamp text="Doomed" y={64} size={150} delay={1.5} /></Layer>
  </>)},
  // 14 The first lifeboats leave half empty.
  {cam: {z0: 0, z1: 220, ry0: 3, ry1: -2}, body: (<>
    <Backdrop src="img/lifeboat.jpg" tone="night" dim={0.35} />
    <Layer depth={180}><Title text="Half empty" y={28} size={200} delay={0.3} /></Layer>
    <Layer depth={240}><Tag text="Lifeboat 1: 12 aboard, 40 seats" x={50} y={42} delay={0.9} size={40} /></Layer>
  </>)},
  // 15 On deck, the band keeps playing.
  {cam: {z0: 0, z1: 180, ry0: -2, ry1: 2}, body: (<>
    <Backdrop src="img/promenade.jpg" tone="night" dim={0.35} />
    <Layer depth={160}><Title text="The band played on" y={28} size={170} delay={0.3} /></Layer>
  </>)},
  // 16 At 2:20am, breaks in two and disappears.
  {cam: {z0: 0, z1: 260, y0: 0, y1: -60}, sfx: [{src: 'sfx/boom.wav', at: 1.6, vol: 1}], body: (<>
    <Backdrop src="img/sinking.jpg" tone="sepia" pos="50% 40%" />
    <Layer depth={180}><Title text="2:20 AM" y={14} size={220} delay={0.1} /></Layer>
    <Layer depth={240}><Tag text="Broke in two" x={66} y={26} delay={1.5} rot={4} /></Layer>
  </>)},
  // 17 Water -2°C. More than 1,500 people die.
  {cam: {z0: 0, z1: 200}, body: (<>
    <Backdrop src="img/icesea.jpg" tone="night" dim={0.4} />
    <Layer depth={160}><Title text="−2°C" y={22} size={230} style="night" delay={0.05} /></Layer>
    <Layer depth={200}><Title text="1,500+" y={48} size={250} delay={2.1} /></Layer>
    <Layer depth={260}><Tag text="Lives lost" x={50} y={61} delay={2.6} /></Layer>
  </>)},
  // 18 At dawn, Carpathia rescues about 700
  {cam: {z0: 30, z1: 190, ry0: 3, ry1: -3}, body: (<>
    <Backdrop color={PAL.paper} />
    <Layer depth={50}><Card src="img/carpathia.jpg" x={50} y={36} w={92} rot={-2} ratio={0.62} /></Layer>
    <Layer depth={140}><Card src="img/carp_deck.jpg" x={62} y={63} w={62} rot={5} frame="polaroid" delay={0.9} anim="drop" ratio={0.72} caption="Aboard the Carpathia" /></Layer>
    <Layer depth={200}><Title text="Carpathia" y={10} size={130} style="serif" delay={0.2} /></Layer>
    <Layer depth={260}><Tag text="≈700 survivors" x={28} y={55} delay={1.6} rot={-4} /></Layer>
  </>)},
  // 19 After the disaster, the law changed...
  {cam: {z0: 0, z1: 160, ry0: -2, ry1: 2}, body: (<>
    <Backdrop src="img/newsboy.jpg" dim={0.25} pos="30% 50%" />
    <Layer depth={160}><Title text="New laws" y={16} size={200} delay={0.2} /></Layer>
    <Layer depth={110}><Telegram header="SOLAS CONVENTION · 1914" x={50} y={58} w={88} rot={-2} delay={1.6} cps={40}
      lines={['LIFEBOATS FOR EVERYONE', 'RADIO WATCH 24 HOURS', 'ATLANTIC ICE PATROL']} /></Layer>
  </>)},
  // 20 Follow for the next untold story.
  {cam: {z0: 0, z1: 150}, body: (<>
    <Backdrop color={PAL.paper} />
    <Layer depth={60}><Card src="img/wreck.jpg" x={50} y={50} w={82} rot={-3} frame="polaroid" ratio={0.7} tone="color" caption="The wreck, 3,800 m deep" /></Layer>
    <Layer depth={240}><Stamp text="Follow" y={17} size={150} delay={0.3} /></Layer>
    <Layer depth={260}><Tag text="Next: an untold story" x={50} y={29} delay={0.8} /></Layer>
  </>)},
];

// ---------------------------------------------------------------------------
// scene wrapper with zoom-through + motion-blur transitions
// ---------------------------------------------------------------------------
const SceneShell: React.FC<{dur: number; first: boolean; last: boolean; def: SceneDef}> = ({dur, first, last, def}) => {
  const frame = useCurrentFrame();
  const inP = first ? 1 : interpolate(frame, [0, TRANS], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const outP = last ? 0 : interpolate(frame, [dur - TRANS, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const scale = (1 + 0.18 * (1 - inP)) * (1 + 0.45 * outP);
  const blur = 10 * (1 - inP) + 14 * outP;
  return (
    <AbsoluteFill style={{opacity: inP * (1 - outP * 0.95), transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
      <World dur={dur} cam={def.cam}>{def.body}</World>
    </AbsoluteFill>
  );
};

export const Titanic: React.FC = () => <Reel scenes={S} />;

export const Reel: React.FC<{scenes: SceneDef[]}> = ({scenes: S}) => {
  const {fps} = useVideoConfig();
  const starts = (timing as {start: number}[]).map((s, i) => (i === 0 ? 0 : Math.round((s.start - 0.3) * fps)));
  return (
    <AbsoluteFill style={{background: PAL.ink}}>
      <style>{FONTS}</style>
      {S.map((def, i) => {
        const from = starts[i];
        const to = i + 1 < S.length ? starts[i + 1] + TRANS : TOTAL_FRAMES;
        const dur = to - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`S${i + 1}`}>
            <SceneShell dur={dur} first={i === 0} last={i === S.length - 1} def={def} />
            {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} startFrom={0} />}
            {(def.sfx || []).map((x, k) => (
              <Sequence key={k} from={Math.round(x.at * fps)}>
                <Audio src={staticFile(x.src)} volume={x.vol ?? 0.6} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      <Flicker />
      <Grain opacity={0.13} />
      <Dust />
      <Vignette strength={0.5} />
      <Captions words={words as any} y={79} />
      <Audio src={staticFile('vo.mp3')} volume={1} />
      <Audio
        src={staticFile('music.wav')}
        volume={(f) => {
          // duck under the voice, swell in the gaps
          const t = f / fps;
          let d = 99;
          for (const w of words as {s: number; e: number}[]) {
            d = Math.min(d, t < w.s ? w.s - t : t > w.e ? t - w.e : 0);
          }
          const k = Math.min(1, Math.max(0, (d - 0.15) / 0.5));
          return 0.3 + 0.3 * k;
        }}
      />
    </AbsoluteFill>
  );
};
