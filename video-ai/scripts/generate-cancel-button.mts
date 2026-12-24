/**
 * Bande-son originale de l'épisode « cancel button », écrite dans
 * public/audio/cancel-button.wav. Coupes et clics viennent de la config.
 *
 * Lancer avec `npm run cancel:soundtrack` (Node 22.18 ou plus récent).
 */
import {
  cues,
  durations,
  voiceCues,
  voiceOver,
} from "../src/episodes/cancel-button/config.ts";
import { createTrack, every } from "./synth.mts";

const BEAT = 0.5; // 120 BPM

const join = durations.hook;
const leave = join + durations.join;
const name = leave + durations.leave;
const trick = name + durations.name;
const redesign = trick + durations.trick;
const cta = redesign + durations.redesign;
const end = cta + durations.cta;
const at = (scene: number, frame: number) => scene + frame / 30;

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
} = createTrack(end);

/** Clic de souris : enfoncement puis relâchement. */
const mouse = (time: number) => {
  tick(time, false);
  tick(time + 0.06, true);
};

/** Boucle rythmique, de plus en plus fournie selon `level` (1 à 3). */
const groove = (
  from: number,
  to: number,
  bars: { root: number; notes: number[] }[],
  level: 1 | 2 | 3,
) =>
  every(from, to, BEAT * 2).forEach((bar, b) => {
    const { root, notes } = bars[Math.floor(b / 2) % bars.length];
    kick(bar, 0.7);
    [0, 0.75, 1.5].forEach((d) => bass(bar + d * BEAT, root, BEAT * 0.7, 0.3));
    every(bar, bar + BEAT * 2, BEAT / 2).forEach((t) =>
      hat(t + BEAT / 4, 0.05 + level * 0.015),
    );
    if (level > 1) {
      kick(bar + BEAT, 0.6);
      clap(bar + BEAT, 0.24);
      chord(bar, notes, BEAT * 1.4, 0.04, 900 * level);
    }
    if (level > 2) {
      every(bar, bar + BEAT * 2, BEAT / 2).forEach((t, i) =>
        pluck(t, notes[(i * 2 + b) % 4] + 12, 0.08, i % 2 ? 0.4 : -0.4),
      );
    }
  });

const uneasy = [
  { root: 33, notes: [57, 60, 64, 67] },
  { root: 32, notes: [56, 59, 64, 68] },
];
const open = [
  { root: 41, notes: [57, 60, 64, 67] },
  { root: 36, notes: [55, 60, 64, 71] },
  { root: 43, notes: [55, 59, 62, 69] },
  { root: 45, notes: [57, 60, 64, 67] },
];

// 1. Hook : les clics montent, puis le montant s'abat
impact(0, 0.45);
chord(0, [45, 52, 57], at(0, cues.hook.money), 0.05, 500);
cues.hook.clicks.forEach((frame, i) => {
  mouse(at(0, frame));
  blip(at(0, frame), 69 + i * 2, i % 2 ? 0.4 : -0.4);
});
whoosh(at(0, cues.hook.money), 0.6, 0.3);
impact(at(0, cues.hook.money), 0.7);
kick(at(0, cues.hook.money));
chord(at(0, cues.hook.money), [45, 52, 57, 64], 1.5, 0.06, 2600);

// 2. Join : léger, et tout s'ouvre au clic
whoosh(join, 0.6, 0.2);
groove(join, leave, open, 1);
mouse(at(join, cues.join.click));
impact(at(join, cues.join.click + 6), 0.45);
[72, 76, 79, 84].forEach((n, i) =>
  pluck(at(join, cues.join.click + 6) + i * 0.09, n, 0.14, i % 2 ? 0.4 : -0.4),
);

