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
const DURATION = 52 * FPS;

type Word = { t: string; s: number; e: number };
const W = words as Word[];
const G = groups as number[][];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (t: number, a: number[], b: number[]) => interpolate(t, a, b, { ...clamp, easing: ease });
const pop = (t: number, at: number, d = 0.35) => iv(t, [at, at + d], [0, 1]);
const useT = () => useCurrentFrame() / FPS;

export const MyComposition = () => (
  <Composition id="Myths" component={Myths} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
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
      الكرياتين: <span style={{ color: GOLD }}>5 خرافات</span> ⚡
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
  return <Img src={staticFile("logo.png")} style={{ position: "absolute", top: 70, left: 50, width: 120, height: 120, borderRadius: 60, opacity: iv(t, [0.2, 0.8], [0, 0.9]) * (t > 44.8 ? 0 : 1) }} />;
};

// ---------- counter pill ----------
const Counter: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const t = useT() + start;
  const k = pop(t, start, 0.4);
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", display: "flex", justifyContent: "center" }}>
      <div {...ar} style={{ ...font(54, BG), background: GOLD, padding: "4px 40px", borderRadius: 50, opacity: k, scale: interpolate(k, [0, 1], [0.5, 1]), boxShadow: `0 0 30px ${GOLD}88` }}>
        الخرافة {n} / 5
      </div>
    </div>
  );
};

