/**
 * Dessins du jeu games/feed-munchy, en texte SVG : un changement de dessin est
 * à reporter dans les deux fichiers.
 */
export type Mood = "ask" | "sad" | "open" | "chew" | "glad";
export const INK = "#3a1238";
const COLOURS: Record<string, [string, string]> = {
  red: ["#e8343f", "#b81f30"],
  blue: ["#2f7be8", "#1c57b5"],
  yellow: ["#ffd02e", "#dfa20c"],
  green: ["#35ad4f", "#227f37"],
  purple: ["#8b46d6", "#642ba6"],
  orange: ["#ff8a1f", "#d9660a"],
};
const SHAPES: Record<string, string> = {
  star: "M50 6 L62 36 L95 38 L69 59 L78 92 L50 73 L22 92 L31 59 L5 38 L38 36 Z",
  heart:
    "M50 90 C8 60 4 36 12 22 C22 6 42 10 50 27 C58 10 78 6 88 22 C96 36 92 60 50 90 Z",
  circle: "M50 8 A42 42 0 1 1 49.9 8 Z",
  square: "M14 14 H86 V86 H14 Z",
  triangle: "M50 10 L93 86 H7 Z",
};
const path = (d: string, f: string, more = "") =>
  `<path d="${d}" fill="${f}" ${more}/>`;
const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (x: number, y: number, rx: number, ry: number, f: string) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const box = (s: string, v = "0 0 100 100") =>
  `<svg width="100%" height="100%" viewBox="${v}" style="display:block;overflow:visible">${s}</svg>`;
const fur = (rx: number, ry: number, n: number, cy = 0) => {
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [Math.cos(a) * rx, cy + Math.sin(a) * ry].map((v) => v.toFixed(1));
  });
  const r = (((Math.PI * (rx + ry)) / n) * 0.62).toFixed(1);
  return (
    `M${p[0]} ` +
    [...p.slice(1), p[0]].map((q) => `A${r} ${r} 0 0 1 ${q}`).join(" ") +
    "Z"
  );
};
export const cookie = box(
  oval(50, 54, 45, 43, "#a8632a") +
    oval(50, 49, 45, 43, "#dd9d4f") +
    path("M12 34 A45 43 0 0 1 66 9 A50 46 0 0 0 12 34 Z", "#f2c07c") +
    [
      [33, 34],
      [62, 30],
      [74, 55],
      [46, 57],
      [28, 66],
      [60, 76],
    ]
      .map(
        ([x, y]) =>
          oval(x, y + 1.5, 7.5, 6.5, "#5b2d14") +
          oval(x - 2, y - 1, 3, 2, "#8d5230"),
      )
      .join(""),
);
export const letterCookie = (l: string) =>
  box(
    oval(50, 54, 45, 43, "#a8632a") +
      oval(50, 49, 45, 43, "#dd9d4f") +
      oval(50, 48, 36, 34, "#fff6e8") +
      `<text x="50" y="68" text-anchor="middle" font-family="Baloo Local" font-weight="800" font-size="58" fill="${INK}">${l}</text>`,
  );
export const shapeCookie = (c: string, s: string) =>
  box(
    path(
      SHAPES[s],
      COLOURS[c][1],
      `stroke="${COLOURS[c][1]}" stroke-width="9" stroke-linejoin="round" transform="translate(0 4)"`,
    ) +
      path(
        SHAPES[s],
        COLOURS[c][0],
        `stroke="${COLOURS[c][0]}" stroke-width="9" stroke-linejoin="round"`,
      ) +
      path(
        SHAPES[s],
        "none",
        'stroke="#fff" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round" transform="translate(12 12.5) scale(.76)"',
      ),
  );

const HATS = [
  path("M-62 0 L0 -130 L62 0 C30 14 -30 14 -62 0 Z", "#e8343f") +
    path("M12 -104 L62 0 C46 7 30 9 14 10 Z", "#b81f30") +
    line("M-40 -40 L30 -66 M-54 -8 L48 -36", "#ffd23f", 11) +
    `<circle cy="-132" r="19" fill="#fff"/>`,
  path("M-80 0 L-92 -84 L-42 -44 L0 -104 L42 -44 L92 -84 L80 0 Z", "#ffd23f") +
    path("M0 0 V-104 L42 -44 L92 -84 L80 0 Z", "#eeb01c") +
    oval(0, -22, 12, 12, "#e8343f") +
    oval(-46, -20, 9, 9, "#2f7be8") +
    oval(46, -20, 9, 9, "#2f7be8"),
  path(
    "M-64 4 V-52 C-116 -60 -96 -132 -46 -114 C-28 -152 28 -152 46 -114 C96 -132 116 -60 64 -52 V4 Z",
    "#fff",
  ) +
    path(
      "M30 4 V-60 C60 -70 70 -100 50 -114 C96 -132 116 -60 64 -52 V4 Z",
      "#dfe6f2",
    ) +
    line("M-60 -16 H60", "#dfe6f2", 7),
  [0, 60, 120, 180, 240, 300]
    .map(
      (a) =>
        `<g transform="translate(0 -46) rotate(${a})">${oval(0, -34, 21, 27, a % 120 ? "#ff8a1f" : "#ffa64d")}</g>`,
    )
    .join("") + oval(0, -46, 21, 21, "#ffd23f"),
  path(
    "M-8 -28 C-40 -78 -104 -72 -98 -26 C-104 22 -40 26 -8 -20 Z M8 -28 C40 -78 104 -72 98 -26 C104 22 40 26 8 -20 Z",
    "#8b46d6",
  ) + oval(0, -25, 21, 21, "#b07be8"),
  path("M-112 6 C-60 -18 60 -18 112 6 C60 28 -60 28 -112 6 Z", "#1c57b5") +
    path("M-60 -4 L14 -150 L60 -4 C30 8 -30 8 -60 -4 Z", "#2f7be8") +
    path(
      "M-6 -84 L2 -62 L24 -62 L7 -48 L13 -26 L-6 -39 L-25 -26 L-19 -48 L-36 -62 L-14 -62 Z",
      "#ffd23f",
    ),
];

