/**
 * Compose la bande-son originale du Reel de 15 s et l'écrit dans
 * public/audio/soundtrack.wav.
 *
 * Les coupes viennent de src/config.ts : la musique suit donc le montage.
 * Lancer avec `npm run soundtrack` (Node 22.18 ou plus récent).
 */
import { durations, texts } from "../src/config.ts";
import { createTrack, every } from "./synth.mts";

const BEAT = 0.5; // 120 BPM : une image sur quinze à 30 i/s

const cut1 = durations.hook;
const cut2 = cut1 + durations.problem;
const cut3 = cut2 + durations.solution;
const cut4 = cut3 + durations.benefits;

const {
  kick,
  clap,
  hat,
  tick,
  blip,
  whoosh,
  impact,
  bass,
  chord,
  pluck,
  write,
} = createTrack(cut4 + durations.cta);

// 1. Accroche : un tic-tac et un battement de cœur
every(0, cut1, BEAT / 2).forEach((t, i) => tick(t, i % 2 === 0));
impact(0, 0.55);
every(0, cut1, BEAT * 2).forEach((t) => {
  kick(t, 0.6);
  kick(t + 0.17, 0.35);
});
chord(0, [45, 52, 57], cut1, 0.045, 300);
whoosh(cut1 + 0.12, 0.7);

// 2. Problème : la pression monte, une notification par étiquette
every(cut1, cut2 - BEAT, BEAT).forEach((t) => kick(t, 0.7));
every(cut1, cut2 - BEAT, BEAT / 2).forEach((t, i) => {
  hat(t + BEAT / 4, 0.07 + i * 0.006);
  bass(t, i % 4 === 3 ? 34 : 33, BEAT / 2, 0.26);
});
texts.problem.notifications
  .slice(0, 8)
  .forEach((_, i) =>
    blip(
      cut1 + (8 + i * 6) / 30,
      [81, 84, 80, 86, 83, 87, 82, 88][i],
      i % 2 ? 0.5 : -0.5,
    ),
  );
chord(cut1, [57, 60, 64], (cut2 - cut1) / 2, 0.04, 700);
chord(
  cut1 + (cut2 - cut1) / 2,
  [57, 60, 63],
  (cut2 - cut1) / 2 - 0.3,
  0.05,
  1300,
);
whoosh(cut2 - 0.02, 1.5, 0.42);

// 3 et 4. Solution puis bénéfices : tout s'ouvre
const progression = [
  { root: 41, notes: [57, 60, 64, 67] },
  { root: 36, notes: [55, 60, 64, 71] },
  { root: 43, notes: [55, 59, 62, 69] },
  { root: 45, notes: [57, 60, 64, 67] },
];
every(cut2, cut4, BEAT * 2).forEach((bar, b) => {
  const { root, notes } = progression[b % progression.length];
  const full = bar >= cut3 - 0.01;
  chord(bar, notes, BEAT * 1.4, 0.052, full ? 3600 : 2600);
  chord(bar + BEAT * 1.5, notes, BEAT * 0.5, 0.04, full ? 3200 : 2200);
  [0, 0.75, 1.5].forEach((d) => bass(bar + d * BEAT, root, BEAT * 0.7, 0.34));
  kick(bar);
  kick(bar + BEAT);
  clap(bar + BEAT);
  every(bar, bar + BEAT * 2, BEAT / 2).forEach((t) => hat(t + BEAT / 4, 0.1));
  every(bar, bar + BEAT * 2, BEAT / 2).forEach((t, i) =>
    pluck(
      t,
      notes[(i * 2 + b) % 4] + (full ? 24 : 12),
      full ? 0.1 : 0.075,
      i % 2 ? 0.4 : -0.4,
    ),
  );
});
impact(cut2, 0.6);
[0, 1, 2].forEach((i) => {
  const at = cut3 + (i * durations.benefits) / 4;
  impact(at, 0.4);
  whoosh(at + 0.03, 0.55, 0.24);
});
whoosh(cut4, 0.8, 0.32);

// 5. Appel à l'action : accord final qui résonne
kick(cut4);
impact(cut4, 0.6);
clap(cut4 + 0.4, 0.2);
bass(cut4, 36, durations.cta * 0.9, 0.4);
chord(cut4, [55, 60, 64, 67, 74], durations.cta * 0.95, 0.062, 3000);
[72, 76, 79, 84].forEach((n, i) =>
  pluck(cut4 + 0.4 + i * 0.125, n, 0.13, i % 2 ? 0.4 : -0.4),
);

write("soundtrack.wav");
