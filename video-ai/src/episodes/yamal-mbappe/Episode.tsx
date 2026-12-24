import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { format } from "../../config";
import { fitLines } from "../../font";
import { uiText } from "../cancel-button/ui/style";
import {
  HALF_SWING,
  HITS,
  REVEAL,
  captions,
  futures,
  handle,
  order,
  starAt,
  stars,
  totalFrames,
  type Star,
} from "./config";

const PANEL = 540;
const sides: Star[] = ["yamal", "mbappe"];

/** Pendule : la lampe croise les pointillés aux images de HITS. */
const PIVOT = { x: 540, y: -236 };
const ROPE = 640;
const SLOT = Math.asin(PANEL / 2 / ROPE);
const SWING = SLOT / Math.cos((HITS[0] / HALF_SWING) * Math.PI);

const SHADE =
  "M-30 -92 H30 V-52 C34 -14 70 22 112 42 V62 H44 C40 92 -40 92 -44 62 H-112 V42 C-70 22 -34 -14 -30 -52 Z";

/** `angle` positif : la lampe est à gauche. */
const swing = (angle: number) =>
  `translate(${PIVOT.x} ${PIVOT.y}) rotate(${(angle * 180) / Math.PI}) translate(0 ${ROPE})`;

const Lamp: React.FC<{ readonly angle: number }> = ({ angle }) => (
  <g transform={swing(angle)}>
    <path d="M-96 60 H96 L330 1000 H-330 Z" fill="url(#beam)" />
    <line y1={-ROPE} y2={-80} stroke="#0B0A1C" strokeWidth={12} />
    <circle cy={64} r={150} fill="url(#bulb)" />
    <path
      d={SHADE}
      fill="#0B0A1C"
      stroke="#0B0A1C"
      strokeWidth={12}
      strokeLinejoin="round"
    />
    <path d="M-44 60 C-40 92 40 92 44 60 Z" fill="#FFF6CF" />
    <path
      d="M-30 -52 C-34 -14 -70 22 -112 42 V62 H112 V42 C70 22 34 -14 30 -52 Z"
      fill="#F0342B"
    />
    <path
      d="M8 -52 H30 C34 -14 70 22 112 42 V62 H60 C50 20 14 0 8 -52 Z"
      fill="#B81F1C"
    />
    <path
      d="M-24 -36 C-30 -8 -52 14 -78 28"
      fill="none"
      stroke="#FF8A7A"
      strokeWidth={9}
      strokeLinecap="round"
    />
    <rect x={-30} y={-92} width={60} height={42} rx={8} fill="#23233F" />
  </g>
);

const outlined = (
  size: number,
  color: string,
  border: number,
): React.CSSProperties => ({
  ...uiText(size, color),
  whiteSpace: "nowrap",
  WebkitTextStroke: `${border}px #0B0A1C`,
  paintOrder: "stroke fill",
});

/** Une moitié d'écran : images de public/images/yamal-mbappe. */
const Panel: React.FC<{ readonly star: Star; readonly future?: string }> = ({
  star,
  future = "sad",
}) => (
  <div
    style={{
      position: "absolute",
      left: sides.indexOf(star) * PANEL,
      width: PANEL,
      height: format.height,
    }}
  >
    {/* Toutes les images restent montées : aucun chargement pendant le jeu */}
    {["sad", ...Object.keys(futures)].map((name) => (
      <Img
        key={name}
        src={staticFile(`images/yamal-mbappe/${star}-${name}.jpg`)}
        style={{
          position: "absolute",
          width: PANEL,
          height: format.height,
          opacity: name === future ? 1 : 0,
        }}
      />
    ))}
    {future === "sad"
      ? [stars[star].worldCup, "0", "0"].map((label, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 96 + i * 174 - 80,
              top: 1588,
              width: 160,
              textAlign: "center",
              ...uiText(50, i ? "#FF7A6B" : "#FFD044"),
            }}
          >
            {label}
          </div>
        ))
      : null}
  </div>
);

export const YamalMbappe: React.FC = () => {
  const frame = useCurrentFrame();
  const turn = Math.floor(frame / HALF_SWING);
  const local = frame % HALF_SWING;
  const hit = HITS.findIndex((at) => Math.abs(local - at) <= REVEAL);
  const lit = hit >= 0 ? starAt(turn, hit) : null;
  const future = lit ? order[lit][turn % order[lit].length] : null;

  // La lampe se fige dans les pointillés pendant la révélation
  const angle = lit
    ? lit === "yamal"
      ? SLOT
      : -SLOT
    : SWING * Math.cos((frame / HALF_SWING) * Math.PI);

  const caption = captions[Math.floor((frame / totalFrames) * captions.length)];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0A1C" }}>
      {sides.map((star) => (
        <Panel
          key={star}
          star={star}
          future={(lit === star && future) || undefined}
        />
      ))}
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute" }}
      >
        <defs>
          <linearGradient id="beam" x2="0" y2="1">
            <stop stopColor="#FFE9A3" stopOpacity={0.38} />
            <stop offset="0.8" stopColor="#FFE9A3" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="bulb">
            <stop stopColor="#FFF0B8" stopOpacity={0.95} />
            <stop offset="1" stopColor="#FFE08A" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={PANEL - 5} y={262} width={10} height={1700} fill="#FFFFFF" />
        {sides.map((star) =>
          lit === star ? null : (
            <path
              key={star}
              d={SHADE}
              transform={swing(star === "yamal" ? SLOT : -SLOT)}
              fill="#0B0A1C"
              fillOpacity={0.45}
              stroke="#FFF2D2"
              strokeWidth={7}
              strokeDasharray="1 14"
              strokeLinecap="round"
            />
          ),
        )}
        <Lamp angle={angle} />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 60,
          width: "100%",
          textAlign: "center",
        }}
      >
        {lit && future ? (
          <>
            <div style={outlined(66, "#FFFFFF", 16)}>
              {stars[lit].name}: FUTURE
              {futures[future].note ? ` ${futures[future].note}` : ""}
            </div>
            <div
              style={outlined(
                fitLines([futures[future].word], 150, 980),
                future === "loser" ? "#FF5A4E" : "#FFD044",
                22,
              )}
            >
              {futures[future].word}
            </div>
          </>
        ) : (
          <>
            <div
              style={outlined(
                fitLines([caption.title], 134, 980),
                "#FFF2D2",
                22,
              )}
            >
              {caption.title}
            </div>
            <div style={{ ...outlined(56, "#FFD044", 16), marginTop: 6 }}>
              {caption.line}
            </div>
          </>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1672,
          width: "100%",
          textAlign: "center",
          ...outlined(44, "#FFFFFF", 14),
        }}
      >
        {handle}
      </div>
      <Audio src={staticFile("audio/yamal-mbappe.wav")} />
    </AbsoluteFill>
  );
};
