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
import { CrossedOffText } from "./crossed-off.element";
import { CircleMarker } from "./circle-marker.element";
import { SpeedLines } from "./speed-lines.element";
import { Img } from "remotion";

// ---------- fonts (local, bundled from @fontsource/cairo) ----------
const fontCss = `
@font-face{font-family:'Cairo';font-weight:700;src:url(${staticFile("fonts/cairo-arabic-700-normal.woff2")}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E;}
@font-face{font-family:'Cairo';font-weight:900;src:url(${staticFile("fonts/cairo-arabic-900-normal.woff2")}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E;}
@font-face{font-family:'Cairo';font-weight:700;src:url(${staticFile("fonts/cairo-latin-700-normal.woff2")}) format('woff2');}
@font-face{font-family:'Cairo';font-weight:900;src:url(${staticFile("fonts/cairo-latin-900-normal.woff2")}) format('woff2');}
`;

// ---------- palette ----------
const BG = "#0d0f1a";
const GRID = "rgba(255,255,255,0.05)";
const GOLD = "#f2c14e";
const RED = "#ff4d5e";
const GREEN = "#3ddc84";
const PROT = "#ff8a4c"; // protein orange
const CREA = "#4fc3ff"; // creatine blue
const ARG = "#b07cff"; // arginine purple
const MUTED = "rgba(255,255,255,0.55)";

const FPS = 30;
const DURATION = 37 * FPS;

type Word = { t: string; s: number; e: number };
const W = words as Word[];
const G = groups as number[][];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (t: number, a: number[], b: number[]) => interpolate(t, a, b, { ...clamp, easing: ease });
const pop = (t: number, at: number, d = 0.35) => iv(t, [at, at + d], [0, 1]);
const useT = () => useCurrentFrame() / FPS;

export const MyComposition = () => (
  <Composition id="Erreurs" component={Erreurs} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);

const ar = { dir: "rtl" as const, lang: "ar" };
const font = (size: number, color = "white", weight = 900): React.CSSProperties => ({
  fontFamily: "Cairo",
  fontWeight: weight,
  fontSize: size,
  color,
  lineHeight: 1.2,
});

