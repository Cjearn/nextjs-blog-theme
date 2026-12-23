import React from "react";
import { useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Camera } from "../components/Camera";
import { KineticText } from "../components/KineticText";
import { RisingPanel } from "../components/RisingPanel";
import { colors, safeZone, texts } from "../config";
import { FONT_FAMILY, fitLines } from "../font";
import { EASE_IN, EASE_POP, mix, progress } from "../motion";
import { HERO, SceneProps } from "../timeline";

/** Centre et inclinaison de chaque notification. */
const SPOTS = [
  { x: 300, y: 330, rotate: -4 },
  { x: 740, y: 420, rotate: 5 },
  { x: 330, y: 520, rotate: 3 },
  { x: 730, y: 620, rotate: -5 },
  { x: 300, y: 720, rotate: -2 },
  { x: 690, y: 810, rotate: 4 },
  { x: 690, y: 270, rotate: -3 },
  { x: 540, y: 625, rotate: -7 },
];

/** Scène 2 : les notifications s'empilent, puis se font aspirer en un point. */
export const Problem: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const swapAt = Math.round(duration * 0.46);
  const collapseAt = duration - 18;
  const fontSize = fitLines(
    [...texts.problem.first, ...texts.problem.second],
    250,
  );
  const top = 960;

  return (
    <RisingPanel>
      <Backdrop
        base={colors.cobalt}
        glow={colors.ink}
        glowOpacity={0.5}
        particle={colors.ice}
        seed="problem"
        speed={-3}
      />
      <Camera duration={duration}>
        {texts.problem.notifications.slice(0, SPOTS.length).map((label, i) => {
          const spot = SPOTS[i];
          const start = 8 + i * 6;
          const pop = progress(frame, start, 14, EASE_POP);
          const suck = progress(frame, collapseAt + i, 13, EASE_IN);
          // Tremblement qui s'accentue avec l'accumulation
          const shake = Math.min(1, frame / collapseAt) * 4;
          const highlighted = i % 4 === 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                translate: `calc(${mix(spot.x, HERO.x, suck)}px - 50%) calc(${mix(spot.y, HERO.y, suck) + Math.sin(frame * 0.9 + i * 2) * shake}px - 50%)`,
                rotate: `${spot.rotate + suck * 200 + Math.sin(frame * 0.7 + i) * shake * 0.3}deg`,
                scale: Math.max(0, pop * (1 - suck)),
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "28px 40px 30px 32px",
                borderRadius: 30,
                backgroundColor: highlighted ? colors.sun : colors.ice,
                color: colors.ink,
                boxShadow: "0 18px 50px rgba(7, 10, 43, 0.35)",
                fontFamily: FONT_FAMILY,
                fontWeight: 700,
                fontSize: 60,
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: highlighted ? colors.ink : colors.cobalt,
                }}
              />
              {label}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: safeZone.left, top }}>
          <KineticText
            lines={texts.problem.first}
            fontSize={fontSize}
            color={colors.ice}
            enterAt={texts.problem.first.map((_, i) => 5 + i * 6)}
            exitAt={swapAt - 9}
          />
        </div>
        <div style={{ position: "absolute", left: safeZone.left, top }}>
          <KineticText
            lines={texts.problem.second}
            fontSize={fontSize}
            color={colors.sun}
            enterAt={texts.problem.second.map((_, i) => swapAt + i * 5)}
          />
        </div>
        {/* Tout se concentre en un seul point, qui ouvre la scène suivante */}
        <div
          style={{
            position: "absolute",
            left: HERO.x - 60,
            top: HERO.y - 60,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: colors.sun,
            scale: progress(frame, duration - 10, 10, EASE_POP),
          }}
        />
      </Camera>
    </RisingPanel>
  );
};
