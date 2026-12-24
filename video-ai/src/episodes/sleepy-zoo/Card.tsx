import React from "react";
import { AbsoluteFill } from "remotion";
import { format } from "../../config";
import { cards, texts } from "./config";
import { INK, ZOO, animalBody, type AnimalName } from "./draw";
import { fit, zooText } from "./style";

const CENTER = { x: 540, y: 850 };
const PANEL = { left: 70, width: 940, top: 1200, height: 260 };

/** Récompense : l'image que l'on obtient en mettant pause au bon moment. */
export const Card: React.FC<{ readonly name: AnimalName }> = ({ name }) => {
  const { bg, ink } = ZOO[name];
  const rare = name === "unicorn";
  const title = rare ? texts.rareHit : texts.hit;
  const panel = ink === INK ? INK : "#FFFFFF";
  const accent = ink === INK ? bg[1] : INK;
  const { line, word } = cards[name];
  return (
    <AbsoluteFill style={{ backgroundColor: bg[0] }}>
      <svg
        width={format.width}
        height={format.height}
        style={{ position: "absolute" }}
      >
        {new Array(12).fill(0).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const b = a + Math.PI / 12;
          return (
            <path
              key={i}
              d={`M${CENTER.x} ${CENTER.y} L${CENTER.x + 2000 * Math.cos(a)} ${CENTER.y + 2000 * Math.sin(a)} L${CENTER.x + 2000 * Math.cos(b)} ${CENTER.y + 2000 * Math.sin(b)} Z`}
              fill={bg[1]}
            />
          );
        })}
        <g
          transform="translate(540 722) scale(1.28)"
          dangerouslySetInnerHTML={{ __html: animalBody(name, `card-${name}`) }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div style={zooText(fit(title, 170), ink)}>{title}</div>
        <div style={zooText(62, ink, 700)}>{line}</div>
      </div>
      <div
        style={{
          position: "absolute",
          ...PANEL,
          borderRadius: 56,
          backgroundColor: panel,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ ...zooText(46, accent, 700), marginBottom: 6 }}>
          {rare ? texts.rareLabel : texts.label}
        </div>
        <div style={zooText(fit(word, 160, PANEL.width - 90), accent)}>
          {word}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1480,
          width: "100%",
          textAlign: "center",
          ...zooText(46, ink, 700),
        }}
      >
        {texts.handle}
      </div>
    </AbsoluteFill>
  );
};
