import React from "react";
import type { PlayerName } from "./config";
import { uiText } from "../cancel-button/ui/style";

/**
 * Caricatures en formes simples. Repère : centre du visage en (0, 0),
 * visage d'environ 240 × 300, épaules vers y = 200.
 */
export type Mood = "asleep" | "peek" | "awake" | "ooh";

type Look = {
  skin: string;
  shade: string;
  hair: string;
  shirt: string;
  trim: string;
  number: string;
  numberColor: string;
};

export const looks: Record<PlayerName, Look> = {
  mbappe: {
    skin: "#8A5636",
    shade: "#74452A",
    hair: "#17100E",
    shirt: "#22409A",
    trim: "#FFFFFF",
    number: "10",
    numberColor: "#FFFFFF",
  },
  yamal: {
    skin: "#A9714A",
    shade: "#8F5B38",
    hair: "#1D1411",
    shirt: "#A3123A",
    trim: "#F6B72C",
    number: "10",
    numberColor: "#FFD044",
  },
  haaland: {
    skin: "#F8D2BA",
    shade: "#EBB89B",
    hair: "#F2C95C",
    shirt: "#7CC4EE",
    trim: "#FFFFFF",
    number: "9",
    numberColor: "#1B2C5A",
  },
  szoboszlai: {
    skin: "#F0C3A2",
    shade: "#DDA682",
    hair: "#3A261B",
    shirt: "#CE1530",
    trim: "#FFFFFF",
    number: "8",
    numberColor: "#FFFFFF",
  },
  hakimi: {
    skin: "#BF865C",
    shade: "#A56E47",
    hair: "#15100E",
    shirt: "#15244F",
    trim: "#DC2338",
    number: "2",
    numberColor: "#FFFFFF",
  },
  kane: {
    skin: "#F4C8AB",
    shade: "#E2AB89",
    hair: "#9A6B3C",
    shirt: "#FFFFFF",
    trim: "#1B2C5A",
    number: "9",
    numberColor: "#1B2C5A",
  },
  messi: {
    skin: "#EDBB98",
    shade: "#D89F78",
    hair: "#6B3D22",
    shirt: "#FFFFFF",
    trim: "#1B2C5A",
    number: "10",
    numberColor: "#1B2C5A",
  },
};

const HEAD =
  "M-118 -60 C-118 -150 -62 -172 0 -172 C62 -172 118 -150 118 -60 L116 30 C112 104 62 156 0 156 C-62 156 -112 104 -116 30 Z";
const JAW =
  "M-117 8 C-117 104 -64 160 0 160 C64 160 117 104 117 8 C106 40 92 46 72 48 C44 34 22 38 0 38 C-22 38 -44 34 -72 48 C-92 46 -106 40 -117 8 Z";
const TORSO =
  "M-66 176 C-130 196 -196 208 -226 262 L-226 640 L226 640 L226 262 C196 208 130 196 66 176 C40 226 -40 226 -66 176 Z";

const dots = (points: number[][], fill: string) =>
  points.map(([cx, cy, r], i) => (
    <circle key={i} cx={cx} cy={cy} r={r} fill={fill} />
  ));

const BackHair: React.FC<{ name: PlayerName }> = ({ name }) =>
  name === "haaland" ? (
    <path
      d="M-128 -60 C-150 60 -152 150 -138 226 C-110 240 -84 232 -72 214 L72 214 C84 232 110 240 138 226 C152 150 150 60 128 -60 Z"
      fill="#DDAF42"
    />
  ) : null;

