import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Camera } from "../../../components/Camera";
import { KineticText } from "../../../components/KineticText";
import { safeZone } from "../../../config";
import { SAFE_WIDTH, fitLines } from "../../../font";
import { EASE_IN, EASE_POP, progress } from "../../../motion";
import type { SceneProps } from "../../../timeline";
import { colors, cues, texts } from "../config";
import { Artboard } from "../ui/Artboard";
import { Block } from "../ui/Block";
import { Cursor, pressAt } from "../ui/Cursor";
import { Note } from "../ui/Note";
import { uiText } from "../ui/style";

const { clicks, money } = cues.hook;
const { amount } = texts.hook;
const BUTTON = { top: 910, width: 620, height: 200 };
const center = safeZone.left + SAFE_WIDTH / 2;

/** Scène 1 : chaque clic sur « Cancel » fait bondir la facture. */
export const Hook: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const press = pressAt(frame, clicks);
  const leave = progress(frame, money - 9, 9, EASE_IN);
  // Un clic = un palier, atteint en quelques images
  const ratio = clicks.reduce(
    (sum, at, i) =>
      sum +
      (progress(frame, at, 9) * (i + 1)) /
        ((clicks.length * (clicks.length + 1)) / 2),
    0,
  );
  const shake = press * (random(`shake-${frame}`) - 0.5) * 26;

  return (
    <AbsoluteFill>
      <Artboard base={colors.hot} dot={colors.plum} opacity={0.2} />
      <Camera duration={duration} to={1.05}>
        <Block
          lines={texts.hook.title}
          at={-14}
          stagger={2}
          exitAt={money - 13}
          color={colors.plum}
        />
        <div
          style={{
            position: "absolute",
            left: center - BUTTON.width / 2,
            top: BUTTON.top,
            width: BUTTON.width,
            height: BUTTON.height,
            borderRadius: BUTTON.height / 2,
            backgroundColor: colors.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: 1 - press * 0.09,
            translate: `${shake}px ${leave * 1300}px`,
            rotate: `${leave * 24}deg`,
            ...uiText(116, colors.plum),
          }}
        >
          {texts.hook.button}
        </div>
        <div
          style={{
            position: "absolute",
            left: safeZone.left,
            width: SAFE_WIDTH,
            top: 1180,
            textAlign: "center",
            ...uiText(140, colors.white),
            fontVariantNumeric: "tabular-nums",
            opacity: progress(frame, clicks[0], 4) * (1 - leave),
            scale: 1 + press * 0.05 + leave * 0.6,
          }}
        >
          ${Math.round(amount * ratio).toLocaleString("en-US")}
        </div>
        {frame >= money ? (
          <div
            style={{
              position: "absolute",
              left: safeZone.left,
              top: 480,
              transformOrigin: "40% 50%",
              scale: 1.25 - 0.25 * progress(frame, money, 16, EASE_POP),
            }}
          >
            {texts.hook.money.map((line, i) => (
              <KineticText
                key={line}
                lines={[line]}
                fontSize={fitLines([line], 460)}
                color={colors.white}
                enterAt={[money + i * 5]}
              />
            ))}
          </div>
        ) : null}
      </Camera>
      <Note text={texts.hook.note} color={colors.plum} enterAt={24} />
      <Cursor
        stops={[
          { at: 0, x: 930, y: 1330 },
          { at: clicks[0] - 3, x: 780, y: 1050, travel: 17 },
          { at: money + 4, x: 1130, y: 1500, travel: 12 },
        ]}
        clicks={clicks}
        ring={colors.white}
      />
    </AbsoluteFill>
  );
};
