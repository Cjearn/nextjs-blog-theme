import React from "react";
import { AbsoluteFill } from "remotion";
import { format, safeZone } from "../../config";
import { fitLines } from "../../font";
import { uiText } from "../cancel-button/ui/style";
import { Ball } from "./Ball";
import { cards, texts, type PlayerName } from "./config";
import { Arm, Hand, Head, Torso } from "./Player";

const CENTER = 540;
const HEAD_Y = 700;
const PANEL = { left: 70, width: 940, top: 1190, height: 270 };
const three = [-24, 0, 24];
const four = [-36, -12, 12, 36];
const open = [-36, -13, 10, 33, 76];

const Burst: React.FC<{ colors: [string, string] }> = ({ colors }) => (
  <svg
    width={format.width}
    height={format.height}
    style={{ position: "absolute" }}
  >
    <rect width={format.width} height={format.height} fill={colors[0]} />
    {new Array(14).fill(0).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const b = a + Math.PI / 14;
      return (
        <path
          key={i}
          d={`M${CENTER} ${HEAD_Y + 100} L${CENTER + 2000 * Math.cos(a)} ${HEAD_Y + 100 + 2000 * Math.sin(a)} L${CENTER + 2000 * Math.cos(b)} ${HEAD_Y + 100 + 2000 * Math.sin(b)} Z`}
          fill={colors[1]}
        />
      );
    })}
  </svg>
);

