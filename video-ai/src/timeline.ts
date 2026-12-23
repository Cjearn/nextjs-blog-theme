import { durations, format } from "./config";

/** Images pendant lesquelles une scène reste visible sous la suivante. */
export const OVERLAP = 14;

const toFrames = (seconds: number) => Math.round(seconds * format.fps);

export const sceneFrames = {
  hook: toFrames(durations.hook),
  problem: toFrames(durations.problem),
  solution: toFrames(durations.solution),
  benefits: toFrames(durations.benefits),
  cta: toFrames(durations.cta),
};

const problemStart = sceneFrames.hook;
const solutionStart = problemStart + sceneFrames.problem;
const benefitsStart = solutionStart + sceneFrames.solution;
const ctaStart = benefitsStart + sceneFrames.benefits;

export const sceneStarts = {
  hook: 0,
  problem: problemStart,
  solution: solutionStart,
  benefits: benefitsStart,
  cta: ctaStart,
};

export const totalFrames = ctaStart + sceneFrames.cta;

/**
 * Le disque, fil rouge de la vidéo : minuteur qui se vide (scène 1), point de
 * fuite des notifications (scène 2), priorité unique cochée (scène 3).
 */
export const HERO = { x: 330, y: 540, r: 250 };

export type SceneProps = {
  /** Durée utile de la scène, sans le recouvrement avec la suivante. */
  readonly duration: number;
};