// ---------- background ----------
const Background: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`,
        backgroundSize: "60px 60px",
        backgroundPosition: `0px ${t * 12}px`,
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(242,193,78,0.10) 0%, rgba(0,0,0,0) 55%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- header ----------
const Header: React.FC = () => {
  const t = useT();
  return (
    <div {...ar} style={{ position: "absolute", top: 100, width: "100%", textAlign: "center", ...font(62), opacity: iv(t, [0, 0.4], [0, 1]) }}>
      <span style={{ color: GOLD }}>3 أخطاء</span> فالجيم ⚡
    </div>
  );
};

// ---------- pill ----------
const Pill: React.FC<{ text: string; color: string; k: number; size?: number }> = ({ text, color, k, size = 46 }) => (
  <div
    {...ar}
    style={{
      ...font(size, BG),
      background: color,
      padding: "6px 34px",
      borderRadius: 50,
      opacity: k,
      scale: interpolate(k, [0, 1], [0.6, 1]),
      boxShadow: `0 0 30px ${color}88`,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

// ---------- supplement card ----------
const Card: React.FC<{ icon: string; name: string; color: string; w?: number; h?: number; iconSize?: number; nameSize?: number }> = ({
  icon,
  name,
  color,
  w = 280,
  h = 340,
  iconSize = 130,
  nameSize = 50,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 36,
      background: `linear-gradient(160deg, ${color}33, rgba(255,255,255,0.03))`,
      border: `5px solid ${color}`,
      boxShadow: `0 0 40px ${color}55, inset 0 0 30px ${color}22`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    }}
  >
    <div style={{ fontSize: iconSize, lineHeight: 1 }}>{icon}</div>
    <div {...ar} style={font(nameSize)}>
      {name}
    </div>
  </div>
);

// ---------- evidence gauge ----------
const Gauge: React.FC<{ level: number; color: string; k: number; label?: string }> = ({ level, color, k, label = "قوة الدليل العلمي" }) => (
  <div style={{ width: 760, opacity: Math.min(1, k * 3) }}>
    <div {...ar} style={{ ...font(36, MUTED, 700), textAlign: "right", marginBottom: 8 }}>
      {label}
    </div>
    <div style={{ height: 34, borderRadius: 20, background: "rgba(255,255,255,0.1)", overflow: "hidden", display: "flex", justifyContent: "flex-end" }}>
      <div style={{ width: `${level * k * 100}%`, height: "100%", background: color, borderRadius: 20, boxShadow: `0 0 20px ${color}` }} />
    </div>
  </div>
);

const Source: React.FC<{ text: string; k: number }> = ({ text, k }) => (
  <div style={{ position: "absolute", top: 1490, width: "100%", textAlign: "center", ...font(28, "rgba(255,255,255,0.45)", 700), opacity: k }}>
    {text}
  </div>
);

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
        bottom: 200,
        left: 70,
        right: 70,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 34px",
        fontFamily: "Cairo",
        fontWeight: 900,
        fontSize: 78,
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


// ---------- watermark ----------
const Watermark: React.FC = () => {
  const t = useT();
  return <Img src={staticFile("logo.png")} style={{ position: "absolute", top: 70, left: 50, width: 120, height: 120, borderRadius: 60, opacity: iv(t, [0.2, 0.8], [0, 0.9]) * (t > 31.8 ? 0 : 1) }} />;
};

// ---------- counter pill ----------
const Counter: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const t = useT() + start;
  const k = pop(t, start, 0.4);
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", display: "flex", justifyContent: "center" }}>
      <div {...ar} style={{ ...font(54, BG), background: GOLD, padding: "4px 40px", borderRadius: 50, opacity: k, scale: interpolate(k, [0, 1], [0.5, 1]), boxShadow: `0 0 30px ${GOLD}88` }}>
        الخطأ {n} / 3
      </div>
    </div>
  );
};

const Dots: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const t = useT() + start;
  return (
    <div style={{ position: "absolute", top: 360, width: "100%", display: "flex", justifyContent: "center", gap: 18, flexDirection: "row-reverse" }}>
      {[1, 2, 3].map((i) => (
        <div key={i} style={{ width: 34, height: 34, borderRadius: 20, background: i < n ? RED : i === n ? GOLD : "rgba(255,255,255,0.15)", scale: i === n ? 1 + 0.25 * pop(t, start + 0.2, 0.3) : 1, display: "flex", alignItems: "center", justifyContent: "center", ...font(22, BG) }}>
          {i < n ? "✗" : ""}
        </div>
      ))}
    </div>
  );
};

const MythLabel: React.FC<{ start: number }> = ({ start }) => {
  const t = useT() + start;
  return (
    <div {...ar} style={{ position: "absolute", top: 450, width: "100%", textAlign: "center", ...font(40, RED, 700), opacity: pop(t, start + 0.3, 0.4) }}>
      ❌ الغلط
    </div>
  );
};

const Truth: React.FC<{ start: number; at: number }> = ({ start, at }) => {
  const t = useT() + start;
  const k = pop(t, at, 0.4);
  return (
    <div style={{ position: "absolute", top: 740, width: "100%", display: "flex", justifyContent: "center", opacity: k }}>
      <div {...ar} style={{ ...font(46, BG), background: GREEN, padding: "4px 36px", borderRadius: 50, scale: interpolate(k, [0, 1], [0.5, 1]), boxShadow: `0 0 30px ${GREEN}88` }}>
        ✅ الصح
      </div>
    </div>
  );
};

const Box: React.FC<{ children: React.ReactNode; k: number; top: number; color?: string }> = ({ children, k, top, color = "rgba(255,255,255,0.25)" }) => (
  <div style={{ position: "absolute", top, width: "100%", display: "flex", justifyContent: "center", opacity: k }}>
    <div style={{ background: "rgba(255,255,255,0.06)", border: `3px solid ${color}`, borderRadius: 28, padding: "18px 40px", translate: `0px ${interpolate(k, [0, 1], [40, 0])}px`, maxWidth: 940 }}>{children}</div>
  </div>
);

const MythSection: React.FC<{ n: number; S: number; myth: string; crossAt: number; truthAt: number; source: string; children: React.ReactNode }> = ({ n, S, myth, crossAt, truthAt, source, children }) => {
  const t = useT() + S;
  const mk = pop(t, S + 0.3, 0.45);
  return (
    <AbsoluteFill>
      <Counter n={n} start={S} />
      <Dots n={n} start={S} />
      <MythLabel start={S} />
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", justifyContent: "center", opacity: mk, scale: interpolate(mk, [0, 1], [0.7, 1]) }}>
        <div style={{ maxWidth: 940 }}><CrossedOffText text={myth} at={crossAt} offset={S} fontSize={68} /></div>
      </div>
      <Truth start={S} at={truthAt} />
      {children}
      <Source text={source} k={pop(t, truthAt, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- HOOK ----------
const Hook: React.FC = () => {
  const t = useT();
  const k3 = pop(t, 2.72, 0.35);
  // flat "progress" line: rises a bit then stalls
  const draw = iv(t, [0.3, 1.9], [0, 1]);
  const pts = [[0, 300], [120, 240], [240, 190], [360, 175], [480, 172], [600, 172], [720, 172]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontSize: 170, opacity: pop(t, 0, 0.4), scale: interpolate(pop(t, 0, 0.4), [0, 1], [0.5, 1]) }}>🏋️</div>
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 0.3, 0.4) }}>
        <svg width="760" height="340" viewBox="-20 0 760 340">
          <line x1="0" y1="320" x2="740" y2="320" stroke="rgba(255,255,255,0.25)" strokeWidth="4" />
          <line x1="0" y1="0" x2="0" y2="320" stroke="rgba(255,255,255,0.25)" strokeWidth="4" />
          <path d={d} fill="none" stroke={RED} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />
        </svg>
      </div>
      <div {...ar} style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", ...font(64, "white"), opacity: pop(t, 1.4, 0.3) }}>💪 العضلة واقفة؟</div>
      <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center", opacity: k3, scale: interpolate(k3, [0, 1], [2, 1]) }}>
        <span style={{ ...font(260, GOLD), textShadow: `0 0 50px ${GOLD}` }}>3</span>
        <span {...ar} style={{ ...font(90), marginRight: 20 }}> أخطاء</span>
      </div>
      <div style={{ position: "absolute", top: 1240, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="✅ بالدراسات" color={GREEN} k={pop(t, 4.08, 0.35)} size={56} />
      </div>
    </AbsoluteFill>
  );
};

const BarRow: React.FC<{ label: string; value: string; p: number; color: string; show: number }> = ({ label, value, p, color, show }) => (
  <div style={{ width: 860, marginBottom: 34, opacity: show }}>
    <div {...ar} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
      <span style={font(50)}>{label}</span>
      <span dir="ltr" style={{ ...font(56, color), opacity: p > 0.02 ? 1 : 0, unicodeBidi: "isolate" }}>{value}</span>
    </div>
    <div style={{ height: 50, borderRadius: 26, background: "rgba(255,255,255,0.1)", overflow: "hidden", display: "flex", justifyContent: "flex-end" }}>
      <div style={{ width: `${p * 100}%`, background: color, borderRadius: 26, boxShadow: `0 0 20px ${color}` }} />
    </div>
  </div>
);

// ---------- error 1: partial range of motion ----------
const E1: React.FC = () => {
  const S = 5.12;
  const t = useT() + S;
  // range-of-motion arcs (elbow angle)
  const half = iv(t, [7.0, 7.7], [0, 1]);
  const full = iv(t, [9.6, 10.6], [0, 1]);
  const R = 150;
  const arc = (frac: number) => {
    const a = Math.PI * frac; // 0..PI
    const x = 200 - R * Math.cos(a);
    const y = 190 - R * Math.sin(a);
    return `M ${200 - R} 190 A ${R} ${R} 0 0 1 ${x} ${y}`;
  };
  return (
    <MythSection n={1} S={S} myth="كتدير نص الحركة" crossAt={6.9} truthAt={9.6} source="Pinto et al., J Strength Cond Res 2012">
      <Box k={pop(t, 7.76, 0.4)} top={830}>
        <div {...ar} style={{ ...font(50), textAlign: "center" }}>📄 دراسة · <span style={{ color: GOLD }}>10</span> سيمانات · بايسيبس</div>
      </Box>
      <div style={{ position: "absolute", top: 960, width: "100%", display: "flex", justifyContent: "center", gap: 40, opacity: pop(t, 7.0, 0.3) * (1 - iv(t, [11.3, 11.6], [0, 1])) }}>
        {[{ p: half * 0.5, c: RED, l: "نص الحركة" }, { p: full, c: GREEN, l: "الحركة الكاملة" }].map((o, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: i === 1 ? pop(t, 9.6, 0.3) : 1 }}>
            <svg width="400" height="220" viewBox="0 0 400 220">
              <path d={arc(1)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="26" strokeLinecap="round" />
              {o.p > 0.001 ? <path d={arc(o.p)} fill="none" stroke={o.c} strokeWidth="26" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${o.c})` }} /> : null}
            </svg>
            <div {...ar} style={font(46, o.c)}>{o.l}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 980, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: pop(t, 11.4, 0.3) }}>
        <div {...ar} style={{ ...font(40, MUTED, 700), marginBottom: 16 }}>💪 زيادة فالقوة (1RM)</div>
        <BarRow label="الحركة الكاملة" value="+26%" p={iv(t, [11.6, 12.9], [0, 1])} color={GREEN} show={1} />
        <BarRow label="نص الحركة" value="+16%" p={iv(t, [13.4, 14.6], [0, 0.62])} color={RED} show={pop(t, 13.4, 0.3)} />
      </div>
    </MythSection>
  );
};

