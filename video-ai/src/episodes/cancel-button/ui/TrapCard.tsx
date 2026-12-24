import React from "react";
import { useCurrentFrame } from "remotion";
import { safeZone } from "../../../config";
import { SAFE_WIDTH, fitLines } from "../../../font";
import { EASE_OUT, EASE_POP, progress } from "../../../motion";
import { colors } from "../config";
import { uiText } from "./style";

export const CARD = { top: 590, height: 830, padding: 50 };
export const INNER = SAFE_WIDTH - CARD.padding * 2;

type Box = { x: number; y: number; width: number; height: number };

/**
 * Place de chaque option dans la carte : la première crie, celles du milieu
 * distraient, la dernière (celle qu'on cherche) se fait oublier.
 */
export const optionBox = (index: number, count: number): Box => {
  if (index === 0) {
    return { x: 0, y: 270, width: INNER, height: 170 };
  }
  if (index === count - 1) {
    return { x: INNER / 2 - 150, y: 660, width: 300, height: 70 };
  }
  const middle = count - 2;
  const width = (INNER - (middle - 1) * 20) / middle;
  return { x: (index - 1) * (width + 20), y: 480, width, height: 130 };
};

/** Point visé par le curseur sur une option, en coordonnées d'écran. */
export const optionPoint = (index: number, count: number) => {
  const box = optionBox(index, count);
  return {
    x: safeZone.left + CARD.padding + box.x + box.width * 0.72,
    y: CARD.top + CARD.padding + box.y + box.height * 0.6,
  };
};

export const optionStyle = (
  index: number,
  count: number,
): React.CSSProperties =>
  index === 0
    ? { backgroundColor: colors.hot, ...uiText(96, colors.white) }
    : index === count - 1
      ? { ...uiText(48, colors.mute, 500) }
      : { backgroundColor: colors.blush, ...uiText(50, colors.plum, 700) };

export const Card: React.FC<{
  readonly height?: number;
  readonly top?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ height = CARD.height, top = CARD.top, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: safeZone.left,
      top,
      width: SAFE_WIDTH,
      height,
      borderRadius: 56,
      backgroundColor: colors.white,
      border: `8px solid ${colors.plum}`,
      boxSizing: "border-box",
      padding: CARD.padding - 8,
      ...style,
    }}
  >
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {children}
    </div>
  </div>
);

/** Page parodique qui s'abat sur la précédente. */
export const TrapCard: React.FC<{
  readonly page: { title: string[]; options: string[] };
  readonly enterAt: number;
  readonly rotation: number;
  readonly offset: number;
}> = ({ page, enterAt, rotation, offset }) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, enterAt, 11, EASE_OUT);
  if (enter === 0) {
    return null;
  }
  return (
    <Card
      style={{
        translate: `${offset}px ${(1 - enter) * 1400}px`,
        rotate: `${rotation + (1 - enter) * 16}deg`,
      }}
    >
      <div
        style={{
          ...uiText(fitLines(page.title, 128, INNER), colors.plum),
          lineHeight: 0.95,
          whiteSpace: "pre",
        }}
      >
        {page.title.join("\n")}
      </div>
      {page.options.map((label, i) => {
        const box = optionBox(i, page.options.length);
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: box.x,
              top: box.y,
              width: box.width,
              height: box.height,
              borderRadius: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              whiteSpace: "nowrap",
              scale: progress(frame, enterAt + 5 + i * 3, 12, EASE_POP),
              ...optionStyle(i, page.options.length),
              textDecoration:
                i === page.options.length - 1 ? "underline" : undefined,
            }}
          >
            {label}
          </div>
        );
      })}
    </Card>
  );
};
