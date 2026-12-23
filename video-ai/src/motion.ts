import { Easing, interpolate } from "remotion";

/** Entrée franche, arrivée douce : la courbe par défaut des textes. */
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** Départ et arrivée doux : transitions plein écran. */
export const EASE_IN_OUT = Easing.bezier(0.76, 0, 0.24, 1);
export const EASE_IN = Easing.bezier(0.6, 0, 0.9, 0.3);
/** Léger dépassement, pour les objets qui « apparaissent ». */
export const EASE_POP = Easing.bezier(0.34, 1.45, 0.5, 1);

/** Progression de 0 à 1 à partir de `start`, sur `length` images. */
export const progress = (
  frame: number,
  start: number,
  length: number,
  easing: (t: number) => number = EASE_OUT,
) =>
  interpolate(frame, [start, start + length], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const mix = (from: number, to: number, t: number) =>
  from + (to - from) * t;
