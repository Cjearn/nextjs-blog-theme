import React from "react";
import { KineticText } from "../../../components/KineticText";
import { safeZone } from "../../../config";
import { fitLines } from "../../../font";

/** Titre calé en haut à gauche de la zone de sécurité, ajusté en largeur. */
export const Block: React.FC<{
  readonly lines: string[];
  readonly at: number;
  readonly exitAt?: number;
  readonly max?: number;
  readonly top?: number;
  readonly color: string;
  readonly stagger?: number;
}> = ({ lines, at, exitAt, max = 230, top = 250, color, stagger = 5 }) => (
  <div style={{ position: "absolute", left: safeZone.left, top }}>
    <KineticText
      lines={lines}
      fontSize={fitLines(lines, max)}
      color={color}
      enterAt={lines.map((_, i) => at + i * stagger)}
      exitAt={exitAt}
    />
  </div>
);
