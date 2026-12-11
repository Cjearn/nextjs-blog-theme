import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, random, getStaticFiles } from "remotion";
import { Sheet1, Sheet2, Sheet3, Sheet4, Sheet5, Sheet6, Sheet7 } from "./Sheets";
import { Paper } from "./Paper";
import { ELITE, INK, RED, SANS, SERIF, s } from "./theme";
import tracking from "../public/tracking.json";
import volume from "../public/volume.json";
const VOL: number[] = volume as any;
const T: any[] = tracking as any;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Sous-titres mot par mot (mots-cles en jaune)
const SUBS: [number, number, string][] = [
  [0.3, 3.6, "In 1928, an architect wanted to lower the Mediterranean by *200 metres.*"],
  [3.6, 6.9, "We're draining *all of it.*"],
  [7.2, 10.4, "First, the Strait of *Gibraltar* runs dry…"],
  [10.4, 12.9, "…and Spain *touches Morocco.* You can walk to Africa."],
  [13.2, 17.6, "Keep draining. The sea breaks into *salty lakes.*"],
  [17.6, 21.9, "The bottom: *Calypso Deep.* 12 times deeper than the Dead Sea."],
  [22.3, 28.0, "Down there, the air gets squeezed and *heats up.*"],
  [28.0, 34.5, "Up to *80 °C.* The seafloor becomes a white desert of *salt.*"],
  [34.8, 38.6, "And this is *not fiction.*"],
  [38.6, 43.0, "*6 million years ago,* it really happened. The salt is still down there."],
  [43.4, 46.3, "Then the Atlantic *broke through* Gibraltar."],
  [46.3, 49.0, "The biggest waterfall ever refilled it in *under 2 years.*"],
  [49.3, 54.3, "So… would *you* walk to Africa?"],
];
const Subtitles = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cur = SUBS.find(([a, b]) => f >= s(a) && f < s(b));
  if (!cur) return null;
  const [a, b, txt] = cur; const words = txt.split(" ");
  let hl = false; const span = (s(b) - s(a)) * 0.7;
  const out = interpolate(f, [s(b) - 5, s(b)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 95, left: 50, right: 50, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 12px", opacity: out }}>
      {words.map((w, i) => {
        const starts = w.startsWith("*"); const ends = w.endsWith("*"); if (starts) hl = true; const isHl = hl; if (ends) hl = false;
        const at = s(a) + (i / words.length) * span;
        const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 220, mass: 0.5 } });
        const nextAt = s(a) + ((i + 1) / words.length) * span; const active = f >= at && (f < nextAt || i === words.length - 1) && f < s(b) - 4;
        if (f < at) return <span key={i} style={{ visibility: "hidden", fontFamily: SANS, fontWeight: 900, fontSize: 62, padding: "0 8px" }}>{w.replace(/\*/g, "")}</span>;
        return (
          <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, lineHeight: 1.12, color: active ? "#111" : isHl ? "#ffd84d" : "#fff", display: "inline-block",
            background: active ? "#ffd84d" : "transparent", borderRadius: 12, padding: "0 8px", boxShadow: active ? "0 6px 0 #000" : "none",
            transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px) scale(${interpolate(p, [0, 1], [0.7, 1]) * (active ? 1.08 : 1)}) rotate(${active ? -2 : 0}deg)`, opacity: Math.min(1, p * 1.5),
            WebkitTextStroke: active ? "0px" : "10px #000", paintOrder: "stroke fill", textShadow: active ? "none" : "0 6px 16px rgba(0,0,0,0.6)" }}>{w.replace(/\*/g, "")}</span>
        );
      })}
    </div>
  );
};

// Etiquettes posees sur la 3D (positions calculees par la camera Python)
const LBL: [string, number, number][] = [["SPAIN", 7.6, 12.9], ["MOROCCO", 7.9, 12.9], ["CALYPSO DEEP", 15.8, 22.0], ["SICILY", 23.6, 34], ["SALT FLATS", 26, 34], ["GIBRALTAR", 44, 48.8]];
const Labels = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const d = T[Math.min(f, 1625)];
  return (<>{LBL.map(([n, a, b]) => {
    const q = d[n]; if (f < s(a) || f > s(b) || !q) return null;
    const [x, y] = q; if (x < 40 || x > 1040 || y < 300 || y > 1150) return null;
    const p = spring({ frame: f - s(a), fps, config: { damping: 11, stiffness: 160 } }); const o = interpolate(f, [s(b) - 6, s(b)], [1, 0], clamp);
    const ty = Math.max(y - 120, 330);
    return (
      <div key={n} style={{ opacity: o }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={x} y1={y} x2={x} y2={y - (y - ty) * p} stroke="#140f0c" strokeWidth={3} />
          <circle cx={x} cy={y} r={9 * p} fill={RED} stroke="#140f0c" strokeWidth={2.5} />
          <circle cx={x} cy={y} r={9 + 22 * ((f % 30) / 30)} fill="none" stroke={RED} strokeWidth={3} opacity={1 - (f % 30) / 30} />
        </svg>
        <div style={{ position: "absolute", left: x, top: ty, transform: `translate(-50%,-100%) scale(${p}) rotate(${(random(n) - 0.5) * 6}deg)`, transformOrigin: "50% 100%" }}>
          <Paper w={n.length * 22 + 50} h={60} seed={n.length}><div style={{ fontFamily: ELITE, fontSize: 32, color: INK, textAlign: "center", lineHeight: "60px" }}>{n}</div></Paper>
        </div>
      </div>
    );
  })}</>);
};
// Chemin jaune + marcheur Espagne -> Maroc
const Walker = () => {
  const f = useCurrentFrame(); if (f < s(10.6) || f > s(12.95)) return null;
  const pts: [number, number][] = T[f].path.filter(Boolean); if (pts.length < 2) return null;
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const tot = segs.reduce((a, b) => a + b, 0);
  const draw = interpolate(f, [s(10.6), s(11.3)], [0, 1], clamp); const walk = interpolate(f, [s(11.0), s(12.9)], [0, 1], clamp) * tot;
  let acc = 0, wx = pts[0][0], wy = pts[0][1];
  for (let i = 0; i < segs.length; i++) { if (acc + segs[i] >= walk) { const k = (walk - acc) / segs[i]; wx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k; wy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k; break; } acc += segs[i]; wx = pts[i + 1][0]; wy = pts[i + 1][1]; }
  const d = "M" + pts.map((p) => p.join(",")).join(" L");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={13} strokeDasharray={`${tot * draw} 9999`} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#ffd23c" strokeWidth={8} strokeDasharray="18 12" strokeDashoffset={-f * 1.5} strokeLinecap="round" style={{ clipPath: "none" }} opacity={draw} />
      <g transform={`translate(${wx},${wy - 8 * Math.abs(Math.sin(f / 3))})`}>
        <ellipse cx={0} cy={14 + 8 * Math.abs(Math.sin(f / 3))} rx={14} ry={4} fill="rgba(0,0,0,0.4)" />
        <circle r={17} fill="#ffe14a" stroke="#1d140c" strokeWidth={4} />
      </g>
    </svg>
  );
};
// Regle de profondeur
const Ruler = () => {
  const f = useCurrentFrame(); const a = interpolate(f, [s(7.4), s(8.2), s(49), s(49.6)], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const L = T[Math.min(f, 1625)].level; const y0 = 360, y1 = 920; const Y = (z: number) => y0 + (z / -5500) * (y1 - y0);
  const slide = interpolate(a, [0, 1], [160, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${slide}px)`, opacity: a }}>
      <div style={{ position: "absolute", left: 960, top: y0 - 40 }}>
        <Paper w={100} h={y1 - y0 + 80} seed={3}>
          <div style={{ position: "absolute", left: 10, top: 10, fontFamily: ELITE, fontSize: 18, color: INK }}>KM</div>
          {Array.from({ length: 12 }, (_, i) => -i * 500).map((v) => (
            <div key={v} style={{ position: "absolute", top: Y(v) - y0 + 40, right: 10, width: v % 1000 ? 18 : 32, borderTop: `3px solid ${INK}` }}>
              {v % 1000 === 0 && <span style={{ position: "absolute", right: 40, top: -14, fontFamily: ELITE, fontSize: 22, color: INK }}>{-v / 1000}</span>}
            </div>
          ))}
        </Paper>
      </div>
      <div style={{ position: "absolute", left: 960, width: 100, top: y0, height: Y(L) - y0, background: "rgba(60,120,160,0.0)" }} />
      <div style={{ position: "absolute", left: 950, top: Y(L), width: 120, borderTop: `4px solid ${RED}` }} />
      <div style={{ position: "absolute", right: 136, top: Y(L), transform: "translateY(-50%)", background: "#1b1512", color: "#f1e5c6", fontFamily: ELITE, fontSize: 32, padding: "4px 14px", fontVariantNumeric: "tabular-nums", boxShadow: "0 6px 16px rgba(0,0,0,0.5)" }}>
        {L > -0.5 ? "0" : "−" + Math.round(-L).toLocaleString("fr-FR")} m</div>
    </div>
  );
};
const HEROES: [number, string, string][] = [[17.9, "−5 267 m", "CALYPSO DEEP"], [28.2, "80 °C", "AT THE BOTTOM"], [38.8, "6 000 000", "YEARS AGO"], [46.4, "< 2 YEARS", "TO REFILL"]];
const Hero = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const h = HEROES.find(([t]) => f >= s(t) && f < s(t) + 46); if (!h) return null;
  const [t, big, sub] = h; const k = f - s(t);
  const p = spring({ frame: k, fps, config: { damping: 10, stiffness: 170, mass: 0.7 } });
  const out = interpolate(k, [36, 46], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 520, opacity: 1 - out }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 34%, rgba(0,0,0,0.55), transparent 60%)", opacity: Math.min(1, k / 6) }} />
      <div style={{ transform: `scale(${interpolate(p, [0, 1], [3, 1]) * (1 + out * 0.15)})`, filter: `blur(${interpolate(p, [0, 0.6], [14, 0], clamp)}px)`, textAlign: "center" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: big.length > 7 ? 150 : 190, color: "#f4e7c8", WebkitTextStroke: "8px #1b1512", paintOrder: "stroke fill", textShadow: "0 14px 40px rgba(0,0,0,0.7)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{big}</div>
        <div style={{ fontFamily: ELITE, fontSize: 48, color: "#ffd84d", letterSpacing: 6, marginTop: -6, textShadow: "0 4px 10px #000", opacity: interpolate(k, [6, 12], [0, 1], clamp) }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
const Gauge = () => {
  const f = useCurrentFrame(); const a = interpolate(f, [s(7.4), s(8.2), s(49), s(49.6)], [0, 1, 1, 0], clamp); if (a <= 0) return null;
  const v = VOL[Math.min(f, 1625)];
  return (
    <div style={{ position: "absolute", left: 40, top: 262, opacity: a, transform: `translateX(${(1 - a) * -200}px)` }}>
      <div style={{ fontFamily: ELITE, fontSize: 32, color: "#f4e7c8", textShadow: "0 2px 8px #000, 0 0 3px #000", marginBottom: 8 }}>WATER LEFT · <span style={{ fontVariantNumeric: "tabular-nums", color: v < 10 ? "#ff9a7a" : "#ffd84d" }}>{v.toFixed(v < 10 ? 1 : 0)} %</span></div>
      <div style={{ width: 470, height: 28, background: "rgba(20,15,12,0.8)", border: "3px solid #f4e7c8", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${v}%`, height: "100%", background: "linear-gradient(90deg,#1e6f9a,#47a6c9)", backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.15) 0 8px, transparent 8px 16px)", backgroundColor: "#2b88b3" }} />
      </div>
    </div>
  );
};
const HAS_VOICE = getStaticFiles().some((x) => x.name === "voix.wav");
export const MedDrain = () => {
  const f = useCurrentFrame();
  // tremblement quand le barrage cede
  let bump = 0; for (const [a] of SUBS) { const q = f - s(a); if (q >= 0 && q < 20) bump += 0.035 * Math.exp(-q / 5); }
  const push = interpolate(f, [0, 1626], [0, 0.04]);
  const k = f - s(43.25); const amp = k >= 0 ? 22 * Math.exp(-k / 18) : 0;
  const sx = amp * (random(`x${f}`) - 0.5) * 2, sy = amp * (random(`y${f}`) - 0.5) * 2;
  const flash = interpolate(k, [0, 2, 10], [0, 0.75, 0], clamp);
  const heat = interpolate(f, [s(24), s(30), s(33), s(36)], [0, 1, 1, 0], clamp);
  const fadeIn = interpolate(f, [0, 10], [1, 0], clamp); const fadeOut = interpolate(f, [s(53.3), s(54.2)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${1 + amp * 0.002 + 0.03 + bump + push})` }}>
        <OffthreadVideo src={staticFile("fond.mp4")} muted />
      </AbsoluteFill>
      {/* ondulation de chaleur */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,140,40,0.0), rgba(255,90,20,0.35))", opacity: heat * (0.85 + 0.15 * Math.sin(f / 5)), mixBlendMode: "overlay" }} />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Labels /><Walker /><Ruler /><Gauge />
      <Sheet1 /><Sheet2 /><Sheet3 /><Sheet4 /><Sheet5 /><Sheet6 /><Sheet7 />
      <Hero />
      <Subtitles />
      {/* grain film anime */}
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.12 }}>
        <Img src={staticFile(`grain_${f % 4}.png`)} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
      {HAS_VOICE && <Audio src={staticFile("voix.wav")} />}
      <Audio src={staticFile("sfx.wav")} volume={HAS_VOICE ? 0.4 : 1} />
    </AbsoluteFill>
  );
};
