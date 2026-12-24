import React from "react";
import { AbsoluteFill } from "remotion";
import { format } from "../../config";
import { EASE_POP, progress } from "../../motion";
import { HALF_SWING, captions, texts, totalFrames } from "./config";
import { INK, animalHead, type AnimalName, type Mood } from "./draw";
import { fit, zooText } from "./style";

const TOP = 530;
const LEFT = 84;
const RIGHT = format.width - LEFT;
const GAP = 208;
const ROPE = 680;
const SWING = 0.7;
const BELL = { x: 540, y: 402 };
const PIVOT_Y = BELL.y - ROPE;

const rows: AnimalName[][] = [
  ["elephant", "rabbit"],
  ["lion", "unicorn", "monkey"],
  ["frog", "panda"],
];
const tilt = [-4, 5, -3, 3, 4, -5, 4];

const sleepers = rows.flatMap((names, row) =>
  names.map((name, i) => ({
    name,
    row,
    x: 540 + (i - (names.length - 1) / 2) * 292,
    y: TOP + 132 + row * GAP,
  })),
);

const fold = (row: number) => {
  const w = (RIGHT - LEFT) / 3;
  const y = TOP + 132 + row * GAP + 88;
  return `M${LEFT} ${y} c${w * 0.3} -34 ${w * 0.7} -34 ${w} 0 s${w * 0.7} 30 ${w} 0 s${w * 0.7} -34 ${w} 0`;
};

const stars = new Array(36).fill(0).map((_, i) => {
  const spread = (k: number) => (((Math.sin(i * k) * 4375.5) % 1) + 1) % 1;
  return { x: spread(78.2) * 1080, y: spread(12.9) * 520, r: 3 + (i % 3) * 2 };
});

/** Mouvement lent qui boucle sans saut à la fin de la vidéo. */
const wave = (frame: number, cycles: number, shift: number) =>
  Math.sin((frame / totalFrames) * cycles * Math.PI * 2 + shift);

const Tree: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle cy={-150} r={86} fill="#5A2D7B" />
    <circle cx={-60} cy={-104} r={56} fill="#5A2D7B" />
    <circle cx={54} cy={-108} r={58} fill="#43246D" />
  </g>
);

