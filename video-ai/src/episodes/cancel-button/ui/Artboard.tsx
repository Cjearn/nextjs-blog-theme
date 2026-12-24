import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { format } from "../../../config";

const STEP = 60;

/** Fond : le plan de travail d'un logiciel de design, qui défile doucement. */
export const Artboard: React.FC<{
  readonly base: string;
  readonly dot: string;
  readonly opacity?: number;
}> = ({ base, dot, opacity = 0.28 }) => {
  const frame = useCurrentFrame();
  const id = useId();
  return (
    <AbsoluteFill name="Fond" style={{ backgroundColor: base }}>
      <svg width={format.width} height={format.height}>
        <pattern
          id={id}
          width={STEP}
          height={STEP}
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${frame * 0.5} ${-frame * 0.9})`}
        >
          <circle cx={STEP / 2} cy={STEP / 2} r={4} fill={dot} />
        </pattern>
        <rect
          width={format.width}
          height={format.height}
          fill={`url(#${id})`}
          opacity={opacity}
        />
      </svg>
    </AbsoluteFill>
  );
};
