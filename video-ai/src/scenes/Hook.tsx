import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, random, staticFile, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Camera } from "../components/Camera";
import { KineticText } from "../components/KineticText";
import { colors, format, media, safeZone, texts } from "../config";
import { fitLines } from "../font";
import { mix } from "../motion";
import { HERO, SceneProps } from "../timeline";

const GRAINS = 60;

/** Part de disque restante, dessinée depuis midi. */
const piePath = (r: number, remaining: number) => {
  const angle = (1 - remaining) * Math.PI * 2;
  const x = Math.sin(angle) * r;
  const y = -Math.cos(angle) * r;
  return `M0 0 L${x} ${y} A${r} ${r} 0 ${remaining > 0.5 ? 1 : 0} 1 0 ${-r} Z`;
};

/** Scène 1 : le temps s'écoule. Un minuteur se vide et perd ses grains. */
export const Hook: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const remainingAt = (f: number) =>
    Math.max(0.02, mix(0.9, 0.04, Math.min(1, f / duration)));
  const remaining = remainingAt(frame);

  return (
    <AbsoluteFill>
      <Backdrop
        base={colors.ink}
        glow={colors.cobalt}
        particle={colors.ice}
        seed="hook"
        speed={1.8}
      />
      {media.hookVideo ? (
        <>
          <Video
            src={staticFile(media.hookVideo)}
            muted
            loop
            objectFit="cover"
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
          {/* Voile sombre : le texte reste lisible sur n'importe quel plan */}
          <AbsoluteFill style={{ backgroundColor: colors.ink, opacity: 0.6 }} />
        </>
      ) : null}
      <Camera duration={duration} to={1.07}>
        <svg
          width={format.width}
          height={format.height}
          style={{ position: "absolute" }}
        >
          <g transform={`translate(${HERO.x} ${HERO.y})`}>
            <circle r={HERO.r} fill={colors.cobalt} opacity={0.45} />
            <path d={piePath(HERO.r, remaining)} fill={colors.sun} />
            {new Array(GRAINS).fill(0).map((_, i) => {
              // Chaque grain se détache du bord du disque, puis tombe
              const born = (i / GRAINS) * (duration + 20) - 20;
              const age = frame - born;
              if (age < 0) {
                return null;
              }
              const angle = (1 - remainingAt(born)) * Math.PI * 2;
              const from = HERO.r * (0.35 + random(`g${i}`) * 0.65);
              return (
                <circle
                  key={i}
                  cx={Math.sin(angle) * from + (2 + random(`vx${i}`) * 9) * age}
                  cy={-Math.cos(angle) * from - 5 * age + 0.62 * age * age}
                  r={5 + random(`r${i}`) * 11}
                  fill={colors.sun}
                />
              );
            })}
          </g>
        </svg>
        <div style={{ position: "absolute", left: safeZone.left, top: 880 }}>
          {/* Entrée anticipée : l'accroche est lisible dès les premières images */}
          <KineticText
            lines={texts.hook}
            fontSize={fitLines(texts.hook, 250)}
            color={colors.ice}
            enterAt={texts.hook.map((_, i) => -8 + i * 9)}
          />
        </div>
      </Camera>
    </AbsoluteFill>
  );
};
