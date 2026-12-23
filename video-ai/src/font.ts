import { loadFont } from "@remotion/fonts";
import { fitText } from "@remotion/layout-utils";
import { staticFile } from "remotion";
import { format, safeZone } from "./config";

export const FONT_FAMILY = "Bricolage Grotesque Local";
export const FONT_WEIGHT = 800;
/** Chasse étroite : des lettres plus hautes à largeur égale. */
export const FONT_AXES = '"wdth" 78, "opsz" 96';

export const fontReady = loadFont({
  family: FONT_FAMILY,
  url: staticFile("fonts/BricolageGrotesque.woff2"),
  weight: "200 800",
});

export const SAFE_WIDTH = format.width - safeZone.left - safeZone.right;

/** Plus grande taille à laquelle toutes les lignes tiennent en largeur. */
export const fitLines = (
  lines: string[],
  maxFontSize: number,
  withinWidth = SAFE_WIDTH,
) =>
  Math.min(
    maxFontSize,
    ...lines.map(
      (text) =>
        fitText({
          text,
          withinWidth,
          fontFamily: FONT_FAMILY,
          fontWeight: FONT_WEIGHT,
          letterSpacing: "0.002em",
          additionalStyles: { fontVariationSettings: FONT_AXES },
        }).fontSize,
    ),
  );
