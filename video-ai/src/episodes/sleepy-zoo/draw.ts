/**
 * Dessins des animaux, en texte SVG. Repris du jeu games/wake-up-zoo : un
 * changement de dessin est à reporter dans les deux fichiers.
 * Repère : centre du visage en (0, 0), visage d'environ 224 × 198.
 */
export type AnimalName =
  | "lion"
  | "elephant"
  | "monkey"
  | "panda"
  | "frog"
  | "rabbit"
  | "unicorn";
export type Mood = "asleep" | "peek" | "awake";
type Coat = {
  bg: [string, string];
  ink: string;
  fur: string;
  dark: string;
  belly: string;
};

export const INK = "#2b1650";
export const ZOO: Record<AnimalName, Coat> = {
  lion: {
    bg: ["#ff8a3d", "#ff9f5c"],
    ink: "#2b1650",
    fur: "#ffc65c",
    dark: "#f0a63a",
    belly: "#ffe9b8",
  },
  elephant: {
    bg: ["#ff6f9c", "#ff8bb0"],
    ink: "#2b1650",
    fur: "#a9bbec",
    dark: "#8c9fd8",
    belly: "#cfdaf8",
  },
  monkey: {
    bg: ["#ffd23f", "#ffdf70"],
    ink: "#2b1650",
    fur: "#96593a",
    dark: "#7b452b",
    belly: "#f3c79b",
  },
  panda: {
    bg: ["#35b56a", "#50c580"],
    ink: "#ffffff",
    fur: "#ffffff",
    dark: "#dcdcee",
    belly: "#ffffff",
  },
  frog: {
    bg: ["#2f9be8", "#51aff0"],
    ink: "#ffffff",
    fur: "#7ed348",
    dark: "#5eb531",
    belly: "#dcf5a6",
  },
  rabbit: {
    bg: ["#e8473f", "#f0645c"],
    ink: "#ffffff",
    fur: "#f7e6de",
    dark: "#e3c8bd",
    belly: "#ffffff",
  },
  unicorn: {
    bg: ["#8a4be0", "#9d66ea"],
    ink: "#ffffff",
    fur: "#fdf4ff",
    dark: "#e2cdf5",
    belly: "#ffffff",
  },
};

let uid = 0;
let scope = "";
const ell = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  f: string,
  more = "",
) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${more}/>`;
export const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Une forme et son ombre, en bas à droite
const form = (d: string, f: string, shade: string) => {
  const id = `${scope}-${++uid}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#${id})"><path d="${d}" fill="${f}" transform="translate(-16 -13)"/></g>`;
};
const HEAD =
  "M-112 0 C-112 -66 -66 -100 0 -100 C66 -100 112 -66 112 0 C112 64 66 98 0 98 C-66 98 -112 64 -112 0 Z";

const eyes = (mood: Mood, x = 44, y = -10) =>
  [-1, 1]
    .map((s) => {
      const cx = s * x;
      return mood === "awake" || (mood === "peek" && s === 1)
        ? ell(cx, y, 19, 23, INK) +
            `<circle cx="${cx - 6}" cy="${y - 8}" r="7.5" fill="#fff"/><circle cx="${cx + 6}" cy="${y + 9}" r="3.5" fill="#fff"/>`
        : line(
            `M${cx - 20} ${y} C${cx - 10} ${y + 15} ${cx + 10} ${y + 15} ${cx + 20} ${y}`,
            INK,
            8,
          );
    })
    .join("");
const mouth = (mood: Mood, y = 44, w = 30) =>
  mood === "awake"
    ? `<path d="M${-w} ${y} C${-w * 0.4} ${y + 9} ${w * 0.4} ${y + 9} ${w} ${y} C${w} ${y + 34} ${w * 0.5} ${y + 44} 0 ${y + 44} C${-w * 0.5} ${y + 44} ${-w} ${y + 34} ${-w} ${y} Z" fill="#8c1d3f"/>` +
      ell(0, y + 34, w * 0.55, 9, "#ff7f93")
    : mood === "peek"
      ? line(
          `M${-w * 0.6} ${y + 8} C-6 ${y + 20} 10 ${y + 18} ${w * 0.7} ${y + 2}`,
          INK,
          7,
        )
      : ell(0, y + 14, 9, 8, "#8c1d3f");
