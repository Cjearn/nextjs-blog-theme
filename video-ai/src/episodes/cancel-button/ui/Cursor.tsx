import React from "react";
import { useCurrentFrame } from "remotion";
import { format } from "../../../config";
import { EASE_IN_OUT, mix, progress } from "../../../motion";
import { colors } from "../config";

/** `at` : image d'arrivée. `travel` : durée du trajet qui y mène. */
export type Stop = { at: number; x: number; y: number; travel?: number };

const positionAt = (frame: number, stops: Stop[]) =>
  stops.slice(1).reduce(
    (from, stop) => {
      const travel = stop.travel ?? 14;
      const t = progress(frame, stop.at - travel, travel, EASE_IN_OUT);
      return { x: mix(from.x, stop.x, t), y: mix(from.y, stop.y, t) };
    },
    { x: stops[0].x, y: stops[0].y },
  );

/** Enfoncement de 0 à 1 autour de chaque clic. */
export const pressAt = (frame: number, clicks: number[]) =>
  Math.max(
    0,
    ...clicks.map(
      (at) => progress(frame, at - 3, 3) * (1 - progress(frame, at, 7)),
    ),
  );

export const CursorShape: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly press?: number;
  readonly size?: number;
  /** Version claire, pour les fonds sombres. */
  readonly light?: boolean;
}> = ({ x, y, press = 0, size = 1, light = false }) => (
  <g transform={`translate(${x} ${y}) scale(${size * (1 - press * 0.2)})`}>
    <path
      d="M0 0 L0 128 L32 99 L54 150 L83 137 L61 88 L104 86 Z"
      fill={light ? colors.white : colors.plum}
      stroke={light ? colors.plum : colors.white}
      strokeWidth={10}
      strokeLinejoin="round"
      paintOrder="stroke"
    />
  </g>
);

/** Le personnage de la vidéo : un curseur géant, avec une onde à chaque clic. */
export const Cursor: React.FC<{
  readonly stops: Stop[];
  readonly clicks?: number[];
  readonly ring?: string;
  readonly light?: boolean;
}> = ({ stops, clicks = [], ring = colors.plum, light }) => {
  const frame = useCurrentFrame();
  const { x, y } = positionAt(frame, stops);
  return (
    <svg
      width={format.width}
      height={format.height}
      style={{ position: "absolute", overflow: "visible" }}
    >
      {clicks.map((at) => {
        const t = progress(frame, at, 16);
        if (t === 0 || t === 1) {
          return null;
        }
        const origin = positionAt(at, stops);
        return (
          <circle
            key={at}
            cx={origin.x}
            cy={origin.y}
            r={20 + t * 120}
            fill="none"
            stroke={ring}
            strokeWidth={(1 - t) * 22}
          />
        );
      })}
      <CursorShape x={x} y={y} press={pressAt(frame, clicks)} light={light} />
    </svg>
  );
};
