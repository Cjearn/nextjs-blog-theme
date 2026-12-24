import { format } from "../../config";
import { durations } from "./config";

type SceneName = keyof typeof durations;

const names = Object.keys(durations) as SceneName[];

export const frames = Object.fromEntries(
  names.map((name) => [name, Math.round(durations[name] * format.fps)]),
) as Record<SceneName, number>;

export const starts = Object.fromEntries(
  names.map((name, i) => [
    name,
    names.slice(0, i).reduce((sum, previous) => sum + frames[previous], 0),
  ]),
) as Record<SceneName, number>;

export const totalFrames = names.reduce((sum, name) => sum + frames[name], 0);
