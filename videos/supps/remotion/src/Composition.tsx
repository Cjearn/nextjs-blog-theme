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
  <Composition id="Supps" component={Supps} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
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
      شنو <span style={{ color: GOLD }}>تاخد الأول</span>؟ 🏋️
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

// ---------- 1. HOOK ----------
const Hook: React.FC = () => {
  const t = useT();
  const items = [
    { icon: "🥩", name: "بروتين", color: PROT, at: 0 },
    { icon: "⚡", name: "كرياتين", color: CREA, at: 0.8 },
    { icon: "💨", name: "أرجنين", color: ARG, at: 1.76 },
  ];
  const shake = t > 3.68 && t < 4.4 ? Math.sin(t * 60) * 8 : 0;
  const q = pop(t, 3.6, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 420, width: "100%", display: "flex", justifyContent: "center", gap: 40, flexDirection: "row-reverse" }}>
        {items.map((it, i) => {
          const k = pop(t, it.at, 0.4);
          return (
            <div key={i} style={{ opacity: k, translate: `${i === 2 ? shake : 0}px ${interpolate(k, [0, 1], [140, 0])}px`, scale: interpolate(k, [0, 1], [0.6, 1]) }}>
              <Card icon={it.icon} name={it.name} color={it.color} />
            </div>
          );
        })}
      </div>
      {/* big question marks over each card */}
      <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center", ...font(150, GOLD), opacity: pop(t, 2.2, 0.3), scale: interpolate(pop(t, 2.2, 0.3), [0, 1], [0.4, 1]) }}>
        ? ? ?
      </div>
      <div {...ar} style={{ position: "absolute", top: 1040, width: "100%", display: "flex", justifyContent: "center", opacity: q, scale: interpolate(q, [0, 1], [0.5, 1]) }}>
        <div style={{ ...font(64, "white"), background: RED, padding: "10px 46px", borderRadius: 24, boxShadow: `0 0 40px ${RED}` }}>
          واحد فيهم = 💸 فلوس ضايعة
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- section shell ----------
const SectionHead: React.FC<{ n: string; icon: string; name: string; color: string; start: number }> = ({ n, icon, name, color, start }) => {
  const t = useT() + start;
  const k = pop(t, start, 0.45);
  return (
    <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 30, flexDirection: "row-reverse", opacity: k, translate: `0px ${interpolate(k, [0, 1], [-60, 0])}px` }}>
      <div style={{ ...font(120, color), textShadow: `0 0 30px ${color}` }}>{n}</div>
      <Card icon={icon} name={name} color={color} w={520} h={200} iconSize={100} nameSize={70} />
    </div>
  );
};