const Hair: React.FC<{ name: PlayerName; helmet: boolean }> = ({
  name,
  helmet,
}) => {
  const { hair } = looks[name];
  switch (name) {
    case "mbappe":
      // Très court, contours nets
      return (
        <path
          d="M-122 -34 C-134 -160 -66 -194 0 -194 C66 -194 134 -160 122 -34 C116 -62 110 -86 98 -98 C62 -110 -62 -110 -98 -98 C-110 -86 -116 -62 -122 -34 Z"
          fill={hair}
        />
      );
    case "yamal":
      return (
        <>
          <path
            d="M-121 -40 C-128 -130 -80 -164 0 -164 C80 -164 128 -130 121 -40 C112 -76 104 -94 92 -104 L-92 -104 C-104 -94 -112 -76 -121 -40 Z"
            fill="#3A2A20"
          />
          {dots(
            [
              [-84, -146, 36],
              [-44, -178, 40],
              [4, -188, 42],
              [52, -178, 40],
              [88, -146, 35],
              [-60, -118, 30],
              [-18, -122, 32],
              [26, -120, 32],
              [64, -116, 28],
            ],
            hair,
          )}
          {dots(
            [
              [-46, -194, 15],
              [6, -206, 17],
              [56, -192, 14],
              [-86, -160, 12],
              [90, -158, 12],
            ],
            "#D9A04A",
          )}
        </>
      );
    case "haaland":
      return (
        <>
          {helmet ? null : (
            <g>
              <circle cx={0} cy={-206} r={42} fill={hair} />
              <path
                d="M-26 -222 C-8 -206 8 -206 26 -222 M-32 -200 C-10 -184 10 -184 32 -200"
                fill="none"
                stroke="#DDAF42"
                strokeWidth={7}
                strokeLinecap="round"
              />
            </g>
          )}
          <path
            d="M-126 20 C-142 -140 -70 -190 0 -190 C70 -190 142 -140 126 20 C118 -40 106 -84 88 -104 C40 -128 -40 -128 -88 -104 C-106 -84 -118 -40 -126 20 Z"
            fill={hair}
          />
          <path
            d="M-60 -170 C-72 -150 -80 -130 -84 -112 M0 -180 V-124 M60 -170 C72 -150 80 -130 84 -112"
            fill="none"
            stroke="#DDAF42"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </>
      );
    case "szoboszlai":
      // Volume rejeté en arrière, côtés courts
      return (
        <>
          <path
            d="M-121 -20 C-130 -100 -112 -130 -96 -136 L96 -136 C112 -130 130 -100 121 -20 C112 -58 106 -84 94 -98 L-94 -98 C-106 -84 -112 -58 -121 -20 Z"
            fill="#5A3E2D"
          />
          <path
            d="M-106 -104 C-134 -176 -84 -232 -8 -230 C76 -232 130 -180 106 -104 C70 -132 30 -140 -14 -136 C-52 -134 -84 -124 -106 -104 Z"
            fill={hair}
          />
          <path
            d="M-66 -134 C-70 -168 -48 -198 -16 -208 M-20 -142 C-20 -174 6 -198 34 -204 M30 -142 C36 -164 54 -180 76 -184"
            fill="none"
            stroke="#65452F"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </>
      );
    case "hakimi":
      return (
        <>
          <path
            d="M-121 -26 C-130 -130 -80 -170 0 -170 C80 -170 130 -130 121 -26 C112 -70 106 -92 94 -102 L-94 -102 C-106 -92 -112 -70 -121 -26 Z"
            fill="#2C201A"
          />
          {dots(
            [-88, -64, -40, -14, 12, 38, 64, 88].flatMap((x, i) => [
              [x, -128 - 34 * Math.cos((x / 88) * 1.1), 21],
              [x * 0.94, -112 - (i % 2) * 6, 17],
              [x * 0.8, -150 - 24 * Math.cos((x / 88) * 1.2), 18],
            ]),
            hair,
          )}
        </>
      );
    case "kane":
      return (
        <>
          <path
            d="M-121 -24 C-128 -104 -110 -132 -92 -140 L92 -140 C110 -132 128 -104 121 -24 C112 -62 106 -84 94 -98 L-94 -98 C-106 -84 -112 -62 -121 -24 Z"
            fill="#835A31"
          />
          <path
            d="M-104 -104 C-124 -160 -86 -196 -30 -200 C30 -216 112 -200 118 -150 C120 -128 112 -112 104 -100 C84 -126 50 -132 14 -124 C-28 -116 -68 -124 -104 -104 Z"
            fill={hair}
          />
          <path
            d="M-70 -128 C-50 -162 0 -172 44 -172 M-20 -128 C10 -150 50 -154 86 -144"
            fill="none"
            stroke="#B98850"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </>
      );
    case "messi":
      return (
        <>
          <path
            d="M-122 -10 C-134 -130 -92 -192 0 -196 C92 -196 136 -130 122 -10 C114 -54 108 -80 98 -92 C70 -98 30 -118 6 -140 C-18 -108 -62 -92 -98 -88 C-110 -76 -116 -50 -122 -10 Z"
            fill={hair}
          />
          <path
            d="M-78 -108 C-40 -118 -10 -138 6 -168 M24 -160 C44 -132 70 -116 96 -110"
            fill="none"
            stroke="#8A5533"
            strokeWidth={8}
            strokeLinecap="round"
          />
        </>
      );
  }
};

const Beard: React.FC<{ name: PlayerName }> = ({ name }) => {
  const { hair } = looks[name];
  if (name === "messi") {
    return <path d={JAW} fill="#8A4C28" />;
  }
  if (name === "szoboszlai" || name === "kane") {
    return <path d={JAW} fill={hair} opacity={name === "kane" ? 0.22 : 0.27} />;
  }
  if (name === "hakimi") {
    return (
      <>
        <path
          d="M-113 26 C-108 104 -62 150 0 150 C62 150 108 104 113 26"
          fill="none"
          stroke={hair}
          strokeWidth={15}
          strokeLinecap="round"
        />
        <path d="M-34 138 C-20 118 20 118 34 138 L22 156 H-22 Z" fill={hair} />
        <path
          d="M-46 60 C-30 46 30 46 46 60"
          fill="none"
          stroke={hair}
          strokeWidth={11}
          strokeLinecap="round"
        />
      </>
    );
  }
  return null;
};

