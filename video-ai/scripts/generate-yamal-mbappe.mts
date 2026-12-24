/** Bande-son de « Yamal or Mbappé? » : `npm run future:soundtrack`. */
import {
  HALF_SWING,
  HITS,
  REVEAL,
  order,
  starAt,
  totalFrames,
} from "../src/episodes/yamal-mbappe/config.ts";
import { createTrack, every } from "./synth.mts";

const swing = HALF_SWING / 30;
const beat = swing / 2; // 100 BPM
const { kick, clap, hat, whoosh, impact, bass, chord, pluck, write } =
  createTrack(totalFrames / 30);

const bars = [
  { root: 33, notes: [57, 60, 64, 69] },
  { root: 41, notes: [57, 60, 65, 69] },
  { root: 36, notes: [55, 60, 64, 67] },
  { root: 43, notes: [55, 59, 62, 67] },
];

order.yamal.forEach((_, i) => {
  const start = i * swing;
  const { root, notes } = bars[Math.floor(i / 2) % bars.length];
  const energy = Math.min(2, Math.floor(i / 4));

  kick(start, 0.8);
  kick(start + beat * 0.75, 0.55);
  clap(start + beat, 0.24);
  every(start, start + swing, beat / 4).forEach((t, k) =>
    hat(t, k % 2 ? 0.035 : 0.06 + energy * 0.012, k % 4 ? 0.3 : -0.3),
  );
  [0, 0.75, 1.5].forEach((d) => bass(start + d * beat, root, beat * 0.7, 0.32));
  chord(start, notes, swing * 0.9, 0.03 + energy * 0.008, 1300 + energy * 500);

  HITS.forEach((frame, h) => {
    const at = start + (frame - REVEAL) / 30;
    const star = starAt(i, h);
    const pan = star === "yamal" ? -0.45 : 0.45;
    whoosh(at, 0.3, 0.14);
    impact(at, 0.22);
    // Deux notes qui montent pour un trophée, trois qui tombent pour le perdant
    const tune =
      order[star][i] === "loser"
        ? [notes[1] + 12, notes[1] + 11, notes[1] + 8]
        : [notes[2] + 24, notes[3] + 24];
    tune.forEach((note, k) => pluck(at + k * 0.07, note, 0.2, pan));
  });
});

write("yamal-mbappe.wav", 0.62, [], 0.01);