const Bolt: React.FC<{ x: number; y: number; flip?: boolean }> = ({
  x,
  y,
  flip,
}) => (
  <path
    d="M20 -120 L-60 20 H-8 L-34 124 L64 -30 H8 L46 -120 Z"
    fill="#FFE04A"
    stroke="#14112B"
    strokeWidth={10}
    strokeLinejoin="round"
    transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(-10)`}
  />
);

const Flame: React.FC = () => (
  // Traînée derrière le ballon, vers le bas à gauche
  <g>
    <path
      d="M-60 -70 C-190 -20 -250 90 -300 210 C-230 170 -210 180 -190 190 C-180 140 -140 130 -120 150 C-110 110 -60 90 -10 96 Z"
      fill="#FF5A1F"
    />
    <path
      d="M-54 -50 C-140 -10 -190 70 -222 140 C-176 116 -156 110 -130 116 C-116 80 -70 66 -20 80 Z"
      fill="#FFC928"
    />
  </g>
);

const Penguin: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={92} ry={138} fill="#1B1B33" />
    <ellipse cx={0} cy={30} rx={64} ry={104} fill="#FFFFFF" />
    <path
      d="M-86 -20 C-150 10 -160 50 -152 70 C-120 66 -92 50 -82 34 Z"
      fill="#1B1B33"
    />
    <path
      d="M86 -20 C150 10 160 50 152 70 C120 66 92 50 82 34 Z"
      fill="#1B1B33"
    />
    <ellipse cx={0} cy={-62} rx={62} ry={44} fill="#FFFFFF" />
    <path d="M0 -112 L-22 -70 H22 Z" fill="#1B1B33" />
    {[-26, 26].map((x) => (
      <g key={x}>
        <circle cx={x} cy={-66} r={13} fill="#14112B" />
        <circle cx={x + 4} cy={-71} r={4.5} fill="#FFFFFF" />
      </g>
    ))}
    <path d="M-24 -46 H24 L0 -18 Z" fill="#FF8A1F" />
  </g>
);

const Tornado: React.FC<{ x: number; flip?: boolean }> = ({ x, flip }) => (
  <g transform={`translate(${x} 270) scale(${flip ? -1 : 1} 1)`}>
    {[
      [0, 0, 118],
      [10, 48, 96],
      [-6, 96, 72],
      [8, 144, 48],
      [-2, 190, 26],
    ].map(([cx, cy, half]) => (
      <rect
        key={cy}
        x={cx - half}
        y={cy - 20}
        width={half * 2}
        height={40}
        rx={20}
        fill={cy % 96 ? "#8FB8E0" : "#FFFFFF"}
        stroke="#14112B"
        strokeWidth={9}
      />
    ))}
  </g>
);

const Helmet: React.FC = () => (
  <g stroke="#14112B" strokeWidth={9} strokeLinejoin="round">
    <path
      d="M-112 -128 C-190 -130 -226 -200 -206 -290 C-176 -226 -140 -204 -86 -196 Z"
      fill="#FFF3D6"
    />
    <path
      d="M112 -128 C190 -130 226 -200 206 -290 C176 -226 140 -204 86 -196 Z"
      fill="#FFF3D6"
    />
    <path
      d="M-132 -96 C-138 -212 -70 -256 0 -256 C70 -256 138 -212 132 -96 Z"
      fill="#AEB9C9"
    />
    <rect x={-146} y={-122} width={292} height={44} rx={16} fill="#E0A92E" />
    <path d="M-18 -252 H18 V-60 L0 -30 L-18 -60 Z" fill="#E0A92E" />
  </g>
);

const Trophy: React.FC = () => (
  <g stroke="#14112B" strokeWidth={9} strokeLinejoin="round">
    <path
      d="M-62 -70 C-122 -76 -118 10 -44 14 M62 -70 C122 -76 118 10 44 14"
      fill="none"
      stroke="#14112B"
      strokeWidth={34}
    />
    <path
      d="M-62 -70 C-122 -76 -118 10 -44 14 M62 -70 C122 -76 118 10 44 14"
      fill="none"
      stroke="#FFC928"
      strokeWidth={16}
    />
    <path
      d="M-72 -100 H72 C72 0 44 44 0 44 C-44 44 -72 0 -72 -100 Z"
      fill="#FFC928"
    />
    <path d="M-16 40 H16 V84 H-16 Z" fill="#E0A92E" />
    <rect x={-52} y={80} width={104} height={34} rx={8} fill="#FFC928" />
  </g>
);

const Crown: React.FC = () => (
  <path
    d="M-92 -170 L-108 -262 L-52 -220 L0 -280 L52 -220 L108 -262 L92 -170 C40 -190 -40 -190 -92 -170 Z"
    fill="#FFC928"
    stroke="#14112B"
    strokeWidth={9}
    strokeLinejoin="round"
  />
);

const Sparkle: React.FC<{ x: number; y: number; r: number }> = ({
  x,
  y,
  r,
}) => (
  <path
    d={`M${x} ${y - r} C${x + r * 0.12} ${y - r * 0.12} ${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y} C${x + r * 0.12} ${y + r * 0.12} ${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r} C${x - r * 0.12} ${y + r * 0.12} ${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y} C${x - r * 0.12} ${y - r * 0.12} ${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r} Z`}
    fill="#FFE58A"
  />
);

const L: [number, number] = [-196, 262];
const R: [number, number] = [196, 262];

/** Chaque joueur a sa pose et son gag. */
const Pose: React.FC<{ name: PlayerName }> = ({ name }) => {
  const body = (
    <Torso name={name} id={`card-${name}`} numbered={name !== "mbappe"} />
  );
  switch (name) {
    case "mbappe":
      return (
        <>
          <Bolt x={-340} y={-60} />
          <Bolt x={340} y={-60} flip />
          {body}
          <Head name={name} mood="awake" />
          {/* Bras croisés, sa célébration */}
          <Arm
            name={name}
            shoulder={[-206, 262]}
            elbow={[-226, 420]}
            hand={[96, 366]}
          />
          <Hand
            name={name}
            at={[110, 362]}
            angle={78}
            fingers={[-30, -8, 14]}
          />
          <Arm
            name={name}
            shoulder={[206, 262]}
            elbow={[226, 430]}
            hand={[-110, 420]}
          />
          <Hand name={name} at={[-120, 420]} angle={-90} fingers={[]} />
        </>
      );
    case "yamal":
      // 3 doigts, une bouche en O, 4 doigts : 3-0-4
      return (
        <>
          <Arm
            name={name}
            shoulder={L}
            elbow={[-330, 330]}
            hand={[-340, 130]}
          />
          <Hand name={name} at={[-342, 100]} fingers={three} />
          <Arm name={name} shoulder={R} elbow={[330, 330]} hand={[340, 130]} />
          <Hand name={name} at={[342, 100]} fingers={four} />
          {body}
          <Head name={name} mood="ooh" />
        </>
      );
    case "haaland":
      return (
        <>
          <Arm
            name={name}
            shoulder={L}
            elbow={[-340, 350]}
            hand={[-330, 160]}
          />
          <Hand name={name} at={[-330, 130]} fingers={[]} />
          <Arm name={name} shoulder={R} elbow={[340, 350]} hand={[330, 160]} />
          <Hand name={name} at={[330, 130]} fingers={[]} />
          {body}
          <Head name={name} mood="awake" helmet />
          <Helmet />
        </>
      );
    case "szoboszlai":
      return (
        <>
          <g transform="translate(330 -170)">
            <Flame />
            <Ball x={0} y={0} r={98} rotation={20} />
          </g>
          <Arm
            name={name}
            shoulder={L}
            elbow={[-336, 350]}
            hand={[-330, 150]}
          />
          <Hand name={name} at={[-330, 120]} fingers={[]} />
          <Arm name={name} shoulder={R} elbow={[336, 360]} hand={[346, 210]} />
          <Hand name={name} at={[348, 180]} angle={14} fingers={[0]} />
          {body}
          <Head name={name} mood="awake" />
        </>
      );
    case "hakimi":
      // Bras raides, mains à l'horizontale : la danse du pingouin
      return (
        <>
          <Arm
            name={name}
            shoulder={L}
            elbow={[-272, 372]}
            hand={[-318, 446]}
          />
          <Hand
            name={name}
            at={[-330, 456]}
            angle={-96}
            fingers={[-22, 0, 22]}
          />
          <Arm name={name} shoulder={R} elbow={[262, 372]} hand={[288, 446]} />
          <Hand name={name} at={[294, 456]} angle={96} fingers={[-22, 0, 22]} />
          {body}
          <Head name={name} mood="awake" />
          <g transform="translate(362 200) rotate(8)">
            <Penguin />
          </g>
        </>
      );
    case "kane":
      return (
        <>
          <Tornado x={-366} />
          <Tornado x={366} flip />
          <Arm name={name} shoulder={L} elbow={[-330, 230]} hand={[-400, 60]} />
          <Hand
            name={name}
            at={[-408, 40]}
            angle={-20}
            fingers={open.map((a) => -a)}
          />
          <Arm name={name} shoulder={R} elbow={[330, 230]} hand={[400, 60]} />
          <Hand name={name} at={[408, 40]} angle={20} fingers={open} />
          {body}
          <Head name={name} mood="awake" />
        </>
      );
    case "messi":
      return (
        <>
          <Sparkle x={-390} y={-150} r={62} />
          <Sparkle x={-250} y={-270} r={36} />
          <Sparkle x={250} y={-300} r={44} />
          <Sparkle x={440} y={-240} r={34} />
          <Sparkle x={-440} y={40} r={34} />
          <Arm
            name={name}
            shoulder={L}
            elbow={[-330, 360]}
            hand={[-300, 200]}
          />
          <Hand
            name={name}
            at={[-300, 172]}
            angle={-24}
            fingers={open.map((a) => -a)}
          />
          <Arm name={name} shoulder={R} elbow={[330, 330]} hand={[342, 120]} />
          <g transform="translate(346 -30)">
            <Trophy />
          </g>
          <Hand name={name} at={[344, 92]} fingers={[]} />
          {body}
          <Head name={name} mood="awake" />
          <Crown />
        </>
      );
  }
};

/** Récompense : l'image que l'on obtient en mettant pause au bon moment. */
export const Card: React.FC<{ readonly name: PlayerName }> = ({ name }) => {
  const card = cards[name];
  const rare = name === "messi";
  const title = rare ? texts.rareHit : texts.hit;
  return (
    <AbsoluteFill>
      <Burst colors={card.rays} />
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div style={uiText(fitLines([title], 170), card.title)}>{title}</div>
        <div style={{ ...uiText(62, card.title, 700), marginTop: 8 }}>
          {card.line}
        </div>
      </div>
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute" }}
      >
        <g transform={`translate(${CENTER} ${HEAD_Y})`}>
          <Pose name={name} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          ...PANEL,
          borderRadius: 48,
          backgroundColor: card.panel,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <div style={uiText(46, card.accent, 700)}>
          {rare ? texts.rareLabel : texts.label}
        </div>
        <div
          style={{
            ...uiText(
              fitLines([card.word], 150, PANEL.width - 90),
              card.accent,
            ),
            whiteSpace: "nowrap",
          }}
        >
          {card.word}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: PANEL.top + PANEL.height + 26,
          left: safeZone.left,
          right: safeZone.left,
          textAlign: "center",
          ...uiText(44, card.title, 700),
        }}
      >
        {texts.handle}
      </div>
    </AbsoluteFill>
  );
};