const Dots: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const t = useT() + start;
  return (
    <div style={{ position: "absolute", top: 360, width: "100%", display: "flex", justifyContent: "center", gap: 18, flexDirection: "row-reverse" }}>
      {[1, 2, 3, 4, 5].map((i) => (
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
      ❌ الخرافة
    </div>
  );
};

const Truth: React.FC<{ start: number; at: number }> = ({ start, at }) => {
  const t = useT() + start;
  const k = pop(t, at, 0.4);
  return (
    <div style={{ position: "absolute", top: 740, width: "100%", display: "flex", justifyContent: "center", opacity: k }}>
      <div {...ar} style={{ ...font(46, BG), background: GREEN, padding: "4px 36px", borderRadius: 50, scale: interpolate(k, [0, 1], [0.5, 1]), boxShadow: `0 0 30px ${GREEN}88` }}>
        ✅ الحقيقة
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
  const k5 = pop(t, 3.52, 0.35);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontSize: 220, opacity: pop(t, 0, 0.4), scale: interpolate(pop(t, 0, 0.4), [0, 1], [0.5, 1]) }}>🥄</div>
      <div {...ar} style={{ position: "absolute", top: 600, width: "100%", textAlign: "center", ...font(110, CREA), opacity: pop(t, 0, 0.4), textShadow: `0 0 40px ${CREA}88` }}>الكرياتين</div>
      <div style={{ position: "absolute", top: 780, width: "100%", display: "flex", justifyContent: "center", gap: 30, flexDirection: "row-reverse" }}>
        <Pill text="الشعر؟ 💇‍♂️" color={RED} k={pop(t, 0.96, 0.3)} size={54} />
        <Pill text="الكلاوي؟ 🩺" color={RED} k={pop(t, 1.84, 0.3)} size={54} />
      </div>
      <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center", opacity: k5, scale: interpolate(k5, [0, 1], [2, 1]) }}>
        <span style={{ ...font(260, GOLD), textShadow: `0 0 50px ${GOLD}` }}>5</span>
        <span {...ar} style={{ ...font(90), marginRight: 20 }}> خرافات</span>
      </div>
      <div style={{ position: "absolute", top: 1240, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="✅ والحقيقة بالدراسات" color={GREEN} k={pop(t, 4.88, 0.35)} size={56} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- myth 1: hair ----------
const M1: React.FC = () => {
  const S = 6.8;
  const t = useT() + S;
  return (
    <MythSection n={1} S={S} myth="الكرياتين كيطيّح الشعر" crossAt={9.2} truthAt={9.2} source="Van der Merwe et al., Clin J Sport Med 2009 · Antonio et al., JISSN 2021">
      <Box k={pop(t, 10.04, 0.4)} top={860}>
        <div {...ar} style={{ ...font(56), textAlign: "center" }}>📄 دراسة وحدة · <span style={{ color: GOLD }}>2009</span> · <span style={{ color: GOLD }}>20</span> لاعب</div>
      </Box>
      <Box k={pop(t, 12.84, 0.4)} top={1030}>
        <div {...ar} style={{ ...font(52, "white", 700), textAlign: "center" }}>🧪 قاسو هرمون (DHT)</div>
      </Box>
      <div style={{ position: "absolute", top: 1190, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 13.68, 0.3) }}>
        <CircleMarker before="وما قاسوش" circled="الشعر" after="أصلاً" at={14.1} offset={S} fontSize={66} markerColor={GOLD} />
      </div>
    </MythSection>
  );
};

// ---------- myth 2: kidneys ----------
const M2: React.FC = () => {
  const S = 15.48;
  const t = useT() + S;
  return (
    <MythSection n={2} S={S} myth="الكرياتين كيخرّب الكلاوي" crossAt={17.4} truthAt={17.48} source="Antonio et al., JISSN 2021 · de Souza e Silva et al., Nutrients 2023">
      <Box k={pop(t, 17.6, 0.4)} top={860}>
        <div {...ar} style={{ ...font(50, "white", 700), textAlign: "center" }}>👤 الناس الأصحاء + 🥄 الدوز العادي</div>
      </Box>
      <div style={{ position: "absolute", top: 1020, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 20.2, 0.3) }}>
        <CircleMarker before="الدراسات" circled="ما لقاتش" after="ضرر" at={20.8} offset={S} fontSize={66} />
      </div>
      <Box k={pop(t, 22.08, 0.4)} top={1170} color={CREA}>
        <div {...ar} style={{ ...font(48, "white", 700), textAlign: "center" }}>
          🧾 الكرياتينين <span style={{ color: GOLD }}>↑</span> فالتحاليل
          <br />
          <span style={{ color: MUTED, fontSize: 42 }}>≠ بالضرورة الكلاوي مريضة</span>
        </div>
      </Box>
    </MythSection>
  );
};

// ---------- myth 3: loading ----------
const M3: React.FC = () => {
  const S = 26.68;
  const t = useT() + S;
  const fast = iv(t, [30.3, 31.3], [0, 1]);
  const slow = iv(t, [30.9, 33.3], [0, 1]);
  const Row: React.FC<{ label: string; sub: string; p: number; color: string }> = ({ label, sub, p, color }) => (
    <div style={{ width: 860, marginBottom: 34 }}>
      <div {...ar} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
        <span style={font(52)}>{label}</span>
        <span style={font(36, MUTED, 700)}>{sub}</span>
      </div>
      <div style={{ height: 50, borderRadius: 26, background: "rgba(255,255,255,0.1)", overflow: "hidden", display: "flex", justifyContent: "flex-end" }}>
        <div style={{ width: `${p * 100}%`, background: color, borderRadius: 26, boxShadow: `0 0 20px ${color}` }} />
      </div>
    </div>
  );
  return (
    <MythSection n={3} S={S} myth="خاصك تشارجي 20 غ فالنهار" crossAt={29.8} truthAt={29.8} source="Hultman et al., J Appl Physiol 1996 · ISSN Creatine Position Stand 2017">
      <div style={{ position: "absolute", top: 870, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: pop(t, 30.2, 0.4) }}>
        <Row label="20 غ × 6 أيام" sub="بالزربة" p={fast} color={ARG} />
        <Row label="3 غ × 28 يوم" sub="بشوية" p={slow} color={CREA} />
      </div>
      <div style={{ position: "absolute", top: 1210, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 32.0, 0.3) }}>
        <CircleMarker circled="نفس النتيجة" at={32.3} offset={S} fontSize={70} />
      </div>
    </MythSection>
  );
};

// ---------- myth 4: cramps ----------
const M4: React.FC = () => {
  const S = 34.48;
  const t = useT() + S;
  return (
    <MythSection n={4} S={S} myth="كيجيب الشيمبرات والجفاف" crossAt={36.9} truthAt={37.08} source="Dalbo et al., Br J Sports Med 2008 · Antonio et al., JISSN 2021">
      <div style={{ position: "absolute", top: 860, width: "100%", display: "flex", justifyContent: "center", gap: 60, opacity: pop(t, 37.1, 0.4) }}>
        <div style={{ fontSize: 150 }}>💧</div>
        <div style={{ fontSize: 150 }}>🦵</div>
      </div>
      <div style={{ position: "absolute", top: 1070, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 37.4, 0.3) }}>
        <CircleMarker before="الدراسات" circled="المضبوطة" after="ما بيّناتش هادشي" at={37.6} offset={S} fontSize={60} />
      </div>
    </MythSection>
  );
};