// ---------- error 2: stopping far from failure ----------
const E2: React.FC = () => {
  const S = 15.08;
  const t = useT() + S;
  const move = iv(t, [20.6, 21.8], [0, 1]);
  const pos = interpolate(move, [0, 1], [0.85, 0.12]); // 0 = failure (left in RTL? we draw failure on the left)
  return (
    <MythSection n={2} S={S} myth="كتحبس بعيد من العياء" crossAt={17.6} truthAt={18.28} source="Refalo et al., Sports Med 2023 · Robinson et al., Sports Med 2024">
      <div {...ar} style={{ position: "absolute", top: 850, width: "100%", textAlign: "center", ...font(54), opacity: pop(t, 18.28, 0.35) }}>
        الفشل الكامل؟ <span style={{ color: GOLD }}>ماشي ضروري</span>
      </div>
      <div style={{ position: "absolute", top: 990, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 20.1, 0.35) }}>
        <div style={{ width: 860 }}>
          <div style={{ position: "relative", height: 60, borderRadius: 30, background: `linear-gradient(90deg, ${GREEN}, ${GOLD} 45%, ${RED})`, boxShadow: "0 0 24px rgba(0,0,0,0.5)" }}>
            <div style={{ position: "absolute", left: `${pos * 100}%`, top: -26, width: 0, height: 0, translate: "-22px 0px", borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: "28px solid white" }} />
            <div style={{ position: "absolute", left: `${pos * 100}%`, top: -8, width: 16, height: 76, translate: "-8px 0px", background: "white", borderRadius: 8, boxShadow: "0 0 18px white" }} />
          </div>
          <div {...ar} style={{ display: "flex", justifyContent: "space-between", marginTop: 14, flexDirection: "row-reverse" }}>
            <span style={font(40, GREEN)}>🔥 قريب للعياء</span>
            <span style={font(40, RED)}>😴 بعيد بزاف</span>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1230, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 20.5, 0.3) }}>
        <CircleMarker before="كلما" circled="قربتي" after="كبرات العضلة" at={20.96} offset={S} fontSize={62} />
      </div>
    </MythSection>
  );
};