/** Le lit : tout le zoo dort, sauf quand la balle frôle la cloche. */
export const Bed: React.FC<{
  readonly frame: number;
  readonly close: boolean;
}> = ({ frame, close }) => {
  const angle = -SWING * Math.cos((frame / HALF_SWING) * Math.PI);
  const mood: Mood = close ? "peek" : "asleep";
  const phase = totalFrames / captions.length;
  const index = Math.floor(frame / phase);
  const caption = close ? texts.close : captions[index];
  // La première légende est déjà en place : c'est aussi l'image d'accueil
  const pop =
    close || index === 0 ? 1 : progress(frame, index * phase, 10, EASE_POP);

  return (
    <AbsoluteFill style={{ backgroundColor: "#2F1C69" }}>
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute" }}
      >
        <defs>
          <linearGradient id="zoo-sky" x2="0" y2="1">
            <stop stopColor="#2F1C69" />
            <stop offset="1" stopColor="#C2508A" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1000} fill="url(#zoo-sky)" />
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#FFFFFF"
            opacity={0.65 + 0.35 * wave(frame, 6, i)}
          />
        ))}
        <g transform="translate(168 236)">
          <circle r={128} fill="#FFF6CF" opacity={0.12} />
          <path
            d="M26 -74 A78 78 0 1 0 74 42 A64 64 0 1 1 26 -74 Z"
            fill="#FFF6CF"
          />
        </g>
        <path
          d="M0 640 C200 470 380 470 600 640 S920 700 1080 560 V1320 H0 Z"
          fill="#7D3C86"
        />
        <Tree x={64} y={700} k={1.2} />
        <Tree x={1020} y={690} k={1.1} />
        <path d="M0 860 C260 760 820 760 1080 860 V1320 H0 Z" fill="#43246D" />

        {/* Tête de lit */}
        <path
          d={`M${LEFT - 18} 1310 V${TOP + 90} C${LEFT - 18} ${TOP} ${LEFT + 40} ${TOP - 30} ${LEFT + 120} ${TOP - 30} H${RIGHT - 120} C${RIGHT - 40} ${TOP - 30} ${RIGHT + 18} ${TOP} ${RIGHT + 18} ${TOP + 90} V1310 Z`}
          fill="#C4312C"
        />
        <path
          d={`M${LEFT - 18} 1310 V${TOP + 90} C${LEFT - 18} ${TOP} ${LEFT + 40} ${TOP - 30} ${LEFT + 120} ${TOP - 30} H${RIGHT - 146} C${RIGHT - 66} ${TOP - 30} ${RIGHT - 8} ${TOP} ${RIGHT - 8} ${TOP + 90} V1310 Z`}
          fill="#EE5148"
        />
        <circle cx={LEFT} cy={TOP + 2} r={36} fill="#FFD93B" />
        <circle cx={RIGHT} cy={TOP + 2} r={36} fill="#FFD93B" />

        {rows.map((_, row) => (
          <React.Fragment key={row}>
            {sleepers
              .filter((s) => s.row === row)
              .map((s) => (
                <React.Fragment key={s.name}>
                  <rect
                    x={s.x - 142}
                    y={s.y - 92}
                    width={284}
                    height={200}
                    rx={78}
                    fill="#D9D3F2"
                  />
                  <rect
                    x={s.x - 142}
                    y={s.y - 92}
                    width={270}
                    height={188}
                    rx={74}
                    fill="#FBF8FF"
                  />
                </React.Fragment>
              ))}
            {sleepers.map((s, i) =>
              s.row === row ? (
                <g
                  key={s.name}
                  transform={`translate(${s.x} ${s.y + (close ? -12 : 5 * wave(frame, 5, i))}) rotate(${close ? 0 : tilt[i]}) scale(${(s.name === "elephant" ? 0.9 : 1) * (close ? 1.03 : 1)})`}
                  dangerouslySetInnerHTML={{
                    __html: animalHead(s.name, mood, `bed-${s.name}`),
                  }}
                />
              ) : null,
            )}
            <path
              d={`${fold(row)} V1310 H${LEFT} Z`}
              fill={["#1AA39D", "#22B8B0", "#34CBC1"][row]}
            />
            <path
              d={fold(row)}
              transform="translate(0 8)"
              fill="none"
              stroke="#D9D3F2"
              strokeWidth={38}
              strokeLinecap="round"
            />
            <path
              d={fold(row)}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={34}
              strokeLinecap="round"
            />
          </React.Fragment>
        ))}

        {/* Zzz : dix cycles par vidéo, donc sans saut à la boucle */}
        {close
          ? null
          : sleepers.map((s, i) => {
              const t = ((((frame / totalFrames) * 10 + i * 0.37) % 1) + 1) % 1;
              return (
                <text
                  key={s.name}
                  x={s.x + 74 + t * 46}
                  y={s.y - 66 - t * 130}
                  opacity={Math.sin(t * Math.PI)}
                  fill="#FFFFFF"
                  style={zooText(46 + t * 40, "#FFFFFF")}
                >
                  Z
                </text>
              );
            })}

        {/* Cloche et balle */}
        <line
          x1={BELL.x}
          x2={BELL.x}
          y1={-20}
          y2={BELL.y - 84}
          stroke="#FFFFFF"
          opacity={0.4}
          strokeWidth={7}
        />
        <g
          transform={`translate(${BELL.x} ${BELL.y}) rotate(${close ? 8 : 0})`}
        >
          <circle r={152} fill="#FFF6A8" opacity={close ? 0.45 : 0.16} />
          <circle cy={80} r={21} fill="#C4312C" />
          <path
            d="M0 -96 C60 -96 68 -32 75 24 C77 44 90 54 98 74 H-98 C-90 54 -77 44 -75 24 C-68 -32 -60 -96 0 -96 Z"
            fill="#FFD93B"
          />
          <path
            d="M0 -96 C60 -96 68 -32 75 24 C77 44 90 54 98 74 H34 C44 10 40 -60 0 -96 Z"
            fill="#F0AE1D"
          />
          <circle cy={0} r={38} fill="#E0356B" />
          <circle cy={0} r={24} fill="#FFFFFF" />
          <circle cy={0} r={11} fill="#E0356B" />
        </g>
        <g
          transform={`translate(${BELL.x} ${PIVOT_Y}) rotate(${(-angle * 180) / Math.PI}) translate(0 ${ROPE})`}
        >
          <line y1={-ROPE} y2={0} stroke="#FFFFFF" strokeWidth={9} />
          <g transform="scale(1.16)">
            <circle r={60} fill="#E0356B" />
            <path
              d="M-60 0 A60 60 0 0 1 40 -45 C20 -10 -20 14 -58 14 Z"
              fill="#FF5D8F"
            />
            <path
              d="M-57 18 C-14 20 30 -6 48 -36 L58 -16 C36 18 -8 44 -48 36 Z"
              fill="#FFFFFF"
            />
            <circle cx={-24} cy={-30} r={10} fill="#FFFFFF" opacity={0.8} />
          </g>
        </g>

        <rect
          x={LEFT - 36}
          y={1218}
          width={RIGHT - LEFT + 72}
          height={100}
          rx={34}
          fill="#C4312C"
        />
        <rect
          x={270}
          y={1206}
          width={540}
          height={108}
          rx={34}
          fill="#FFD93B"
        />
        <rect y={1318} width={1080} height={602} fill="#24104F" />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 1231,
          width: "100%",
          textAlign: "center",
          ...zooText(62, INK),
        }}
      >
        {texts.sign}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1350,
          width: "100%",
          textAlign: "center",
          scale: 0.85 + 0.15 * pop,
        }}
      >
        <div
          style={zooText(
            fit(caption.title, 118),
            close ? "#FFD93B" : "#FFFFFF",
          )}
        >
          {caption.title}
        </div>
        <div style={zooText(54, "#FFFFFF", 600)}>{caption.line}</div>
      </div>
    </AbsoluteFill>
  );
};
