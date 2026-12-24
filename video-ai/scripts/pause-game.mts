/**
 * Bande-son commune aux jeux de pause : une cloche à chaque contact, deux
 * temps par demi-balancement (environ 129 BPM pour 28 images).
 */
import { createTrack, every, type VoiceClip } from "./synth.mts";

export const pauseGame = <Name extends string>({
  file,
  order,
  rare,
  halfSwing: HALF_SWING,
  hit: HIT,
  reveal: REVEAL,
  voice = [],
  level = 0.6,
}: {
  file: string;
  order: Name[];
  /** Personnage rare : un carillon plus long l'annonce. */
  rare: Name;
  halfSwing: number;
  hit: number;
  reveal: number;
  voice?: VoiceClip[];
  level?: number;
}) => {
  const swing = HALF_SWING / 30;
  const beat = swing / 2;
  const { kick, clap, hat, whoosh, impact, bass, chord, pluck, write } =
    createTrack((order.length * HALF_SWING) / 30);

  const bars = [
    { root: 33, notes: [57, 60, 64, 69] },
    { root: 41, notes: [57, 60, 65, 69] },
    { root: 36, notes: [55, 60, 64, 67] },
    { root: 43, notes: [55, 59, 62, 67] },
  ];

  order.forEach((player, i) => {
    const start = i * swing;
    const hit = start + (HIT - REVEAL) / 30;
    const { root, notes } = bars[Math.floor(i / 2) % bars.length];
    const energy = Math.floor((i / order.length) * 3); // de plus en plus fourni

    kick(start, 0.75);
    kick(start + beat, 0.75);
    clap(hit, 0.24);
    every(start, start + swing, beat / 2).forEach((t) =>
      hat(t + beat / 4, 0.05 + energy * 0.015),
    );
    [0, 0.75, 1.5].forEach((d) =>
      bass(start + d * beat, root, beat * 0.7, 0.3),
    );
    chord(hit, notes, beat * 0.9, 0.035 + energy * 0.008, 1400 + energy * 500);
    if (energy > 0) {
      every(start, start + swing, beat / 2).forEach((t, k) =>
        pluck(t, notes[(k * 2 + i) % 4] + 12, 0.06, k % 2 ? 0.4 : -0.4),
      );
    }

    // Le ballon arrive, la cloche sonne
    whoosh(hit, 0.42, 0.2);
    impact(hit, 0.3);
    pluck(hit, notes[2] + 24, 0.2, -0.15);
    pluck(hit + 0.07, notes[3] + 24, 0.16, 0.15);
    if (player === rare) {
      [0, 1, 2, 3].forEach((k) =>
        pluck(hit + 0.07 * (k + 2), notes[k] + 24, 0.14, k % 2 ? 0.5 : -0.5),
      );
    }
  });

  write(file, level, voice, 0.01);
};