// 3. Leave : la tension s'accumule à chaque page
whoosh(leave, 0.6, 0.2);
const summary = at(leave, cues.leave.summary);
groove(leave, leave + 4, uneasy, 1);
groove(leave + 4, leave + 6, uneasy, 2);
cues.leave.pages.forEach((frame, i) => {
  whoosh(at(leave, frame) + 0.15, 0.4, 0.24);
  impact(at(leave, frame) + 0.2, 0.25 + i * 0.05);
});
cues.leave.clicks.forEach((frame) => mouse(at(leave, frame)));
whoosh(summary + 0.1, 1.1, 0.36);
impact(summary + 0.2, 0.65);
groove(leave + 7, name - 1, uneasy, 2);

// 4. Name : presque vide, un cœur qui bat
every(name, trick, BEAT * 2).forEach((bar) => {
  kick(bar, 0.5);
  kick(bar + 0.17, 0.28);
  tick(bar + BEAT, true);
});
chord(name, [45, 52, 57], 2, 0.05, 400);
impact(at(name, cues.name.name), 0.7);
chord(at(name, cues.name.name), [44, 51, 56, 63], 2.2, 0.06, 1500);
chord(name + 4.2, [45, 52, 57, 60], 1.8, 0.05, 700);

// 5. Trick : le son monte avec « loud », puis se tait avec « quiet »
whoosh(trick, 0.6, 0.24);
kick(trick, 0.7);
bass(trick, 33, 0.6, 0.3);
kick(trick + 1, 0.7);
chord(at(trick, cues.trick.loud), [57, 60, 64], 0.45, 0.05, 1200);
cues.trick.beats.forEach((frame, i) => {
  const time = at(trick, frame);
  kick(time, 0.75 + i * 0.1);
  impact(time, 0.4 + i * 0.15);
  clap(time, 0.2 + i * 0.1);
  chord(time, [57, 60, 64, 69].slice(0, 2 + i), 0.45, 0.07 + i * 0.025, 3400);
});
every(at(trick, cues.trick.quiet) + 0.6, redesign - 0.4, 0.5).forEach((t, i) =>
  pluck(t, [81, 84, 80][i % 3], 0.13, i % 2 ? 0.3 : -0.3),
);
mouse(redesign - 4 / 30);

// 6. Redesign : tout s'ouvre
whoosh(redesign + 0.15, 0.7, 0.3);
impact(redesign, 0.5);
groove(redesign, redesign + 1, open, 2);
groove(redesign + 1, redesign + 7, open, 3);
cues.redesign.deletes.forEach((frame, i) => {
  mouse(at(redesign, frame));
  blip(at(redesign, frame), 84 - i * 4, i % 2 ? 0.4 : -0.4);
});
whoosh(at(redesign, cues.redesign.equalize + 14), 0.6, 0.2);
mouse(at(redesign, cues.redesign.click));
[72, 76, 79, 84].forEach((n, i) =>
  pluck(
    at(redesign, cues.redesign.click + 8) + i * 0.09,
    n,
    0.16,
    i % 2 ? 0.4 : -0.4,
  ),
);
chord(
  at(redesign, cues.redesign.click + 8),
  [53, 60, 64, 67],
  1.6,
  0.055,
  2600,
);

// 7. CTA : la boucle finit, l'accord résonne
whoosh(cta + 0.1, 0.7, 0.28);
impact(cta, 0.5);
groove(cta, cta + 3, open, 3);
mouse(at(cta, cues.cta.click));
kick(cta + 3);
impact(cta + 3, 0.45);
bass(cta + 3, 36, 1.8, 0.36);
chord(cta + 3, [55, 60, 64, 67, 74], 1.9, 0.06, 3000);

const scenes = { hook: 0, join, leave, name, trick, redesign, cta };
const voice = Object.entries(voiceCues).flatMap(([scene, lines]) =>
  Object.entries(lines).map(([id, frame]) => ({
    file: `cancel-button-voice/${id}.wav`,
    at: at(scenes[scene as keyof typeof scenes], frame),
    gain: id === "quiet" ? 0.6 : 1,
  })),
);

write("cancel-button.wav", 0.88, voiceOver ? voice : []);
