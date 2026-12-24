import { Team } from "../types";

export interface Point { x: number; y: number }
export interface Circle extends Point { radius: number }
export type StructureKind = "tower" | "crystal";
export interface StructureSpec extends Circle {
  id: string; kind: StructureKind; team: Team; maxHp: number;
  guard?: string; // неуязвим, пока жива эта постройка
}

// Плоскость симуляции (x, y); в Three.js это будут (x, z)
export const MAP = { width: 6000, height: 2000, laneY: 1000, riverX: 3000, riverWidth: 400 };

export const SPAWNS: Record<Team, Point> = {
  [Team.Blue]: { x: 300, y: MAP.laneY },
  [Team.Red]: { x: MAP.width - 300, y: MAP.laneY },
};

// Задаём сторону Blue, Red получается зеркалом
const side = (team: Team): StructureSpec[] => {
  const mx = (x: number) => (team === Team.Blue ? x : MAP.width - x);
  const make = (name: string, kind: StructureKind, x: number, radius: number, maxHp: number, guard?: string) =>
    ({ id: `${name}_${team}`, kind, team, x: mx(x), y: MAP.laneY, radius, maxHp,
       guard: guard && `${guard}_${team}` });
  return [
    make("crystal", "crystal", 600, 120, 4000, "tower_in"),
    make("tower_in", "tower", 1300, 80, 2000, "tower_out"),
    make("tower_out", "tower", 2300, 80, 1600),
  ];
};

export const STRUCTURES: StructureSpec[] = [...side(Team.Blue), ...side(Team.Red)];

/** Разрушенные постройки (удалены из state) не мешают проходу */
export const aliveObstacles = (units: { has(id: string): boolean }) =>
  STRUCTURES.filter((s) => units.has(s.id));