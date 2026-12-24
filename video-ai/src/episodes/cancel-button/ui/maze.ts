import { random } from "remotion";

/**
 * Labyrinthe circulaire tiré au sort (toujours le même : la graine est fixe),
 * avec son unique chemin de l'entrée jusqu'au centre.
 */
const RINGS = 7;
const SECTORS = 24;
const INNER = 92;
const RING = 50;
export const MAZE_RADIUS = INNER + RINGS * RING;

type Cell = { ring: number; sector: number };
const key = ({ ring, sector }: Cell) => ring * SECTORS + sector;
const wrap = (sector: number) => (sector + SECTORS) % SECTORS;

const neighbours = ({ ring, sector }: Cell): Cell[] =>
  [
    { ring: ring + 1, sector },
    { ring: ring - 1, sector },
    { ring, sector: wrap(sector + 1) },
    { ring, sector: wrap(sector - 1) },
  ].filter((cell) => cell.ring >= 0 && cell.ring < RINGS);

const link = (a: Cell, b: Cell) =>
  [key(a), key(b)].sort((m, n) => m - n).join("-");

const entry: Cell = { ring: RINGS - 1, sector: 6 };
const open = new Set<string>();
const parent = new Map<number, Cell>();

// Parcours en profondeur : chaque cellule est reliée une seule fois
const stack = [entry];
const seen = new Set([key(entry)]);
for (let step = 0; stack.length; step++) {
  const cell = stack[stack.length - 1];
  const choices = neighbours(cell).filter((next) => !seen.has(key(next)));
  if (!choices.length) {
    stack.pop();
    continue;
  }
  const next = choices[Math.floor(random(`maze-${step}`) * choices.length)];
  open.add(link(cell, next));
  parent.set(key(next), cell);
  seen.add(key(next));
  stack.push(next);
}

const polar = (radius: number, sector: number) => {
  const angle = (sector / SECTORS) * Math.PI * 2 - Math.PI / 2;
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
};
const at = ({ x, y }: { x: number; y: number }) =>
  `${x.toFixed(1)} ${y.toFixed(1)}`;

const pathFrom = (cell: Cell): Cell[] => {
  const previous = parent.get(key(cell));
  return previous ? [...pathFrom(previous), cell] : [cell];
};
// Sortie au centre : la cellule intérieure la plus éloignée de l'entrée
const solution = Array.from({ length: SECTORS }, (_, sector) =>
  pathFrom({ ring: 0, sector }),
).reduce((longest, path) => (path.length > longest.length ? path : longest));
const exit = solution[solution.length - 1];

const walls: string[] = [];
for (let sector = 0; sector < SECTORS; sector++) {
  for (let ring = 0; ring <= RINGS; ring++) {
    const isOpen =
      ring === 0
        ? sector === exit.sector
        : ring === RINGS
          ? sector === entry.sector
          : open.has(link({ ring: ring - 1, sector }, { ring, sector }));
    if (!isOpen) {
      const radius = INNER + ring * RING;
      walls.push(
        `M${at(polar(radius, sector))} A${radius} ${radius} 0 0 1 ${at(polar(radius, sector + 1))}`,
      );
    }
    if (
      ring < RINGS &&
      !open.has(link({ ring, sector }, { ring, sector: wrap(sector + 1) }))
    ) {
      walls.push(
        `M${at(polar(INNER + ring * RING, sector + 1))} L${at(polar(INNER + (ring + 1) * RING, sector + 1))}`,
      );
    }
  }
}
export const mazeWalls = walls.join(" ");

/** Points du chemin : un arc est découpé en petits segments. */
export const mazeRoute = [
  polar(MAZE_RADIUS + RING, entry.sector + 0.5),
  ...solution.flatMap((cell, i) => {
    const radius = INNER + (cell.ring + 0.5) * RING;
    const previous = solution[i - 1];
    if (!previous || previous.ring !== cell.ring) {
      return [polar(radius, cell.sector + 0.5)];
    }
    const turn = wrap(previous.sector + 1) === cell.sector ? 1 : -1;
    return [0.25, 0.5, 0.75, 1].map((t) =>
      polar(radius, previous.sector + 0.5 + turn * t),
    );
  }),
  { x: 0, y: 0 },
];

const lengths = mazeRoute.slice(1).map((point, i) => {
  const from = mazeRoute[i];
  return Math.hypot(point.x - from.x, point.y - from.y);
});
const totalLength = lengths.reduce((sum, length) => sum + length, 0);

/** Portion du chemin déjà parcourue, `t` allant de 0 à 1. */
export const routeUntil = (t: number) => {
  let left = totalLength * t;
  const points = [mazeRoute[0]];
  for (let i = 0; i < lengths.length && left > 0; i++) {
    const part = Math.min(1, left / lengths[i]);
    const [from, to] = [mazeRoute[i], mazeRoute[i + 1]];
    points.push({
      x: from.x + (to.x - from.x) * part,
      y: from.y + (to.y - from.y) * part,
    });
    left -= lengths[i];
  }
  return points;
};