const cheeks = (y = 30, x = 74) =>
  ell(-x, y, 17, 11, "#ff6b7f", 'opacity=".45"') +
  ell(x, y, 17, 11, "#ff6b7f", 'opacity=".45"');
const nose = (y = 22, c = INK) =>
  `<path d="M-15 ${y - 8} C-6 ${y - 13} 6 ${y - 13} 15 ${y - 8} C14 ${y + 2} 5 ${y + 9} 0 ${y + 9} C-5 ${y + 9} -14 ${y + 2} -15 ${y - 8} Z" fill="${c}"/>`;

const head = (id: AnimalName, mood: Mood): string => {
  const { fur, dark } = ZOO[id],
    up = mood === "awake";
  const skull = form(HEAD, fur, dark);
  switch (id) {
    case "lion": {
      const mane = (r: number, k: number, c: string) =>
        Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.95).toFixed(1)}" r="${k}" fill="${c}"/>`;
        }).join("");
      return (
        mane(112, 42, "#c94f1e") +
        mane(100, 38, "#e56c2c") +
        `<g transform="scale(.9)">` +
        ell(-84, -78, 28, 28, fur) +
        ell(84, -78, 28, 28, dark) +
        ell(-84, -76, 14, 14, "#e56c2c") +
        ell(84, -76, 14, 14, "#e56c2c") +
        skull +
        ell(-26, 38, 36, 28, "#fff3d2") +
        ell(26, 38, 36, 28, "#fff3d2") +
        eyes(mood) +
        cheeks() +
        nose(18) +
        mouth(mood, 46) +
        `</g>`
      );
    }
    case "elephant":
      return (
        [-1, 1]
          .map(
            (s) =>
              `<g transform="translate(${s * 118} -4) rotate(${s * (up ? -8 : 10)})">` +
              ell(s * 22, 0, 70, 88, s < 0 ? fur : dark) +
              ell(s * 24, 6, 46, 62, "#ff9fb6") +
              "</g>",
          )
          .join("") +
        skull +
        eyes(mood, 50, -18) +
        cheeks(24, 78) +
        (up
          ? mouth(mood, 46, 24) +
            line(
              "M0 18 C-4 66 -52 84 -80 62 C-98 48 -104 30 -108 12",
              dark,
              42,
            ) +
            line("M0 14 C-4 62 -50 79 -79 59 C-96 46 -103 29 -108 12", fur, 34)
          : line("M0 14 C4 60 -4 84 26 88", dark, 42) +
            line("M-2 12 C2 58 -6 80 24 85", fur, 34)) +
        line("M-10 30 H8 M-10 46 H8", dark, 5)
      );
    case "monkey":
      return (
        [-1, 1]
          .map(
            (s) =>
              ell(s * 114, 2, 36, 38, s < 0 ? fur : dark) +
              ell(s * 114, 4, 21, 23, "#f3c79b"),
          )
          .join("") +
        skull +
        line(
          "M-14 -96 C-20 -122 4 -128 6 -112 M4 -96 C10 -118 28 -114 24 -102",
          dark,
          10,
        ) +
        `<path d="M0 -36 C-18 -66 -86 -58 -82 -6 C-80 14 -66 18 -72 40 C-70 78 -34 90 0 90 C34 90 70 78 72 40 C66 18 80 14 82 -6 C86 -58 18 -66 0 -36 Z" fill="#f3c79b"/>` +
        eyes(mood, 42, -10) +
        cheeks(30, 58) +
        line("M-8 24 v1 M8 24 v1", "#7b452b", 9) +
        mouth(mood, 42)
      );
    case "panda":
      return (
        ell(-82, -82, 37, 37, INK) +
        ell(82, -82, 37, 37, INK) +
        skull +
        `<ellipse cx="-48" cy="-8" rx="31" ry="38" fill="${INK}" transform="rotate(24 -48 -8)"/><ellipse cx="48" cy="-8" rx="31" ry="38" fill="${INK}" transform="rotate(-24 48 -8)"/>` +
        [-1, 1]
          .map((s) =>
            up || (mood === "peek" && s === 1)
              ? ell(s * 45, -10, 17, 19, "#fff") +
                ell(s * 43, -8, 10, 13, INK) +
                `<circle cx="${s * 43 - 3}" cy="-13" r="4" fill="#fff"/>`
              : line(
                  `M${s * 46 - 15} -8 C${s * 46 - 6} 3 ${s * 46 + 6} 3 ${s * 46 + 15} -8`,
                  "#fff",
                  6,
                ),
          )
          .join("") +
        cheeks(38, 76) +
        nose(26) +
        mouth(mood, 46, 26)
      );
    case "frog":
      return (
        [-1, 1]
          .map((s) => {
            const open = up || (mood === "peek" && s === 1),
              x = s * 58;
            return (
              ell(x, -82, 42, 40, s < 0 ? fur : dark) +
              (open
                ? ell(x, -84, 29, 29, "#fff") +
                  ell(x, -82, 16, 19, INK) +
                  `<circle cx="${x - 5}" cy="-90" r="6" fill="#fff"/>`
                : line(
                    `M${x - 22} -82 C${x - 10} -68 ${x + 10} -68 ${x + 22} -82`,
                    INK,
                    8,
                  ))
            );
          })
          .join("") +
        form(
          "M-124 8 C-124 -52 -70 -78 0 -78 C70 -78 124 -52 124 8 C124 66 70 94 0 94 C-70 94 -124 66 -124 8 Z",
          fur,
          dark,
        ) +
        line("M-9 -20 v1 M9 -20 v1", dark, 9) +
        cheeks(12, 88) +
        mouth(mood, 18, up ? 66 : 40) +
        ell(-34, -52, 13, 8, dark) +
        ell(8, -62, 9, 6, dark)
      );
    case "rabbit":
      return (
        [-1, 1]
          .map(
            (s) =>
              `<g transform="translate(${s * 44} -78) rotate(${s * (up ? 10 : s > 0 ? 74 : 16)})">` +
              ell(0, -66, 30, 82, s < 0 ? fur : dark) +
              ell(0, -62, 15, 60, "#ffa9b8") +
              "</g>",
          )
          .join("") +
        skull +
        eyes(mood) +
        cheeks() +
        nose(18, "#ff6b8a") +
        mouth(mood, 38, 26) +
        (up
          ? '<path d="M-14 43 H14 V58 C14 64 1 64 0 59 C-1 64 -14 64 -14 58 Z" fill="#fff"/>'
          : "")
      );
    case "unicorn":
      return (
        (
          [
            ["#ff5d8f", -112, -30],
            ["#ffb52e", -124, 18],
            ["#38c6c0", -110, 64],
            ["#ff5d8f", 112, -30],
            ["#ffb52e", 124, 18],
            ["#38c6c0", 110, 64],
          ] as [string, number, number][]
        )
          .map(([c, x, y]) => ell(x, y, 34, 38, c))
          .join("") +
        [-1, 1]
          .map(
            (s) =>
              `<path d="M${s * 92} -58 C${s * 104} -108 ${s * 92} -128 ${s * 84} -134 C${s * 56} -118 ${s * 46} -96 ${s * 46} -80 Z" fill="${s < 0 ? fur : dark}"/>`,
          )
          .join("") +
        `<path d="M-23 -88 L4 -192 L25 -88 Z" fill="#ffd23f"/><path d="M4 -192 L25 -88 H8 Z" fill="#eda51a"/>` +
        line("M-15 -112 L20 -120 M-7 -140 L14 -147", "#fff3b0", 7) +
        skull +
        ell(-40, -88, 34, 25, "#ff5d8f") +
        ell(4, -94, 34, 25, "#ffb52e") +
        ell(46, -86, 32, 24, "#38c6c0") +
        eyes(mood) +
        cheeks() +
        line("M-9 28 v1 M9 28 v1", dark, 9) +
        mouth(mood, 44)
      );
  }
};

