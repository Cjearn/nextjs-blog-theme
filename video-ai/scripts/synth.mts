/**
 * Petit synthétiseur sans aucun sample, commun aux bandes-son des vidéos.
 * `createTrack(durée)` rend les instruments et `write`, qui mixe et écrit le WAV.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 48000;

/** Temps réguliers entre deux instants. */
export const every = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.max(0, Math.round((to - from) / step)) },
    (_, i) => from + i * step,
  );

/** Phrase de la voix off : fichier WAV mono 48 kHz 16 bits de public/audio/. */
export type VoiceClip = { file: string; at: number; gain?: number };

const readClip = (file: string) => {
  const wav = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../public/audio", file),
  );
  if (wav.readUInt32LE(24) !== RATE || wav.readUInt16LE(22) !== 1) {
    throw new Error(`${file} : il faut un WAV mono à ${RATE} Hz`);
  }
  const start = wav.indexOf("data") + 8;
  return Float64Array.from(
    { length: (wav.length - start) >> 1 },
    (_, i) => wav.readInt16LE(start + i * 2) / 32768,
  );
};

export const createTrack = (total: number) => {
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
      const phase =
        2 * Math.PI * (48 * t + (95 / 32) * (1 - Math.exp(-32 * t)));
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
        (t) =>
          Math.sin(2 * Math.PI * midi(note + i * 5) * t) * Math.exp(-t * 24),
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

  /** Mixe la piste et l'écrit dans public/audio/. */
  const write = (
    name: string,
    level = 0.6,
    voice: VoiceClip[] = [],
    fadeOut = 0.35, // presque nul pour une vidéo qui tourne en boucle
  ) => {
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
        const fade = Math.min(1, (size - i) / (fadeOut * RATE));
        const sum = dry[c][i] + music[c][i] * duck[i] + wet[c][i] * 0.5;
        return Math.tanh(sum * DRIVE) * fade;
      }),
    );
    // La musique s'efface sous la voix, puis revient
    if (voice.length) {
      const speech = new Float64Array(size);
      const active = new Uint8Array(size);
      voice.forEach(({ file, at, gain = 1 }) => {
        const clip = readClip(file);
        const first = Math.round(at * RATE);
        if (first + clip.length > size) {
          throw new Error(`${file} dépasse la fin de la vidéo`);
        }
        clip.forEach((sample, i) => {
          if (active[first + i]) {
            throw new Error(`${file} chevauche la phrase précédente`);
          }
          active[first + i] = 1;
          speech[first + i] = sample * gain;
        });
      });
      let bed = 1;
      for (let i = 0; i < size; i++) {
        // Anticipe de 80 ms pour ne pas masquer le début des mots
        const speaking =
          active[Math.min(size - 1, i + 0.08 * RATE)] || active[i];
        const target = speaking ? 0.3 : 0.75;
        bed += (target - bed) / ((speaking ? 0.03 : 0.16) * RATE);
        mixed.forEach((c) => (c[i] = Math.tanh(c[i] * bed + speech[i] * 1.5)));
      }
    }
    let peak = 0;
    mixed.forEach((c) =>
      c.forEach((s) => (peak = Math.max(peak, Math.abs(s)))),
    );
    const gain = level / peak; // `level` : crête visée, pour approcher -14 LUFS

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
      "../public/audio",
      name,
    );
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, wav);
    console.log(`Bande-son de ${total} s écrite dans public/audio/${name}`);
  };

  return {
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
  };
};
