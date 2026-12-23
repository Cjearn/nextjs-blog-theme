import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { format } from "../config";

type Props = {
  readonly base: string;
  /** Couleur des halos qui se déplacent lentement. */
  readonly glow: string;
  readonly glowOpacity?: number;
  readonly particle: string;
  readonly seed: string;
  readonly count?: number;
  /** Vitesse verticale en px par image (négatif = vers le haut). */
  readonly speed?: number;
};

const wrap = (value: number, max: number) => ((value % max) + max) % max;

/** Fond vivant : aplat, deux halos en mouvement et particules en parallaxe. */
export const Backdrop: React.FC<Props> = ({
  base,
  glow,
  glowOpacity = 0.55,
  particle,
  seed,
  count = 46,
  speed = -1.6,
}) => {
  const frame = useCurrentFrame();
  const x = 78 + Math.sin(frame / 38) * 14;
  const y = 18 + Math.cos(frame / 46) * 8;

  return (
    <AbsoluteFill name="Fond" style={{ backgroundColor: base }}>
      <AbsoluteFill
        style={{
          opacity: glowOpacity,
          background: `radial-gradient(900px 900px at ${x}% ${y}%, ${glow}, transparent 72%), radial-gradient(1000px 800px at ${100 - x}% ${104 - y / 2}%, ${glow}, transparent 70%)`,
        }}
      />
      <svg width={format.width} height={format.height}>
        {new Array(count).fill(0).map((_, i) => {
          const depth = 0.25 + random(`${seed}-d${i}`) * 0.75;
          return (
            <circle
              key={i}
              cx={
                random(`${seed}-x${i}`) * format.width +
                Math.sin(frame / 30 + i) * 14 * depth
              }
              cy={
                wrap(
                  random(`${seed}-y${i}`) * (format.height + 40) +
                    frame * speed * depth * 2,
                  format.height + 40,
                ) - 20
              }
              r={2 + depth * 5}
              fill={particle}
              opacity={0.12 + depth * 0.33}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
