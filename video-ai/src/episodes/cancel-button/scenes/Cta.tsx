import { measureText } from "@remotion/layout-utils";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera } from "../../../components/Camera";
import { format, safeZone } from "../../../config";
import {
  FONT_AXES,
  FONT_FAMILY,
  FONT_WEIGHT,
  SAFE_WIDTH,
  fitLines,
} from "../../../font";
import { EASE_IN_OUT, EASE_POP, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor, pressAt } from "../ui/Cursor";
import { uiText } from "../ui/style";

const { click } = cues.cta;
const PADDING = 56;
const BUTTON = { top: 1010, height: 170 };

/** Scène 7 : l'écran menthe se contracte et devient le bouton final. */
export const Cta: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const shrink = progress(frame, 0, 18, EASE_IN_OUT);
  const label = progress(frame, 14, 12);
  const { button, title, replies, series, handle } = texts.cta;
  const labelSize = fitLines([button], 84, SAFE_WIDTH - PADDING * 2);
  const buttonWidth =
    PADDING * 2 +
    measureText({
      text: button,
      fontFamily: FONT_FAMILY,
      fontWeight: FONT_WEIGHT,
      fontSize: labelSize,
      letterSpacing: "0.002em",
      additionalStyles: { fontVariationSettings: FONT_AXES },
    }).width;

  return (
    <AbsoluteFill>
      <Artboard base={colors.plum} dot={colors.blush} opacity={0.14} />
      <Camera duration={duration} to={1.03}>
        <div
          style={{
            position: "absolute",
            left: mix(-60, safeZone.left, shrink),
            top: mix(-60, BUTTON.top, shrink),
            width: mix(format.width + 120, buttonWidth, shrink),
            height: mix(format.height + 120, BUTTON.height, shrink),
            borderRadius: mix(0, BUTTON.height / 2, shrink),
            backgroundColor: colors.mint,
            scale: 1 - pressAt(frame, [click]) * 0.08,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            overflow: "hidden",
            ...uiText(labelSize, colors.plum),
          }}
        >
          <span
            style={{ opacity: label, translate: `0 ${(1 - label) * 40 - 4}px` }}
          >
            {button}
          </span>
        </div>
        <Block lines={title} at={12} max={260} color={colors.white} />
        <div
          style={{
            position: "absolute",
            left: safeZone.left,
            top: BUTTON.top + BUTTON.height + 50,
            display: "flex",
            gap: 20,
          }}
        >
          {replies.map((reply, i) => (
            <div
              key={reply}
              style={{
                padding: "24px 30px 28px",
                borderRadius: "40px 40px 40px 8px",
                backgroundColor: colors.blush,
                whiteSpace: "nowrap",
                transformOrigin: "0% 100%",
                scale: progress(frame, click + 6 + i * 9, 16, EASE_POP),
                rotate: `${[-3, 2, -2][i % 3]}deg`,
                ...uiText(50, colors.plum, 700),
              }}
            >
              {reply}
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: safeZone.left,
            top: BUTTON.top + BUTTON.height + 205,
            opacity: progress(frame, 30, 14),
            ...uiText(72, colors.hot),
          }}
        >
          {series}
          <div style={{ ...uiText(56, colors.white, 600), marginTop: 20 }}>
            {handle}
          </div>
        </div>
      </Camera>
      <Cursor
        stops={[
          { at: 0, x: 860, y: 1370 },
          { at: 30, x: 900, y: 1330, travel: 20 },
          { at: click - 4, x: 780, y: 1110, travel: 24 },
          { at: click + 20, x: 900, y: 1080, travel: 14 },
        ]}
        clicks={[click]}
        ring={colors.mint}
        light
      />
    </AbsoluteFill>
  );
};
