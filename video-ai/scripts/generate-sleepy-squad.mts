/** Bande-son de « The Sleepy Squad » : `npm run squad:soundtrack`. */
import {
  HALF_SWING,
  HIT,
  REVEAL,
  order,
} from "../src/episodes/sleepy-squad/config.ts";
import { pauseGame } from "./pause-game.mts";

pauseGame({
  file: "sleepy-squad.wav",
  order,
  rare: "messi",
  halfSwing: HALF_SWING,
  hit: HIT,
  reveal: REVEAL,
});
