import React from "react";
import { useCurrentFrame } from "remotion";
import { format, safeZone } from "../../../config";
import { SAFE_WIDTH } from "../../../font";
import { progress } from "../../../motion";
import { uiText } from "./style";

/** Source ou précision, en bas de la zone de sécurité. */
export const Note: React.FC<{
  readonly text: string;
  readonly color: string;
  readonly enterAt?: number;
}> = ({ text, color, enterAt = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        ...uiText(34, color, 600),
        fontVariationSettings: '"wdth" 90, "opsz" 24',
        lineHeight: 1.2,
        position: "absolute",
        left: safeZone.left,
        bottom: format.height - 1535,
        width: SAFE_WIDTH,
        textWrap: "balance",
        opacity: progress(frame, enterAt, 12) * 0.9,
      }}
    >
      {text}
    </div>
  );
};
