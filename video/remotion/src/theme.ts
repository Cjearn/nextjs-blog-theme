import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
const F: [string, string, string][] = [
  ["Special Elite", "special-elite-latin-400-normal.woff2", "400"],
  ["Playfair Display", "playfair-display-latin-700-normal.woff2", "700"],
  ["Playfair Display", "playfair-display-latin-900-normal.woff2", "900"],
  ["Montserrat", "montserrat-latin-800-normal.woff2", "800"],
  ["Montserrat", "montserrat-latin-900-normal.woff2", "900"],
];
for (const [family, file, weight] of F) loadFont({ family, url: staticFile(`fonts/${file}`), weight });
export const ELITE = "Special Elite";
export const SERIF = "Playfair Display";
export const SANS = "Montserrat";
export const INK = "#3e2a1c";
export const RED = "#b2221e";
export const PAPER = "#e8dbbc";
export const FPS = 30;
export const s = (t: number) => Math.round(t * FPS);
