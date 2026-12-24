/**
 * Jeu de pause pour enfants « Wake up, zoo! » : textes, mots et ordre.
 * Même mécanique que « The Sleepy Squad ». Après un changement d'ordre, de
 * rythme ou de voix : `npm run zoo:soundtrack`.
 */
import type { AnimalName } from "./draw";

export const HALF_SWING = 28;
export const HIT = HALF_SWING / 2;
/** Images où la carte est visible, de part et d'autre du contact (1 = 3 images). */
export const REVEAL = 1;

export const cards: Record<AnimalName, { line: string; word: string }> = {
  lion: { line: "You woke up the lion", word: "ROAR!" },
  elephant: { line: "You woke up the elephant", word: "SPLASH!" },
  monkey: { line: "You woke up the monkey", word: "BANANA!" },
  panda: { line: "You woke up the panda", word: "BAMBOO!" },
  frog: { line: "You woke up the frog", word: "RIBBIT!" },
  rabbit: { line: "You woke up the rabbit", word: "CARROT!" },
  unicorn: { line: "You woke up the unicorn", word: "MAGIC!" },
};

/** Une carte par contact. La licorne n'apparaît que 2 fois sur 20 : « 1 in 10 ». */
export const order: AnimalName[] = [
  "lion",
  "panda",
  "elephant",
  "frog",
  "monkey",
  "rabbit",
  "unicorn",
  "panda",
  "lion",
  "frog",
  "elephant",
  "rabbit",
  "monkey",
  "panda",
  "lion",
  "unicorn",
  "frog",
  "elephant",
  "monkey",
  "rabbit",
];

export const captions = [
  { title: "WAKE THEM ALL UP", line: "Pause when the ball hits the bell" },
  { title: "6 SECRET WORDS", line: "+ 1 magic unicorn. Who will you get?" },
  { title: "STILL ASLEEP…", line: "Only a perfect pause works" },
  { title: "UNICORN: 1 IN 10", line: "Did you find it?" },
  { title: "WHO WOKE UP?", line: "Grown-ups, comment the secret word" },
];

export const texts = {
  sign: "THE SLEEPY ZOO",
  hit: "DING DING!",
  rareHit: "ULTRA RARE!",
  label: "YOUR SECRET WORD",
  rareLabel: "1 IN 10 · YOUR SECRET WORD",
  close: { title: "SO CLOSE!", line: "They opened one eye" },
  handle: "@1pauseclub",
};

export const totalFrames = order.length * HALF_SWING;

/** Image de départ de chaque phrase de voice.json. */
export const voiceCues = {
  intro: 6,
  words: 134,
  again: 236,
  unicorn: 344,
  who: 456,
};
