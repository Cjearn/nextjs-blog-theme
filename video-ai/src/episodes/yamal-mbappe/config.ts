/**
 * Jeu de pause « Yamal or Mbappé? » : une lampe se balance et éclaire l'avenir
 * d'un joueur quand elle entre dans les pointillés. Après un changement
 * d'ordre ou de rythme : `npm run future:soundtrack`.
 *
 * Palmarès vérifié en décembre 2026 : Coupe du monde 2018 pour Mbappé, 2026
 * pour Yamal ; ni Ligue des champions ni Ballon d'Or pour aucun des deux.
 */
export type Star = "yamal" | "mbappe";
export type Future = "ballon" | "league" | "euro" | "loser";

export const HALF_SWING = 36;
/** Passage dans les pointillés, à l'aller de chaque demi-balancement. */
export const HITS = [13, 23];
/** Images visibles de part et d'autre du passage (1 = 3 images). */
export const REVEAL = 1;

export const stars: Record<Star, { name: string; worldCup: string }> = {
  yamal: { name: "YAMAL", worldCup: "2026" },
  mbappe: { name: "MBAPPÉ", worldCup: "2018" },
};

export const futures: Record<Future, { word: string; note?: string }> = {
  ballon: {
    word: "BALLON D’OR",
  },
  league: {
    word: "CHAMPIONS LEAGUE",
  },
  // Yamal a déjà gagné l'Euro 2024 : la date évite la confusion
  euro: {
    word: "EURO CHAMPION",
    note: "2028",
  },
  loser: {
    word: "LOSER",
  },
};

/** Un avenir par passage, mot affiché : « FUTURE » + `word`. « Loser » : 2 fois sur 14 pour chacun. */
export const order: Record<Star, Future[]> = {
  yamal: [
    "ballon",
    "league",
    "euro",
    "ballon",
    "league",
    "loser",
    "euro",
    "ballon",
    "league",
    "euro",
    "ballon",
    "league",
    "loser",
    "euro",
  ],
  mbappe: [
    "league",
    "euro",
    "ballon",
    "loser",
    "league",
    "euro",
    "ballon",
    "league",
    "euro",
    "ballon",
    "loser",
    "league",
    "euro",
    "ballon",
  ],
};

export const captions = [
  { title: "YAMAL OR MBAPPÉ?", line: "Pause when the lamp fits" },
  { title: "WHO WINS IT NEXT?", line: "3 secret futures + 1 loser" },
  { title: "MISSED IT?", line: "The lamp has to fit" },
  { title: "WHAT DID YOU GET?", line: "Comment your secret word" },
];
export const handle = "@1pauseclub";

export const totalFrames = order.yamal.length * HALF_SWING;

/** Joueur éclairé au n-ième passage du k-ième demi-balancement. */
export const starAt = (swing: number, hit: number): Star =>
  (swing + hit) % 2 === 0 ? "yamal" : "mbappe";
