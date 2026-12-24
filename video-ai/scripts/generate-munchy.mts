/** Bande-son et voix du Reel « Feed Munchy » : `npm run munchy:soundtrack`. */
import {
  END,
  HOOK,
  PAUSE,
  beats,
  catches,
  questions,
  toss,
  totalFrames,
  voiceCues,
} from "../src/episodes/feed-munchy/config.ts";
import { createTrack, every } from "./synth.mts";

const total = totalFrames / 30;
const beat = 0.5; // 120 BPM, soit 15 images
const { kick, clap, hat, tick, whoosh, impact, bass, chord, pluck, write } =
  createTrack(total);

const bars = [
  { root: 36, notes: [60, 64, 67, 72] },
  { root: 41, notes: [60, 65, 69, 72] },
  { root: 45, notes: [60, 64, 69, 72] },
  { root: 43, notes: [59, 62, 67, 71] },
];
every(0, total - 0.6, beat * 4).forEach((start, bar) => {
  const { root, notes } = bars[bar % 4];
  [0, 2].forEach((b) => kick(start + b * beat, 0.6));
  [1, 3].forEach((b) => clap(start + b * beat, 0.16));
  [0, 1.5, 2, 3].forEach((b) => bass(start + b * beat, root, beat * 0.8, 0.26));
  [0.5, 1.5, 2.5, 3.5].forEach((b) => {
    hat(start + b * beat, 0.05);
    chord(start + b * beat, notes, 0.2, 0.03, 1500);
  });
  [0, 2, 1, 3, 2, 1].forEach((n, i) =>
    pluck(start + i * beat * 0.5, notes[n] + 12, 0.07, i % 2 ? 0.4 : -0.4),
  );
});

const crunch = (at: number, bites: number) =>
  every(at, at + bites * 0.2, 0.2).forEach((t) => {
    tick(t, false);
    impact(t, 0.16);
  });
const win = (at: number) =>
  [72, 76, 79, 84].forEach((note, i) =>
    pluck(at + i * 0.08, note, 0.22, i % 2 ? 0.4 : -0.4),
  );

questions.forEach(({ id, fly }, i) => {
  const at = (frame: number) => (HOOK + i * beats.length + frame) / 30;
  [12, 17, 22].forEach((frame, k) => pluck(at(frame), 76 + k * 3, 0.16, 0));
  // Tic-tac du compte à rebours, plus serré à la dernière seconde
  every(at(beats.count), at(beats.answer) - 1, 0.5).forEach((t, k) =>
    tick(t, k % 2 === 0),
  );
  every(at(beats.answer) - 1, at(beats.answer), 0.25).forEach((t, k) =>
    tick(t, k % 2 === 0),
  );
  win(at(beats.answer));
  whoosh(at(fly + 12), 0.4, 0.2);
  crunch(at(fly + 14 + (id === "count" ? 8 : 0)), 3);
});
catches.forEach((_, i) => {
  const hit = (PAUSE + toss.start + i * toss.every + toss.hit) / 30;
  whoosh(hit, 0.4, 0.2);
  crunch(hit, 1);
  pluck(hit, 79 + (i % 3) * 2, 0.2, 0);
});
win(END / 30);
win(END / 30 + 0.4);

write(
  "feed-munchy.wav",
  0.9,
  Object.entries(voiceCues).map(([id, frame]) => ({
    file: `feed-munchy-voice/${id}.wav`,
    at: frame / 30,
  })),
);
