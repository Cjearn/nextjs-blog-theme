/** Bande-son et voix du Reel « Wake up, zoo! » : `npm run zoo:soundtrack`. */
import {
  HALF_SWING,
  HIT,
  REVEAL,
  order,
  voiceCues,
} from "../src/episodes/sleepy-zoo/config.ts";
import { pauseGame } from "./pause-game.mts";

pauseGame({
  file: "sleepy-zoo.wav",
  order,
  rare: "unicorn",
  halfSwing: HALF_SWING,
  hit: HIT,
  reveal: REVEAL,
  voice: Object.entries(voiceCues).map(([id, frame]) => ({
    file: `sleepy-zoo-voice/${id}.wav`,
    at: frame / 30,
  })),
  level: 0.76,
});
