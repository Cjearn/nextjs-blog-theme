import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mix } from "../motion";

type Props = {
  readonly duration: number;
  readonly from?: number;
  readonly to?: number;
  readonly children: React.ReactNode;
};

/** Caméra simulée : zoom lent et continu, avec une légère dérive. */
export const Camera: React.FC<Props> = ({
  duration,
  from = 1,
  to = 1.045,
  children,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="Caméra"
      style={{
        scale: mix(from, to, frame / duration),
        translate: `${Math.sin(frame / 34) * 5}px ${Math.cos(frame / 41) * 7}px`,
        transformOrigin: "45% 45%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
