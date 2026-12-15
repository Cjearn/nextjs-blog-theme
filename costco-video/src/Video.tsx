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
const VO_END = 37.28;
export const TOTAL = VO_END + 0.8;

// ---------- palette ----------
const RED = '#E63946';
const BLUE = '#2F6FEB';
const YELLOW = '#FFC83D';
const CREAM = '#FFF4E0';
const GOLD = '#F5B700';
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
    if (cur.w === '$1' && nxt && nxt.w.startsWith('.')) { out.push({ w: '$1' + nxt.w, s: cur.s, e: nxt.e }); i++; continue; }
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
    if (g.length && (g.length >= 3 || /[.,?!]$/.test(prev.w) || w.s - prev.e > 0.6)) { gs.push(g); g = []; }
    g.push(w);
  });
  if (g.length) gs.push(g);
  return gs;
})();
const KEY = new Set(['COSTCO', '$9', 'BILLION', 'PROFIT', 'HOT', 'DOG', '$1.50', '1985', 'CEO', 'TRICK', 'PAY', 'MEMBERSHIP', '$6', 'TWO-THIRDS', 'BAIT', 'CARD', 'REAL', 'PRODUCT', 'PAYING', 'NOT']);
const norm = (w: string) => w.toUpperCase().replace(/[.,?!]+$/, '');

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
const SCENES = [0, 3.1, 7.15, 13.3, 15.9, 21.95, 28.6, 34.4, TOTAL + 1];
const BG: [string, string][] = [
  ['#24357A', '#0A1233'], ['#5A3B0C', '#1A1004'], ['#7A2430', '#220810'], ['#2B2F5C', '#0B0C22'],
  ['#1E4F7A', '#07182A'], ['#3E1F6B', '#12061F'], ['#1C5A55', '#061A18'], ['#24357A', '#0A1233'],
];
const sceneAt = (t: number) => SCENES.findIndex((s, i) => t >= s && t < SCENES[i + 1]);

// ---------- 3D primitives ----------
const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number }> = ({ c, r = 0.45, m = 0.05, e, ei = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);
const Shadow: React.FC<{ y: number; s?: number; o?: number }> = ({ y, s = 1.6, o = 0.35 }) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s * 0.55, 1]}>
    <circleGeometry args={[1, 48]} />
    <meshBasicMaterial color="#000" transparent opacity={o} depthWrite={false} />
  </mesh>
);

const Cart: React.FC<{ t: number; blinkAt?: number[]; look?: number; children?: React.ReactNode } & any> = ({ t, blinkAt = [], look = 0, children, ...p }) => {
  const blink = blinkAt.some((b) => t > b && t < b + 0.16) ? 0.12 : 1;
  const wall = (pos: [number, number, number], args: [number, number, number], c = RED) => (
    <RoundedBox args={args} radius={0.05} smoothness={3} position={pos}><Mat c={c} r={0.35} /></RoundedBox>
  );
  return (
    <group {...p}>
      {wall([0, 0.7, 0], [2.4, 0.12, 1.6])}
      {wall([0, 1.25, -0.8], [2.4, 1.1, 0.1])}
      {wall([0, 1.25, 0.8], [2.4, 1.1, 0.1], '#F2F2F2')}
      {wall([-1.2, 1.25, 0], [0.1, 1.1, 1.6])}
      {wall([1.2, 1.25, 0], [0.1, 1.1, 1.6])}
      {/* red rim */}
      {wall([0, 1.82, 0.8], [2.5, 0.12, 0.14])}
      {/* handle */}
      <mesh position={[-1.55, 2.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 1.7, 20]} /><Mat c={BLUE} /></mesh>
      <mesh position={[-1.38, 1.9, 0.75]} rotation={[0, 0, 0.6]}><cylinderGeometry args={[0.05, 0.05, 0.5, 12]} /><Mat c="#9AA4B5" m={0.6} r={0.3} /></mesh>
      <mesh position={[-1.38, 1.9, -0.75]} rotation={[0, 0, 0.6]}><cylinderGeometry args={[0.05, 0.05, 0.5, 12]} /><Mat c="#9AA4B5" m={0.6} r={0.3} /></mesh>
      {/* legs + wheels */}
      {[[-0.95, -0.6], [-0.95, 0.6], [0.95, -0.6], [0.95, 0.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.05, 0.05, 0.5, 12]} /><Mat c="#9AA4B5" m={0.6} r={0.3} /></mesh>
          <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.12, 24]} /><Mat c="#1B1E2B" r={0.6} /></mesh>
        </group>
      ))}
      {/* face on front wall */}
      {[-0.45, 0.45].map((x, i) => (
        <group key={i} position={[x, 1.32, 0.87]} scale={[1, blink, 1]}>
          <mesh><sphereGeometry args={[0.27, 32, 32]} /><Mat c="#FFFFFF" r={0.2} /></mesh>
          <mesh position={[0.07 * look, 0.02, 0.2]}><sphereGeometry args={[0.13, 24, 24]} /><Mat c="#0B0D18" r={0.15} /></mesh>
          <mesh position={[0.07 * look + 0.05, 0.08, 0.31]}><sphereGeometry args={[0.035, 12, 12]} /><meshBasicMaterial color="#fff" /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.98, 0.86]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.2, 0.045, 12, 24, Math.PI]} /><Mat c="#0B0D18" /></mesh>
      {children}
    </group>
  );
};

