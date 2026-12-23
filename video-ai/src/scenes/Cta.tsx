import { measureText } from "@remotion/layout-utils";
import React from "react";
import {
  AbsoluteFill,
  CanvasImage,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Camera } from "../components/Camera";
import { KineticText } from "../components/KineticText";
import { brand, colors, format, safeZone, texts } from "../config";
import {
  FONT_AXES,
  FONT_FAMILY,
  FONT_WEIGHT,
  SAFE_WIDTH,
  fitLines,
} from "../font";
import { EASE_IN_OUT, mix, progress } from "../motion";
import { SceneProps } from "../timeline";

const PADDING = 56;
const BUTTON = { top: 1080, height: 156 };

/** Scène 5 : l'écran jaune se contracte et devient le bouton d'appel à l'action. */
export const Cta: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const shrink = progress(frame, 0, 16, EASE_IN_OUT);
  const label = progress(frame, 13, 12);
  const labelSize = fitLines([texts.cta.button], 76, SAFE_WIDTH - PADDING * 2);
  const buttonWidth =
    PADDING * 2 +
    measureText({
      text: texts.cta.button,
      fontFamily: FONT_FAMILY,
      fontWeight: FONT_WEIGHT,
      fontSize: labelSize,
      letterSpacing: "0.002em",
      additionalStyles: { fontVariationSettings: FONT_AXES },
    }).width;
  // Une pulsation douce, une fois tout en place
  const pulse =
    Math.sin(progress(frame, 32, 18, EASE_IN_OUT) * Math.PI) * 0.045;

  return (
    <AbsoluteFill>
      <Backdrop
        base={colors.ink}
        glow={colors.cobalt}
        particle={colors.ice}
        seed="hook"
      />
      <Camera duration={duration} from={1} to={1.03}>
        <div
          style={{
            position: "absolute",
            left: mix(-60, safeZone.left, shrink),
            top: mix(-60, BUTTON.top, shrink),
            width: mix(format.width + 120, buttonWidth, shrink),
            height: mix(format.height + 120, BUTTON.height, shrink),
            borderRadius: mix(0, BUTTON.height / 2, shrink),
            backgroundColor: colors.sun,
            scale: 1 + pulse,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: FONT_WEIGHT,
              fontVariationSettings: FONT_AXES,
              fontSize: labelSize,
              letterSpacing: "0.002em",
              lineHeight: 1,
              color: colors.ink,
              whiteSpace: "nowrap",
              opacity: label,
              translate: `0 ${(1 - label) * 40 - 4}px`,
            }}
          >
            {texts.cta.button}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: safeZone.left,
            bottom: format.height - BUTTON.top + 90,
          }}
        >
          <KineticText
            lines={texts.cta.lines}
            fontSize={fitLines(texts.cta.lines, 250)}
            color={colors.ice}
            enterAt={texts.cta.lines.map((_, i) => 10 + i * 5)}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: safeZone.left,
            top: BUTTON.top + BUTTON.height + 48,
            display: "flex",
            alignItems: "center",
            gap: 28,
            opacity: progress(frame, 22, 14),
            fontFamily: FONT_FAMILY,
            fontWeight: 600,
            fontSize: 56,
            color: colors.ice,
          }}
        >
          {brand.logo ? (
            <CanvasImage
              src={staticFile(brand.logo)}
              width={96}
              height={96}
              fit="contain"
            />
          ) : null}
          {texts.cta.handle}
        </div>
      </Camera>
    </AbsoluteFill>
  );
};
