import { measureText } from "@remotion/layout-utils";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { KineticText } from "../components/KineticText";
import { Motif } from "../components/Motif";
import { RisingPanel } from "../components/RisingPanel";
import { colors, format, safeZone, texts } from "../config";
import {
  FONT_AXES,
  FONT_FAMILY,
  FONT_WEIGHT,
  SAFE_WIDTH,
  fitLines,
} from "../font";
import { EASE_IN_OUT, mix, progress } from "../motion";
import { SceneProps } from "../timeline";

const SAFE_BOTTOM = format.height - safeZone.bottom;
const BAND = (SAFE_BOTTOM - safeZone.top) / 3;
const MOTIF_SIZE = 270;

const SKINS = [
  { background: colors.cobalt, glow: "#5A6BFF", text: colors.ice },
  { background: colors.ice, glow: "#FFFFFF", text: colors.ink },
  { background: colors.sun, glow: "#FFE98A", text: colors.ink },
];

/** Scène 4 : trois aplats se partagent l'écran, un par bénéfice. */
export const Benefits: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const beat = Math.round(duration / 4);
  const second = progress(frame, beat - 5, 16, EASE_IN_OUT);
  const third = progress(frame, beat * 2 - 5, 16, EASE_IN_OUT);
  // Le dernier aplat envahit l'écran : il deviendra le bouton de la scène 5
  const takeover = progress(frame, duration - 11, 11, EASE_IN_OUT);

  const middle = safeZone.top + BAND * 1.5;
  const secondTop = mix(
    mix(format.height, middle, second),
    safeZone.top + BAND,
    third,
  );
  const thirdTop = mix(
    mix(format.height, safeZone.top + BAND * 2, third),
    0,
    takeover,
  );
  const tops = [0, secondTop, thirdTop];
  const enters = [5, beat, beat * 2];

  const fontSize = fitLines(
    texts.benefits.flatMap((b) => b.lines),
    180,
    SAFE_WIDTH - MOTIF_SIZE - 40,
  );

  return (
    <RisingPanel>
      {texts.benefits.slice(0, 3).map((benefit, i) => {
        const skin = SKINS[i];
        const top = tops[i];
        const bottom = i === 2 ? format.height : tops[i + 1];
        // Le contenu reste centré dans la partie visible ET sûre de l'aplat
        const visibleTop = Math.max(
          i === 2 ? mix(top, safeZone.top + BAND * 2, takeover) : top,
          safeZone.top,
        );
        const visibleBottom = Math.max(
          visibleTop,
          Math.min(bottom, SAFE_BOTTOM),
        );
        const center = (visibleTop + visibleBottom) / 2;
        // Plus l'aplat est grand, plus son contenu est grand
        const room = Math.max(1, (visibleBottom - visibleTop) / BAND);
        const textWidth = Math.max(
          ...benefit.lines.map(
            (text) =>
              measureText({
                text,
                fontFamily: FONT_FAMILY,
                fontWeight: FONT_WEIGHT,
                fontSize,
                letterSpacing: "0.002em",
                additionalStyles: { fontVariationSettings: FONT_AXES },
              }).width,
          ),
        );
        const scale = Math.min(
          1 + (room - 1) * 0.35,
          SAFE_WIDTH / (textWidth + MOTIF_SIZE + 40),
        );
        return (
          <AbsoluteFill
            key={i}
            name={`Bénéfice ${i + 1}`}
            style={{ clipPath: `inset(${Math.max(0, top)}px 0 0 0)` }}
          >
            <AbsoluteFill
              style={{
                backgroundColor: skin.background,
                backgroundImage: `radial-gradient(760px 520px at ${72 + Math.sin(frame / 24 + i) * 12}% ${center}px, ${skin.glow}, transparent)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: safeZone.left,
                right: safeZone.right,
                top: center,
                translate: "0 -50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                opacity: i === 2 ? 1 - progress(frame, duration - 9, 7) : 1,
              }}
            >
              <KineticText
                lines={benefit.lines}
                fontSize={fontSize * scale}
                color={skin.text}
                enterAt={benefit.lines.map((_, l) => enters[i] + l * 5)}
              />
              <Motif
                name={benefit.motif}
                color={skin.text}
                enterAt={enters[i] + 5}
                size={MOTIF_SIZE * scale}
              />
            </div>
          </AbsoluteFill>
        );
      })}
    </RisingPanel>
  );
};