// ---------- error 3: low weekly volume ----------
const E3: React.FC = () => {
  const S = 23.64;
  const t = useT() + S;
  return (
    <MythSection n={3} S={S} myth="سيريات قلال" crossAt={25.0} truthAt={25.68} source="Schoenfeld, Ogborn & Krieger, J Sports Sci 2017">
      <Box k={pop(t, 25.68, 0.4)} top={830} color={GOLD}>
        <div {...ar} style={{ ...font(50), textAlign: "center" }}>🗓️ <span style={{ color: GOLD }}>10</span> سيريات ولا كثر / سيمانة</div>
      </Box>
      <div style={{ position: "absolute", top: 990, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: pop(t, 28.2, 0.3) }}>
        <div {...ar} style={{ ...font(40, MUTED, 700), marginBottom: 16 }}>📈 كبر العضلة</div>
        <BarRow label="10 ولا كثر" value="x2" p={iv(t, [28.3, 29.4], [0, 1])} color={GREEN} show={1} />
        <BarRow label="أقل من 5" value="x1" p={iv(t, [30.5, 31.3], [0, 0.5])} color={RED} show={pop(t, 30.5, 0.3)} />
      </div>
      <div style={{ position: "absolute", top: 1375, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 28.9, 0.3) }}>
        <CircleMarker circled="تقريباً جوج مرات" at={29.08} offset={S} fontSize={56} markerColor={GOLD} />
      </div>
    </MythSection>
  );
};

