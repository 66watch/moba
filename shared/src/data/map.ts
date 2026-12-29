/**
 * Назначение: Карта Dota/LoL (4000x4000): базы в углах, 3 линии, река, кристалл,
 *              T1 (внешняя) и T2 (внутренняя, защищена T1), T4 у базы, казармы.
 *              Башни разнесены так, чтобы вражеские T1 не доставали друг друга.
 * Экспорты: Point, Circle, StructureKind, LaneName, StructureSpec, MAP, SPAWNS, heroSpawn,
 *           STRUCTURES, lanePath, aliveObstacles.
 * Зависимости: ../types.
 */

import { Team } from "../types";

export interface Point { x: number; y: number }
export interface Circle extends Point { radius: number }
export type StructureKind = "tower" | "crystal" | "barracks";
export type LaneName = "top" | "mid" | "bot";

export interface StructureSpec extends Circle {
  id: string;
  kind: StructureKind;
  team: Team;
  maxHp: number;
  guard?: string;
  lane?: LaneName;
  tier?: number;
}

export const MAP = {
  width: 9000,
  height: 9000,
  riverWidth: 520,
  riverAngle: -Math.PI / 4,
};

export const SPAWNS: Record<Team, Point> = {
  [Team.Blue]: { x: 350, y: 8650 },
  [Team.Red]: { x: 8650, y: 350 },
};

const BASES: Record<Team, Point> = {
  [Team.Blue]: { x: 700, y: 8300 },
  [Team.Red]: { x: 8300, y: 700 },
};

export function heroSpawn(team: Team, index: number): Point {
  const base = SPAWNS[team];
  const dirX = team === Team.Blue ? 1 : -1;
  const dirY = team === Team.Blue ? -1 : 1;
  const col = index % 2;
  const row = Math.floor(index / 2);
  return {
    x: base.x + dirX * (col * 90),
    y: base.y + dirY * (row * 90),
  };
}

export function lanePath(team: Team, lane: LaneName): Point[] {
  const blue = team === Team.Blue;
  if (lane === "top") {
    return blue
      ? [{ x: 700, y: 8300 }, { x: 700, y: 700 }, { x: 8300, y: 700 }]
      : [{ x: 8300, y: 700 }, { x: 700, y: 700 }, { x: 700, y: 8300 }];
  }
  if (lane === "bot") {
    return blue
      ? [{ x: 700, y: 8300 }, { x: 8300, y: 8300 }, { x: 8300, y: 700 }]
      : [{ x: 8300, y: 700 }, { x: 8300, y: 8300 }, { x: 700, y: 8300 }];
  }
  return blue
    ? [{ x: 700, y: 8300 }, { x: 8300, y: 700 }]
    : [{ x: 8300, y: 700 }, { x: 700, y: 8300 }];
}

function pointOnPath(path: Point[], f: number): Point {
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const l = Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
    lens.push(l);
    total += l;
  }
  let d = total * f;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const t = d / lens[i];
      return {
        x: path[i].x + (path[i + 1].x - path[i].x) * t,
        y: path[i].y + (path[i + 1].y - path[i].y) * t,
      };
    }
    d -= lens[i];
  }
  return path[path.length - 1];
}

const side = (team: Team): StructureSpec[] => {
  const out: StructureSpec[] = [];
  const base = BASES[team];

  out.push({
    id: `crystal_${team}`,
    kind: "crystal",
    team,
    x: base.x,
    y: base.y,
    radius: 110,
    maxHp: 12000,
  });

  const dirX = team === Team.Blue ? 1 : -1;
  const dirY = team === Team.Blue ? -1 : 1;
  out.push({
    id: `tower_t4_a_${team}`, kind: "tower", team, tier: 4,
    x: base.x + dirX * 280, y: base.y, radius: 70, maxHp: 6000,
  });
  out.push({
    id: `tower_t4_b_${team}`, kind: "tower", team, tier: 4,
    x: base.x, y: base.y + dirY * 280, radius: 70, maxHp: 6000,
  });

  for (const lane of ["top", "mid", "bot"] as const) {
    const path = lanePath(team, lane);
    // T2 ближе к базе (0.14), T1 дальше (0.30) — вражеские T1 не достают друг друга
    const t2 = pointOnPath(path, 0.22);
    const t1 = pointOnPath(path, 0.34);

    out.push({
      id: `tower_t1_${lane}_${team}`, kind: "tower", team, lane, tier: 1,
      x: t1.x, y: t1.y, radius: 70, maxHp: 4000,
    });
    out.push({
      id: `tower_t2_${lane}_${team}`, kind: "tower", team, lane, tier: 2,
      x: t2.x, y: t2.y, radius: 70, maxHp: 5000,
      guard: `tower_t1_${lane}_${team}`,
    });

    out.push({
      id: `tower_t3_${lane}_${team}`, kind: "tower", team, lane, tier: 3,
      ...pointOnPath(path, 0.12), radius: 70, maxHp: 6000,
      guard: `tower_t2_${lane}_${team}`,
    });

    const br = pointOnPath(path, 0.07);
    const next = pointOnPath(path, 0.10);
    const dx = next.x - br.x, dy = next.y - br.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    out.push({
      id: `barracks_melee_${lane}_${team}`, kind: "barracks", team, lane,
      x: br.x + nx * 90, y: br.y + ny * 90, radius: 50, maxHp: 4000,
      guard: `tower_t3_${lane}_${team}`,
    });
    out.push({
      id: `barracks_ranged_${lane}_${team}`, kind: "barracks", team, lane,
      x: br.x - nx * 90, y: br.y - ny * 90, radius: 50, maxHp: 4000,
      guard: `tower_t3_${lane}_${team}`,
    });
  }

  return out;
};

