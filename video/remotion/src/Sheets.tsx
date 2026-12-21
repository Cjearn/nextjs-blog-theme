import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Paper, Stamp, Typed, impact } from "./Paper";
import { ELITE, INK, RED, SERIF, s } from "./theme";
import meta from "../public/meta.json";
import tracking from "../public/tracking.json";
import keys from "../public/keys.json";
const K: any = keys;

export const SW = 960, SH = 800;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Feuille qui remonte du bas (ressort), se pose, tremble aux tampons, puis redescend
type Mode = "rise" | "flip" | "left" | "right";
export const Sheet: React.FC<{ from: number; to: number; rot: number; hits?: number[]; seed: number; mode?: Mode; children: React.ReactNode }> = ({ from, to, rot, hits = [], seed, mode = "rise", children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < from || f > to + 22) return null;
  const pin = spring({ frame: f - from, fps, config: { damping: 13, stiffness: 105, mass: 0.9 } });
  const pout = f > to ? spring({ frame: f - to, fps, config: { damping: 22, stiffness: 140 } }) : 0;
  let x = 0, y = 0, r = rot, rx = 0;
  if (mode === "rise") { y = interpolate(pin, [0, 1], [1250, 0]); r = interpolate(pin, [0, 1], [rot * 5, rot]); }
  if (mode === "left" || mode === "right") { const sg = mode === "left" ? -1 : 1; x = interpolate(pin, [0, 1], [sg * 1300, 0]); r = interpolate(pin, [0, 1], [sg * 18, rot]); y = interpolate(pin, [0, 1], [120, 0]); }
  if (mode === "flip") { rx = interpolate(pin, [0, 1], [-88, 0]); y = interpolate(pin, [0, 1], [180, 0]); }
  // sortie : la feuille est jetee sur le cote
  const side = seed % 2 ? 1 : -1;
  x += interpolate(pout, [0, 1], [0, side * 1350]); y += interpolate(pout, [0, 1], [0, -220]); r += pout * side * 28;
  const im = impact(f, hits);
  return (
    <div style={{ position: "absolute", left: (1080 - SW) / 2 + x + im.dx, top: 1920 - SH - 70 + y + im.dy, transform: `perspective(1400px) rotateX(${rx}deg) rotate(${r + im.r}deg)`, transformOrigin: "50% 100%" }}>
      <Paper w={SW} h={SH} seed={seed}>{children}</Paper>
    </div>
  );
};
const Title: React.FC<{ text: string; sub: string; at: number }> = ({ text, sub, at }) => (
  <>
    <div style={{ position: "absolute", top: 48, width: "100%", textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 1 }}>{text}</div>
    <Typed at={at} text={sub} cps={45} style={{ position: "absolute", top: 132, width: "100%", textAlign: "center", fontSize: 27 }} />
  </>
);
const Pen: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; dur?: number; w?: number; color?: string }> = ({ x1, y1, x2, y2, at, dur = 8, w = 14, color = RED }) => {
  const f = useCurrentFrame(); const k = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (f < at) return null;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.9} />;
};

// 1. ATLANTROPA 1928
export const Sheet1 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const b = spring({ frame: f - s(K.kall), fps, config: { damping: 11, stiffness: 140 } });
  return (
    <Sheet from={s(0.2)} to={s(7.75)} rot={-2} hits={[s(K.k200), s(K.kall)]} seed={11}>
      <Title text="PROJECT ATLANTROPA" sub="H. SÖRGEL · MUNICH · 1928" at={s(0.6)} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 185, borderTop: `2px solid ${INK}` }} />
      <Img src={staticFile("map.png")} style={{ position: "absolute", left: 70, top: 210, width: 820 }} />
      <Typed at={s(0.9)} text="PLAN: DAM GIBRALTAR." style={{ position: "absolute", top: 668, width: "100%", textAlign: "center", fontSize: 32 }} />
      <Typed at={s(1.4)} text="LOWER THE SEA BY 200 METRES." style={{ position: "absolute", top: 712, width: "100%", textAlign: "center", fontSize: 32 }} />
      <Stamp at={s(K.k200)} text="−200 m" size={92} x={660} y={420} rot={-12} />
      <svg width={960} height={800} style={{ position: "absolute", inset: 0 }}>
        <Pen x1={500} y1={340} x2={820} y2={500} at={s(K.k200 + 0.9)} />
        <Pen x1={820} y1={340} x2={500} y2={500} at={s(K.k200 + 1.15)} />
      </svg>
      {f >= s(K.kall) && (
        <div style={{ position: "absolute", left: -120, top: 395, width: 1200, height: 170, background: "#1b1512", transform: `translateX(${interpolate(b, [0, 1], [-1300, 0])}px) rotate(-5deg)`,
          display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
          <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 124, color: "#f1e5c6", letterSpacing: 6 }}>ALL OF IT.</span>
        </div>
      )}
    </Sheet>
  );
};