// ---------- CTA ----------
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const S = 31.84;
  const t = frame / FPS + S;
  const save = pop(t, 31.84, 0.35);
  const logo = pop(t, 32.88, 0.5);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 300, opacity: save * (1 - iv(t, [32.7, 32.95], [0, 1])) }}>
        <Pill text="📌 سجّل الفيديو" color={GOLD} k={save} size={70} />
      </div>
      <Img src={staticFile("logo.png")} style={{ position: "absolute", top: 380, width: 560, height: 560, borderRadius: 280, opacity: logo, scale: interpolate(logo, [0, 1], [0.6, 1]), boxShadow: `0 0 60px ${GOLD}55` }} />
      <div {...ar} style={{ position: "absolute", top: 980, ...font(80, GOLD), opacity: logo }}>مشاريع عملاقة</div>
      <div style={{ position: "absolute", top: 1110, ...font(60, BG), background: RED, padding: "8px 56px", borderRadius: 60, opacity: logo, scale: interpolate(logo, [0, 1], [0.5, 1]) * (1 + 0.05 * Math.sin(frame * 0.4)), boxShadow: `0 0 40px ${RED}` }}>
        FOLLOW +
      </div>
    </AbsoluteFill>
  );
};

// ---------- main ----------

// ---------- FX: camera punch / shake, flashes, vignette, grain ----------
const PUNCH = [0, 2.72, 4.08, 5.12, 15.08, 23.64, 31.84, 32.88];
const SHAKE = [6.9, 17.6, 25.0];
const SECTIONS = [0, 5.12, 15.08, 23.64, 31.84, 37];
const decay = (t: number, at: number, d: number) => (t >= at && t < at + d ? 1 - (t - at) / d : 0);
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useT();
  let scale = 1, x = 0, y = 0, rot = 0;
  for (const a of PUNCH) { const k = decay(t, a, 0.35); scale += 0.07 * k * k; }
  for (const a of SHAKE) {
    const k = decay(t, a + 0.25, 0.4);
    if (k > 0) { x += Math.sin(t * 95) * 16 * k; y += Math.cos(t * 81) * 10 * k; rot += Math.sin(t * 70) * 0.6 * k; }
  }
  // slow push-in during each section
  const i = SECTIONS.findIndex((s, j) => t >= s && t < SECTIONS[j + 1]);
  if (i >= 0) scale += 0.025 * ((t - SECTIONS[i]) / (SECTIONS[i + 1] - SECTIONS[i]));
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})` }}>{children}</AbsoluteFill>;
};
const Flashes: React.FC = () => {
  const t = useT();
  let white = 0, red = 0;
  for (const a of PUNCH) white = Math.max(white, decay(t, a, 0.18) * 0.35);
  for (const a of SHAKE) red = Math.max(red, decay(t, a + 0.25, 0.3) * 0.22);
  return (
    <>
      <AbsoluteFill style={{ background: "white", opacity: white, mixBlendMode: "screen", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle, transparent 35%, ${RED} 120%)`, opacity: red * 1.5, pointerEvents: "none" }} />
    </>
  );
};
const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
);
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Erreurs: React.FC = () => {
  const { fps } = useVideoConfig();
  const seq = (a: number, b: number) => ({ from: Math.round(a * fps), durationInFrames: Math.round((b - a) * fps) });
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{fontCss}</style>
      <Background />
      <Camera>
      <Sequence name="Hook" {...seq(0, 5.12)}><Hook /></Sequence>
      <SpeedLines color="#f2c14e" from={Math.round(4.08 * fps)} durationInFrames={24} name="Speed Lines hook" />
      <Sequence name="Erreur 1 - amplitude" {...seq(5.12, 15.08)}><E1 /></Sequence>
      <Sequence name="Erreur 2 - echec" {...seq(15.08, 23.64)}><E2 /></Sequence>
      <Sequence name="Erreur 3 - volume" {...seq(23.64, 31.84)}><E3 /></Sequence>
      <Sequence name="CTA" {...seq(31.84, 37)}><Cta /></Sequence>
      <SpeedLines color="#3ddc84" from={Math.round(32.88 * fps)} durationInFrames={20} name="Speed Lines logo" />
      <Header />
      <Watermark />
      </Camera>
      <Vignette />
      <Flashes />
      <Captions />
      <Grain />
      <Audio name="Voix Jawad" src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
