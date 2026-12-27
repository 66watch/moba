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
  width: 4000,
  height: 4000,
  riverWidth: 320,
  riverAngle: -Math.PI / 4,
};

export const SPAWNS: Record<Team, Point> = {
  [Team.Blue]: { x: 260, y: 3740 },
  [Team.Red]: { x: 3740, y: 260 },
};

const BASES: Record<Team, Point> = {
  [Team.Blue]: { x: 520, y: 3480 },
  [Team.Red]: { x: 3480, y: 520 },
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
      ? [{ x: 520, y: 3480 }, { x: 520, y: 520 }, { x: 3480, y: 520 }]
      : [{ x: 3480, y: 520 }, { x: 520, y: 520 }, { x: 520, y: 3480 }];
  }
  if (lane === "bot") {
    return blue
      ? [{ x: 520, y: 3480 }, { x: 3480, y: 3480 }, { x: 3480, y: 520 }]
      : [{ x: 3480, y: 520 }, { x: 3480, y: 3480 }, { x: 520, y: 3480 }];
  }
  return blue
    ? [{ x: 520, y: 3480 }, { x: 3480, y: 520 }]
    : [{ x: 3480, y: 520 }, { x: 520, y: 3480 }];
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
    maxHp: 6000,
  });

  const dirX = team === Team.Blue ? 1 : -1;
  const dirY = team === Team.Blue ? -1 : 1;
  out.push({
    id: `tower_t4_a_${team}`, kind: "tower", team, tier: 4,
    x: base.x + dirX * 280, y: base.y, radius: 70, maxHp: 2500,
  });
  out.push({
    id: `tower_t4_b_${team}`, kind: "tower", team, tier: 4,
    x: base.x, y: base.y + dirY * 280, radius: 70, maxHp: 2500,
  });

  for (const lane of ["top", "mid", "bot"] as const) {
    const path = lanePath(team, lane);
    // T2 ближе к базе (0.14), T1 дальше (0.30) — вражеские T1 не достают друг друга
    const t2 = pointOnPath(path, 0.14);
    const t1 = pointOnPath(path, 0.30);

    out.push({
      id: `tower_t1_${lane}_${team}`, kind: "tower", team, lane, tier: 1,
      x: t1.x, y: t1.y, radius: 70, maxHp: 1600,
    });
    out.push({
      id: `tower_t2_${lane}_${team}`, kind: "tower", team, lane, tier: 2,
      x: t2.x, y: t2.y, radius: 70, maxHp: 2000,
      guard: `tower_t1_${lane}_${team}`,
    });

    const br = pointOnPath(path, 0.07);
    const next = pointOnPath(path, 0.10);
    const dx = next.x - br.x, dy = next.y - br.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    out.push({
      id: `barracks_melee_${lane}_${team}`, kind: "barracks", team, lane,
      x: br.x + nx * 90, y: br.y + ny * 90, radius: 50, maxHp: 1400,
      guard: `tower_t2_${lane}_${team}`,
    });
    out.push({
      id: `barracks_ranged_${lane}_${team}`, kind: "barracks", team, lane,
      x: br.x - nx * 90, y: br.y - ny * 90, radius: 50, maxHp: 1400,
      guard: `tower_t2_${lane}_${team}`,
    });
  }

  return out;
};

export const STRUCTURES: StructureSpec[] = [...side(Team.Blue), ...side(Team.Red)];

export const aliveObstacles = (units: { has(id: string): boolean }) =>
  STRUCTURES.filter((s) => units.has(s.id));