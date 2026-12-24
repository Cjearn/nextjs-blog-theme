import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Camera } from "../../../components/Camera";
import { RisingPanel } from "../../../components/RisingPanel";
import { format, safeZone } from "../../../config";
import { SAFE_WIDTH } from "../../../font";
import { EASE_IN_OUT, EASE_POP, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor, pressAt } from "../ui/Cursor";
import { uiText } from "../ui/style";

const { click } = cues.join;
const BUTTON = { top: 860, height: 270 };
const confettiColors = [colors.white, colors.plum, colors.blush];

/** Scène 2 : un clic, et le bouton avale l'écran. */
export const Join: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const flood = progress(frame, click + 2, 14, EASE_IN_OUT);
  const pop = progress(frame, 14, 18, EASE_POP);
  const since = frame - click - 6;

  return (
    <RisingPanel>
      <Artboard base={colors.blush} dot={colors.plum} />
      <Camera duration={duration}>
        <Block
          lines={texts.join.title}
          at={6}
          exitAt={click}
          max={270}
          color={colors.plum}
        />
        <div
          style={{
            position: "absolute",
            left: mix(safeZone.left, -80, flood),
            top: mix(BUTTON.top, -80, flood),
            width: mix(SAFE_WIDTH, format.width + 160, flood),
            height: mix(BUTTON.height, format.height + 160, flood),
            borderRadius: mix(BUTTON.height / 2, 0, flood),
            backgroundColor: colors.hot,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: pop * (1 - pressAt(frame, [click]) * 0.06),
            ...uiText(170, colors.white),
          }}
        >
          <span style={{ opacity: 1 - progress(frame, click + 2, 5) }}>
            {texts.join.button}
          </span>
        </div>
        {since > 0 ? (
          <svg
            width={format.width}
            height={format.height}
            style={{ position: "absolute" }}
          >
            {new Array(60).fill(0).map((_, i) => {
              const angle = random(`c-a${i}`) * Math.PI * 2;
              const speed = 14 + random(`c-s${i}`) * 34;
              const travelled = (1 - 0.93 ** since) / 0.07;
              return (
                <rect
                  key={i}
                  x={-14}
                  y={-9}
                  width={28}
                  height={18}
                  rx={4}
                  fill={confettiColors[i % 3]}
                  transform={`translate(${540 + Math.cos(angle) * speed * travelled} ${1000 + Math.sin(angle) * speed * travelled * 1.3 + since * since * 0.12}) rotate(${since * (6 + (i % 9)) + i * 40})`}
                />
              );
            })}
          </svg>
        ) : null}
        <Block
          lines={texts.join.answer}
          at={click + 12}
          max={270}
          top={620}
          color={colors.white}
        />
      </Camera>
      <Cursor
        stops={[
          { at: 0, x: 1130, y: 1500 },
          { at: click - 4, x: 690, y: 1040, travel: 22 },
          { at: click + 22, x: 800, y: 1280, travel: 16 },
        ]}
        clicks={[click]}
        ring={colors.white}
      />
    </RisingPanel>
  );
};