export const STRUCTURES: StructureSpec[] = [...side(Team.Blue), ...side(Team.Red)];

export const aliveObstacles = (units: { has(id: string): boolean }): Circle[] =>
  [...STRUCTURES.filter((s) => units.has(s.id)), ...TREES];

const VISION = 1200;

/** Туман войны: видит ли команда с этими наблюдателями цель. */
export function canSee(target: Point, watchers: (Point & { hp: number })[]): boolean {
  return watchers.some((w) => w.hp > 0 && Math.hypot(w.x - target.x, w.y - target.y) < VISION) &&
    !hiddenInBush(target, watchers);
}

/** Руны на реке. */
export const RUNE_SPOTS: Point[] = [{ x: 3750, y: 3750 }, { x: 5250, y: 5250 }];

/** Логова боссов на реке. */
export const BOSS_PITS: Point[] = [{ x: 2900, y: 2900 }, { x: 6100, y: 6100 }];

/** Кусты: прячут героя от врагов. Вторая половина зеркальна первой. */
export const BUSHES: Circle[] = [
  [1050, 3600], [1050, 5600], [2100, 6100], [3100, 6700], [3600, 8000], [5600, 8000],
  [3000, 5200], [3900, 4400], [2000, 4300], [2500, 2350],
].flatMap(([x, y]) => [{ x, y, radius: 190 }, { x: 9000 - x, y: 9000 - y, radius: 190 }]);

/** Виден ли юнит с позиции команды, у которой есть перечисленные наблюдатели. */
export function hiddenInBush(target: Point, watchers: Iterable<Point & { hp: number }>): boolean {
  const bush = BUSHES.find((b) => Math.hypot(target.x - b.x, target.y - b.y) < b.radius);
  if (!bush) return false;
  for (const w of watchers) {
    if (w.hp <= 0) continue;
    if (Math.hypot(w.x - target.x, w.y - target.y) < 200) return false;
    if (Math.hypot(w.x - bush.x, w.y - bush.y) < bush.radius) return false;
  }
  return true;
}

/** Лесные лагеря (вторая половина зеркальна первой). */
export const CAMPS: Point[] = [[1800, 4500], [2200, 5700], [3300, 6900], [4800, 7100], [4200, 6200], [1500, 2700]]
  .flatMap(([x, y]) => [{ x, y }, { x: 9000 - x, y: 9000 - y }]);

/** Расстояние от точки до ближайшей линии. */
function laneDistance(x: number, y: number) {
  let best = Infinity;
  for (const lane of ["top", "mid", "bot"] as const) {
    const p = lanePath(Team.Blue, lane);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], dx = p[i].x - a.x, dy = p[i].y - a.y;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
    }
  }
  return best;
}

export const TREES: (Circle & { size: number })[] = [];
export const ROCKS: [number, number, number][] = [];

// лес с фиксированным зерном: одинаков на сервере и клиентах
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let x = 120; x < MAP.width; x += 210) {
  for (let y = 120; y < MAP.height; y += 210) {
    const px = x + rnd() * 100 - 50, py = y + rnd() * 100 - 50, size = 0.7 + rnd() * 0.6;
    const busy = laneDistance(px, py) < 320 ||
      [...BUSHES, ...BOSS_PITS, ...CAMPS].some((c) => Math.hypot(px - c.x, py - c.y) < 420) ||
      Object.values(SPAWNS).some((c) => Math.hypot(px - c.x, py - c.y) < 1300);
    if (busy) continue;
    if (Math.abs(px - py) / Math.SQRT2 < MAP.riverWidth / 2 + 60) {
      if (rnd() < 0.15) ROCKS.push([px, py, size * 0.6]);
    } else if (rnd() < 0.55) TREES.push({ x: px, y: py, size, radius: 25 });
  }
}
