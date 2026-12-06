import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import words from "./words.json";
import groups from "./groups.json";

// ---------- fonts (local, bundled from @fontsource/cairo) ----------
const fontCss = `
@font-face{font-family:'Cairo';font-weight:700;src:url(${staticFile("fonts/cairo-arabic-700-normal.woff2")}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E;}
@font-face{font-family:'Cairo';font-weight:900;src:url(${staticFile("fonts/cairo-arabic-900-normal.woff2")}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E;}
@font-face{font-family:'Cairo';font-weight:700;src:url(${staticFile("fonts/cairo-latin-700-normal.woff2")}) format('woff2');}
@font-face{font-family:'Cairo';font-weight:900;src:url(${staticFile("fonts/cairo-latin-900-normal.woff2")}) format('woff2');}
`;

// ---------- palette ----------
const BG = "#0b1426";
const GRID = "rgba(90,150,255,0.16)";
const CYAN = "#5fd4ff";
const GOLD = "#f2c14e";
const RED = "#ff4d5e";
const GREEN = "#3ddc84";
const ASPHALT = "#2a3550";
const BASE = "#3d64c8";
const SOIL = "#1d2f63";
const WATER = "#4fb8ff";

const FPS = 30;
const DURATION = 58 * FPS;

type Word = { t: string; s: number; e: number };
const W = words as Word[];
const G = groups as number[][];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (t: number, a: number[], b: number[]) =>
  interpolate(t, a, b, { ...clamp, easing: ease });