const PROP: Record<AnimalName, string> = {
  lion: `<path d="M-52 24 L-62 -40 L-28 -12 L0 -58 L28 -12 L62 -40 L52 24 Z" fill="#ffe14d"/><path d="M0 24 V-58 L28 -12 L62 -40 L52 24 Z" fill="#f2b91f"/><circle cx="0" cy="4" r="10" fill="#e8473f"/>`,
  elephant: ["-40 -30", "0 -64", "42 -34", "4 -4"]
    .map(
      (p, i) =>
        `<path transform="translate(${p}) scale(${i % 2 ? 1 : 0.75})" d="M0 -30 C18 -4 22 6 22 14 A22 22 0 0 1 -22 14 C-22 6 -18 -4 0 -30 Z" fill="#7fe0ff"/>`,
    )
    .join(""),
  monkey: `<path d="M-34 -72 C-60 0 -20 54 54 50 C62 42 58 32 48 30 C8 24 -14 -10 -14 -70 Z" fill="#fff16b"/><path d="M-26 -30 C-22 14 6 44 54 50 C62 42 58 32 48 30 C8 24 -10 0 -14 -40 Z" fill="#f2b91f"/><path d="M-36 -86 H-12 V-66 H-36 Z" fill="#7b452b"/>`,
  panda: `<path d="M-12 -96 H12 V70 H-12 Z" fill="#bff08a"/><path d="M2 -96 H12 V70 H2 Z" fill="#8fce54"/><path d="M-14 -44 H14 M-14 14 H14" stroke="#4d8f2c" stroke-width="7"/><path d="M10 -40 C40 -84 78 -76 84 -72 C70 -40 40 -30 10 -40 Z M-10 16 C-36 -20 -70 -14 -78 -10 C-64 18 -36 26 -10 16 Z" fill="#bff08a"/>`,
  frog:
    `<circle r="24" fill="${INK}"/>` +
    ell(
      -20,
      -24,
      26,
      14,
      "#fff",
      'opacity=".85" transform="rotate(30 -20 -24)"',
    ) +
    ell(
      20,
      -24,
      26,
      14,
      "#fff",
      'opacity=".85" transform="rotate(-30 20 -24)"',
    ) +
    '<circle cx="-8" cy="4" r="5" fill="#fff"/><circle cx="9" cy="4" r="5" fill="#fff"/>',
  rabbit:
    `<path d="M-30 -34 C-34 20 -8 74 0 84 C8 74 34 20 30 -34 C16 -52 -16 -52 -30 -34 Z" fill="#ff9a2e"/><path d="M4 -46 C18 -46 26 -40 30 -34 C34 20 8 74 0 84 C14 40 14 -10 4 -46 Z" fill="#e97a10"/>` +
    line(
      "M0 -46 C-6 -76 -28 -86 -34 -88 M0 -46 C0 -84 6 -96 8 -100 M0 -46 C10 -70 30 -78 38 -80",
      "#7ed348",
      13,
    ),
  unicorn: `<path d="M0 -62 L18 -20 L62 -18 L28 10 L40 54 L0 30 L-40 54 L-28 10 L-62 -18 L-18 -20 Z" fill="#ffe14d" stroke="#ffe14d" stroke-width="10" stroke-linejoin="round"/>`,
};

