import React from "react";
import { AbsoluteFill } from "remotion";
import { format } from "../../config";
import { fitLines } from "../../font";
import { EASE_POP, progress } from "../../motion";
import { uiText } from "../cancel-button/ui/style";
import { Ball } from "./Ball";
import {
  HALF_SWING,
  captions,
  texts,
  totalFrames,
  type PlayerName,
} from "./config";
import { Head, Torso, type Mood } from "./Player";

const PIVOT = { x: 540, y: -260 };
const ROPE = 700;
const SWING = 0.7;
export const BELL = { x: PIVOT.x, y: PIVOT.y + ROPE };

const ballAt = (angle: number) => ({
  x: PIVOT.x + ROPE * Math.sin(angle),
  y: PIVOT.y + ROPE * Math.cos(angle),
});

const sleepers: { name: PlayerName; x: number; y: number }[] = [
  { name: "haaland", x: 186, y: 806 },
  { name: "mbappe", x: 422, y: 796 },
  { name: "kane", x: 658, y: 796 },
  { name: "yamal", x: 894, y: 806 },
  { name: "szoboszlai", x: 268, y: 1010 },
  { name: "messi", x: 540, y: 1002 },
  { name: "hakimi", x: 812, y: 1010 },
];

const FRONT_BLANKET =
  "M60 1150 C160 1096 260 1130 340 1124 C420 1090 470 1112 540 1116 C620 1090 670 1112 740 1124 C830 1130 920 1096 1020 1150 V1290 H60 Z";

/** Une boucle entière d'un mouvement lent, sans saut à la fin de la vidéo. */
const wave = (frame: number, cycles: number, shift = 0) =>
  Math.sin((frame / totalFrames) * cycles * Math.PI * 2 + shift);

const Bell: React.FC<{ ringing: boolean }> = ({ ringing }) => (
  <g transform={`translate(${BELL.x} ${BELL.y}) rotate(${ringing ? 7 : 0})`}>
    <circle r={150} fill="#FFD044" opacity={0.13} />
    <circle r={116} fill="#FFD044" opacity={0.16} />
    <circle cy={84} r={22} fill="#C98A16" />
    <path
      d="M0 -92 C62 -92 70 -30 76 26 C78 46 90 56 98 74 H-98 C-90 56 -78 46 -76 26 C-70 -30 -62 -92 0 -92 Z"
      fill="#FFC928"
    />
    <path d="M-98 58 H98 V78 H-98 Z" fill="#E0A92E" />
    <circle cy={-4} r={44} fill="#E5322D" />
    <circle cy={-4} r={29} fill="#FFFFFF" />
    <circle cy={-4} r={14} fill="#E5322D" />
  </g>
);