// deterministic pseudo random
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- registration ----------
export const MyComposition = () => {
  return (
    <Composition
      id="Hofra"
      component={Hofra}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

// ---------- background ----------
const Background: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: BG,
      backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`,
      backgroundSize: "60px 60px",
    }}
  >
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, rgba(40,90,200,0.25) 0%, rgba(11,20,38,0) 60%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)",
      }}
    />
  </AbsoluteFill>
);

// ---------- persistent header ----------
const Header: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 110,
        width: "100%",
        textAlign: "center",
        fontFamily: "Cairo",
        fontWeight: 900,
        fontSize: 64,
        color: "white",
        opacity: iv(t, [0, 0.4], [0, 1]),
        textShadow: `0 0 24px rgba(95,212,255,0.55)`,
      }}
    >
      علاش الحفرة <span style={{ color: GOLD }}>ديما</span> كترجع؟
    </div>
  );
};

// ---------- scene sub-title ----------
const STEPS: { from: number; to: number; text: string; color: string }[] = [
  { from: 4.4, to: 10.0, text: "شنو كاين تحت الطريق؟", color: CYAN },
  { from: 10.0, to: 14.4, text: "1 · الما كيدخل", color: WATER },
  { from: 14.4, to: 22.0, text: "2 · الطوموبيلات كتضخ الما", color: CYAN },
  { from: 22.0, to: 26.5, text: "3 · الزفت كيتهرّس", color: RED },
  { from: 26.5, to: 34.9, text: "الترقيع العادي", color: RED },
  { from: 34.9, to: 46.9, text: "الإصلاح الصحيح", color: GREEN },
  { from: 46.9, to: 52.6, text: "السر: تصريف الما", color: GOLD },
];

const SubTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = STEPS.find((x) => t >= x.from && t < x.to);
  if (!s) return null;
  const k = iv(t, [s.from, s.from + 0.35], [0, 1]);
  const out = iv(t, [s.to - 0.25, s.to], [1, 0]);
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 230,
        width: "100%",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: "Cairo",
          fontWeight: 900,
          fontSize: 50,
          color: BG,
          background: s.color,
          padding: "6px 34px",
          borderRadius: 18,
          opacity: Math.min(k, out),
          scale: interpolate(k, [0, 1], [0.7, 1]),
          boxShadow: `0 0 30px ${s.color}88`,
        }}
      >
        {s.text}
      </div>
    </div>
  );
};

// ---------- kinetic captions (word by word, synced on ElevenLabs timestamps) ----------
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let gi = -1;
  for (let i = 0; i < G.length; i++) {
    const g = G[i];
    const start = W[g[0]].s - 0.05;
    const nextStart = i + 1 < G.length ? W[G[i + 1][0]].s - 0.05 : W[g[g.length - 1]].e + 0.6;
    if (t >= start && t < nextStart) {
      gi = i;
      break;
    }
  }
  if (gi < 0) return null;
  const g = G[gi];
  const gStart = W[g[0]].s - 0.05;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        bottom: 250,
        left: 70,
        right: 70,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 34px",
        fontFamily: "Cairo",
        fontWeight: 900,
        fontSize: 82,
        lineHeight: 1.25,
      }}
    >
      {g.map((wi, k) => {
        const w = W[wi];
        const appear = iv(t, [w.s - 0.08, w.s + 0.12], [0, 1]);
        const active = t >= w.s - 0.05 && t < w.e + 0.05;
        const clean = w.t.replace(/[.،,؟:…]/g, "");
        return (
          <span
            key={wi}
            style={{
              display: "inline-block",
              color: active ? GOLD : "white",
              opacity: interpolate(appear, [0, 1], [0.25, 1]),
              translate: `0px ${interpolate(appear, [0, 1], [26, 0])}px`,
              scale: active ? 1.08 : 1,
              textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.6)",
              WebkitTextStroke: "2px rgba(0,0,0,0.35)",
              // tiny entrance stagger per group
              rotate: `${interpolate(iv(t, [gStart + k * 0.04, gStart + k * 0.04 + 0.2], [0, 1]), [0, 1], [-4, 0])}deg`,
            }}
          >
            {clean}
          </span>
        );
      })}
    </div>
  );
};

// ---------- small label ----------
const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  show: number;
  size?: number;
}> = ({ x, y, text, color, show, size = 40 }) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% -50%",
      fontFamily: "Cairo",
      fontWeight: 900,
      fontSize: size,
      color,
      opacity: show,
      scale: interpolate(show, [0, 1], [0.6, 1]),
      background: "rgba(11,20,38,0.78)",
      border: `3px solid ${color}`,
      borderRadius: 14,
      padding: "0px 18px",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

// ---------- HOOK (0 → 4.4s) : top view of a road ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const patched = iv(t, [0.3, 0.8], [0, 1]);
  const back = iv(t, [2.8, 3.2], [0, 1]);
  const shake = t > 2.8 && t < 3.3 ? Math.sin(frame * 2.3) * 10 * (1 - back) : 0;
  const why = iv(t, [3.72, 3.95], [0, 1]);
  const holePath =
    "M440 860 C470 800 600 790 640 840 C690 880 680 960 620 990 C560 1030 470 1010 445 960 C420 920 425 890 440 860 Z";
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0px` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* road */}
        <rect x={240} y={380} width={600} height={1100} fill={ASPHALT} stroke={CYAN} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={534} y={400 + i * 160 - ((frame * 6) % 160)} width={12} height={80} fill={GOLD} opacity={0.85} />
        ))}
        {/* pothole */}
        <path d={holePath} fill="#050a16" stroke={RED} strokeWidth={5} opacity={1 - patched + back} />
        {/* patch */}
        <path d={holePath} fill="#3a4766" stroke={GREEN} strokeWidth={5} opacity={patched * (1 - back)} />
        {/* cracks coming back */}
        <path
          d="M450 870 L500 905 L470 940 L530 975 M600 820 L585 880 L640 905"
          stroke={RED}
          strokeWidth={6}
          fill="none"
          strokeDasharray={400}
          strokeDashoffset={400 * (1 - back)}
        />
      </svg>
      {/* calendar chips */}
      <div style={{ position: "absolute", top: 1090, width: "100%", display: "flex", justifyContent: "center", gap: 40 }}>
        <Chip text="الإثنين: تصلّحات" color={GREEN} show={iv(t, [0.4, 0.8], [0, 1])} />
        <Chip text="الجمعة: رجعات" color={RED} show={iv(t, [2.3, 2.7], [0, 1])} />
      </div>
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "absolute",
          top: 560,
          width: "100%",
          textAlign: "center",
          fontFamily: "Cairo",
          fontWeight: 900,
          fontSize: 210,
          color: GOLD,
          opacity: why,
          scale: interpolate(why, [0, 1], [2.2, 1]),
          textShadow: "0 10px 0 rgba(0,0,0,0.6), 0 0 50px rgba(242,193,78,0.7)",
        }}
      >
        علاش؟
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ text: string; color: string; show: number }> = ({ text, color, show }) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      fontFamily: "Cairo",
      fontWeight: 900,
      fontSize: 46,
      color: "white",
      background: color,
      borderRadius: 16,
      padding: "4px 26px",
      opacity: show,
      scale: interpolate(show, [0, 1], [1.6, 1]),
      rotate: `${interpolate(show, [0, 1], [-10, 0])}deg`,
      boxShadow: `0 0 26px ${color}aa`,
    }}
  >
    {text}
  </div>
);

