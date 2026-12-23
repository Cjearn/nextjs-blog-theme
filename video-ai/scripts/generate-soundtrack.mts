/**
 * Compose la bande-son originale, entièrement synthétisée (aucun sample), et
 * l'écrit dans public/audio/soundtrack.wav.
 *
 * Les coupes viennent de src/config.ts : la musique suit donc le montage.
 * Lancer avec `npm run soundtrack` (Node 22.18 ou plus récent).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { durations, texts } from "../src/config.ts";

const RATE = 48000;
const BEAT = 0.5; // 120 BPM : une image sur quinze à 30 i/s

const cut1 = durations.hook;
const cut2 = cut1 + durations.problem;
const cut3 = cut2 + durations.solution;
const cut4 = cut3 + durations.benefits;
const total = cut4 + durations.cta;
const size = Math.round(total * RATE);

const makeBus = () => [new Float64Array(size), new Float64Array(size)];
const dry = makeBus(); // percussions
const music = makeBus(); // harmonie, compressée par la grosse caisse
const send = makeBus(); // envoi vers la réverbération

let seed = 7;
const noise = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};
const midi = (note: number) => 440 * 2 ** ((note - 69) / 12);

type Voice = (t: number) => number;
const play = (
  bus: Float64Array[],
  start: number,
  length: number,
  gain: number,
  voice: Voice,
  { pan = 0, wet = 0 } = {},
) => {
  const first = Math.round(start * RATE);
  const left = gain * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  const right = gain * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  const count = Math.round(length * RATE);
  for (let i = 0; i < count; i++) {
    const at = first + i;
    if (at < 0 || at >= size) continue;
    // Fondu de fin de 4 ms contre les clics
    const s = voice(i / RATE) * Math.min(1, (count - i) / (0.004 * RATE));
    bus[0][at] += s * left;
    bus[1][at] += s * right;
    send[0][at] += s * left * wet;
    send[1][at] += s * right * wet;
  }
};

/** Filtre à variable d'état : rend le passe-bas, passe-bande ou passe-haut. */
const filter = (mode: "low" | "band" | "high", q = 0.7) => {
  let low = 0;
  let band = 0;
  return (input: number, cutoff: number) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, 7500)) / RATE);
    low += f * band;
    const high = input - low - band / q;
    band += f * high;
    return mode === "low" ? low : mode === "band" ? band : high;
  };
};

const kicks: number[] = [];
const kick = (at: number, gain = 0.85) => {
  kicks.push(at);
  play(dry, at, 0.34, gain, (t) => {
    const phase = 2 * Math.PI * (48 * t + (95 / 32) * (1 - Math.exp(-32 * t)));
    return (
      Math.sin(phase) * Math.exp(-t * 9) + noise() * 0.18 * Math.exp(-t * 320)
    );
  });
};
const clap = (at: number, gain = 0.3) => {
  const f = filter("band", 1.4);
  play(
    dry,
    at,
    0.22,
    gain,
    (t) => {
      const burst =
        t < 0.024 ? 1 - ((t * 1000) % 8) / 9 : Math.exp(-(t - 0.024) * 24);
      return f(noise(), 1700) * burst * 1.6;
    },
    { wet: 0.35 },
  );
};
const hat = (at: number, gain = 0.09, pan = 0.25) => {
  const f = filter("high");
  play(dry, at, 0.06, gain, (t) => f(noise(), 7000) * Math.exp(-t * 75), {
    pan,
  });
};
const tick = (at: number, high: boolean) =>
  play(
    dry,
    at,
    0.05,
    0.34,
    (t) =>
      (Math.sin(2 * Math.PI * (high ? 2400 : 1750) * t) + noise() * 0.4) *
      Math.exp(-t * 130),
    { pan: high ? 0.3 : -0.3, wet: 0.45 },
  );
const blip = (at: number, note: number, pan: number) =>
  [0, 0.07].forEach((d, i) =>
    play(
      dry,
      at + d,
      0.16,
      0.13,
      (t) => Math.sin(2 * Math.PI * midi(note + i * 5) * t) * Math.exp(-t * 24),
      { pan, wet: 0.4 },
    ),
  );