/** Le lit : tout le monde dort, sauf quand le ballon frôle la cloche. */
export const Bedroom: React.FC<{
  readonly frame: number;
  readonly close: boolean;
}> = ({ frame, close }) => {
  const angle = -SWING * Math.cos((frame / HALF_SWING) * Math.PI);
  const ball = ballAt(angle);
  const mood: Mood = close ? "peek" : "asleep";
  const phase = totalFrames / captions.length;
  const index = Math.floor(frame / phase);
  const caption = close ? texts.close : captions[index];
  // La première légende est déjà en place : c'est aussi l'image d'accueil
  const pop =
    close || index === 0 ? 1 : progress(frame, index * phase, 10, EASE_POP);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1740" }}>
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute" }}
      >
        {/* Mur, fenêtre et lune */}
        {new Array(9).fill(0).map((_, i) => (
          <rect key={i} x={i * 120} width={60} height={1290} fill="#201C4C" />
        ))}
        <g transform="translate(200 330)">
          <rect
            x={-120}
            y={-150}
            width={240}
            height={300}
            rx={120}
            fill="#0E0C2B"
            stroke="#3B3478"
            strokeWidth={16}
          />
          <path
            d="M30 -70 A66 66 0 1 0 60 44 A54 54 0 1 1 30 -70 Z"
            fill="#FFF0B8"
          />
          <circle cx={56} cy={-34} r={5} fill="#FFFFFF" />
          <circle cx={-64} cy={-84} r={4} fill="#FFFFFF" />
          <circle cx={70} cy={88} r={4} fill="#FFFFFF" />
        </g>
        {/* Horloge */}
        <g transform="translate(880 320)">
          <circle r={104} fill="#FFF3D6" stroke="#3B3478" strokeWidth={16} />
          {new Array(12).fill(0).map((_, i) => (
            <line
              key={i}
              y1={-82}
              y2={-70}
              stroke="#1A1740"
              strokeWidth={8}
              strokeLinecap="round"
              transform={`rotate(${i * 30})`}
            />
          ))}
          <line
            y2={-44}
            stroke="#1A1740"
            strokeWidth={13}
            strokeLinecap="round"
            transform="rotate(98)"
          />
          <line
            y2={-64}
            stroke="#1A1740"
            strokeWidth={9}
            strokeLinecap="round"
            transform="rotate(84)"
          />
          <circle r={10} fill="#E5322D" />
        </g>

        {/* Tête de lit */}
        <path
          d="M40 1290 V700 C40 620 160 590 540 590 C920 590 1040 620 1040 700 V1290 Z"
          fill="#6B3F2A"
        />
        <path
          d="M76 1290 V716 C76 654 190 628 540 628 C890 628 1004 654 1004 716 V1290 Z"
          fill="#82502F"
        />

        {/* Dormeurs : ceux du fond, une couverture, puis ceux de devant */}
        {sleepers.map(({ name, x, y }, i) => {
          const breath = wave(frame, 5, i * 0.9);
          return (
            <React.Fragment key={name}>
              {i === 4 ? (
                <path
                  d="M60 1010 C200 950 330 984 430 970 C500 956 580 956 650 970 C750 984 880 950 1020 1010 V1290 H60 Z"
                  fill="#3558C9"
                />
              ) : null}
              <rect
                x={x - 128}
                y={y - 92}
                width={256}
                height={190}
                rx={70}
                fill={i < 4 ? "#E7E4F7" : "#FFFFFF"}
              />
              <g
                transform={`translate(${x} ${y + (close ? -10 : breath * 5)}) rotate(${close ? 0 : [-5, 4, -3, 6, -4, 3, 5][i]}) scale(${0.66 * (close ? 1.03 : 1)})`}
              >
                <Torso name={name} id={`bed-${name}`} numbered={false} />
                <Head name={name} mood={mood} />
                {!close && i % 3 === 0 ? (
                  // Bulle de sommeil qui gonfle et dégonfle
                  <circle
                    cx={46}
                    cy={62}
                    r={26 + breath * 14}
                    fill="#BFE6FF"
                    stroke="#FFFFFF"
                    strokeWidth={6}
                    opacity={0.85}
                  />
                ) : null}
              </g>
            </React.Fragment>
          );
        })}

        {/* Couverture de devant et pied de lit */}
        <path d={FRONT_BLANKET} fill="#4A72EC" />
        <path
          d="M60 1150 C160 1096 260 1130 340 1124 C420 1090 470 1112 540 1116 C620 1090 670 1112 740 1124 C830 1130 920 1096 1020 1150"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={26}
          strokeLinecap="round"
        />
        <rect x={24} y={1206} width={1032} height={96} rx={28} fill="#6B3F2A" />
        <rect
          x={260}
          y={1196}
          width={560}
          height={104}
          rx={24}
          fill="#FFC928"
        />

        {/* Zzz, un par dormeur de devant et sur les côtés */}
        {close
          ? null
          : [
              [250, 640],
              [600, 625],
              [960, 640],
            ].flatMap(([x, y], i) =>
              [0, 1, 2].map((k) => {
                const t =
                  ((((frame / totalFrames) * 10 + i * 0.37 + k / 3) % 1) + 1) %
                  1;
                return (
                  <text
                    key={`${i}-${k}`}
                    x={x + Math.sin(t * 5 + i) * 22}
                    y={y + 40 - t * 150}
                    textAnchor="middle"
                    opacity={Math.sin(t * Math.PI)}
                    fill="#FFFFFF"
                    style={uiText(44 + t * 56, "#FFFFFF")}
                  >
                    Z
                  </text>
                );
              }),
            )}

        {/* Trajectoire, cloche et ballon */}
        {[-0.62, -0.47, -0.32, 0.32, 0.47, 0.62].map((a) => {
          const p = ballAt(a);
          return <circle key={a} cx={p.x} cy={p.y} r={8} fill="#8D86C9" />;
        })}
        <Bell ringing={close} />
        <line
          x1={PIVOT.x}
          y1={PIVOT.y}
          x2={ball.x}
          y2={ball.y}
          stroke="#FFF3D6"
          strokeWidth={9}
        />
        <Ball
          x={ball.x}
          y={ball.y}
          r={76}
          rotation={(-angle * 180) / Math.PI}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 1220,
          width: "100%",
          textAlign: "center",
          ...uiText(58, "#1A1740"),
        }}
      >
        {texts.squad}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1302,
          bottom: 0,
          width: "100%",
          backgroundColor: "#100E29",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 1336,
          width: "100%",
          textAlign: "center",
          scale: 0.85 + 0.15 * pop,
        }}
      >
        <div
          style={uiText(
            fitLines([caption.title], 124),
            close ? "#FFC928" : "#FFF3D6",
          )}
        >
          {caption.title}
        </div>
        <div style={{ ...uiText(52, "#FFF3D6", 600), marginTop: 12 }}>
          {caption.line}
        </div>
      </div>
    </AbsoluteFill>
  );
};
