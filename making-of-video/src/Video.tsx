import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/poppins/900.css';
import rawWords from '../src_words.json';

export const FPS = 30;
const VO_END = 39.29;
export const TOTAL = VO_END + 0.8;

// ---------- palette ----------
const ORANGE = '#D97757';
const RED = '#E63946';
const BLUE = '#2F6FEB';
const GREEN = '#2ECC71';
const YELLOW = '#FFC83D';
const CREAM = '#FFF4E0';
const INK = '#0A0F24';
const FONT = 'Poppins, sans-serif';

// ---------- easing helpers ----------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const pop = (t: number, t0: number, d = 0.45) => (t < t0 ? 0 : backOut(prog(t, t0, d)));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

// ---------- words / captions ----------
type W = { w: string; s: number; e: number };
const WORDS: W[] = (() => {
  const src = (rawWords as [string, number, number][]).map(([w, s, e]) => ({ w, s, e }));
  if (src[0]?.w === 'And') src.shift();
  const out: W[] = [];
  for (let i = 0; i < src.length; i++) {
    const cur = src[i], nxt = src[i + 1];
    if (nxt && nxt.w.startsWith('-')) { out.push({ w: cur.w + nxt.w, s: cur.s, e: nxt.e }); i++; continue; }
    out.push(cur);
  }
  return out;
})();
const GROUPS: W[][] = (() => {
  const gs: W[][] = [];
  let g: W[] = [];
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    if (g.length && (g.length >= 3 || /[.,?!:]$/.test(prev.w) || w.s - prev.e > 0.6)) { gs.push(g); g = []; }
    g.push(w);
  });
  if (g.length) gs.push(g);
  return gs;
})();
const KEY = new Set(['CLAUDE', '3D', 'AFTER', 'EFFECTS', 'BLENDER', 'TRENDING', 'FACT', 'SCRIPT', 'RETENTION', 'HOOK', 'BEATS', 'LOOP', 'AI', 'VOICE', 'WORD', 'CODES', 'CAPTIONS', 'TRANSITIONS', 'RENDERS', 'MINUTES', 'APPROVE', 'SKILL', 'COMMENT', 'NO']);
const norm = (w: string) => w.toUpperCase().replace(/[.,?!:]+$/, '');

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const gi = GROUPS.findIndex((g, i) => t >= g[0].s - 0.05 && (i === GROUPS.length - 1 ? t < VO_END + 0.6 : t < GROUPS[i + 1][0].s - 0.05));
  if (gi < 0) return null;
  const g = GROUPS[gi];
  return (
    <div style={{ position: 'absolute', top: 1500, left: 60, right: 60, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 26px' }}>
      {g.map((w, i) => {
        const vis = t >= w.s - 0.02;
        const p = pop(t, w.s - 0.02, 0.28);
        const k = KEY.has(norm(w.w));
        return (
          <span key={i} style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.15, letterSpacing: -1,
            color: k ? YELLOW : 'white', opacity: vis ? 1 : 0,
            transform: `scale(${vis ? 0.6 + 0.4 * p : 0.6}) translateY(${(1 - p) * 20}px)`,
            display: 'inline-block',
            WebkitTextStroke: '10px #0A0F24', paintOrder: 'stroke fill',
            textShadow: '0 8px 0 #0A0F24, 0 14px 28px rgba(0,0,0,0.55)',
          }}>{norm(w.w) + (/[?]$/.test(w.w) ? '?' : '')}</span>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const SCENES = [0, 4.9, 9.2, 13.1, 18.45, 23.15, 30.85, 33.65, 37.2, TOTAL + 1];
const BG: [string, string][] = [
  ['#5A2E22', '#1A0B07'], ['#2B2F5C', '#0B0C22'], ['#1E4F7A', '#07182A'], ['#3E1F6B', '#12061F'],
  ['#1C5A55', '#061A18'], ['#24357A', '#0A1233'], ['#2E5A1C', '#0B1A06'], ['#7A2430', '#220810'], ['#5A2E22', '#1A0B07'],
];
const sceneAt = (t: number) => SCENES.findIndex((s, i) => t >= s && t < SCENES[i + 1]);

// ---------- 3D primitives ----------
const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; map?: THREE.Texture }> = ({ c, r = 0.45, m = 0.05, e, ei = 0, map }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={ei} map={map ?? null} />
);
const Shadow: React.FC<{ y: number; s?: number; o?: number }> = ({ y, s = 1.6, o = 0.35 }) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s * 0.55, 1]}>
    <circleGeometry args={[1, 48]} />
    <meshBasicMaterial color="#000" transparent opacity={o} depthWrite={false} />
  </mesh>
);

// text drawn on a canvas, used as a texture on a plane
const useLabel = (text: string, bg: string, fg: string, w = 512, h = 256, size = 110) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, h * 0.22); g.fill();
    g.fillStyle = fg; g.font = `900 ${size}px Poppins, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + size * 0.05);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, bg, fg, w, h, size]);

const Tile: React.FC<{ text: string; bg: string; fg?: string; w?: number; h?: number; d?: number; size?: number } & any> = ({ text, bg, fg = 'white', w = 2.2, h = 1.1, d = 0.35, size = 110, ...p }) => {
  const tex = useLabel(text, bg, fg, 512, Math.round((512 * h) / w), size);
  return (
    <group {...p}>
      <RoundedBox args={[w, h, d]} radius={Math.min(0.16, h * 0.2)} smoothness={4}><Mat c={bg} r={0.35} /></RoundedBox>
      <mesh position={[0, 0, d / 2 + 0.005]}><planeGeometry args={[w * 0.96, h * 0.94]} /><meshStandardMaterial map={tex} transparent roughness={0.35} /></mesh>
    </group>
  );
};

// original mascot: a friendly rounded robot
const Bot: React.FC<{ t: number; blinkAt?: number[]; look?: number; wave?: number; point?: number } & any> = ({ t, blinkAt = [], look = 0, wave = 0, point = 0, ...p }) => {
  const blink = blinkAt.some((b) => t > b && t < b + 0.16) ? 0.12 : 1;
  const arm = (side: number, rot: number) => (
    <group position={[side * 0.72, -1.05, 0]} rotation={[0, 0, rot]}>
      <mesh position={[side * 0.0, -0.32, 0]}><capsuleGeometry args={[0.13, 0.5, 8, 16]} /><Mat c="#F2E8DC" r={0.5} /></mesh>
      <mesh position={[0, -0.72, 0]}><sphereGeometry args={[0.17, 20, 20]} /><Mat c={ORANGE} /></mesh>
    </group>
  );
  return (
    <group {...p}>
      <RoundedBox args={[1.7, 1.35, 1.25]} radius={0.32} smoothness={5}><Mat c={ORANGE} r={0.4} /></RoundedBox>
      <RoundedBox args={[1.35, 0.9, 0.1]} radius={0.04} smoothness={3} position={[0, -0.02, 0.6]}><Mat c="#1E1B2E" r={0.2} m={0.3} /></RoundedBox>
      {[-0.3, 0.3].map((x, i) => (
        <mesh key={i} position={[x + look * 0.06, 0.08, 0.67]} scale={[1, blink, 1]}><capsuleGeometry args={[0.09, 0.16, 8, 16]} /><meshBasicMaterial color="#9FF3FF" /></mesh>
      ))}
      <mesh position={[0, -0.22, 0.66]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.16, 0.035, 10, 24, Math.PI]} /><meshBasicMaterial color="#9FF3FF" /></mesh>
      <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.04, 0.04, 0.4, 10]} /><Mat c="#9AA4B5" m={0.6} r={0.3} /></mesh>
      <mesh position={[0, 1.08, 0]}><sphereGeometry args={[0.12, 20, 20]} /><Mat c={YELLOW} e={YELLOW} ei={0.6 + 0.4 * Math.sin(t * 6)} /></mesh>
      <RoundedBox args={[1.2, 0.95, 0.9]} radius={0.25} smoothness={4} position={[0, -1.25, 0]}><Mat c="#F2E8DC" r={0.5} /></RoundedBox>
      <mesh position={[0, -1.2, 0.46]}><circleGeometry args={[0.16, 24]} /><Mat c={ORANGE} /></mesh>
      {arm(-1, -0.25)}
      {arm(1, 0.25 + wave * (2.4 + Math.sin(t * 12) * 0.35) + point * 1.4)}
    </group>
  );
};

const Phone: React.FC<{ t: number } & any> = ({ t, ...p }) => (
  <group {...p}>
    <RoundedBox args={[2.0, 3.8, 0.2]} radius={0.22} smoothness={5}><Mat c="#15182A" r={0.25} m={0.4} /></RoundedBox>
    <mesh position={[0, 0, 0.105]}><planeGeometry args={[1.82, 3.58]} /><meshStandardMaterial color="#24357A" emissive="#24357A" emissiveIntensity={0.5} roughness={0.6} /></mesh>
    <mesh position={[0, 1.6, 0.11]}><planeGeometry args={[0.5, 0.09]} /><meshBasicMaterial color="#0A0F24" /></mesh>
  </group>
);

// small shapes that orbit / assemble: the "3D scene" being built
const Shapes: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <group scale={k}>
    <group position={[-0.45, 0.3, 0.4]} rotation={[t * 0.9, t * 1.2, 0]}><RoundedBox args={[0.6, 0.6, 0.6]} radius={0.1}><Mat c={RED} r={0.3} /></RoundedBox></group>
    <mesh position={[0.5, 0.45, 0.4]}><sphereGeometry args={[0.36, 32, 32]} /><Mat c={YELLOW} r={0.25} /></mesh>
    <mesh position={[0, -0.45, 0.4]} rotation={[t * 1.1, 0.4, t * 0.6]}><torusGeometry args={[0.36, 0.13, 20, 40]} /><Mat c={BLUE} r={0.3} /></mesh>
  </group>
);

const XMark: React.FC<{ s: number } & any> = ({ s, ...p }) => (
  <group {...p} scale={s}>
    <RoundedBox args={[5.4, 0.13, 0.13]} radius={0.06} rotation={[0, 0, -0.05]}><Mat c={RED} r={0.3} e={RED} ei={0.2} /></RoundedBox>
  </group>
);

const Check: React.FC<{ c?: string } & any> = ({ c = GREEN, ...p }) => (
  <group {...p}>
    <mesh><cylinderGeometry args={[0.55, 0.55, 0.22, 40]} /><Mat c={c} r={0.35} /></mesh>
    <group position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <RoundedBox args={[0.22, 0.09, 0.06]} radius={0.03} position={[-0.12, -0.04, 0]} rotation={[0, 0, -Math.PI / 4]}><Mat c="white" /></RoundedBox>
      <RoundedBox args={[0.46, 0.09, 0.06]} radius={0.03} position={[0.1, 0.06, 0]} rotation={[0, 0, Math.PI / 4]}><Mat c="white" /></RoundedBox>
    </group>
  </group>
);

const Magnifier: React.FC<any> = (p) => (
  <group {...p}>
    <mesh><torusGeometry args={[0.55, 0.11, 20, 48]} /><Mat c="#E4E8EF" m={0.6} r={0.25} /></mesh>
    <mesh position={[0, 0, -0.02]}><circleGeometry args={[0.55, 40]} /><meshStandardMaterial color="#9FD6FF" transparent opacity={0.35} roughness={0.1} /></mesh>
    <mesh position={[0.62, -0.62, 0]} rotation={[0, 0, Math.PI / 4]}><capsuleGeometry args={[0.1, 0.6, 8, 16]} /><Mat c="#2A3346" /></mesh>
  </group>
);

const Paper: React.FC<any> = (p) => (
  <group {...p}>
    <RoundedBox args={[2.2, 2.9, 0.06]} radius={0.03}><Mat c="#FFFDF7" r={0.8} /></RoundedBox>
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[-0.15 + (i % 3 === 2 ? -0.25 : 0), 1.1 - i * 0.26, 0.035]}><planeGeometry args={[i % 3 === 2 ? 1.2 : 1.7, 0.07]} /><meshBasicMaterial color="#C9D0DC" /></mesh>
    ))}
  </group>
);

const Gift: React.FC<{ open: number } & any> = ({ open, ...p }) => {
  return (
    <group {...p}>
      <RoundedBox args={[2.0, 1.5, 2.0]} radius={0.08}><Mat c={ORANGE} r={0.4} /></RoundedBox>
      <mesh position={[0, 0, 1.005]}><planeGeometry args={[0.35, 1.5]} /><Mat c={YELLOW} /></mesh>
      <mesh position={[1.005, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.35, 1.5]} /><Mat c={YELLOW} /></mesh>
      <group position={[0, 0.8 + open * 1.4, -open * 0.6]} rotation={[-open * 0.9, 0, open * 0.2]}>
        <RoundedBox args={[2.2, 0.35, 2.2]} radius={0.08}><Mat c="#E8896B" r={0.4} /></RoundedBox>
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.09, 12, 30]} /><Mat c={YELLOW} /></mesh>
      </group>
    </group>
  );
};

const Bubble: React.FC<{ t: number } & any> = ({ t, ...p }) => {
  const tex = useLabel('SKILL', 'white', INK, 768, 384, 210);
  return (
    <group {...p}>
      <RoundedBox args={[3.1, 1.55, 0.4]} radius={0.35} smoothness={5}><Mat c="white" r={0.3} /></RoundedBox>
      <mesh position={[0, 0, 0.205]}><planeGeometry args={[2.8, 1.4]} /><meshStandardMaterial map={tex} transparent roughness={0.3} /></mesh>
      <mesh position={[-0.9, -0.95, 0]} rotation={[0, 0, 0.5]}><coneGeometry args={[0.3, 0.6, 3]} /><Mat c="white" r={0.3} /></mesh>
      <mesh position={[1.45, 0.75, 0.3]} scale={0.9 + 0.1 * Math.sin(t * 8)}><sphereGeometry args={[0.3, 24, 24]} /><Mat c={RED} r={0.3} /></mesh>
    </group>
  );
};

const Sparkle: React.FC<{ t: number; n?: number; r?: number; y?: number }> = ({ t, n = 14, r = 2.2, y = 0 }) => (
  <group position={[0, y, 0]}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + t * 0.6;
      const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
      const rr = r + 0.35 * Math.sin(i * 2.3);
      return (
        <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a * 1.3 + i) * 1.2, Math.sin(a) * rr * 0.5]} scale={0.06 + 0.07 * tw} rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={i % 3 ? YELLOW : '#FFFFFF'} />
        </mesh>
      );
    })}
  </group>
);

// ---------- camera ----------
const CameraRig: React.FC<{ pos: [number, number, number]; look: [number, number, number] }> = ({ pos, look }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  return null;
};

// ---------- 3D scene by time ----------
const Scene3D: React.FC<{ t: number }> = ({ t }) => {
  const si = sceneAt(t);
  const s0 = SCENES[si], s1 = SCENES[si + 1];
  const lt = t - s0;
  const sp = clamp((t - s0) / (s1 - s0));
  let cam: [number, number, number] = [Math.sin(t * 0.4) * 0.6, 0.6, lerp(13, 11.5, easeOut(sp))];
  let look: [number, number, number] = [0, -0.1, 0];
  let content: React.ReactNode = null;

  if (si === 0) {
    // hook: phone whips in, shapes fly out of the screen, bot pops beside it
    const ent = easeOut(prog(t, 0, 0.6));
    const sh = backOut(prog(t, 0.45, 0.6));
    cam = [lerp(-1.2, 0.3, easeOut(prog(t, 0, 4.9))), 0.4, lerp(10, 11.8, easeOut(prog(t, 0, 4.9)))];
    content = (
      <>
        <group position={[lerp(0, -0.55, easeOut(prog(t, 3.2, 0.6))), lerp(-6, -0.2, ent), 0]} rotation={[0.08, lerp(-1.2, 0.2, ent), lerp(0.4, -0.05, ent)]}>
          <Phone t={t} />
          <group position={[0, lerp(0, 0.3, sh), lerp(0.1, 0.9, sh)]}><Shapes t={t} k={sh * 1.15} /></group>
        </group>
        <group position={[1.3, -0.95, 1.2]} scale={0.5 * pop(t, 3.3, 0.5)} rotation={[0, -0.4, 0]}>
          <Bot t={t} wave={easeOut(prog(t, 3.5, 0.3))} blinkAt={[4.4]} />
        </group>
      </>
    );
  } else if (si === 1) {
    // no After Effects, no Blender: tiles get crossed out, then bot says "here's how"
    const a = pop(lt, 0, 0.45), b = pop(t, 6.4, 0.45);
    const away = easeInOut(prog(t, 7.75, 0.5));
    cam = [Math.sin(lt * 0.6) * 0.5, 0.5, 11.5];
    content = (
      <>
        <group position={[0, 0.9 + away * 6, 0]} rotation={[0.1, -0.15, -0.04]}>
          <Tile text="After Effects" bg="#232845" w={3.0} h={1.0} size={78} scale={a} />
          <XMark s={pop(t, 5.45, 0.35) * 0.6} position={[0, 0, 0.35]} />
        </group>
        <group position={[0, -0.6 + away * 6, 0]} rotation={[0.1, 0.15, 0.04]}>
          <Tile text="Blender" bg="#232845" w={3.0} h={1.0} size={92} scale={b} />
          <XMark s={pop(t, 7.1, 0.35) * 0.6} position={[0, 0, 0.35]} />
        </group>
        <group position={[0, lerp(-6, -1.0, easeOut(prog(t, 7.8, 0.5))), 0.5]} scale={0.75} rotation={[0, Math.sin(lt * 2) * 0.15, 0]}>
          <Bot t={t} wave={easeOut(prog(t, 8.1, 0.3))} blinkAt={[8.7]} />
        </group>
      </>
    );
  } else if (si === 2) {
    // research: trend bars rise, magnifier sweeps, facts get checked
    cam = [Math.sin(lt * 0.5) * 0.8, 1.4, lerp(12.5, 11, easeOut(sp))];
    look = [0, -0.4, 0];
    const hs = [0.6, 0.9, 0.8, 1.4, 1.9, 2.6];
    content = (
      <>
        <group position={[-0.2, -2.0, 0]}>
          {hs.map((h, i) => {
            const g = easeOut(prog(lt, 0.1 + i * 0.12, 0.5));
            const hh = Math.max(0.01, h * g);
            return (
              <RoundedBox key={i} args={[0.42, hh, 0.42]} radius={0.06} position={[-1.25 + i * 0.52, hh / 2, 0]}>
                <Mat c={i === hs.length - 1 ? YELLOW : '#4A7BD8'} r={0.35} />
              </RoundedBox>
            );
          })}
          <Shadow y={0} s={2.0} o={0.25} />
        </group>
        <Magnifier position={[lerp(-1.2, 0.9, easeInOut(prog(lt, 0.4, 1.6))), lerp(-0.2, 0.3, easeInOut(prog(lt, 0.4, 1.6))), 1.0]} rotation={[0, 0, 0.1]} scale={0.85} />
        {[0, 1, 2].map((i) => (
          <Check key={i} position={[-1.0 + i * 1.0, 1.15, 1.2]} rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={0.6 * pop(t, 11.6 + i * 0.18, 0.4)} />
        ))}
      </>
    );
  } else if (si === 3) {
    // script: a page, then HOOK / BEATS / LOOP blocks stack up
    cam = [lerp(0.8, -0.6, easeInOut(sp)), 0.8, lerp(12, 11, easeOut(sp))];
    const blocks: [string, string, number][] = [['HOOK', RED, 15.8], ['BEATS', BLUE, 16.6], ['LOOP', GREEN, 17.6]];
    content = (
      <>
        <Paper position={[-0.6, lerp(5, 0.5, easeOut(prog(lt, 0, 0.5))), -1.6]} rotation={[0, 0.3, -0.06]} scale={0.85} />
        {blocks.map(([txt, c, at], i) => {
          const f = easeOut(prog(t, at - 0.05, 0.35));
          return f > 0 ? (
            <Tile key={i} text={txt} bg={c} w={2.0} h={0.75} d={0.45} size={130} position={[0.45, lerp(5, -1.15 + i * 0.8, f), 0.8]} scale={0.9} rotation={[0.08, -0.25, (1 - f) * 0.5]} />
          ) : null;
        })}
      </>
    );
  } else if (si === 4) {
    // voice: waveform bars pulse, then word chips light up in sequence on a timeline
    cam = [Math.sin(lt * 0.5) * 0.7, 0.6, lerp(12, 11, easeOut(sp))];
    const n = 15;
    const words = ['EVERY', 'SINGLE', 'WORD'];
    content = (
      <>
        <group position={[0, 0.7, 0]}>
          {Array.from({ length: n }).map((_, i) => {
            const talk = t < 22.6 ? 1 : 0.3;
            const h = 0.15 + talk * (0.5 + 0.5 * Math.sin(t * 13 + i * 0.9)) * (0.4 + 0.6 * Math.sin((i / (n - 1)) * Math.PI)) * 1.6 * easeOut(prog(lt, 0, 0.5));
            return (
              <RoundedBox key={i} args={[0.16, h, 0.16]} radius={0.06} position={[-1.68 + i * 0.24, 0, 0]}>
                <Mat c={i % 2 ? '#5BE3C8' : '#9FF3FF'} e="#5BE3C8" ei={0.25} r={0.3} />
              </RoundedBox>
            );
          })}
        </group>
        <group position={[0, -1.1, 0.4]}>
          <RoundedBox args={[3.6, 0.08, 0.08]} radius={0.03} position={[0, -0.5, 0]}><Mat c="#9AA4B5" /></RoundedBox>
          {words.map((w, i) => {
            const at = [21.48, 21.96, 22.34][i];
            const on = t >= at;
            return (
              <Tile key={w} text={w} bg={on ? YELLOW : '#2A3346'} fg={on ? INK : '#8A93A8'} w={1.12} h={0.55} d={0.25} size={110} position={[-1.22 + i * 1.22, 0.05 * Math.sin(t * 3 + i) + (on ? 0.12 * pop(t, at, 0.3) : 0), 0]} scale={pop(t, 19.9 + i * 0.12, 0.4)} />
            );
          })}
        </group>
      </>
    );
  } else if (si === 5) {
    // code: code blocks fly in and assemble a 3D scene, then render bar fills
    cam = [Math.sin(lt * 0.4) * 0.8, 0.7, lerp(12.5, 11.2, easeOut(sp))];
    const assemble = easeInOut(prog(t, 24.4, 1.4));
    const lines = [[1.6, '#FF7AA2'], [1.1, '#5BE3C8'], [1.9, YELLOW], [0.8, '#9FB7FF'], [1.4, '#FF7AA2'], [1.0, '#5BE3C8']] as [number, string][];
    const fill = easeInOut(prog(t, 28.2, 1.75));
    content = (
      <>
        <group position={[0, 0.55, 0]}>
          {lines.map(([w, c], i) => {
            const fly = easeOut(prog(lt, 0.05 + i * 0.1, 0.4));
            return (
              <RoundedBox key={i} args={[w * (1 - assemble * 0.7), 0.16, 0.12]} radius={0.06} position={[lerp(-3 + (i % 2) * 6, -1.75 + w / 2, fly) * (1 - assemble), (0.85 - i * 0.32) * (1 - assemble), 0]} scale={1 - assemble}>
                <Mat c={c} e={c} ei={0.2} />
              </RoundedBox>
            );
          })}
          {assemble > 0.05 && (
            <group rotation={[0.2, t * 0.6, 0]} scale={1.4 * assemble}><Shapes t={t} /></group>
          )}
        </group>
        <group position={[0, -1.55, 0.5]} scale={pop(t, 27.6, 0.4)}>
          <RoundedBox args={[3.4, 0.45, 0.3]} radius={0.2}><Mat c="#1E2436" r={0.4} /></RoundedBox>
          {fill > 0.01 && (
            <RoundedBox args={[3.2 * fill, 0.3, 0.32]} radius={0.14} position={[-1.6 + 1.6 * fill, 0, 0.02]}><Mat c={GREEN} e={GREEN} ei={0.3} /></RoundedBox>
          )}
        </group>
      </>
    );
  } else if (si === 6) {
    // approve: two green buttons get pressed
    cam = [0, 1.6, 11];
    look = [0, -0.3, 0];
    const press = (at: number) => (t > at && t < at + 0.25 ? 0.6 : 1);
    content = (
      <>
        {[['SCRIPT', 32.05], ['VOICE', 32.85]].map(([lab, at], i) => (
          <group key={i} position={[(i - 0.5) * 1.9, -0.4, 0]} scale={pop(t, 30.9 + i * 0.15, 0.4)}>
            <Tile text={lab as string} bg="#232845" w={1.6} h={0.6} d={0.2} size={110} position={[0, 1.15, 0]} />
            <group scale={[1, press(at as number), 1]}>
              <Check c={t >= (at as number) ? GREEN : '#4A5578'} rotation={[0.45, 0, 0]} scale={1.2} />
            </group>
          </group>
        ))}
        <group position={[0, -2.1, 0]}><Shadow y={0} s={2.4} o={0.25} /></group>
      </>
    );
  } else if (si === 7) {
    // saved as a skill: gift box opens, sparkles
    const open = easeOut(prog(t, 36.1, 0.5));
    cam = [Math.sin(lt * 0.6) * 0.8, 1.2, lerp(12, 10.8, easeOut(sp))];
    content = (
      <group position={[0, -0.9, 0]}>
        <Gift open={open} scale={0.9 * pop(lt, 0, 0.5)} rotation={[0.2, 0.6 + lt * 0.2, 0]} />
        {open > 0.05 && (
          <group position={[0, 1.0 + open * 0.8, 0.4]} scale={open}>
            <Tile text="SKILL" bg={YELLOW} fg={INK} w={2.2} h={0.85} d={0.3} size={150} rotation={[0.1, Math.sin(lt * 2) * 0.2, 0]} />
          </group>
        )}
        {open > 0.05 && <Sparkle t={t} y={1.2} r={1.9} />}
        <Shadow y={-0.75} s={1.8} o={0.3} />
      </group>
    );
  } else {
    // CTA: comment bubble "SKILL", bot points at it
    const b = pop(t, 37.3, 0.5);
    cam = [lerp(0.6, 0, easeOut(sp)), 0.8, lerp(11.5, 10.5, easeInOut(sp))];
    content = (
      <>
        <Bubble t={t} position={[0, -0.05 + Math.sin(lt * 2) * 0.08, 0]} scale={0.95 * b} rotation={[0.05, Math.sin(lt * 1.2) * 0.15, -0.03]} />
        <group position={[1.3, -1.45, 1.2]} scale={0.45} rotation={[0, -0.4, 0]}>
          <Bot t={t} point={easeOut(prog(t, 37.6, 0.3))} blinkAt={[38.5, 39.6]} look={1} />
        </group>
      </>
    );
  }

  return (
    <>
      <CameraRig pos={cam} look={look} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#FFFFFF', '#5866A8', 0.7]} />
      <directionalLight position={[5, 8, 7]} intensity={1.6} />
      <directionalLight position={[-6, 3, -4]} intensity={0.9} color="#9DB8FF" />
      <pointLight position={[0, -2, 5]} intensity={0.6} color="#FFD9A8" />
      {content}
    </>
  );
};

// ---------- HTML overlays ----------
const Big: React.FC<{ t: number; at: number; until: number; text: string; sub?: string; color?: string; top?: number; size?: number; rot?: number }> = ({ t, at, until, text, sub, color = YELLOW, top = 300, size = 190, rot = -3 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at, 0.5);
  const outP = easeInOut(prog(t, until - 0.25, 0.25));
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', transform: `scale(${(0.3 + 0.7 * p) * (1 - outP * 0.4)}) rotate(${rot}deg)`, opacity: 1 - outP }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: -4, textShadow: '0 4px 0 #8A5A00, 0 8px 0 #6B4500, 0 12px 0 #4A3000, 0 18px 40px rgba(0,0,0,0.6)' }}>{text}</div>
      {sub && <div style={{ marginTop: 18, display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK, background: CREAM, padding: '8px 26px', borderRadius: 16, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};
const Chip: React.FC<{ t: number; at: number; until: number; text: string; bg?: string; fg?: string; top: number; rot?: number; size?: number }> = ({ t, at, until, text, bg = RED, fg = 'white', top, rot = 0, size = 64 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at, 0.4);
  const outP = easeInOut(prog(t, until - 0.2, 0.2));
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', opacity: 1 - outP }}>
      <span style={{ display: 'inline-block', transform: `scale(${p}) rotate(${rot}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '14px 36px', borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.35), 0 20px 40px rgba(0,0,0,0.4)', letterSpacing: 1 }}>{text}</span>
    </div>
  );
};
const Step: React.FC<{ t: number; at: number; until: number; n: number; text: string }> = ({ t, at, until, n, text }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at, 0.4);
  const outP = easeInOut(prog(t, until - 0.2, 0.2));
  return (
    <div style={{ position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 1 - outP }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${p}) rotate(-2deg)`, background: CREAM, borderRadius: 26, padding: '12px 34px 12px 14px', boxShadow: '0 10px 0 rgba(0,0,0,0.35), 0 20px 40px rgba(0,0,0,0.4)' }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: 'white', background: ORANGE, width: 96, height: 96, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: INK }}>{text}</span>
      </div>
    </div>
  );
};

const Overlays: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: easeOut(prog(t, 0.1, 0.4)) }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: CREAM, background: 'rgba(10,15,36,0.55)', border: '2px solid rgba(255,244,224,0.35)', padding: '10px 28px', borderRadius: 40 }}>3D MOTION DESIGN · WITH CLAUDE</span>
    </div>
    <Big t={t} at={3.9} until={4.85} text="100% CLAUDE" size={130} color={YELLOW} />
    <Chip t={t} at={7.85} until={9.15} text="HERE'S HOW" bg={ORANGE} top={330} rot={-3} />
    <Step t={t} at={9.3} until={13.05} n={1} text="RESEARCH" />
    <Step t={t} at={13.15} until={18.4} n={2} text="SCRIPT" />
    <Step t={t} at={18.5} until={23.1} n={3} text="VOICE" />
    <Step t={t} at={23.2} until={28.15} n={4} text="CODE" />
    <Step t={t} at={28.2} until={30.8} n={5} text="RENDER" />
    {t > 28.25 && t < 30.85 && (
      <div style={{ position: 'absolute', top: 1265, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: 'white', opacity: 1 - easeInOut(prog(t, 30.6, 0.25)), textShadow: '0 6px 0 #0A0F24' }}>
        {Math.round(100 * easeInOut(prog(t, 28.2, 1.75)))}%
      </div>
    )}
    <Chip t={t} at={30.9} until={33.6} text="YOU: JUST APPROVE" bg={GREEN} fg={INK} top={330} rot={-2} />
    <Chip t={t} at={34.05} until={37.15} text="SAVED AS A SKILL" bg={YELLOW} fg={INK} top={330} rot={-3} />
    <Big t={t} at={37.3} until={TOTAL + 1} text="COMMENT" sub="AND GET THE SKILL" size={150} color="white" />
  </>
);

// circle wipe between scenes
const Wipe: React.FC<{ t: number }> = ({ t }) => {
  const b = SCENES.slice(1, -1).find((s) => Math.abs(t - s) < 0.22);
  if (b === undefined) return null;
  const x = (t - (b - 0.22)) / 0.44;
  const r = x < 0.5 ? easeInOut(x * 2) : 1 - easeInOut((x - 0.5) * 2);
  const i = SCENES.indexOf(b);
  return <AbsoluteFill style={{ background: i % 2 ? YELLOW : ORANGE, clipPath: `circle(${r * 1150}px at 50% 50%)` }} />;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const si = Math.max(0, sceneAt(t));
  const [c1, c2] = BG[si];
  const fade = Math.min(prog(t, 0, 0.25), 1 - prog(t, TOTAL - 0.35, 0.35));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${c1} 0%, ${c2} 75%)` }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 78%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 45%)' }} />
      <ThreeCanvas width={1080} height={1920} linear={false} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 35, position: [0, 0.6, 12], near: 0.1, far: 100 }}>
        <Scene3D t={t} />
      </ThreeCanvas>
      <Overlays t={t} />
      <Captions t={t} />
      <Wipe t={t} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)', pointerEvents: 'none' }} />
      <AbsoluteFill style={{ background: '#000', opacity: 1 - fade }} />
      <Audio src={staticFile('vo.wav')} />
    </AbsoluteFill>
  );
};
