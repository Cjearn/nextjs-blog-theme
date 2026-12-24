import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { RisingPanel } from "../../../components/RisingPanel";
import { format, safeZone } from "../../../config";
import { SAFE_WIDTH } from "../../../font";
import { EASE_IN_OUT, EASE_POP, mix, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor } from "../ui/Cursor";
import { uiText } from "../ui/style";

const { loud, beats, quiet } = cues.trick;
const center = safeZone.left + SAFE_WIDTH / 2;
const STAY_Y = 960;
/** Le lien discret : c'est aussi le point de départ de la scène suivante. */
export const LEAVE_LINK = { x: center, y: 1330 };

/** Scène 5 : « stay » crie de plus en plus fort, « leave » chuchote. */
export const Trick: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const levels = beats.map((at) => progress(frame, at, 12, EASE_POP));
  const loudness = levels.reduce((sum, t) => sum + t, 0) / beats.length;
  const hush = progress(frame, quiet - 6, 18, EASE_IN_OUT);
  const shown = progress(frame, loud, 14, EASE_POP);
  const link = progress(frame, quiet + 14, 14);
  const throb = Math.sin(frame / 2.4) * 0.012 * loudness * (1 - hush);

  return (
    <RisingPanel>
      <AbsoluteFill
        style={{
          backgroundColor: interpolateColors(
            hush,
            [0, 1],
            [colors.blush, colors.white],
          ),
        }}
      >
        <AbsoluteFill style={{ opacity: 1 - hush }}>
          <Artboard base={colors.blush} dot={colors.plum} />
        </AbsoluteFill>
        {/* Ondes sonores : une par coup de volume */}
        <svg
          width={format.width}
          height={format.height}
          style={{ position: "absolute" }}
        >
          {beats.map((at) => {
            const t = progress(frame, at, 24);
            return t > 0 && t < 1 ? (
              <rect
                key={at}
                x={center - mix(260, 760, t)}
                y={STAY_Y - mix(100, 620, t)}
                width={mix(520, 1520, t)}
                height={mix(200, 1240, t)}
                rx={mix(100, 620, t)}
                fill="none"
                stroke={colors.hot}
                strokeWidth={(1 - t) * 46}
              />
            ) : null;
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            left: center - SAFE_WIDTH / 2,
            top: STAY_Y - 200,
            width: SAFE_WIDTH,
            height: 400,
            borderRadius: 200,
            backgroundColor: colors.hot,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: shown * mix(0.4, 1, loudness) + throb,
            ...uiText(330, colors.white),
          }}
        >
          {texts.trick.stay}
        </div>
        <div
          style={{
            position: "absolute",
            left: LEAVE_LINK.x - 200,
            top: LEAVE_LINK.y - 34,
            width: 400,
            textAlign: "center",
            textDecoration: "underline",
            opacity: link,
            ...uiText(58, colors.mute, 500),
          }}
        >
          {texts.trick.leave}
        </div>
        <Block
          lines={texts.trick.title}
          at={6}
          exitAt={loud - 7}
          max={300}
          color={colors.plum}
        />
        <Block
          lines={texts.trick.loud}
          at={loud}
          exitAt={quiet - 8}
          max={250}
          color={colors.plum}
        />
        <Block
          lines={texts.trick.quiet}
          at={quiet}
          max={250}
          color={colors.plum}
        />
        <Cursor
          stops={[
            { at: 0, x: 1150, y: 1650 },
            { at: quiet + 26, x: 800, y: 1190, travel: 22 },
            { at: quiet + 46, x: 330, y: 1230, travel: 18 },
            { at: duration - 8, ...LEAVE_LINK, travel: 24 },
          ]}
          clicks={[duration - 4]}
        />
      </AbsoluteFill>
    </RisingPanel>
  );
};