const HotDog: React.FC<any> = (p) => {
  const mustard = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) pts.push(new THREE.Vector3(-1.25 + (2.5 * i) / 14, 0.42, i % 2 ? 0.16 : -0.16));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.065, 12, false);
  }, []);
  return (
    <group {...p}>
      <mesh position={[0, -0.12, -0.24]} rotation={[0, 0, Math.PI / 2]} scale={[0.75, 1, 1]}><capsuleGeometry args={[0.42, 2.3, 12, 24]} /><Mat c="#E3A85A" r={0.7} /></mesh>
      <mesh position={[0, -0.12, 0.24]} rotation={[0, 0, Math.PI / 2]} scale={[0.75, 1, 1]}><capsuleGeometry args={[0.42, 2.3, 12, 24]} /><Mat c="#EDB66A" r={0.7} /></mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.28, 2.75, 12, 24]} /><Mat c="#B5462F" r={0.35} /></mesh>
      <mesh geometry={mustard}><Mat c="#FFD23F" r={0.3} /></mesh>
    </group>
  );
};

const Coin: React.FC<any> = (p) => (
  <group {...p}>
    <mesh><cylinderGeometry args={[0.7, 0.7, 0.16, 40]} /><Mat c={GOLD} m={0.7} r={0.28} /></mesh>
    <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.5, 0.5, 0.01, 40]} /><Mat c="#FFD95A" m={0.6} r={0.3} /></mesh>
  </group>
);

const Padlock: React.FC<any> = (p) => (
  <group {...p}>
    <RoundedBox args={[1.3, 1.05, 0.5]} radius={0.12} smoothness={4}><Mat c={GOLD} m={0.6} r={0.3} /></RoundedBox>
    <mesh position={[0, 0.5, 0]}><torusGeometry args={[0.42, 0.11, 16, 40, Math.PI]} /><Mat c="#B8C2D3" m={0.8} r={0.25} /></mesh>
    <mesh position={[0, 0.08, 0.26]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.05, 20]} /><Mat c="#2A1A00" /></mesh>
    <mesh position={[0, -0.12, 0.26]}><boxGeometry args={[0.07, 0.28, 0.05]} /><Mat c="#2A1A00" /></mesh>
  </group>
);

const Warehouse: React.FC<any> = (p) => (
  <group {...p}>
    <RoundedBox args={[3.6, 1.9, 2.2]} radius={0.06}><Mat c="#E4E8EF" r={0.6} /></RoundedBox>
    <RoundedBox args={[3.8, 0.16, 2.4]} radius={0.04} position={[0, 1.0, 0]}><Mat c="#9AA4B5" /></RoundedBox>
    <mesh position={[0, 0.55, 1.11]}><boxGeometry args={[3.6, 0.32, 0.02]} /><Mat c={RED} /></mesh>
    <mesh position={[0, 0.27, 1.11]}><boxGeometry args={[3.6, 0.14, 0.02]} /><Mat c={BLUE} /></mesh>
    <mesh position={[0, -0.5, 1.115]}><boxGeometry args={[1.0, 0.9, 0.02]} /><Mat c="#2A3346" r={0.2} m={0.3} /></mesh>
    <mesh position={[-1.25, -0.35, 1.115]}><boxGeometry args={[0.6, 0.45, 0.02]} /><Mat c="#8FB8E8" r={0.1} m={0.2} /></mesh>
    <mesh position={[1.25, -0.35, 1.115]}><boxGeometry args={[0.6, 0.45, 0.02]} /><Mat c="#8FB8E8" r={0.1} m={0.2} /></mesh>
  </group>
);