const whole = (id: AnimalName) => {
  const { fur, dark, belly } = ZOO[id],
    limb = id === "panda" ? INK : fur,
    limb2 = id === "panda" ? INK : dark;
  return (
    ell(0, 372, 170, 20, "#2b165033") +
    ell(-56, 342, 50, 32, limb) +
    ell(56, 342, 50, 32, limb2) +
    `<g>` +
    line("M-80 175 L-186 82", limb, 54) +
    "</g>" +
    `<g transform="translate(202 28) scale(.88)">${PROP[id]}</g>` +
    line("M80 175 L190 92", limb2, 54) +
    form(
      "M-112 220 C-112 130 -70 84 0 84 C70 84 112 130 112 220 C112 310 70 352 0 352 C-70 352 -112 310 -112 220 Z",
      fur,
      dark,
    ) +
    ell(0, 240, 66, 82, belly) +
    head(id, "awake")
  );
};

/** `key` rend uniques les identifiants SVG quand un animal est dessiné deux fois. */
const scoped = (key: string, draw: () => string) => {
  scope = key;
  uid = 0;
  return draw();
};
export const animalHead = (name: AnimalName, mood: Mood, key: string) =>
  scoped(key, () => head(name, mood));
export const animalBody = (name: AnimalName, key: string) =>
  scoped(key, () => whole(name));