const whoosh = (peak: number, length: number, gain = 0.3) => {
  const f = filter("band", 1.1);
  const start = peak - length * 0.72;
  play(
    dry,
    start,
    length,
    gain,
    (t) => {
      const x = t / length;
      const env = x < 0.72 ? (x / 0.72) ** 2.4 : ((1 - x) / 0.28) ** 1.6;
      return f(noise(), 350 + 4200 * env) * env;
    },
    { wet: 0.3 },
  );
};
const impact = (at: number, gain = 0.5) =>
  play(
    dry,
    at,
    0.9,
    gain,
    (t) =>
      Math.sin(2 * Math.PI * (38 * t + 2.4 * (1 - Math.exp(-14 * t)))) *
      Math.exp(-t * 4.2),
    { wet: 0.12 },
  );
const saw = (phase: number) => 2 * (phase - Math.floor(phase + 0.5));
const bass = (at: number, note: number, length: number, gain = 0.3) => {
  const f = filter("low", 1);
  const hz = midi(note);
  play(music, at, length, gain, (t) => {
    const env = Math.min(1, t / 0.006) * Math.exp(-t * 2.6);
    return (
      f(
        saw(hz * t) * 0.6 + Math.sin(2 * Math.PI * hz * t),
        180 + 700 * Math.exp(-t * 12),
      ) * env
    );
  });
};
const chord = (
  at: number,
  notes: number[],
  length: number,
  gain: number,
  bright = 2200,
) =>
  notes.forEach((note, i) =>
    [-1, 1].forEach((side) => {
      const f = filter("low", 0.8);
      const hz = midi(note) * (1 + side * 0.0028);
      play(
        music,
        at,
        length,
        gain,
        (t) => {
          const env =
            Math.min(1, t / 0.012) *
            Math.exp((-t * 1.5) / length) *
            Math.min(1, (length - t) / 0.08);
          return (
            f(saw(hz * t + i * 0.23), 420 + bright * Math.exp(-t * 3.2)) * env
          );
        },
        { pan: side * 0.65, wet: 0.35 },
      );
    }),
  );
const pluck = (at: number, note: number, gain: number, pan: number) => {
  const hz = midi(note);
  play(
    music,
    at,
    0.4,
    gain,
    (t) =>
      (Math.sin(2 * Math.PI * hz * t) +
        0.35 * Math.sin(4 * Math.PI * hz * t) * Math.exp(-t * 18)) *
      Math.exp(-t * 10),
    { pan, wet: 0.5 },
  );
};
/** Temps réguliers entre deux instants. */
const every = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.max(0, Math.round((to - from) / step)) },
    (_, i) => from + i * step,
  );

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

// Réverbération de Schroeder, simple et courte
const wet = send.map((input, channel) => {
  const out = new Float64Array(size);
  [1557, 1617, 1491, 1422].forEach((base) => {
    const delay = base + channel * 23;
    const line = new Float64Array(delay);
    let damp = 0;
    for (let i = 0; i < size; i++) {
      const y = line[i % delay];
      damp = y * 0.7 + damp * 0.3;
      line[i % delay] = input[i] + damp * 0.8;
      out[i] += y * 0.25;
    }
  });
  [225, 556].forEach((delay) => {
    const line = new Float64Array(delay);
    for (let i = 0; i < size; i++) {
      const y = line[i % delay];
      const x = out[i];
      out[i] = y - 0.5 * x;
      line[i % delay] = x + y * 0.5;
    }
  });
  return out;
});

// L'harmonie s'efface à chaque grosse caisse
const duck = new Float64Array(size).fill(1);
kicks.forEach((at) => {
  const first = Math.round(at * RATE);
  for (let i = 0; i < 0.24 * RATE && first + i < size; i++) {
    duck[first + i] = Math.min(
      duck[first + i],
      0.4 + 0.6 * (i / (0.24 * RATE)),
    );
  }
});

const DRIVE = 1.25;
const mixed = [0, 1].map((c) =>
  Float64Array.from({ length: size }, (_, i) => {
    const fade = Math.min(1, (size - i) / (0.35 * RATE));
    const sum = dry[c][i] + music[c][i] * duck[i] + wet[c][i] * 0.5;
    return Math.tanh(sum * DRIVE) * fade;
  }),
);
let peak = 0;
mixed.forEach((c) => c.forEach((s) => (peak = Math.max(peak, Math.abs(s)))));
const gain = 0.6 / peak; // environ -14 LUFS, le niveau visé par les réseaux

const wav = Buffer.alloc(44 + size * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + size * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(size * 4, 40);
for (let i = 0; i < size; i++) {
  wav.writeInt16LE(Math.round(mixed[0][i] * gain * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(mixed[1][i] * gain * 32767), 46 + i * 4);
}
const file = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/audio/soundtrack.wav",
);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, wav);
console.log(`Bande-son de ${total} s écrite dans public/audio/soundtrack.wav`);
