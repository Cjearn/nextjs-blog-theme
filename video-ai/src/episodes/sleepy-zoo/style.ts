import { loadFont } from "@remotion/fonts";
import { fitText } from "@remotion/layout-utils";
import type React from "react";
import { staticFile } from "remotion";
import { SAFE_WIDTH } from "../../font";

const FAMILY = "Baloo Local";

export const zooFontReady = loadFont({
  family: FAMILY,
  url: staticFile("fonts/Baloo2.woff2"),
  weight: "400 800",
});

export const zooText = (
  fontSize: number,
  color: string,
  fontWeight = 800,
): React.CSSProperties => ({
  fontFamily: FAMILY,
  fontWeight,
  fontSize,
  color,
  lineHeight: 1,
  whiteSpace: "nowrap",
});

export const fit = (text: string, max: number, withinWidth = SAFE_WIDTH) =>
  Math.min(
    max,
    fitText({ text, withinWidth, fontFamily: FAMILY, fontWeight: 800 })
      .fontSize,
  );
