import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT_AXES, FONT_FAMILY, FONT_WEIGHT } from "../font";
import { EASE_IN, progress } from "../motion";

type Props = {
  readonly lines: string[];
  readonly fontSize: number;
  readonly color: string;
  /** Image d'entrée de chaque ligne. */
  readonly enterAt: number[];
  /** Image de sortie (vers le haut). Absent = le texte reste. */
  readonly exitAt?: number;
};

/** Titre dont chaque mot monte derrière un masque, ligne par ligne. */
export const KineticText: React.FC<Props> = ({
  lines,
  fontSize,
  color,
  enterAt,
  exitAt,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        fontFamily: FONT_FAMILY,
        fontWeight: FONT_WEIGHT,
        fontVariationSettings: FONT_AXES,
        letterSpacing: "0.002em",
        fontSize,
        lineHeight: 0.92,
        // Colonne flex : les marges négatives des lignes ne fusionnent pas
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        color,
        whiteSpace: "pre",
      }}
    >
      {lines.map((line, lineIndex) => (
        <div
          key={lineIndex}
          // Marge interne compensée : le masque ne coupe ni accents ni jambages
          style={{
            overflow: "hidden",
            padding: "0.16em 0.1em 0.2em",
            margin: "-0.16em -0.1em -0.2em",
          }}
        >
          {line.split(" ").map((word, wordIndex) => {
            const enter = progress(
              frame,
              enterAt[lineIndex] + wordIndex * 3,
              20,
            );
            const exit =
              exitAt === undefined
                ? 0
                : progress(frame, exitAt + lineIndex * 2, 9, EASE_IN);
            return (
              <span
                key={wordIndex}
                style={{
                  display: "inline-block",
                  marginRight: "0.22em",
                  transformOrigin: "0% 100%",
                  translate: `0 ${(1 - enter) * 135 - exit * 135}%`,
                  rotate: `${(1 - enter) * 7}deg`,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