// ---------- 2. PROTEIN ----------
const Protein: React.FC = () => {
  const S = 5.2;
  const t = useT() + S;
  const gk = pop(t, 7.2, 1.0);
  const dose = pop(t, 9.76, 0.4);
  const ex = pop(t, 13.4, 0.4);
  const powder = pop(t, 14.6, 0.35);
  const strike = iv(t, [15.9, 16.4], [0, 1]);
  const foods = [
    { e: "🍗", n: "الدجاج", at: 16.8 },
    { e: "🥚", n: "البيض", at: 17.39 },
    { e: "🐟", n: "الحوت", at: 17.87 },
    { e: "🫘", n: "العدس", at: 18.24 },
  ];
  const showDose = t < 14.6;
  return (
    <AbsoluteFill>
      <SectionHead n="1" icon="🥩" name="البروتين" color={PROT} start={S} />
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", justifyContent: "center" }}>
        <Gauge level={0.95} color={GREEN} k={gk} />
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center", opacity: pop(t, 8.4, 0.3) }}>
        <Pill text="🧱 بيه كتتبنى العضلة" color={PROT} k={pop(t, 8.4, 0.3)} />
      </div>
      {showDose && (
        <div style={{ position: "absolute", top: 780, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: dose }}>
          <div style={{ ...font(150, GOLD), scale: interpolate(dose, [0, 1], [0.6, 1]), textShadow: `0 0 40px ${GOLD}88` }}>
            {t >= 12.4 ? "1.4 – 2" : "1.4"} <span style={{ fontSize: 80 }}>g/kg</span>
          </div>
          <div {...ar} style={font(52, "white", 700)}>
            غرام لكل كيلو ديال وزنك · فالنهار
          </div>
          <div {...ar} style={{ ...font(44, MUTED, 700), opacity: ex, marginTop: 20, border: `3px dashed ${MUTED}`, borderRadius: 20, padding: "10px 30px" }}>
            مثال: 70 كيلو ← 98 حتى 140 غرام
          </div>
        </div>
      )}
      {!showDose && (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 740, width: "100%", display: "flex", justifyContent: "center", opacity: powder }}>
            <div style={{ position: "relative", scale: interpolate(powder, [0, 1], [0.6, 1]) }}>
              <div {...ar} style={{ ...font(60), background: "rgba(255,255,255,0.08)", padding: "14px 40px", borderRadius: 24, border: "3px solid rgba(255,255,255,0.3)" }}>
                🥤 الغبرة
              </div>
              <div style={{ position: "absolute", top: "50%", right: -10, height: 10, width: `${strike * 104}%`, background: RED, borderRadius: 6, rotate: "-4deg", boxShadow: `0 0 16px ${RED}` }} />
            </div>
          </div>
          <div {...ar} style={{ position: "absolute", top: 860, width: "100%", textAlign: "center", ...font(46, GOLD), opacity: strike }}>ماشي ضرورية</div>
          <div style={{ position: "absolute", top: 960, width: "100%", display: "flex", justifyContent: "center", gap: 34, flexDirection: "row-reverse" }}>
            {foods.map((f, i) => {
              const k = pop(t, f.at, 0.35);
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: k, scale: interpolate(k, [0, 1], [0.3, 1]), translate: `0px ${interpolate(k, [0, 1], [80, 0])}px` }}>
                  <div style={{ width: 190, height: 190, borderRadius: 100, background: `${PROT}22`, border: `4px solid ${PROT}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110 }}>{f.e}</div>
                  <div {...ar} style={{ ...font(44), marginTop: 10 }}>{f.n}</div>
                </div>
              );
            })}
          </div>
          <div {...ar} style={{ position: "absolute", top: 1260, width: "100%", textAlign: "center", ...font(50, GREEN), opacity: pop(t, 19.1, 0.3) }}>
            ✓ فيهم البروتين حتى هوما
          </div>
        </AbsoluteFill>
      )}
      <Source text="Source: ISSN Position Stand – Protein & Exercise (2017)" k={pop(t, 9.8, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- 3. CREATINE ----------
const Creatine: React.FC = () => {
  const S = 20.5;
  const t = useT() + S;
  const gk = pop(t, 22.36, 1.0);
  const bars = [
    { n: "القوة", at: 24.4 },
    { n: "الأداء", at: 25.04 },
  ];
  const dose = pop(t, 27.12, 0.4);
  const dots = Array.from({ length: 30 });
  const fill = iv(t, [29.3, 30.3], [0, 30]);
  const safe = pop(t, 30.4, 0.4);
  return (
    <AbsoluteFill>
      <SectionHead n="2" icon="⚡" name="الكرياتين" color={CREA} start={S} />
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", justifyContent: "center" }}>
        <Gauge level={1} color={GREEN} k={gk} />
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="🔬 أكثر مكمّل مدروس" color={CREA} k={pop(t, 22.36, 0.35)} />
      </div>
      <div style={{ position: "absolute", top: 780, width: "100%", display: "flex", justifyContent: "center", gap: 60, flexDirection: "row-reverse" }}>
        {bars.map((b, i) => {
          const k = pop(t, b.at, 0.5);
          return (
            <div key={i} {...ar} style={{ ...font(56), opacity: Math.min(1, k * 2), display: "flex", alignItems: "center", gap: 14 }}>
              {b.n}
              <span style={{ color: GREEN, fontSize: 80, translate: `0px ${interpolate(k, [0, 1], [30, 0])}px` }}>▲</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 930, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: dose }}>
        <div style={{ ...font(140, GOLD), scale: interpolate(dose, [0, 1], [0.6, 1]), textShadow: `0 0 40px ${GOLD}88` }}>
          3 – 5 <span style={{ fontSize: 80 }}>g</span>
        </div>
        <div {...ar} style={font(50, "white", 700)}>فالنهار · كل نهار</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 46px)", gap: 12, marginTop: 24, direction: "rtl" }}>
          {dots.map((_, i) => (
            <div key={i} style={{ width: 46, height: 46, borderRadius: 12, background: i < fill ? CREA : "rgba(255,255,255,0.1)", boxShadow: i < fill ? `0 0 10px ${CREA}` : "none", display: "flex", alignItems: "center", justifyContent: "center", ...font(26, BG) }}>
              {i < fill ? "✓" : ""}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1385, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="🛡️ آمنة عند الناس الأصحاء" color={GREEN} k={safe} />
      </div>
      <Source text="Source: ISSN Position Stand – Creatine (Kreider et al., 2017)" k={pop(t, 22.4, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- 4. ARGININE ----------
const Arginine: React.FC = () => {
  const S = 32.7;
  const t = useT() + S;
  const gk = pop(t, 36.56, 1.0);
  const claim = pop(t, 34.48, 0.4);
  const chart = pop(t, 36.84, 0.5);
  const grow = iv(t, [37.4, 38.6], [0, 1]);
  const stamp = pop(t, 38.88, 0.25);
  const Bar: React.FC<{ label: string; color: string }> = ({ label, color }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{ width: 170, height: 300 * grow, background: color, borderRadius: "16px 16px 0 0", boxShadow: `0 0 20px ${color}` }} />
      <div {...ar} style={font(38, "white", 700)}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <SectionHead n="3" icon="💨" name="الأرجنين" color={ARG} start={S} />
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", justifyContent: "center" }}>
        <Gauge level={0.15} color={RED} k={gk} />
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center" }}>
        <Pill text="📣 كيبيعوه: «كونجستيون»" color={ARG} k={claim} />
      </div>
      <div style={{ position: "absolute", top: 780, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: chart }}>
        <div {...ar} style={{ ...font(46, MUTED, 700), marginBottom: 16 }}>القوة عند الناس اللي كيتمرنو</div>
        <div style={{ height: 420, display: "flex", alignItems: "flex-end", gap: 40, flexDirection: "row-reverse", borderBottom: "4px solid rgba(255,255,255,0.4)", padding: "0 40px" }}>
          <Bar label="بلاصيبو" color="rgba(255,255,255,0.45)" />
          <div style={{ ...font(110, GOLD), alignSelf: "center", opacity: grow }}>≈</div>
          <Bar label="أرجنين" color={ARG} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", display: "flex", justifyContent: "center", opacity: stamp }}>
        <div {...ar} style={{ ...font(70, RED), border: `8px solid ${RED}`, borderRadius: 24, padding: "8px 36px", rotate: "-8deg", scale: interpolate(stamp, [0, 1], [2.2, 1]), background: "rgba(13,15,26,0.85)", boxShadow: `0 0 40px ${RED}88` }}>
          ✗ حتى زيادة فالقوة
        </div>
      </div>
      <Source text="Sources: PubMed 27623757 · Sports Med 2011 (PubMed 21395365)" k={pop(t, 36.9, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- 5. RANKING ----------
const Ranking: React.FC = () => {
  const S = 40.8;
  const t = useT() + S;
  const cols = [
    { rank: 1, icon: "🍽️🥩", name: "الماكلة + البروتين", color: PROT, h: 420, at: 41.68 },
    { rank: 2, icon: "⚡", name: "الكرياتين", color: CREA, h: 300, at: 43.92 },
    { rank: 3, icon: "💨", name: "الأرجنين", color: ARG, h: 180, at: 45.0 },
  ];
  const fall = iv(t, [46.1, 46.9], [0, 1]);
  return (
    <AbsoluteFill>
      <div {...ar} style={{ position: "absolute", top: 270, width: "100%", textAlign: "center", ...font(80, GOLD), opacity: pop(t, S + 0.05, 0.4) }}>
        🏆 الترتيب
      </div>
      <div style={{ position: "absolute", top: 450, width: "100%", height: 900, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 24 }}>
        {[cols[1], cols[0], cols[2]].map((c) => {
          const k = pop(t, c.at, 0.5);
          const isArg = c.rank === 3;
          return (
            <div
              key={c.rank}
              style={{
                width: 300,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: isArg ? k * (1 - fall * 0.6) : k,
                translate: isArg ? `0px ${fall * 160}px` : "0px 0px",
                rotate: isArg ? `${fall * 18}deg` : "0deg",
              }}
            >
              <div style={{ fontSize: 100, scale: interpolate(k, [0, 1], [0.3, 1]) }}>{c.icon}</div>
              <div {...ar} style={{ ...font(42), textAlign: "center", minHeight: 110, display: "flex", alignItems: "center" }}>{c.name}</div>
              <div style={{ width: "100%", height: c.h * k, background: `linear-gradient(180deg, ${c.color}, ${c.color}55)`, borderRadius: "20px 20px 0 0", display: "flex", justifyContent: "center", paddingTop: 16, boxShadow: `0 0 30px ${c.color}66` }}>
                <div style={font(110, BG)}>{c.rank}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1040, right: 120, opacity: pop(t, 46.12, 0.25), rotate: "-10deg" }}>
        <div {...ar} style={{ ...font(72, RED), border: `7px solid ${RED}`, borderRadius: 20, padding: "4px 26px", background: "rgba(13,15,26,0.85)" }}>
          خليه ✗
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6. CTA ----------
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const S = 46.9;
  const t = frame / FPS + S;
  const doc = pop(t, 47.28, 0.4);
  const btn = pop(t, 49.32, 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 520, display: "flex", flexDirection: "column", alignItems: "center", opacity: doc, scale: interpolate(doc, [0, 1], [0.6, 1]) }}>
        <div style={{ fontSize: 200 }}>🩺</div>
        <div {...ar} style={{ ...font(70), textAlign: "center" }}>
          عندك مشكل صحي؟
          <br />
          <span style={{ color: GOLD }}>سوّل الطبيب</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1130, ...font(64, BG), background: RED, padding: "10px 60px", borderRadius: 60, opacity: btn, scale: interpolate(btn, [0, 1], [0.5, 1]) * (1 + 0.05 * Math.sin(frame * 0.4)), boxShadow: `0 0 40px ${RED}` }}>
        FOLLOW +
      </div>
      <div {...ar} style={{ position: "absolute", top: 1260, ...font(44, MUTED, 700), opacity: btn }}>
        الجزء الجاي 👀
      </div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const Supps: React.FC = () => {
  const { fps } = useVideoConfig();
  const seq = (a: number, b: number) => ({ from: Math.round(a * fps), durationInFrames: Math.round((b - a) * fps) });
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <style>{fontCss}</style>
      <Background />
      <Sequence name="Hook" {...seq(0, 5.2)}><Hook /></Sequence>
      <Sequence name="Protein" {...seq(5.2, 20.5)}><Protein /></Sequence>
      <Sequence name="Creatine" {...seq(20.5, 32.7)}><Creatine /></Sequence>
      <Sequence name="Arginine" {...seq(32.7, 40.8)}><Arginine /></Sequence>
      <Sequence name="Ranking" {...seq(40.8, 46.9)}><Ranking /></Sequence>
      <Sequence name="CTA" {...seq(46.9, 52)}><Cta /></Sequence>
      <Header />
      <Captions />
      <Audio name="Voix Jawad" src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