// ---------- myth 5: fat ----------
const M5: React.FC = () => {
  const S = 39.68;
  const t = useT() + S;
  const drop = iv(t, [42.4, 43.2], [0, 1]);
  return (
    <MythSection n={5} S={S} myth="الكرياتين كيسمّن" crossAt={41.3} truthAt={41.36} source="Antonio et al., JISSN 2021">
      <div style={{ position: "absolute", top: 850, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 50, flexDirection: "row-reverse", opacity: pop(t, 41.4, 0.4) }}>
        <div {...ar} style={{ ...font(64), background: "rgba(255,255,255,0.08)", border: "3px solid rgba(255,255,255,0.3)", borderRadius: 24, padding: "10px 30px" }}>⚖️ +كيلو</div>
        <div style={{ fontSize: 110, translate: `${interpolate(drop, [0, 1], [0, -40])}px 0px` }}>💧➜💪</div>
      </div>
      <div {...ar} style={{ position: "absolute", top: 1030, width: "100%", textAlign: "center", ...font(58, CREA), opacity: pop(t, 42.4, 0.35) }}>
        غالباً ما داخل العضلة
      </div>
      <div style={{ position: "absolute", top: 1150, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 43.9, 0.3) }}>
        <CircleMarker circled="ماشي شحمة" at={44.0} offset={S} fontSize={70} markerColor={RED} />
      </div>
    </MythSection>
  );
};

// ---------- CTA ----------
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const S = 44.84;
  const t = frame / FPS + S;
  const doc = pop(t, 44.9, 0.4);
  const logo = pop(t, 47.52, 0.5);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div {...ar} style={{ position: "absolute", top: 330, ...font(62), textAlign: "center", opacity: doc * (1 - iv(t, [47.3, 47.6], [0, 1])) }}>
        🩺 عندك مشكل فالكلاوي؟
        <br />
        <span style={{ color: GOLD }}>سوّل الطبيب قبل</span>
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
const PUNCH = [0, 3.52, 4.88, 6.8, 15.48, 26.68, 34.48, 39.68, 44.84, 47.52];
const SHAKE = [9.2, 17.4, 29.8, 36.9, 41.3];
const SECTIONS = [0, 6.8, 15.48, 26.68, 34.48, 39.68, 44.84, 52];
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

export const Myths: React.FC = () => {
  const { fps } = useVideoConfig();
  const seq = (a: number, b: number) => ({ from: Math.round(a * fps), durationInFrames: Math.round((b - a) * fps) });
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{fontCss}</style>
      <Background />
      <Camera>
      <Sequence name="Hook" {...seq(0, 6.8)}><Hook /></Sequence>
      <SpeedLines color="#f2c14e" from={Math.round(4.88 * fps)} durationInFrames={24} name="Speed Lines hook" />
      <Sequence name="Myth 1 - Hair" {...seq(6.8, 15.48)}><M1 /></Sequence>
      <Sequence name="Myth 2 - Kidneys" {...seq(15.48, 26.68)}><M2 /></Sequence>
      <Sequence name="Myth 3 - Loading" {...seq(26.68, 34.48)}><M3 /></Sequence>
      <Sequence name="Myth 4 - Cramps" {...seq(34.48, 39.68)}><M4 /></Sequence>
      <Sequence name="Myth 5 - Fat" {...seq(39.68, 44.84)}><M5 /></Sequence>
      <Sequence name="CTA" {...seq(44.84, 52)}><Cta /></Sequence>
      <SpeedLines color="#3ddc84" from={Math.round(47.52 * fps)} durationInFrames={20} name="Speed Lines logo" />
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
