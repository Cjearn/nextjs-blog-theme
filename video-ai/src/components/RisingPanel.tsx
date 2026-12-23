import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { format } from "../config";
import { EASE_IN_OUT, mix, progress } from "../motion";

type Props = {
  readonly length?: number;
  readonly children: React.ReactNode;
};

/** Transition : la scène monte du bas, derrière un bord courbe qui se tend. */
export const RisingPanel: React.FC<Props> = ({ length = 13, children }) => {
  const frame = useCurrentFrame();
  const id = useId();
  const { width, height } = format;
  const t = progress(frame, 0, length, EASE_IN_OUT);
  const edge = mix(height + 10, -10, t);
  const bulge = Math.sin(t * Math.PI) * 230;

  if (t === 1) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  return (
    <AbsoluteFill style={{ clipPath: `url(#${id})` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <clipPath id={id}>
          <path
            d={`M0 ${edge} Q${width / 2} ${edge - bulge * 2} ${width} ${edge} V${height} H0 Z`}
          />
        </clipPath>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