// ---------- CROSS SECTION (4.4 → 46.9s) ----------
// geometry
const X0 = 90;
const X1 = 990;
const YA = 720; // asphalt top
const YB = 820; // base top
const YS = 1020; // soil top
const YE = 1270; // bottom
const HL = 410; // hole left
const HR = 670; // hole right
const CL = 380; // square cut left
const CR = 700; // square cut right

const Section: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + 4.4; // absolute time (sequence starts at 4.4s)

  // layer entrances
  const inA = iv(t, [5.2, 5.8], [0, 1]);
  const inB = iv(t, [6.9, 7.5], [0, 1]);
  const inS = iv(t, [9.1, 9.7], [0, 1]);

  // phases
  const crack = iv(t, [10.3, 11.0], [0, 1]);
  const wet = iv(t, [11.8, 14.2], [0, 1]);
  const voidK = iv(t, [17.5, 22.0], [0, 1]);
  const collapse = iv(t, [23.7, 24.6], [0, 1]);
  const holeOpen = t >= 24.6;
  const patch = iv(t, [27.7, 28.9], [0, 1]);
  const badEdges = iv(t, [29.8, 30.4], [0, 1]);
  const badWater = t >= 31.1 && t < 34.9;
  const badX = iv(t, [33.9, 34.3], [0, 1]);
  const repair = t >= 34.9;
  const cut = iv(t, [36.24, 37.0], [0, 1]);
  const remove = iv(t, [38.76, 39.8], [0, 1]);
  const gravel = iv(t, [40.4, 41.4], [0, 1]);
  const compact = t >= 41.7 && t < 43.2;
  const tack = iv(t, [43.3, 43.9], [0, 1]);
  const newAsphalt = iv(t, [43.8, 44.6], [0, 1]);
  const seal = iv(t, [45.4, 46.0], [0, 1]);

  const shake = t > 24.2 && t < 24.9 ? Math.sin(frame * 2.1) * 12 : 0;

  // wheel passes (14.8 → 22)
  const wheelOn = t >= 14.8 && t < 22.3;
  const period = 2.4;
  const ph = ((t - 14.8) % period) / period;
  const wheelX = interpolate(ph, [0, 1], [-140, 1220]);
  const overHole = wheelOn && Math.abs(wheelX - 540) < 150;
  const dip = overHole ? 10 * Math.cos(((wheelX - 540) / 150) * (Math.PI / 2)) : 0;

  // wet tint of base
  const wetOpacity = repair ? (1 - remove) * 0.8 : wet * 0.8;

  return (
    <AbsoluteFill style={{ translate: `${shake}px 0px` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <pattern id="gravel" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill={BASE} />
            <circle cx="10" cy="12" r="6" fill="#6d95f2" />
            <circle cx="30" cy="8" r="4" fill="#2c4ea6" />
            <circle cx="24" cy="30" r="7" fill="#5683ea" />
            <circle cx="6" cy="33" r="3" fill="#9ab8f7" />
          </pattern>
          <pattern id="soil" width="60" height="30" patternUnits="userSpaceOnUse">
            <rect width="60" height="30" fill={SOIL} />
            <path d="M0 15 Q15 5 30 15 T60 15" stroke="rgba(120,160,255,0.25)" strokeWidth="2" fill="none" />
          </pattern>
          <pattern id="newgravel" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#2fb36b" />
            <circle cx="10" cy="12" r="6" fill="#6ff0a6" />
            <circle cx="30" cy="8" r="4" fill="#1f8a4f" />
            <circle cx="24" cy="30" r="7" fill="#4fd88a" />
          </pattern>
          <radialGradient id="wetg" cx="0.5" cy="0.3" r="0.6">
            <stop offset="0%" stopColor="#06306b" stopOpacity="1" />
            <stop offset="100%" stopColor="#06306b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* soil */}
        <rect x={X0} y={YS} width={X1 - X0} height={YE - YS} fill="url(#soil)" opacity={inS} transform={`translate(${(1 - inS) * -900} 0)`} />
        {/* base */}
        <g opacity={inB} transform={`translate(${(1 - inB) * 900} 0)`}>
          <rect x={X0} y={YB} width={X1 - X0} height={YS - YB} fill="url(#gravel)" />
          {/* wet zone */}
          <ellipse cx={540} cy={YB + 70} rx={330} ry={150} fill="url(#wetg)" opacity={wetOpacity} />
          {/* void */}
          {!repair && (
            <ellipse
              cx={540}
              cy={YB + 45}
              rx={150 * voidK}
              ry={48 * voidK}
              fill="#02060f"
              stroke={CYAN}
              strokeWidth={3}
              strokeDasharray="12 8"
            />
          )}
          {/* repair: excavation and new gravel */}
          {repair && (
            <>
              <rect x={CL} y={YA} width={CR - CL} height={YS - YA} fill="#02060f" opacity={remove} />
              <rect
                x={CL}
                y={YS - (YS - YB) * gravel}
                width={CR - CL}
                height={(YS - YB) * gravel}
                fill="url(#newgravel)"
              />
            </>
          )}
        </g>

        {/* asphalt */}
        <g opacity={inA} transform={`translate(${(1 - inA) * -900} 0)`}>
          {!holeOpen || repair ? (
            <>
              <rect x={X0} y={YA} width={(repair ? CL : HL) - X0} height={YB - YA} fill={ASPHALT} />
              <rect x={repair ? CR : HR} y={YA} width={X1 - (repair ? CR : HR)} height={YB - YA} fill={ASPHALT} />
              {!repair && (
                // middle slab (bends with wheel, then collapses)
                <g
                  transform={`translate(0 ${dip + collapse * 70})`}
                  opacity={1 - iv(t, [24.4, 24.6], [0, 1])}
                >
                  <rect x={HL} y={YA} width={HR - HL} height={YB - YA} fill={ASPHALT} />
                </g>
              )}
              {repair && (
                <g opacity={1 - remove}>
                  {/* old bad patch inside the cut area */}
                  <rect x={CL} y={YA} width={CR - CL} height={YB - YA} fill={ASPHALT} />
                  <rect x={HL} y={YA} width={HR - HL} height={YB - YA} fill="#4a5776" />
                </g>
              )}
              {repair && (
                <rect
                  x={CL}
                  y={YA}
                  width={CR - CL}
                  height={(YB - YA) * newAsphalt}
                  fill="#1b2438"
                  stroke={seal > 0 ? CYAN : "none"}
                  strokeWidth={6 * seal}
                />
              )}
            </>
          ) : (
            <>
              <rect x={X0} y={YA} width={HL - X0} height={YB - YA} fill={ASPHALT} />
              <rect x={HR} y={YA} width={X1 - HR} height={YB - YA} fill={ASPHALT} />
              {/* broken chunks in the hole */}
              {[0, 1, 2].map((i) => (
                <polygon
                  key={i}
                  points={`${HL + 20 + i * 80},${YB + 35 + (i % 2) * 18} ${HL + 95 + i * 80},${YB + 25 + (i % 2) * 10} ${HL + 85 + i * 80},${YB + 70} ${HL + 30 + i * 80},${YB + 75}`}
                  fill="#202a40"
                  opacity={1 - patch}
                />
              ))}
              {/* bad patch: thrown in, ragged */}
              <path
                d={`M${HL} ${YA + 6} L${HL + 30} ${YA - 4} L${HL + 70} ${YA + 8} L${HL + 120} ${YA - 6} L${HL + 170} ${YA + 6} L${HL + 220} ${YA - 3} L${HR} ${YA + 8} L${HR - 6} ${YB + 40} L${HL + 8} ${YB + 40} Z`}
                fill="#4a5776"
                opacity={patch}
              />
              {/* ragged edges highlight */}
              <path
                d={`M${HL} ${YA} L${HL + 8} ${YA + 25} L${HL - 4} ${YA + 50} L${HL + 6} ${YB} M${HR} ${YA} L${HR - 8} ${YA + 28} L${HR + 5} ${YA + 55} L${HR - 4} ${YB}`}
                stroke={RED}
                strokeWidth={8}
                fill="none"
                opacity={badEdges}
              />
            </>
          )}
        </g>

        {/* cracks */}
        {!holeOpen && !repair && (
          <path
            d={`M520 ${YA} L540 ${YA+35} L525 ${YA+65} L548 ${YB} M585 ${YA} L572 ${YA+50} L590 ${YB}`}
            stroke={RED}
            strokeWidth={5}
            fill="none"
            strokeDasharray={300}
            strokeDashoffset={300 * (1 - crack)}
            transform={`translate(0 ${dip})`}
          />
        )}

        {/* rain + seeping water (10 → 14.4) */}
        {t >= 11.4 && t < 14.4 &&
          Array.from({ length: 26 }).map((_, i) => {
            const speed = 900;
            const y0 = 380 + ((t * speed + rnd(i) * 900) % 380);
            return <line key={i} x1={120 + rnd(i + 7) * 840} y1={y0} x2={120 + rnd(i + 7) * 840 - 8} y2={y0 + 40} stroke={WATER} strokeWidth={5} opacity={0.75} />;
          })}
        {t >= 11.6 && t < 14.4 &&
          Array.from({ length: 6 }).map((_, i) => {
            const p = ((t * 0.9 + i / 6) % 1);
            return <circle key={i} cx={540 + (i % 2 ? 40 : 0) + Math.sin(i) * 10} cy={YA + p * 150} r={9} fill={WATER} opacity={1 - p * 0.6} />;
          })}

        {/* pumping: water + sand squirting up when wheel is over the crack */}
        {overHole &&
          Array.from({ length: 18 }).map((_, i) => {
            const k = (((t * 3 + rnd(i)) % 1));
            const isSand = i % 3 === 0;
            return (
              <circle
                key={i}
                cx={548 + (rnd(i + 3) - 0.5) * 120 * k}
                cy={YA - 10 - k * 160 + k * k * 120}
                r={isSand ? 6 : 8}
                fill={isSand ? GOLD : WATER}
                opacity={1 - k}
              />
            );
          })}
        {/* pumping arrows in base */}
        {wheelOn && (
          <g opacity={overHole ? 1 : 0.25}>
            <path d={`M380 ${YB+100} Q460 ${YB+70} 520 ${YB+25}`} stroke={WATER} strokeWidth={8} fill="none" markerEnd="" strokeDasharray="20 14" strokeDashoffset={-frame * 4} />
            <path d={`M700 ${YB+100} Q620 ${YB+70} 560 ${YB+25}`} stroke={WATER} strokeWidth={8} fill="none" strokeDasharray="20 14" strokeDashoffset={-frame * 4} />
          </g>
        )}

        {/* bad patch: water re-entering by the edges */}
        {badWater &&
          [HL, HR].flatMap((x, j) =>
            Array.from({ length: 4 }).map((_, i) => {
              const p = ((t * 1.1 + i / 4 + j * 0.3) % 1);
              return <circle key={`${j}-${i}`} cx={x + (j ? -4 : 4)} cy={YA - 40 + p * 200} r={9} fill={WATER} opacity={1 - p * 0.5} />;
            }),
          )}

        {/* repair: square saw cut (dashed) */}
        {repair && (
          <rect
            x={CL}
            y={YA - 6}
            width={CR - CL}
            height={YS - YA + 6}
            fill="none"
            stroke="white"
            strokeWidth={5}
            strokeDasharray="22 12"
            strokeDashoffset={-frame * 3}
            opacity={cut * (1 - newAsphalt)}
          />
        )}
        {/* compactor plate */}
        {compact && (
          <g transform={`translate(0 ${YB - 120 + Math.abs(Math.sin(frame * 1.4)) * -26})`}>
            <rect x={470} y={60} width={140} height={34} rx={6} fill={GOLD} />
            <rect x={530} y={-40} width={20} height={100} fill="#c9d6f2" />
            <rect x={490} y={-70} width={100} height={36} rx={8} fill="#c9d6f2" />
          </g>
        )}
        {/* tack coat line */}
        {repair && (
          <path
            d={`M${CL} ${YB} L${CL} ${YA} M${CR} ${YB} L${CR} ${YA} M${CL} ${YB} L${CR} ${YB}`}
            stroke="#ff9f1c"
            strokeWidth={10}
            fill="none"
            strokeDasharray={1000}
            strokeDashoffset={1000 * (1 - tack)}
          />
        )}

        {/* wheel */}
        {wheelOn && (
          <g transform={`translate(${wheelX} ${YA - 95 + dip})`}>
            <circle r={95} fill="#11182b" stroke="#c9d6f2" strokeWidth={10} />
            <circle r={40} fill="#c9d6f2" />
            <g transform={`rotate(${(wheelX / 95) * 57.3})`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={-6} y={-38} width={12} height={30} fill="#11182b" transform={`rotate(${i * 72})`} />
              ))}
            </g>
          </g>
        )}

        {/* frame of section */}
        <rect x={X0} y={YA} width={X1 - X0} height={YE - YA} fill="none" stroke={CYAN} strokeWidth={4} opacity={inS} />

        {/* red X on bad patch */}
        {badX > 0 && !repair && (
          <g opacity={badX} transform={`translate(540 640) scale(${interpolate(badX, [0, 1], [2, 1])})`}>
            <path d="M-80 -80 L80 80 M80 -80 L-80 80" stroke={RED} strokeWidth={26} strokeLinecap="round" />
          </g>
        )}
        {/* green check after repair */}
        {seal > 0 && (
          <g opacity={iv(t, [46.0, 46.4], [0, 1])} transform="translate(540 1330)">
            <path d="M-80 0 L-20 60 L90 -60" stroke={GREEN} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>

      {/* layer labels */}
      <Label x={270} y={YA + 40} text="الزفت" color="white" show={inA * (t < 10.2 ? 1 : 0)} />
      <Label x={290} y={YB + 85} text="الحجر والرملة" color={CYAN} show={inB * (t < 10.2 ? 1 : 0)} />
      <Label x={250} y={YS + 120} text="التراب" color="#9ab8f7" show={inS * (t < 10.2 ? 1 : 0)} />
      <Label x={540} y={1345} text="الطبقة اللي تحت كتفسد" color={WATER} show={iv(t, [12.5, 12.9], [0, 1]) * (t < 14.4 ? 1 : 0)} />
      <Label x={540} y={1345} text="فراغ تحت الزفت" color={CYAN} show={iv(t, [20.5, 20.9], [0, 1]) * (t < 22.6 ? 1 : 0)} />
      <Label x={540} y={1345} text="ها هي الحفرة!" color={RED} size={58} show={iv(t, [25.6, 25.9], [0, 1]) * (t < 26.5 ? 1 : 0)} />
      <Label x={540} y={1345} text="الطبقة اللي تحت باقا فاسدة" color={RED} show={iv(t, [32.4, 32.8], [0, 1]) * (t < 34.9 ? 1 : 0)} />
      {repair && <Checklist t={t} />}
    </AbsoluteFill>
  );
};

// ---------- repair checklist ----------
const CHECKS = [
  { at: 36.24, text: "قطع مربّع حتى للزفت الصحيح" },
  { at: 38.76, text: "حيّد الحجر الفاسد" },
  { at: 40.4, text: "طبقة جديدة + دكّ مزيان" },
  { at: 43.32, text: "لصق الجديد بالقديم" },
  { at: 45.44, text: "سدّ الحواشي" },
];
const Checklist: React.FC<{ t: number }> = ({ t }) => (
  <div dir="rtl" lang="ar" style={{ position: "absolute", top: 330, right: 90, left: 90, display: "flex", flexDirection: "column", gap: 10 }}>
    {CHECKS.map((c, i) => {
      const k = iv(t, [c.at, c.at + 0.35], [0, 1]);
      return (
        <div
          key={i}
          style={{
            fontFamily: "Cairo",
            fontWeight: 900,
            fontSize: 40,
            color: "white",
            opacity: k,
            translate: `${interpolate(k, [0, 1], [-60, 0])}px 0px`,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span style={{ display: "inline-flex", width: 46, height: 46, borderRadius: 10, background: GREEN, color: BG, alignItems: "center", justifyContent: "center", fontSize: 34 }}>
            {i + 1}
          </span>
          {c.text}
        </div>
      );
    })}
  </div>
);

// ---------- DRAINAGE (46.9 → 52.6s) ----------
const Drainage: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + 46.9;
  const inK = iv(t, [46.9, 47.4], [0, 1]);
  const flow = iv(t, [47.8, 48.6], [0, 1]);
  const warn = iv(t, [49.9, 50.3], [0, 1]);
  return (
    <AbsoluteFill style={{ opacity: inK }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* road crown */}
        <path d="M150 820 Q540 740 930 820 L930 900 Q540 820 150 900 Z" fill={ASPHALT} stroke={CYAN} strokeWidth={4} />
        <rect x={150} y={900} width={780} height={200} fill="url(#gravel2)" />
        <defs>
          <pattern id="gravel2" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill={BASE} />
            <circle cx="10" cy="12" r="6" fill="#6d95f2" />
            <circle cx="24" cy="30" r="7" fill="#5683ea" />
          </pattern>
        </defs>
        {/* side ditches */}
        <path d="M60 820 L150 820 L150 980 L110 1000 L60 980 Z" fill="#02060f" stroke={CYAN} strokeWidth={4} />
        <path d="M1020 820 L930 820 L930 980 L970 1000 L1020 980 Z" fill="#02060f" stroke={CYAN} strokeWidth={4} />
        {/* rain */}
        {Array.from({ length: 24 }).map((_, i) => {
          const y0 = 430 + ((t * 900 + rnd(i) * 900) % 330);
          return <line key={i} x1={160 + rnd(i + 5) * 760} y1={y0} x2={152 + rnd(i + 5) * 760} y2={y0 + 40} stroke={WATER} strokeWidth={5} opacity={0.7} />;
        })}
        {/* water flowing to the sides */}
        <path d="M540 770 Q345 780 160 815" stroke={WATER} strokeWidth={12} fill="none" strokeDasharray="26 18" strokeDashoffset={frame * 5} opacity={flow} />
        <path d="M540 770 Q735 780 920 815" stroke={WATER} strokeWidth={12} fill="none" strokeDasharray="26 18" strokeDashoffset={frame * 5} opacity={flow} />
        <rect x={70} y={940} width={70} height={45} fill={WATER} opacity={flow * 0.8} />
        <rect x={940} y={940} width={70} height={45} fill={WATER} opacity={flow * 0.8} />
      </svg>
      <Label x={540} y={1230} text="الما كيمشي للجناب" color={WATER} size={52} show={iv(t, [48.2, 48.6], [0, 1]) * (1 - warn)} />
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "absolute",
          top: 1180,
          width: "100%",
          textAlign: "center",
          fontFamily: "Cairo",
          fontWeight: 900,
          fontSize: 64,
          color: "white",
          opacity: warn,
          scale: interpolate(warn, [0, 1], [1.5, 1]),
        }}
      >
        بلا تصريف = <span style={{ color: RED }}>الحفرة ترجع</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA (52.6 → end) ----------
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + 52.6;
  const k = iv(t, [52.7, 53.1], [0, 1]);
  const btn = iv(t, [55.3, 55.6], [0, 1]);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        dir="rtl"
        lang="ar"
        style={{ fontFamily: "Cairo", fontWeight: 900, fontSize: 96, color: "white", textAlign: "center", opacity: k, scale: interpolate(k, [0, 1], [0.7, 1]), marginTop: -300 }}
      >
        شنو نشرحو
        <br />
        <span style={{ color: GOLD }}>من بعد؟</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1080,
          fontFamily: "Cairo",
          fontWeight: 900,
          fontSize: 64,
          color: BG,
          background: RED,
          padding: "10px 60px",
          borderRadius: 60,
          opacity: btn,
          scale: interpolate(btn, [0, 1], [0.5, 1]) * (1 + 0.05 * Math.sin(frame * 0.4)),
          boxShadow: `0 0 40px ${RED}`,
        }}
      >
        FOLLOW +
      </div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const Hofra: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{fontCss}</style>
      <Background />
      <Sequence name="Hook" from={0} durationInFrames={Math.round(4.4 * fps)}>
        <Hook />
      </Sequence>
      <Sequence name="Section" from={Math.round(4.4 * fps)} durationInFrames={Math.round((46.9 - 4.4) * fps)}>
        <Section />
      </Sequence>
      <Sequence name="Drainage" from={Math.round(46.9 * fps)} durationInFrames={Math.round((52.6 - 46.9) * fps)}>
        <Drainage />
      </Sequence>
      <Sequence name="CTA" from={Math.round(52.6 * fps)}>
        <Cta />
      </Sequence>
      <Header />
      <SubTitle />
      <Captions />
      <Audio name="Voix Jawad" src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
