/**
 * Reel « Feed Munchy » : l'enfant répond devant l'écran, puis attrape une
 * lettre en mettant pause. Après un changement de rythme ou de voix :
 * `npm run munchy:soundtrack`.
 */
export const HOOK = 108;

/** Repères d'une question, en images depuis son début. */
export const beats = { ask: 8, count: 56, answer: 146, length: 220 };

type Question = {
  id: string;
  /** Texte de la bulle, avec le mot important entre astérisques. */
  text: string;
  options: string[];
  right: number;
  answer: string;
  /** Départ de la réponse vers la bouche, puis de la phrase de réponse. */
  fly: number;
  voice: number;
};
export const questions: Question[] = [
  {
    id: "count",
    text: "*3* cookies, please!",
    options: ["2", "4", "3"],
    right: 2,
    answer: "1, 2, 3!",
    fly: 176,
    voice: 148,
  },
  {
    id: "letter",
    text: "Find the letter *S*",
    options: ["S", "B", "T"],
    right: 0,
    answer: "S is for sun ☀️",
    fly: 148,
    voice: 164,
  },
  {
    id: "shape",
    text: "The *blue star*, please!",
    options: ["blue-heart", "blue-star", "red-star"],
    right: 1,
    answer: "The blue star!",
    fly: 148,
    voice: 164,
  },
];

export const PAUSE = HOOK + questions.length * beats.length;
/** Lancers de cookies : une carte de 3 images à chaque bouchée. */
export const toss = { start: 84, every: 24, hit: 14, reveal: 1 };
export const catches = [
  { letter: "B", word: "bear", picture: "🐻", color: "#2f7be8" },
  { letter: "M", word: "moon", picture: "🌙", color: "#6b2fb8" },
  { letter: "C", word: "cat", picture: "🐱", color: "#d8303b" },
  { letter: "F", word: "fish", picture: "🐟", color: "#12827e" },
  { letter: "D", word: "dog", picture: "🐶", color: "#c04f08" },
  { letter: "T", word: "tiger", picture: "🐯", color: "#227f37" },
  { letter: "P", word: "panda", picture: "🐼", color: "#c22a6b" },
  { letter: "H", word: "house", picture: "🏠", color: "#1c57b5" },
];
export const END = PAUSE + toss.start + catches.length * toss.every;
export const totalFrames = END + 112;

export const texts = {
  hook: "Can your kid\n*feed Munchy?*",
  hookLine: "3 questions. Point to the answer!",
  think: "Point to it!",
  pause: "*Pause* to catch\na secret letter!",
  pauseLines: ["Then find something", "that starts with it"],
  caught: "YOU CAUGHT",
  find: "Find something that starts with",
  end: "My tummy is full!",
};

/** Fin et signature, selon l'endroit où la vidéo est publiée. */
export const outros = {
  instagram: {
    play: "Play the free game",
    link: "Link in bio · @1pauseclub",
    handle: "@1pauseclub",
  },
  // Pas de bio ni de lien cliquable sous un Short
  youtube: {
    play: "Let's play again!",
    link: "More games on the channel",
    handle: "1pauseclub",
  },
};
export type Platform = keyof typeof outros;

/** Image de départ de chaque phrase de voice.json. */
export const voiceCues: Record<string, number> = {
  hook: 5,
  ...Object.fromEntries(
    questions.flatMap(({ id, voice }, i) => {
      const start = HOOK + i * beats.length;
      return [
        [`ask-${id}`, start + beats.ask],
        [`yes-${id}`, start + voice],
      ];
    }),
  ),
  pause: PAUSE + 6,
  find: PAUSE + 116,
  end: END + 8,
};
