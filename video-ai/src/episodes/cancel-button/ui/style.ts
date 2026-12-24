import type React from "react";
import { FONT_AXES, FONT_FAMILY, FONT_WEIGHT } from "../../../font";

/** Style commun des textes d'interface (boutons, compteurs, notes). */
export const uiText = (
  fontSize: number,
  color: string,
  fontWeight = FONT_WEIGHT,
): React.CSSProperties => ({
  fontFamily: FONT_FAMILY,
  fontVariationSettings: FONT_AXES,
  letterSpacing: "0.002em",
  lineHeight: 1,
  fontWeight,
  fontSize,
  color,
});