// 2. COUPE DU DETROIT
export const Sheet2 = () => {
  const f = useCurrentFrame();
  const P: number[] = (meta as any).profile; const touch: number = (meta as any).touch;
  const L = Math.min((tracking as any)[Math.min(f, 1625)].level, 0);
  const X0 = 90, X1 = 870, Y0 = 200, Y1 = 560, zmin = -650, zmax = 700;
  const Y = (z: number) => Y0 + ((zmax - z) / (zmax - zmin)) * (Y1 - Y0);
  const xs = P.map((_, i) => X0 + ((X1 - X0) * i) / (P.length - 1));
  const rock = `M${X0},${Y1 + 40} ` + P.map((z, i) => `L${xs[i].toFixed(1)},${Y(z).toFixed(1)}`).join(" ") + ` L${X1},${Y1 + 40} Z`;
  // eau : remplit tout sous le niveau, la roche la recouvre
  const draw = interpolate(f, [s(8.3), s(9.3)], [0, 1], clamp);
  return (
    <Sheet mode="right" from={s(7.95)} to={s(14.4)} rot={1.5} hits={[s(K.touch)]} seed={22}>
      <Title text="STRAIT OF GIBRALTAR" sub="CROSS-SECTION · NORTH → SOUTH" at={s(8.3)} />
      <svg width={960} height={800} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#8c6e4b" strokeWidth="2" /></pattern>
          <clipPath id="reveal"><rect x={X0} y={0} width={(X1 - X0) * draw} height={800} /></clipPath>
        </defs>
        <g clipPath="url(#reveal)">
          <rect x={X0} y={Y(L)} width={X1 - X0} height={Y1 + 40 - Y(L)} fill="#7f9db0" />
          <line x1={X0} y1={Y(L)} x2={X1} y2={Y(L)} stroke="#3d5e72" strokeWidth={3} />
          <path d={rock} fill="#ae8c62" /><path d={rock} fill="url(#hatch)" opacity={0.45} />
          <path d={rock} fill="none" stroke={INK} strokeWidth={4} />
        </g>
        <line x1={X0} y1={Y(0)} x2={X1} y2={Y(0)} stroke={INK} strokeDasharray="8 8" strokeWidth={1.5} />
        <text x={X0 - 8} y={Y(0) + 6} textAnchor="end" fontFamily={ELITE} fontSize={20} fill={INK}>0 m</text>
        <rect x={0} y={Y1 + 40} width={960} height={260} fill="#e8dbbc" opacity={0} />
      </svg>
      <div style={{ position: "absolute", left: 100, top: Y(620) - 10, fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: INK }}>SPAIN</div>
      <div style={{ position: "absolute", right: 100, top: Y(620) - 10, fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: INK }}>MOROCCO</div>
      <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", fontFamily: ELITE, fontSize: 36, color: INK, fontVariantNumeric: "tabular-nums" }}>
        WATER LEVEL {L > -0.5 ? "0" : "−" + Math.round(-L)} m
      </div>
      <div style={{ position: "absolute", top: 690, width: "100%", textAlign: "center", fontFamily: ELITE, fontSize: 26, color: INK }}>SILL: −{Math.round(-touch)} m</div>
      <Stamp at={s(K.touch)} text="THEY TOUCH" size={76} x={480} y={Y(touch) - 110} rot={8} />
    </Sheet>
  );
};

