/**
 * Jeu de pause « The Sleepy Squad » : textes, joueurs et ordre des cartes.
 *
 * Le ballon touche la cloche toutes les HALF_SWING images. La carte ne reste
 * que REVEAL images : il faut mettre pause pile au bon moment.
 * Après un changement d'ordre ou de rythme : `npm run squad:soundtrack`.
 */
export const HALF_SWING = 28;
export const HIT = HALF_SWING / 2;
/** Images où la carte est visible, de part et d'autre du contact (1 = 3 images). */
export const REVEAL = 1;

export type PlayerName =
  | "mbappe"
  | "yamal"
  | "haaland"
  | "szoboszlai"
  | "hakimi"
  | "kane"
  | "messi";

export type CardStyle = {
  /** Texte sous le titre. */
  line: string;
  word: string;
  rays: [string, string];
  panel: string;
  accent: string;
  title: string;
};

const night = "#14112B";
const cream = "#FFF3D6";

export const cards: Record<PlayerName, CardStyle> = {
  mbappe: {
    line: "You woke up Mbappé",
    word: "TURBO",
    rays: ["#18A5DE", "#48BDEB"],
    panel: night,
    accent: "#5CCBF5",
    title: night,
  },
  yamal: {
    line: "You woke up Lamine Yamal",
    word: "304",
    rays: ["#FF7A2F", "#FF9450"],
    panel: night,
    accent: "#FFA25E",
    title: night,
  },
  haaland: {
    line: "You woke up Haaland",
    word: "VIKING",
    rays: ["#5B2BD6", "#7446E6"],
    panel: cream,
    accent: "#5B2BD6",
    title: cream,
  },
  szoboszlai: {
    line: "You woke up Szoboszlai",
    word: "ROCKET",
    rays: ["#0B9C7D", "#23B394"],
    panel: cream,
    accent: "#087A62",
    title: cream,
  },
  hakimi: {
    line: "You woke up Hakimi",
    word: "PENGUIN",
    rays: ["#FFC928", "#FFD95E"],
    panel: night,
    accent: "#FFD95E",
    title: night,
  },
  kane: {
    line: "You woke up Harry Kane",
    word: "HURRIKANE",
    rays: ["#FF6FAE", "#FF91C2"],
    panel: night,
    accent: "#FF9CC8",
    title: night,
  },
  messi: {
    line: "You woke up Messi",
    word: "QUÉ MIRÁS, BOBO?",
    rays: ["#1B1230", "#2E1F4D"],
    panel: "#FFD044",
    accent: "#1B1230",
    title: "#FFD044",
  },
};

/** Une carte par contact. Messi n'apparaît que 2 fois sur 20 : « 1 in 10 ». */
export const order: PlayerName[] = [
  "haaland",
  "yamal",
  "mbappe",
  "kane",
  "hakimi",
  "szoboszlai",
  "messi",
  "yamal",
  "kane",
  "haaland",
  "szoboszlai",
  "mbappe",
  "hakimi",
  "yamal",
  "haaland",
  "messi",
  "kane",
  "szoboszlai",
  "mbappe",
  "hakimi",
];

/** Légendes sous le lit, réparties à parts égales sur la durée. */
export const captions = [
  { title: "WAKE THEM ALL UP", line: "Pause when the ball hits the bell" },
  { title: "6 SECRET WORDS", line: "+ 1 ultra rare. Which one will you get?" },
  { title: "STILL SNORING…", line: "Only a perfect pause works" },
  { title: "MESSI IS 1 IN 10", line: "Did you find him?" },
  { title: "WHO DID YOU GET?", line: "Comment your secret word" },
];

export const texts = {
  squad: "THE SLEEPY SQUAD",
  hit: "DING DING!",
  rareHit: "ULTRA RARE!",
  label: "YOUR SECRET WORD",
  rareLabel: "1 IN 10 · YOUR SECRET WORD",
  close: { title: "SO CLOSE!", line: "They opened one eye" },
  handle: "@1pauseclub",
};

export const totalFrames = order.length * HALF_SWING;
