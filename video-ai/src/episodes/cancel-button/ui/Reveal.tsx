import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE_IN_OUT, progress } from "../../../motion";

/** Transition : le contenu s'ouvre en cercle depuis un point cliqué. */
export const Reveal: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly at?: number;
  readonly length?: number;
  readonly children?: React.ReactNode;
  readonly color?: string;
}> = ({ x, y, at = 0, length = 14, children, color }) => {
  const frame = useCurrentFrame();
  const t = progress(frame, at, length, EASE_IN_OUT);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        clipPath:
          t === 1 ? undefined : `circle(${t * 2100}px at ${x}px ${y}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
