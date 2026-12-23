import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import type { MotifName } from "../config";
import { EASE_IN_OUT, EASE_POP, progress } from "../motion";

type Props = {
  readonly name: MotifName;
  readonly color: string;
  readonly enterAt: number;
  readonly size: number;
};

const Rings: React.FC<{ color: string; frame: number }> = ({
  color,
  frame,
}) => (
  <>
    <circle r={22 * progress(frame, 0, 14, EASE_POP)} fill={color} />
    {[52, 86, 120].map((r, i) => (
      <circle
        key={r}
        r={r * progress(frame, 3 + i * 4, 22) + Math.sin(frame / 9 - i) * 3}
        fill="none"
        stroke={color}
        strokeWidth={11 - i * 3}
        opacity={progress(frame, 3 + i * 4, 10)}
      />
    ))}
  </>
);

const Bars: React.FC<{ color: string; frame: number }> = ({ color, frame }) => (
  <>
    {[70, 120, 175, 240].map((h, i) => {
      const height = h * progress(frame, 2 + i * 4, 20, EASE_POP);
      return (
        <rect
          key={h}
          x={-122 + i * 64}
          y={120 - height}
          width={50}
          height={height}
          rx={10}
          fill={color}
        />
      );
    })}
  </>
);

const Moon: React.FC<{ color: string; frame: number }> = ({ color, frame }) => {
  const id = useId();
  const bite = progress(frame, 6, 26, EASE_IN_OUT);
  return (
    <>
      <mask id={id}>
        <circle r={122} fill="white" />
        <circle
          cx={260 - bite * 200}
          cy={-120 + bite * 80}
          r={108}
          fill="black"
        />
      </mask>
      <circle
        r={122 * progress(frame, 0, 16, EASE_POP)}
        fill={color}
        mask={`url(#${id})`}
      />
    </>
  );
};

const motifs = { rings: Rings, bars: Bars, moon: Moon };

/** Petites illustrations géométriques, entièrement dessinées en code. */
export const Motif: React.FC<Props> = ({ name, color, enterAt, size }) => {
  const frame = useCurrentFrame() - enterAt;
  const Shape = motifs[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="-135 -135 270 270"
      style={{ overflow: "visible", display: "block" }}
    >
      <Shape color={color} frame={frame} />
    </svg>
  );
};