/** `tilt` et `lift` : danse ; `chew` : ouverture de la bouche, de 0 à 1. */
export const monster = (
  mood: Mood,
  { hat = -1, tilt = 0, lift = 0, squash = 0, chew = 1 } = {},
) => {
  const a = fur(178, 196, 26, 40),
    glad = mood === "glad",
    open = mood === "open" || mood === "chew";
  const eye = (x: number, y: number, r: number) =>
    glad
      ? line(
          `M${x - r * 0.7} ${y + 6} C${x - r * 0.4} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 0.8} ${x + r * 0.7} ${y + 6}`,
          INK,
          13,
        )
      : oval(x, y, r, r * 1.06, "#fff") +
        oval(
          x + (mood === "sad" ? -8 : 4),
          y + r * 0.24,
          r * 0.5,
          r * 0.56,
          INK,
        ) +
        oval(x - 4, y, r * 0.16, r * 0.16, "#fff");
  const mouth =
    mood === "sad"
      ? line("M-44 72 C-24 54 -10 82 8 68 C24 56 36 70 46 64", INK, 12)
      : `<g transform="translate(0 ${70 * (1 - chew)}) scale(1 ${chew})">` +
        path(
          open
            ? "M-96 22 C-60 6 60 6 96 22 C112 96 62 146 0 146 C-62 146 -112 96 -96 22 Z"
            : "M-88 34 C-46 56 46 56 88 34 C88 98 48 126 0 126 C-48 126 -88 98 -88 34 Z",
          "#6b1139",
        ) +
        path(
          open
            ? "M-56 124 C-30 88 30 88 56 124 C24 152 -24 152 -56 124 Z"
            : "M-48 110 C-26 82 26 82 48 110 C22 132 -22 132 -48 110 Z",
          "#ff6f91",
        ) +
        path(
          open
            ? "M-66 13 L-52 44 L-34 10 Z M34 10 L52 44 L66 13 Z"
            : "M-62 44 L-46 74 L-28 50 Z M28 50 L46 74 L62 44 Z",
          "#fff",
        ) +
        "</g>";
  return box(
    `<g transform="translate(0 ${240 - lift}) rotate(${tilt}) scale(${1 + squash} ${1 - squash}) translate(0 -240)">
    ${path("M-120 -110 C-172 -140 -176 -196 -150 -226 C-138 -186 -104 -170 -78 -154 Z", "#ffd23f")}${path("M120 -110 C172 -140 176 -196 150 -226 C138 -186 104 -170 78 -154 Z", "#eeb01c")}
    ${line(glad || open ? "M-160 60 C-220 40 -232 -20 -222 -58" : "M-160 70 C-214 90 -226 140 -200 176", "#16a39e", 46)}${line(glad || open ? "M160 60 C220 40 232 -20 222 -58" : "M160 70 C214 90 226 140 200 176", "#0f8583", 46)}
    <clipPath id="munchy-body"><path d="${a}"/></clipPath>${path(a, "#0f8583")}<g clip-path="url(#munchy-body)">${path(a, "#1fbdb6", 'transform="translate(-22 -16)"')}</g>
    ${oval(0, 196, 112, 84, "#9be8df")}${line("M-128 -30 l-12 14 M-134 10 l-14 10 M126 0 l12 12 M122 40 l14 8", "#0f8583", 8)}
    ${eye(-54, -62, 48)}${eye(56, -56, 40)}${oval(-122, 40, 22, 14, "#ff8fab")}${oval(122, 40, 22, 14, "#ff8fab")}${mouth}
    ${hat >= 0 ? `<g transform="translate(0 -142) scale(1.05)">${HATS[hat % HATS.length]}</g>` : ""}</g>`,
    "-260 -300 520 540",
  );
};