// 3. LE POINT LE PLUS PROFOND
export const Sheet3 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const top = 240, sc = 430 / 5267;
  const bar = (z: number, x: number, at: number, fill: string, name: string) => {
    const k = spring({ frame: f - at, fps, config: { damping: 18, stiffness: 50 } });
    const h = -z * sc * k; const v = Math.round(z * k);
    return (
      <React.Fragment key={name}>
        <div style={{ position: "absolute", left: x - 75, top, width: 150, height: h, background: fill, border: `3px solid ${INK}`, borderTop: "none",
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 18px)" }} />
        <div style={{ position: "absolute", left: x - 140, width: 280, top: top + h + 14, textAlign: "center", fontFamily: ELITE, fontSize: 36, color: INK, fontVariantNumeric: "tabular-nums" }}>
          −{Math.abs(v).toLocaleString("fr-FR")} m</div>
        <div style={{ position: "absolute", left: x + 88, top: top + 12, fontFamily: ELITE, fontSize: 23, color: INK, lineHeight: 1.15, whiteSpace: "pre" }}>{name}</div>
      </React.Fragment>
    );
  };
  return (
    <Sheet mode="flip" from={s(14.6)} to={s(22.8)} rot={-1.2} hits={[s(K.twelve)]} seed={33}>
      <Title text="THE DEEPEST POINT" sub="CALYPSO DEEP · IONIAN SEA · 36.6°N 21.1°E" at={s(15.0)} />
      <div style={{ position: "absolute", left: 110, right: 110, top, borderTop: `3px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 112, top: top - 30, fontFamily: ELITE, fontSize: 20, color: INK }}>SEA LEVEL TODAY</div>
      {bar(-430, 250, s(15.6), "#c2a274", "DEAD SEA\nSHORE")}
      {bar(-5267, 620, s(16.4), "#7f9db0", "CALYPSO\nDEEP")}
      <Stamp at={s(K.twelve)} text="12× DEEPER" size={66} x={290} y={560} rot={-9} />
    </Sheet>
  );
};

// 4. THERMOMETRE
export const Sheet4 = () => {
  const f = useCurrentFrame();
  const T = interpolate(f, [s(23), s(33)], [25, 80], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const t0 = 215, t1 = 610; const Ty = (v: number) => t1 - (v / 90) * (t1 - t0 - 20);
  const glow = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <Sheet mode="left" from={s(23.0)} to={s(34.6)} rot={1.8} hits={[s(30.5)]} seed={44}>
      <Title text="FORECAST: THE BOTTOM" sub="5 KM BELOW TODAY'S SEA LEVEL" at={s(23.4)} />
      <svg width={960} height={800} style={{ position: "absolute", inset: 0 }}>
        <rect x={174} y={t0} width={52} height={t1 - t0} rx={26} fill="#f5eedc" stroke={INK} strokeWidth={4} />
        <rect x={186} y={Ty(T)} width={28} height={t1 - Ty(T) + 20} fill="#c0281e" />
        <circle cx={200} cy={t1 + 38} r={56} fill="#c0281e" stroke={INK} strokeWidth={4} />
        <circle cx={200} cy={t1 + 38} r={70 + glow * 8} fill="none" stroke="#ff7a30" strokeWidth={3} opacity={interpolate(T, [60, 80], [0, 0.7], clamp)} />
        {Array.from({ length: 10 }, (_, i) => i * 10).map((v) => (
          <g key={v}><line x1={232} y1={Ty(v)} x2={254} y2={Ty(v)} stroke={INK} strokeWidth={3} />
            <text x={262} y={Ty(v) + 7} fontFamily={ELITE} fontSize={21} fill={INK}>{v}°</text></g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 360, width: 520, top: 205, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: T > 60 ? "#9c1c14" : INK, fontVariantNumeric: "tabular-nums" }}>
        {Math.round(T)}°C</div>
      {["AIR SQUEEZED BY 5 KM", "MORE ATMOSPHERE HEATS UP:", "≈ +10 °C PER KM DOWN", "", "PRESSURE ≈ 1.9 ATM", "FLOOR: A SALT DESERT"].map((l, i) => (
        <Typed key={i} at={s(23.8) + i * 12} text={l} cps={50} style={{ position: "absolute", left: 360, width: 520, top: 420 + i * 40, textAlign: "center", fontSize: 26 }} />
      ))}
      <Stamp at={s(30.5)} text="HOTTER THAN DEATH VALLEY" size={38} font={ELITE} x={610} y={712} rot={-6} />
    </Sheet>
  );
};

// 5. C'EST DEJA ARRIVE
export const Sheet5 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const layers = [["SEA WATER", "#93afbf", 70], ["MUD & SAND", "#c9af82", 90], ["SALT  > 1 KM", "#f5f3ec", 190], ["OLDER ROCK", "#826e5f", 110]] as const;
  let y = 205;
  const br = interpolate(f, [s(38.4), s(39)], [0, 1], clamp);
  return (
    <Sheet mode="flip" from={s(34.8)} to={s(43.0)} rot={-1.5} hits={[s(K.notf)]} seed={55}>
      <Typed at={s(35.6)} text="5.96 MILLION YEARS AGO · MESSINIAN SALINITY CRISIS" cps={60} style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontSize: 23 }} />
      {layers.map(([name, col, h], i) => {
        const k = spring({ frame: f - s(36) - i * 9, fps, config: { damping: 15, stiffness: 110 } });
        const el = (
          <div key={name} style={{ position: "absolute", left: 90, top: y, width: 780, height: h, background: col, border: `2px solid ${INK}`,
            transform: `translateX(${interpolate(k, [0, 1], [i % 2 ? 1000 : -1000, 0])}px)`, display: "flex", alignItems: "center", paddingLeft: 24, boxSizing: "border-box",
            backgroundImage: name.startsWith("SALT") ? "radial-gradient(rgba(150,140,125,0.55) 1.5px, transparent 2px)" : name.startsWith("MUD") ? "repeating-linear-gradient(90deg, rgba(120,95,60,0.35) 0 12px, transparent 12px 24px)" : undefined,
            backgroundSize: name.startsWith("SALT") ? "22px 22px" : undefined }}>
            <span style={{ fontFamily: name.startsWith("SALT") ? SERIF : ELITE, fontWeight: 900, fontSize: name.startsWith("SALT") ? 52 : 30, color: INK }}>{name}</span>
          </div>
        );
        y += h; return el;
      })}
      <svg width={960} height={800} style={{ position: "absolute", inset: 0 }}>
        <g opacity={br}><line x1={830} y1={368} x2={830} y2={552} stroke={RED} strokeWidth={4} /><line x1={812} y1={368} x2={848} y2={368} stroke={RED} strokeWidth={4} /><line x1={812} y1={552} x2={848} y2={552} stroke={RED} strokeWidth={4} /></g>
      </svg>
      <div style={{ position: "absolute", right: 140, top: 442, fontFamily: ELITE, fontSize: 30, color: RED, opacity: br }}>1–2 km</div>
      <Typed at={s(39.5)} text="STILL BURIED UNDER THE SEAFLOOR TODAY" cps={50} style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", fontSize: 28 }} />
      <Stamp at={s(K.notf)} text="IT ALREADY HAPPENED" size={64} x={480} y={84} rot={-3} />
    </Sheet>
  );
};

// 6. ZANCLEEN : compteur a rouleaux
const Digit: React.FC<{ v: number }> = ({ v }) => (
  <div style={{ width: 82, height: 110, overflow: "hidden", background: "#231b17", margin: "0 5px", borderRadius: 6, boxShadow: "inset 0 10px 14px rgba(0,0,0,0.6)", position: "relative" }}>
    <div style={{ transform: `translateY(${-(v % 10) * 110}px)` }}>
      {Array.from({ length: 11 }, (_, i) => (<div key={i} style={{ height: 110, lineHeight: "110px", textAlign: "center", fontFamily: ELITE, fontSize: 84, color: "#f1e5c6" }}>{i % 10}</div>))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 2, background: "rgba(0,0,0,0.6)" }} />
  </div>
);
export const Sheet6 = () => {
  const f = useCurrentFrame();
  const d = interpolate(f, [s(44), s(48.6)], [0, 700], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const digs = [Math.floor(d / 100), Math.floor(d / 10), d]; // rouleaux continus
  return (
    <Sheet from={s(43.4)} to={s(49.45)} rot={1.2} hits={[s(K.under)]} seed={66}>
      <Title text="THE ZANCLEAN FLOOD" sub="5.33 MILLION YEARS AGO" at={s(44)} />
      <div style={{ position: "absolute", top: 225, width: "100%", textAlign: "center", fontFamily: ELITE, fontSize: 34, color: INK }}>REFILL TIME</div>
      <div style={{ position: "absolute", top: 285, width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 70, color: INK, marginRight: 24 }}>DAY</span>
        {digs.map((v, i) => <Digit key={i} v={i === 2 ? v : Math.floor(v)} />)}
      </div>
      <Typed at={s(44.6)} text="WATER RISING UP TO 10 M A DAY" style={{ position: "absolute", top: 450, width: "100%", textAlign: "center", fontSize: 30 }} />
      <Typed at={s(45.4)} text="THROUGH A 200 KM CANYON AT GIBRALTAR" style={{ position: "absolute", top: 495, width: "100%", textAlign: "center", fontSize: 25 }} />
      <Stamp at={s(K.under)} text="< 2 YEARS" size={116} x={480} y={655} rot={-7} />
    </Sheet>
  );
};

// 7. WOULD YOU?
export const Sheet7 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const w = (at: number) => spring({ frame: f - at, fps, config: { damping: 9, stiffness: 180, mass: 0.7 } });
  const a = w(s(K.would)), b = w(s(K.would + 0.45));
  return (
    <Sheet mode="flip" from={s(49.5)} to={9999} rot={-0.8} hits={[s(K.would), s(K.would + 0.45)]} seed={77}>
      <Typed at={s(49.8)} text="ONE LAST QUESTION" style={{ position: "absolute", top: 100, width: "100%", textAlign: "center", fontSize: 34 }} />
      {f >= s(K.would) && <div style={{ position: "absolute", top: 210, width: "100%", textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 200, color: INK, transform: `scale(${interpolate(a, [0, 1], [2.2, 1])})`, opacity: Math.min(1, a * 2) }}>WOULD</div>}
      {f >= s(K.would + 0.45) && <div style={{ position: "absolute", top: 420, width: "100%", textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 200, color: INK, transform: `scale(${interpolate(b, [0, 1], [2.2, 1])})`, opacity: Math.min(1, b * 2) }}>YOU?</div>}
      <Typed at={s(51.8)} text="WALK TO AFRICA, 5 KM DOWN?" style={{ position: "absolute", top: 680, width: "100%", textAlign: "center", fontSize: 34, color: RED }} />
    </Sheet>
  );
};
