import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Camera } from "../components/Camera";
import { KineticText } from "../components/KineticText";
import { colors, format, safeZone, texts } from "../config";
import { fitLines } from "../font";
import { EASE_IN_OUT, EASE_POP, mix, progress } from "../motion";
import { HERO, SceneProps } from "../timeline";

const COLS = 5;
const ROWS = 4;
const CHOSEN = 6;

/** Scène 3 : parmi tous les points, un seul compte. Il grandit et se coche. */
export const Solution: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const chooseAt = Math.round(duration * 0.25);
  const choose = progress(frame, chooseAt, 24, EASE_IN_OUT);
  const check = progress(frame, chooseAt + 20, 16);
  const radius = mix(60, 2000, progress(frame, 0, 15, EASE_IN_OUT));
  const lastLine = texts.solution.length - 1;

  return (
    <AbsoluteFill
      style={{
        clipPath:
          frame < 15
            ? `circle(${radius}px at ${HERO.x}px ${HERO.y}px)`
            : "none",
      }}
    >
      <Backdrop
        base={colors.sun}
        glow="#FFE98A"
        glowOpacity={0.9}
        particle={colors.ink}
        seed="solution"
        count={26}
      />
      <Camera duration={duration}>
        <svg
          width={format.width}
          height={format.height}
          style={{ position: "absolute" }}
        >
          {new Array(COLS * ROWS).fill(0).map((_, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const x = 144 + col * 190;
            const y = 300 + row * 165;
            const pop = progress(frame, 7 + (col + row) * 2, 14, EASE_POP);
            if (i === CHOSEN) {
              return (
                <circle
                  key={i}
                  cx={mix(x, HERO.x, choose)}
                  cy={mix(y, HERO.y, choose)}
                  r={mix(52, HERO.r, choose) * pop}
                  fill={colors.ink}
                />
              );
            }
            const fade = progress(frame, chooseAt + (i % 7), 14);
            const pulse = Math.sin(frame / 10 - col) * 2 * fade;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={Math.max(0, mix(52, 11, fade) * pop + pulse)}
                fill={colors.ink}
                opacity={mix(1, 0.4, fade)}
              />
            );
          })}
          <path
            d={`M${HERO.x - 112} ${HERO.y + 8} l76 78 l150 -164`}
            fill="none"
            stroke={colors.sun}
            strokeWidth={46}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 2"
            strokeDashoffset={1 - check}
            opacity={check > 0 ? 1 : 0}
          />
        </svg>
        <div style={{ position: "absolute", left: safeZone.left, top: 880 }}>
          <KineticText
            lines={texts.solution}
            fontSize={fitLines(texts.solution, 230)}
            color={colors.ink}
            // La dernière ligne arrive après la coche, comme une chute
            enterAt={texts.solution.map((_, i) =>
              i === lastLine && i > 0 ? chooseAt + 26 : 12 + i * 12,
            )}
          />
        </div>
      </Camera>
    </AbsoluteFill>
  );
};