const Eyes: React.FC<{ name: PlayerName; mood: Mood }> = ({ name, mood }) => {
  const iris = ["haaland", "kane", "szoboszlai"].includes(name)
    ? "#4C8FC4"
    : "#4A2C1A";
  const brow = name === "haaland" ? "#C9993A" : looks[name].hair;
  const lifted = mood === "awake" || mood === "ooh";
  return (
    <>
      {[-1, 1].map((side) => {
        const open = lifted || (mood === "peek" && side === 1);
        const x = side * 52;
        const browY = open ? -72 : -46;
        return (
          <g key={side}>
            {open ? (
              <>
                <ellipse cx={x} cy={-12} rx={31} ry={33} fill="#FFFFFF" />
                <circle cx={x + 2} cy={-10} r={18} fill={iris} />
                <circle cx={x + 2} cy={-10} r={9} fill="#0D0808" />
                <circle cx={x + 9} cy={-18} r={6} fill="#FFFFFF" />
                <path
                  d={`M${x - 33} -20 C${x - 20} -52 ${x + 20} -52 ${x + 33} -20`}
                  fill="none"
                  stroke="#1A100C"
                  strokeWidth={8}
                  strokeLinecap="round"
                />
              </>
            ) : (
              <path
                d={`M${x - 30} -10 C${x - 16} 12 ${x + 16} 12 ${x + 30} -10 M${x - 18} 4 l-7 11 M${x} 9 v13 M${x + 18} 4 l7 11`}
                fill="none"
                stroke="#1A100C"
                strokeWidth={8}
                strokeLinecap="round"
              />
            )}
            <path
              d={`M${x - 34} ${browY + (side === -1 ? 8 : -2)} C${x - 14} ${browY - 14} ${x + 14} ${browY - 14} ${x + 34} ${browY + (side === 1 ? 8 : -2)}`}
              fill="none"
              stroke={brow}
              strokeWidth={name === "szoboszlai" ? 18 : 14}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </>
  );
};

const Mouth: React.FC<{ name: PlayerName; mood: Mood }> = ({ name, mood }) => {
  if (mood === "asleep") {
    return <ellipse cx={6} cy={88} rx={17} ry={14} fill="#4A1418" />;
  }
  if (mood === "peek") {
    return (
      <path
        d="M-32 86 C-12 96 18 94 38 78"
        fill="none"
        stroke="#4A1418"
        strokeWidth={10}
        strokeLinecap="round"
      />
    );
  }
  if (mood === "ooh") {
    return (
      <>
        <ellipse cx={0} cy={94} rx={34} ry={41} fill="#4A1418" />
        <path
          d="M-24 114 C-12 96 12 96 24 114 C14 138 -14 138 -24 114 Z"
          fill="#EE6C7C"
        />
      </>
    );
  }
  return (
    <>
      <path
        d="M-62 62 C-30 72 30 72 62 62 C60 112 36 138 0 138 C-36 138 -60 112 -62 62 Z"
        fill="#4A1418"
      />
      <path
        d="M-56 66 C-28 74 28 74 56 66 L51 88 C24 95 -24 95 -51 88 Z"
        fill="#FFFFFF"
      />
      <path
        d="M-30 122 C-14 104 14 104 30 122 C16 138 -16 138 -30 122 Z"
        fill="#EE6C7C"
      />
      {name === "yamal" ? (
        <path
          d="M-52 79 C-26 86 26 86 52 79"
          fill="none"
          stroke="#8FA3B5"
          strokeWidth={5}
        />
      ) : null}
    </>
  );
};

export const Head: React.FC<{
  readonly name: PlayerName;
  readonly mood: Mood;
  readonly helmet?: boolean;
}> = ({ name, mood, helmet = false }) => {
  const { skin, shade } = looks[name];
  return (
    <g>
      <BackHair name={name} />
      <path d="M-52 110 H52 V214 C30 236 -30 236 -52 214 Z" fill={shade} />
      {[-1, 1].map((side) => (
        <g key={side}>
          <ellipse cx={side * 122} cy={4} rx={24} ry={36} fill={skin} />
          <path
            d={`M${side * 126} -12 c${side * 10} 8 ${side * 8} 22 0 30`}
            fill="none"
            stroke={shade}
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d={HEAD} fill={skin} />
      <Beard name={name} />
      {[-1, 1].map((side) => (
        <ellipse
          key={side}
          cx={side * 78}
          cy={42}
          rx={22}
          ry={14}
          fill="#EF6A5B"
          opacity={0.32}
        />
      ))}
      <Eyes name={name} mood={mood} />
      <path
        d="M-3 -4 C-8 16 -22 30 -18 38 C-10 48 12 48 19 38"
        fill="none"
        stroke={shade}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Mouth name={name} mood={mood} />
      <Hair name={name} helmet={helmet} />
    </g>
  );
};

export const Torso: React.FC<{
  readonly name: PlayerName;
  readonly id: string;
  readonly numbered?: boolean;
}> = ({ name, id, numbered = true }) => {
  const { shirt, trim, number, numberColor, shade } = looks[name];
  return (
    <g>
      <clipPath id={id}>
        <path d={TORSO} />
      </clipPath>
      <path d="M-52 150 H52 V214 C30 236 -30 236 -52 214 Z" fill={shade} />
      <g clipPath={`url(#${id})`}>
        <rect x={-240} y={160} width={480} height={500} fill={shirt} />
        {name === "yamal"
          ? [-190, -70, 50, 170].map((x) => (
              <rect
                key={x}
                x={x}
                y={160}
                width={60}
                height={500}
                fill="#1D3C8F"
              />
            ))
          : null}
        {name === "messi"
          ? [-200, -100, 0, 100, 200].map((x) => (
              <rect
                key={x}
                x={x - 25}
                y={160}
                width={50}
                height={500}
                fill="#75BDEB"
              />
            ))
          : null}
        {name === "hakimi" ? (
          <>
            <rect x={-74} y={160} width={148} height={500} fill="#FFFFFF" />
            <rect x={-58} y={160} width={116} height={500} fill="#DC2338" />
          </>
        ) : null}
      </g>
      <path
        d="M-66 176 C-40 226 40 226 66 176"
        fill="none"
        stroke={trim}
        strokeWidth={17}
        strokeLinecap="round"
      />
      {numbered ? (
        <text
          x={0}
          y={432}
          textAnchor="middle"
          stroke={name === "messi" || name === "yamal" ? shirt : "none"}
          strokeWidth={name === "messi" || name === "yamal" ? 22 : 0}
          strokeLinejoin="round"
          paintOrder="stroke"
          fill={numberColor}
          style={uiText(180, numberColor)}
        >
          {number}
        </text>
      ) : null}
    </g>
  );
};

type Point = [number, number];

/** Doigts en éventail autour de `angle` (0 = vers le haut), ou poing si vide. */
export const Hand: React.FC<{
  readonly at: Point;
  readonly angle?: number;
  readonly fingers: number[];
  readonly name: PlayerName;
}> = ({ at, angle = 0, fingers, name }) => {
  const { skin, shade } = looks[name];
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle})`}>
      {fingers.map((finger) => (
        <line
          key={finger}
          x1={0}
          y1={-20}
          x2={0}
          y2={Math.abs(finger) > 60 ? -70 : -98}
          stroke={skin}
          strokeWidth={27}
          strokeLinecap="round"
          transform={`rotate(${finger})`}
        />
      ))}
      <circle r={46} fill={skin} />
      <path
        d={
          fingers.length
            ? "M-22 6 C-8 20 12 20 24 6"
            : "M-24 -14 V10 M-4 -18 V8 M16 -14 V10"
        }
        fill="none"
        stroke={shade}
        strokeWidth={7}
        strokeLinecap="round"
      />
    </g>
  );
};

export const Arm: React.FC<{
  readonly name: PlayerName;
  readonly shoulder: Point;
  readonly elbow: Point;
  readonly hand: Point;
}> = ({ name, shoulder, elbow, hand }) => {
  const { skin, shirt, trim } = looks[name];
  const cuff: Point = [
    shoulder[0] + (elbow[0] - shoulder[0]) * 0.78,
    shoulder[1] + (elbow[1] - shoulder[1]) * 0.78,
  ];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline
        points={[shoulder, elbow, hand].map((p) => p.join(",")).join(" ")}
        stroke={skin}
        strokeWidth={70}
      />
      <line
        x1={shoulder[0]}
        y1={shoulder[1]}
        x2={cuff[0]}
        y2={cuff[1]}
        stroke={trim}
        strokeWidth={108}
        strokeLinecap="butt"
      />
      <line
        x1={shoulder[0]}
        y1={shoulder[1]}
        x2={shoulder[0] + (cuff[0] - shoulder[0]) * 0.86}
        y2={shoulder[1] + (cuff[1] - shoulder[1]) * 0.86}
        stroke={name === "messi" ? "#75BDEB" : shirt}
        strokeWidth={110}
        strokeLinecap="butt"
      />
      <circle
        cx={shoulder[0]}
        cy={shoulder[1]}
        r={55}
        fill={name === "messi" ? "#75BDEB" : shirt}
      />
    </g>
  );
};