const useCardTex = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 640;
    const g = c.getContext('2d')!;
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    rr(0, 0, 1024, 640, 48); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); g.clip();
    g.fillStyle = RED; g.fillRect(0, 0, 1024, 150);
    g.fillStyle = BLUE; g.fillRect(0, 150, 1024, 44);
    g.fillStyle = '#fff'; g.font = '900 92px Poppins, sans-serif'; g.textBaseline = 'middle'; g.fillText('MEMBER', 60, 80);
    g.font = '800 34px Poppins, sans-serif'; g.fillText('WAREHOUSE CLUB', 600, 80);
    rr(60, 260, 150, 115, 18); g.fillStyle = '#E8B83A'; g.fill();
    g.strokeStyle = '#B98A12'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 318); g.lineTo(210, 318); g.moveTo(135, 260); g.lineTo(135, 375); g.stroke();
    g.fillStyle = '#C9D0DC'; rr(60, 450, 520, 34, 17); g.fill(); rr(60, 510, 330, 34, 17); g.fill();
    g.fillStyle = '#0B1230'; g.font = '900 64px Poppins, sans-serif'; g.fillText('GOLD', 760, 520);
    g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, []);

const Card: React.FC<any> = ({ glow = 0, ...p }) => {
  const tex = useCardTex();
  return (
    <group {...p}>
      <RoundedBox args={[2.8, 1.75, 0.06]} radius={0.025} smoothness={3}><Mat c="#FFFFFF" e="#FFE08A" ei={glow * 0.25} /></RoundedBox>
      <mesh position={[0, 0, 0.032]}><planeGeometry args={[2.8, 1.75]} /><meshStandardMaterial map={tex} transparent roughness={0.3} metalness={0.05} emissive="#FFE8B0" emissiveIntensity={glow * 0.25} emissiveMap={tex} /></mesh>
      <mesh position={[0, 0.35, -0.032]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.8, 0.32]} /><Mat c="#111" /></mesh>
    </group>
  );
};

const Gate: React.FC<{ open: number; green: number } & any> = ({ open, green, ...p }) => (
  <group {...p}>
    <RoundedBox args={[0.4, 1.6, 0.4]} radius={0.06} position={[-1.3, 0, 0]}><Mat c="#3A4560" m={0.3} r={0.3} /></RoundedBox>
    <RoundedBox args={[0.32, 0.45, 0.1]} radius={0.04} position={[-1.3, 0.45, 0.22]}><Mat c="#111827" /></RoundedBox>
    <mesh position={[-1.3, 0.62, 0.28]}><sphereGeometry args={[0.06, 16, 16]} /><meshBasicMaterial color={green > 0.5 ? '#3DFF8A' : '#FF3B3B'} /></mesh>
    <group position={[-1.3, 0.2, 0]} rotation={[0, 0, open * (Math.PI / 2.2)]}>
      <mesh position={[1.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 2.7, 20]} /><Mat c={RED} /></mesh>
      <mesh position={[0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.085, 0.085, 0.4, 20]} /><Mat c="#FFFFFF" /></mesh>
      <mesh position={[1.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.085, 0.085, 0.4, 20]} /><Mat c="#FFFFFF" /></mesh>
    </group>
  </group>
);

