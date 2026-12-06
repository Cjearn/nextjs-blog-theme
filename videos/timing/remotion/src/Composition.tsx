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
import words from "./words.json";
import groups from "./groups.json";
import { CrossedOffText } from "./crossed-off.element";
import { CircleMarker } from "./circle-marker.element";
import { SpeedLines } from "./speed-lines.element";
import { Img } from "remotion";
import { Audio } from "@remotion/media";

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
const DURATION = 116 * FPS;

type Word = { t: string; s: number; e: number };
const W = words as Word[];
const G = groups as number[][];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (t: number, a: number[], b: number[]) => interpolate(t, a, b, { ...clamp, easing: ease });
const pop = (t: number, at: number, d = 0.35) => iv(t, [at, at + d], [0, 1]);
const useT = () => useCurrentFrame() / FPS;

export const MyComposition = () => (
  <Composition id="Timing" component={Timing} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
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
    <div {...ar} style={{ position: "absolute", top: 100, width: "100%", textAlign: "center", ...font(62), opacity: iv(t, [0.0, 0.28], [0, 1]) }}>
      فوقاش <span style={{ color: GOLD }}>تدرّب</span>؟ ⏰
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
  return <Img src={staticFile("logo.png")} style={{ position: "absolute", top: 70, left: 50, width: 120, height: 120, borderRadius: 60, opacity: iv(t, [0.2, 0.8], [0, 0.9]) * (t > 111.86 ? 0 : 1) }} />;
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

// ---------- shared ----------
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
const Txt: React.FC<{ top: number; k: number; size?: number; color?: string; children: React.ReactNode }> = ({ top, k, size = 56, color = "white", children }) => (
  <div {...ar} style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", ...font(size, color), lineHeight: 1.35, opacity: k, translate: `0px ${interpolate(k, [0, 1], [30, 0])}px` }}>{children}</div>
);
const Section: React.FC<{ n: number; S: number; icon: string; title: string; color: string; source: string; srcAt: number; children: React.ReactNode }> = ({ n, S, icon, title, color, source, srcAt, children }) => {
  const t = useT() + S;
  const k = pop(t, S, 0.45);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 240, width: "100%", display: "flex", justifyContent: "center" }}>
        <div dir="ltr" style={{ ...font(40, BG), background: GOLD, padding: "2px 30px", borderRadius: 40, opacity: k }}>{n} / 5</div>
      </div>
      <div style={{ position: "absolute", top: 320, width: "100%", display: "flex", justifyContent: "center", gap: 18, flexDirection: "row-reverse" }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: 30, height: 30, borderRadius: 20, background: i < n ? GREEN : i === n ? GOLD : "rgba(255,255,255,0.15)", scale: i === n ? 1 + 0.25 * pop(t, S + 0.2, 0.3) : 1 }} />
        ))}
      </div>
      <div {...ar} style={{ position: "absolute", top: 390, width: "100%", textAlign: "center", opacity: k, scale: interpolate(k, [0, 1], [0.6, 1]) }}>
        <span style={{ fontSize: 120 }}>{icon}</span>
        <div style={{ ...font(96, color), textShadow: `0 0 40px ${color}88` }}>{title}</div>
      </div>
      {children}
      <Source text={source} k={pop(t, srcAt, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- HOOK 0-6 ----------
const Hook: React.FC = () => {
  const t = useT();
  const k = pop(t, 0.0, 0.4);
  const spin = interpolate(t, [0, 3.91], [0, 720], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center", opacity: k, scale: interpolate(k, [0, 1], [0.5, 1]) }}>
        <svg width="380" height="380" viewBox="-200 -200 400 400">
          <circle r="180" fill="rgba(255,255,255,0.05)" stroke={GOLD} strokeWidth="14" style={{ filter: `drop-shadow(0 0 20px ${GOLD}88)` }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="0" y1="-150" x2="0" y2="-130" stroke="white" strokeWidth="8" strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
          <line x1="0" y1="0" x2="0" y2="-90" stroke="white" strokeWidth="14" strokeLinecap="round" transform={`rotate(${spin / 12})`} />
          <line x1="0" y1="0" x2="0" y2="-130" stroke={GOLD} strokeWidth="9" strokeLinecap="round" transform={`rotate(${spin})`} />
          <circle r="14" fill={GOLD} />
        </svg>
      </div>
      <Txt top={720} k={pop(t, 0.21, 0.4)} size={84}>فوقاش خاصك <span style={{ color: GOLD }}>تدرّب</span>؟</Txt>
      <div style={{ position: "absolute", top: 880, width: "100%", display: "flex", justifyContent: "center", gap: 24, flexDirection: "row-reverse" }}>
        <Pill text="☀️ الصباح" color="#ffd36b" k={pop(t, 1.6, 0.3)} size={50} />
        <Pill text="🌇 العشية" color="#ff9f5a" k={pop(t, 2.44, 0.3)} size={50} />
        <Pill text="🌙 الليل" color="#8fa8ff" k={pop(t, 3.4, 0.3)} size={50} />
      </div>
      <Txt top={1060} k={pop(t, 4.18, 0.4)} size={60} color={MUTED}>الجواب غادي يفاجئك 👀</Txt>
      <div style={{ position: "absolute", top: 1200, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="📚 بالدراسات" color={GREEN} k={pop(t, 5.85, 0.35)} size={56} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 1. MORNING 6-24 ----------
const Morning: React.FC = () => {
  const S = 7.21;
  const t = useT() + S;
  const temp = iv(t, [9.08, 10.52], [0, 0.3]);
  const A = 1 - iv(t, [17.03, 17.42], [0, 1]); // first panel fades
  const B = pop(t, 17.42, 0.4);
  return (
    <Section n={1} S={S} icon="☀️" title="الصباح" color="#ffd36b" source={t < 17.42 ? "Douglas et al., Physiology 2021 · Mirizio et al., Sci Rep 2020" : "Taylor et al., Int J Sports Med 2011 · Edwards et al., Chronobiol Int 2025"} srcAt={9.08}>
      <AbsoluteFill style={{ opacity: A }}>
        <div style={{ position: "absolute", top: 720, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 40, flexDirection: "row-reverse", opacity: pop(t, 9.08, 0.4) }}>
          <div {...ar} style={font(60)}>🥶 حرارة الجسم باقة نازلة</div>
          <div style={{ width: 46, height: 200, borderRadius: 30, border: "5px solid white", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${temp * 100}%`, background: CREA, boxShadow: `0 0 20px ${CREA}` }} />
          </div>
        </div>
        <Txt top={970} k={pop(t, 10.98, 0.4)} size={60}>💪 القوة القصوى كتكون <span style={{ color: RED }}>أقل شوية</span></Txt>
        <Box k={pop(t, 14.76, 0.4)} top={1110} color={GREEN}>
          <div {...ar} style={{ ...font(54), textAlign: "center" }}>✅ الحل: <span style={{ color: GREEN }}>سخّن مزيان</span> قبل التقال</div>
        </Box>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: B }}>
        <Txt top={720} k={pop(t, 18.68, 0.4)} size={56}>🔥 تسخين <span style={{ color: GOLD }}>طويل</span> فالصباح كيطلّع حرارة العضلة</Txt>
        <Box k={pop(t, 20.04, 0.4)} top={900} color={GOLD}>
          <div {...ar} style={{ ...font(48), textAlign: "center", lineHeight: 1.4 }}>📄 فبعض الدراسات، نقص الفرق مع العشية<br /><span style={{ ...font(36, MUTED, 700) }}>(ولكن النتائج ماشي ديما بحال بحال)</span></div>
        </Box>
        <div style={{ position: "absolute", top: 1170, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 25.16, 0.3) }}>
          <CircleMarker before="التسخين فالصباح" circled="ماشي اختياري" at={26.18} offset={S} fontSize={58} markerColor={GOLD} />
        </div>
      </AbsoluteFill>
    </Section>
  );
};

// ---------- 2. AFTERNOON 24-40 ----------
const Afternoon: React.FC = () => {
  const S = 27.5;
  const t = useT() + S;
  const draw = iv(t, [29.02, 32.21], [0, 1]);
  const band = pop(t, 31.52, 0.5);
  const W2 = 860, H2 = 300;
  const xs = (h: number) => ((h - 6) / 16) * W2;
  const ys = (v: number) => H2 - v * H2;
  const pts: [number, number][] = [[6, 0.25], [8, 0.35], [10, 0.5], [12, 0.62], [14, 0.75], [16, 0.9], [18, 0.95], [20, 0.88], [22, 0.75]];
  const d = pts.map(([h, v], i) => `${i ? "L" : "M"}${xs(h)} ${ys(v)}`).join(" ");
  return (
    <Section n={2} S={S} icon="🌇" title="العشية" color="#ff9f5a" source="Mirizio et al., Sci Rep 2020 · Douglas et al., Physiology 2021" srcAt={29.02}>
      <div {...ar} style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", ...font(40, MUTED, 700), opacity: pop(t, 28.37, 0.3) }}>📈 القوة على طول النهار (شكل تقريبي)</div>
      <div dir="ltr" style={{ position: "absolute", top: 770, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 28.37, 0.3) }}>
        <svg width={W2 + 40} height={H2 + 90} viewBox={`-50 -20 ${W2 + 100} ${H2 + 90}`}>
          <rect x={xs(16)} y={-10} width={xs(20) - xs(16)} height={H2 + 10} fill="#ff9f5a" opacity={0.18 * band} rx="16" />
          <line x1="0" y1={H2} x2={W2} y2={H2} stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
          <path d={d} fill="none" stroke="#ff9f5a" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: "drop-shadow(0 0 12px #ff9f5a)" }} />
          {[6, 10, 14, 16, 20, 22].map((h) => (
            <text key={h} x={xs(h)} y={H2 + 50} fill={h === 16 || h === 20 ? "#ff9f5a" : "rgba(255,255,255,0.6)"} fontFamily="Cairo" fontWeight={900} fontSize="34" textAnchor="middle">{h}h</text>
          ))}
        </svg>
      </div>
      <Txt top={1180} k={band} size={62}>🔥 القمة: <span dir="ltr" style={{ color: "#ff9f5a", unicodeBidi: "isolate" }}>16h – 20h</span></Txt>
      <Txt top={1290} k={pop(t, 35.24, 0.4)} size={52} color={MUTED}>🌡️ نفس الوقت اللي كتكون فيه حرارة الجسم طالعة</Txt>
      <div style={{ position: "absolute", top: 1390, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 36.82, 0.3) }}>
        <CircleMarker before="غالباً" circled="غادي ترفع أكثر" at={38.26} offset={S} fontSize={54} markerColor={GREEN} />
      </div>
    </Section>
  );
};

// ---------- 3. NIGHT 40-58 ----------
const Night: React.FC = () => {
  const S = 40.0;
  const t = useT() + S;
  const A = 1 - iv(t, [49.37, 49.76], [0, 1]);
  const B = pop(t, 49.76, 0.4);
  return (
    <Section n={3} S={S} icon="🌙" title="الليل" color="#8fa8ff" source="Stutz et al., Sports Med 2019 · 23 studies" srcAt={44.92}>
      <AbsoluteFill style={{ opacity: A }}>
        <div style={{ position: "absolute", top: 720, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 41.82, 0.4) }}>
          <div style={{ maxWidth: 940 }}>
            <div {...ar} style={{ ...font(44, RED, 700), textAlign: "center", marginBottom: 26 }}>❌ كيقولو الرياضة فالليل</div>
            <CrossedOffText text="كتخرّب النعاس" at={43.54} offset={S} fontSize={72} />
          </div>
        </div>
        <Box k={pop(t, 44.92, 0.4)} top={960} color="#8fa8ff">
          <div {...ar} style={{ ...font(52), textAlign: "center" }}>📊 تحليل ديال <span style={{ color: GOLD }}>23</span> دراسة</div>
        </Box>
        <div style={{ position: "absolute", top: 1110, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 47.82, 0.3) }}>
          <CircleMarker before="😴 النعاس" circled="ما كيتخسرش" at={48.66} offset={S} fontSize={60} markerColor={GREEN} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: B }}>
        <Txt top={720} k={pop(t, 49.86, 0.4)} size={56}>🌊 بالعكس، <span style={{ color: GREEN }}>النعاس العميق</span> زاد شوية</Txt>
        <Box k={pop(t, 52.9, 0.4)} top={900} color={GOLD}>
          <div {...ar} style={{ ...font(46), textAlign: "center", lineHeight: 1.4 }}>
            ⚠️ غير إلا كان التمرين <span style={{ color: GOLD }}>قاصح بزاف</span>
            <br />و سالا <span style={{ color: GOLD }}>أقل من ساعة</span> قبل النعاس
            <div style={{ ...font(30, MUTED, 700), marginTop: 6 }}>(ملاحظة مبنية على دراسة وحدة)</div>
          </div>
        </Box>
        <Txt top={1220} k={pop(t, 60.58, 0.4)} size={50} color={MUTED}>💡 خلي بيناتك وبين النعاس شوية ديال الوقت</Txt>
      </AbsoluteFill>
    </Section>
  );
};

// ---------- 4. CHRONOTYPE 58-74 ----------
const Chrono: React.FC = () => {
  const S = 64.09;
  const t = useT() + S;
  return (
    <Section n={4} S={S} icon="🐓🦉" title="صباحي ولا ليلي؟" color={ARG} source="Facer-Childs & Brandstaetter, Curr Biol 2015" srcAt={67.16}>
      <div style={{ position: "absolute", top: 720, width: "100%", display: "flex", justifyContent: "center", gap: 40, flexDirection: "row-reverse" }}>
        {[{ e: "🐓", l: "كيفيق بكري", c: "#ffd36b", at: 65.64 }, { e: "🦉", l: "كيسهر", c: "#8fa8ff", at: 66.58 }].map((o, i) => {
          const k = pop(t, o.at, 0.4);
          return (
            <div key={i} style={{ width: 400, padding: "24px 0", borderRadius: 30, border: `4px solid ${o.c}`, background: `${o.c}22`, textAlign: "center", opacity: k, scale: interpolate(k, [0, 1], [0.6, 1]) }}>
              <div style={{ fontSize: 110 }}>{o.e}</div>
              <div {...ar} style={font(48, o.c)}>{o.l}</div>
            </div>
          );
        })}
      </div>
      <Txt top={1050} k={pop(t, 67.16, 0.4)} size={52}>🏑 دراسة على رياضيين: كل واحد عندو <span style={{ color: GOLD }}>وقت القمة ديالو</span></Txt>
      <div style={{ position: "absolute", top: 1220, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 71.98, 0.3) }}>
        <CircleMarker before="المهم" circled="شحال من ساعة فايق" after="ماشي الساعة" at={73.02} offset={S} fontSize={46} markerColor={ARG} />
      </div>
      <Box k={pop(t, 76.3, 0.4)} top={1320} color={ARG}>
        <div {...ar} style={{ ...font(46), textAlign: "center" }}>📉📈 الفرق فالأداء وصل حتى <span dir="ltr" style={{ color: GOLD, unicodeBidi: "isolate" }}>26%</span> فالنهار</div>
      </Box>
    </Section>
  );
};

// ---------- 5. LONG TERM 74-92 ----------
const LongTerm: React.FC = () => {
  const S = 80.18;
  const t = useT() + S;
  const A = 1 - iv(t, [90.92, 91.36], [0, 1]);
  const B = pop(t, 91.36, 0.4);
  return (
    <Section n={5} S={S} icon="⏳" title="على المدى الطويل" color={GREEN} source={t < 91.36 ? "Grgic et al., Chronobiol Int 2019 · 11 studies" : "Bruggisser et al., Sports Med Open 2023 · 26 studies"} srcAt={81.84}>
      <AbsoluteFill style={{ opacity: A }}>
        <Box k={pop(t, 81.84, 0.4)} top={700} color={GREEN}>
          <div {...ar} style={{ ...font(50), textAlign: "center" }}>📊 تحليل ديال <span style={{ color: GOLD }}>11</span> دراسة</div>
        </Box>
        <div style={{ position: "absolute", top: 850, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: pop(t, 82.9, 0.3) }}>
          <div {...ar} style={{ ...font(40, MUTED, 700), marginBottom: 16 }}>💪 كبر العضلة</div>
          <BarRow label="☀️ اللي كيدرّب فالصباح" value="=" p={iv(t, [83.0, 84.22], [0, 0.8])} color="#ffd36b" show={1} />
          <BarRow label="🌇 اللي كيدرّب فالعشية" value="=" p={iv(t, [83.3, 84.51], [0, 0.8])} color="#ff9f5a" show={1} />
        </div>
        <div style={{ position: "absolute", top: 1250, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 84.11, 0.3) }}>
          <CircleMarker before="العضلة كتكبر" circled="بحال بحال" at={84.7} offset={S} fontSize={60} markerColor={GOLD} />
        </div>
        <Txt top={1360} k={pop(t, 87.54, 0.4)} size={40} color={MUTED}>💡 اللي كيدرّب فالصباح، كتطلع القوة ديالو فالصباح</Txt>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: B }}>
        <Box k={pop(t, 91.45, 0.4)} top={700} color={GREEN}>
          <div {...ar} style={{ ...font(50), textAlign: "center" }}>📚 مراجعة ديال <span style={{ color: GOLD }}>26</span> دراسة (2023)</div>
        </Box>
        <Txt top={860} k={pop(t, 93.8, 0.4)} size={58}>⚖️ حتى وقت ما بان <span style={{ color: GOLD }}>أحسن</span> من الآخر</Txt>
        <Box k={pop(t, 96.04, 0.4)} top={1020} color={CREA}>
          <div {...ar} style={{ ...font(46), textAlign: "center", lineHeight: 1.4 }}>🏆 عندك ماتش ولا مسابقة فالعشية؟<br /><span style={{ color: CREA }}>درّب فنفس الوقت</span><div style={{ ...font(30, MUTED, 700), marginTop: 6 }}>(كاين غير شوية ديال الأدلة)</div></div>
        </Box>
      </AbsoluteFill>
    </Section>
  );
};

// ---------- VERDICT 92-96 + POLL 96-101 + LOGO 101-106 ----------
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const S = 100.1;
  const t = frame / FPS + S;
  const v = pop(t, 100.3, 0.4) * (1 - iv(t, [104.22, 104.52], [0, 1]));
  const poll = pop(t, 104.52, 0.4) * (1 - iv(t, [111.86, 112.14], [0, 1]));
  const logo = pop(t, 112.14, 0.5);
  const opts = [
    { e: "☀️", l: "الصباح", c: "#ffd36b" },
    { e: "🌇", l: "العشية", c: "#ff9f5a" },
    { e: "🌙", l: "الليل", c: "#8fa8ff" },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", opacity: v, scale: interpolate(v, [0, 1], [0.7, 1]) }}>
        <div style={{ fontSize: 160 }}>🏆</div>
        <div {...ar} style={{ ...font(70), lineHeight: 1.4, padding: "0 60px" }}>
          أحسن وقت هو <span style={{ color: GOLD }}>الوقت اللي تقدر تحافظ عليه</span> كل سيمانة
        </div>
      </div>
      <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", opacity: poll }}>
        <div {...ar} style={{ ...font(78), marginBottom: 40 }}>💬 وانت، <span style={{ color: GOLD }}>فوقاش كتدرّب؟</span></div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          {opts.map((o, i) => {
            const k = pop(t, [106.24, 107.26, 108.4][i], 0.35);
            return (
              <div key={i} {...ar} style={{ width: 760, padding: "18px 40px", borderRadius: 30, border: `4px solid ${o.c}`, background: `${o.c}22`, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: k, translate: `${interpolate(k, [0, 1], [120, 0])}px 0px`, boxShadow: `0 0 30px ${o.c}44` }}>
                <span style={font(64)}>{o.e} {o.l}</span>
                <span style={{ ...font(54, o.c) }}>{["A", "B", "C"][i]}</span>
              </div>
            );
          })}
        </div>
        <div {...ar} style={{ ...font(56, GREEN), marginTop: 50, scale: 1 + 0.06 * Math.sin(frame * 0.35), opacity: pop(t, 109.1, 0.3) }}>كتب جوابك فالكومنتير 👇</div>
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
const PUNCH = [0.0, 5.85, 7.21, 27.5, 40.0, 64.09, 80.18, 100.1, 104.52, 112.14];
const SHAKE = [43.27];
const SECTIONS = [0.0, 7.21, 27.5, 40.0, 64.09, 80.18, 100.1, 116.0];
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

export const Timing: React.FC = () => {
  const { fps } = useVideoConfig();
  const seq = (a: number, b: number) => ({ from: Math.round(a * fps), durationInFrames: Math.round((b - a) * fps) });
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{fontCss}</style>
      <Background />
      <Camera>
      <Sequence name="Hook" {...seq(0.0, 7.21)}><Hook /></Sequence>
      <SpeedLines color="#f2c14e" from={Math.round(5.85 * fps)} durationInFrames={24} name="Speed Lines hook" />
      <Sequence name="1 Matin" {...seq(7.21, 27.5)}><Morning /></Sequence>
      <Sequence name="2 Apres-midi" {...seq(27.5, 40.0)}><Afternoon /></Sequence>
      <Sequence name="3 Soir" {...seq(40.0, 64.09)}><Night /></Sequence>
      <Sequence name="4 Chronotype" {...seq(64.09, 80.18)}><Chrono /></Sequence>
      <Sequence name="5 Long terme" {...seq(80.18, 100.1)}><LongTerm /></Sequence>
      <Sequence name="Verdict, sondage, logo" {...seq(100.1, 116.0)}><Outro /></Sequence>
      <SpeedLines color="#3ddc84" from={Math.round(112.14 * fps)} durationInFrames={20} name="Speed Lines logo" />
      <Header />
      <Watermark />
      </Camera>
      <Vignette />
      <Flashes />
      <Captions />
      <Grain />
      <Audio name="Voix" src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