const Hook: React.FC<any> = (p) => (
  <group {...p}>
    <mesh position={[0, 3.2, 0]}><cylinderGeometry args={[0.025, 0.025, 4.0, 8]} /><Mat c="#DDE3EA" /></mesh>
    <mesh position={[0, 1.05, 0]}><torusGeometry args={[0.13, 0.05, 12, 24]} /><Mat c="#B8C2D3" m={0.8} r={0.25} /></mesh>
    <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.05, 0.05, 0.7, 12]} /><Mat c="#B8C2D3" m={0.8} r={0.25} /></mesh>
    <mesh position={[0.3, 0.3, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.3, 0.05, 12, 30, Math.PI * 1.25]} /><Mat c="#B8C2D3" m={0.8} r={0.25} /></mesh>
  </group>
);

// pie: total profit ring + membership wedge
const Pie: React.FC<{ frac: number; base: number } & any> = ({ frac, base, ...p }) => (
  <group {...p}>
    <mesh scale={[base, 1, base]}><cylinderGeometry args={[1.5, 1.5, 0.3, 64]} /><Mat c="#4A5578" r={0.5} /></mesh>
    {frac > 0.001 && (
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[1.56, 1.56, 0.55, 64, 1, false, 0, Math.PI * 2 * frac]} /><Mat c={RED} r={0.35} /></mesh>
    )}
  </group>
);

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
    // hook: cart whooshes in past shelves, tiny coin pops from a box
    const slide = easeOut(prog(t, 0, 0.7));
    const x = lerp(-5, 0, slide);
    const bounce = Math.abs(Math.sin(t * 9)) * 0.08 * (1 - slide) + (slide >= 1 ? Math.abs(Math.sin((t - 0.7) * 8)) * 0.05 * Math.exp(-(t - 0.7) * 4) : 0);
    const coinP = pop(t, 1.05, 0.5);
    cam = [lerp(-1.5, 0.4, easeOut(prog(t, 0, 3))), 0.9, lerp(10.5, 12, easeOut(prog(t, 0, 3)))];
    content = (
      <>
        {[-1.6, 0, 1.6].map((bx, i) => (
          <group key={i} position={[bx, -2.7 + 0, -3]}>
            {[0, 1, 2].map((r) => (
              <RoundedBox key={r} args={[1.4, 0.75, 0.9]} radius={0.05} position={[0, r * 0.8, 0]}>
                <Mat c={['#C98B4B', '#D9A066', '#B97A3E'][(i + r) % 3]} r={0.8} />
              </RoundedBox>
            ))}
          </group>
        ))}
        <group position={[x, -1.75 + bounce, 0.8]} rotation={[0, lerp(0.5, 0.15, slide), (1 - slide) * 0.06]} scale={0.95}>
          <Cart t={t} blinkAt={[1.9]} look={0} />
          <Shadow y={0.01} s={1.6} />
        </group>
        <group position={[0.9, lerp(-0.6, 0.4, coinP), 1.6]} scale={0.25 * coinP} rotation={[Math.PI / 2.4, t * 3, 0]}>
          <Coin />
        </group>
      </>
    );
  } else if (si === 1) {
    // $9B: coin tower rains down
    const n = 18;
    cam = [Math.sin(lt * 0.5) * 1.2, lerp(-0.5, 1.6, easeInOut(prog(lt, 0, 4))), lerp(10.5, 12.5, easeOut(prog(lt, 0, 4)))];
    look = [0, lerp(-0.8, 0.2, easeInOut(prog(lt, 0, 4))), 0];
    content = (
      <group position={[0, -2.2, 0]}>
        {Array.from({ length: n }).map((_, i) => {
          const td = 0.05 + i * 0.17;
          const f = easeOut(prog(lt, td, 0.35));
          const yy = i * 0.17 + (1 - f) * 6;
          return f > 0 ? <Coin key={i} position={[Math.sin(i * 1.7) * 0.06 - 0.9, yy, Math.cos(i * 2.1) * 0.06]} rotation={[0, i * 0.4, 0]} /> : null;
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const td = 0.4 + i * 0.2;
          const f = easeOut(prog(lt, td, 0.35));
          const yy = i * 0.17 + (1 - f) * 6;
          return f > 0 ? <Coin key={'b' + i} position={[0.85 + Math.sin(i) * 0.05, yy, 0.3]} rotation={[0, i * 0.7, 0]} /> : null;
        })}
        <Shadow y={-0.09} s={2.2} o={0.3} />
      </group>
    );
  } else if (si === 2) {
    // hot dog spins in; price tag; since 1985
    const ent = backOut(prog(lt, 0, 0.6));
    cam = [lerp(1.5, -0.5, easeOut(sp)), 0.9, lerp(9.5, 10.5, easeOut(sp))];
    content = (
      <group position={[0, -0.35 + Math.sin(lt * 2) * 0.08, 0]} scale={1.05 * ent} rotation={[0.35, lerp(Math.PI * 1.5, 0.25, easeOut(prog(lt, 0, 0.9))) + Math.sin(lt * 0.8) * 0.15, -0.08]}>
        <HotDog />
        <Shadow y={-0.9} s={1.8} o={0.3} />
      </group>
    );
  } else if (si === 3) {
    // price locked: padlock slams onto the hot dog
    const drop = easeOut(prog(t, 14.45, 0.3));
    const shake = t > 14.75 && t < 15.1 ? Math.sin(t * 90) * 0.06 * (1 - prog(t, 14.75, 0.35)) : 0;
    cam = [shake, 0.8 + shake, 10.5];
    content = (
      <>
        <group position={[0, -1.0, 0]} rotation={[0.35, 0.25 + lt * 0.1, -0.08]} scale={0.95}>
          <HotDog />
          <Shadow y={-0.9} s={1.8} o={0.3} />
        </group>
        <group position={[0.15, lerp(5, 0.35, drop), 0.9]} rotation={[0.1, -0.2, 0.08]} scale={0.9}>
          <Padlock />
        </group>
      </>
    );
  } else if (si === 4) {
    // the trick: members-only gate in front of warehouse, card unlocks it, cart rolls in
    const cardIn = easeInOut(prog(t, 18.9, 0.65));
    const open = easeOut(prog(t, 19.6, 0.45));
    const go = easeInOut(prog(t, 20.1, 1.6));
    cam = [Math.sin(lt * 0.4) * 0.5, lerp(1.6, 1.0, easeInOut(sp)), lerp(13, 12, easeOut(sp))];
    look = [0, -0.3, 0];
    const cardHide = prog(t, 19.55, 0.15);
    content = (
      <>
        <Warehouse position={[0, 0.75, -3.2]} scale={1.0} />
        <Gate position={[0.55, -1.0, 0.2]} open={open} green={open} scale={0.85} />
        <group position={[lerp(-0.55, 0.35, go), lerp(-2.25, -1.35, go), lerp(2.2, -2.2, go)]} rotation={[0, lerp(0.55, Math.PI * 0.5, go), 0]} scale={lerp(0.55, 0.45, go)}>
          <Cart t={t} blinkAt={[17.1]} look={1} />
          <Shadow y={0.01} />
        </group>
        {cardHide < 1 && t > 18.25 && (
          <Card position={[lerp(1.5, -0.55, cardIn), lerp(0.9, -0.62, cardIn), lerp(3, 0.45, cardIn)]} rotation={[lerp(-0.4, 0, cardIn), lerp(0.6, Math.PI / 2, cardIn), lerp(0.5, Math.PI / 2, cardIn)]} scale={lerp(0.6, 0.22, cardIn) * (1 - cardHide) * pop(t, 18.25, 0.4)} />
        )}
      </>
    );
  } else if (si === 5) {
    // pie: membership share of profit
    const base = backOut(prog(lt, 0, 0.5));
    const frac = 0.64 * easeOut(prog(t, 25.7, 1.2));
    cam = [Math.sin(lt * 0.35) * 1.0, lerp(3.5, 2.6, easeOut(sp)), lerp(11.5, 10.5, easeOut(sp))];
    look = [0, -0.6, 0];
    content = (
      <group position={[0, -0.8, 0]} rotation={[0.25, -0.6 + lt * 0.12, 0]}>
        <Pie frac={frac} base={base} />
        {/* membership cards fanning above during "$6 billion" */}
        {[0, 1, 2].map((i) => {
          const f = backOut(prog(t, 23.3 + i * 0.12, 0.45)) * (1 - easeInOut(prog(t, 25.5, 0.4)));
          return f > 0.01 ? <Card key={i} position={[(i - 1) * 0.5, 1.3 + i * 0.12, 0.2 * i]} rotation={[-0.3, 0.6, (i - 1) * 0.25]} scale={0.6 * f} /> : null;
        })}
      </group>
    );
  } else if (si === 6) {
    // warehouse = bait on a hook, then the card is the real product
    const swing = Math.sin(lt * 2.2) * 0.12;
    const out = easeInOut(prog(t, 30.75, 0.45));
    const cardP = backOut(prog(t, 30.95, 0.6));
    cam = [0, 0.4, lerp(12.5, 11, easeOut(sp))];
    content = (
      <>
        <group position={[0, lerp(1.5, 0.4, easeOut(prog(lt, 0, 0.7))) + out * 7, 0]} rotation={[0, 0, swing]}>
          <Hook position={[0, 0, 0]} />
          <Warehouse position={[0.05, -0.75, 0]} scale={0.55} rotation={[0, -0.35, 0]} />
        </group>
        {cardP > 0.01 && (
          <group position={[0, -0.2, 0.5]}>
            <Card scale={1.15 * cardP} rotation={[0.15 + Math.sin(lt * 1.4) * 0.08, lerp(Math.PI * 2.5, -0.35, easeOut(prog(t, 30.95, 1.1))) + Math.sin(lt * 1.1) * 0.12, -0.06]} glow={0.6 + 0.4 * Math.sin(lt * 4)} />
            <Sparkle t={t} y={0} r={2.0} />
          </group>
        )}
      </>
    );
  } else {
    // ending: cart holding the hot dog, card hovering behind
    cam = [lerp(1.2, 0, easeOut(sp)), 1.0, lerp(12, 10.2, easeInOut(sp))];
    look = [0, -0.4, 0];
    const lookE = Math.sin(lt * 2.4) > 0 ? 1 : -1;
    content = (
      <>
        <group position={[0, 0.9 + Math.sin(lt * 1.5) * 0.1, -2.2]} rotation={[0.1, Math.sin(lt) * 0.3, 0.05]}>
          <Card scale={0.85} glow={0.5} />
        </group>
        <group position={[0.1, -2.35, 0.5]} rotation={[0, 0.2, 0]} scale={0.85}>
          <Cart t={t} blinkAt={[35.6, 36.9]} look={lookE}>
            <group position={[0.1, 2.05, 0]} rotation={[0.2, 0.3, 0.1]} scale={0.62}><HotDog /></group>
          </Cart>
          <Shadow y={0.01} />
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

// ---------- HTML overlays (numbers, labels) ----------
const Big: React.FC<{ t: number; at: number; until: number; text: string; sub?: string; color?: string; top?: number; size?: number; rot?: number }> = ({ t, at, until, text, sub, color = YELLOW, top = 300, size = 190, rot = -3 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at, 0.5);
  const outP = easeInOut(prog(t, until - 0.25, 0.25));
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', transform: `scale(${(0.3 + 0.7 * p) * (1 - outP * 0.4)}) rotate(${rot}deg)`, opacity: 1 - outP }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: -4, textShadow: '0 4px 0 #8A5A00, 0 8px 0 #6B4500, 0 12px 0 #4A3000, 0 18px 40px rgba(0,0,0,0.6)' }}>{text}</div>
      {sub && <div style={{ marginTop: 18, display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#0A0F24', background: CREAM, padding: '8px 26px', borderRadius: 16, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};
const Chip: React.FC<{ t: number; at: number; until: number; text: string; bg?: string; fg?: string; top: number; rot?: number }> = ({ t, at, until, text, bg = RED, fg = 'white', top, rot = 0 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at, 0.4);
  const outP = easeInOut(prog(t, until - 0.2, 0.2));
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', opacity: 1 - outP }}>
      <span style={{ display: 'inline-block', transform: `scale(${p}) rotate(${rot}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: fg, background: bg, padding: '14px 36px', borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,0.35), 0 20px 40px rgba(0,0,0,0.4)', letterSpacing: 1 }}>{text}</span>
    </div>
  );
};
const YearCounter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 10.85 || t > 13.2) return null;
  const y = Math.round(lerp(2026, 1985, easeInOut(prog(t, 10.9, 0.9))));
  const p = pop(t, 10.85, 0.4);
  const outP = easeInOut(prog(t, 12.95, 0.25));
  return (
    <div style={{ position: 'absolute', top: 610, left: 0, right: 0, textAlign: 'center', opacity: 1 - outP, transform: `scale(${p})` }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: CREAM, letterSpacing: 4 }}>SAME PRICE SINCE </span>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, color: YELLOW, textShadow: '0 6px 0 #6B4500' }}>{y}</span>
    </div>
  );
};
const PriceTag: React.FC<{ t: number }> = ({ t }) => {
  if (t < 9.3 || t > 15.85) return null;
  const p = pop(t, 9.3, 0.5);
  const sw = Math.sin((t - 9.3) * 3) * 4 * Math.exp(-(t - 9.3) * 0.8);
  const top = t > 13.3 ? lerp(300, 280, easeOut(prog(t, 13.3, 0.4))) : 300;
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${p}) rotate(${-6 + sw}deg)`, transformOrigin: '50% -40px', background: RED, color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: 200, lineHeight: 1, padding: '30px 60px 34px 90px', borderRadius: 34, position: 'relative', boxShadow: '0 14px 0 #8E1520, 0 30px 60px rgba(0,0,0,0.5)', letterSpacing: -4 }}>
        <div style={{ position: 'absolute', left: 30, top: '50%', width: 34, height: 34, marginTop: -17, borderRadius: 17, background: '#2A0A10' }} />
        $1.50
      </div>
    </div>
  );
};

const Overlays: React.FC<{ t: number }> = ({ t }) => (
  <>
    {/* series pill */}
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: easeOut(prog(t, 0.1, 0.4)) }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: CREAM, background: 'rgba(10,15,36,0.55)', border: '2px solid rgba(255,244,224,0.35)', padding: '10px 28px', borderRadius: 40 }}>HIDDEN ECONOMICS</span>
    </div>
    <Chip t={t} at={0.95} until={3.05} text="THIN MARGINS" bg={CREAM} fg="#0A0F24" top={330} rot={-3} />
    <Big t={t} at={3.95} until={7.1} text="$9.22B" sub="NET PROFIT · FISCAL 2026" top={290} />
    <PriceTag t={t} />
    <YearCounter t={t} />
    <Chip t={t} at={14.55} until={15.85} text="PRICE LOCKED" bg={GOLD} fg="#2A1A00" top={1130} rot={4} />
    <Chip t={t} at={17.6} until={21.9} text="MEMBERS ONLY" bg={BLUE} top={300} rot={-2} />
    <Big t={t} at={23.35} until={25.6} text="$5.9B" sub="MEMBERSHIP FEES" top={290} />
    <Big t={t} at={25.7} until={28.55} text="64%" sub="OF COSTCO'S PROFIT" color="#FF5A66" top={290} size={230} />
    <Chip t={t} at={29.8} until={30.85} text="THE BAIT" bg={CREAM} fg="#0A0F24" top={330} rot={-4} />
    <Chip t={t} at={32.5} until={34.35} text="THE REAL PRODUCT" bg={YELLOW} fg="#2A1A00" top={330} rot={-3} />
    {t > 34.5 && (
      <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 24, color: 'rgba(255,244,224,0.6)', opacity: easeOut(prog(t, 34.5, 0.5)) }}>
        Source: Costco FY2026 results (fees $5.907B, net income $9.22B)
      </div>
    )}
  </>
);

// circle wipe between scenes
const Wipe: React.FC<{ t: number }> = ({ t }) => {
  const b = SCENES.slice(1, -1).find((s) => Math.abs(t - s) < 0.22);
  if (b === undefined) return null;
  const x = (t - (b - 0.22)) / 0.44;
  const r = x < 0.5 ? easeInOut(x * 2) : 1 - easeInOut((x - 0.5) * 2);
  const i = SCENES.indexOf(b);
  return <AbsoluteFill style={{ background: i % 2 ? YELLOW : RED, clipPath: `circle(${r * 1150}px at 50% 50%)` }} />;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const si = Math.max(0, sceneAt(t));
  const [c1, c2] = BG[si];
  const fade = Math.min(prog(t, 0, 0.25), 1 - prog(t, TOTAL - 0.35, 0.35));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${c1} 0%, ${c2} 75%)` }}>
      {/* soft floor glow */}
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
