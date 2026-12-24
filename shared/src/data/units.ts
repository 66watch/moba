import { HEROES } from "./heroes";
import type { HeroId } from "../types";

export interface CombatStats {
  maxHp: number; damage: number; armor: number;
  attackRange: number; cooldown: number; moveSpeed: number;
}

export const UNITS = {
  melee: { maxHp: 320, damage: 22, armor: 1, attackRange: 40, cooldown: 1, moveSpeed: 180 },
  ranged: { maxHp: 220, damage: 30, armor: 0, attackRange: 320, cooldown: 1.2, moveSpeed: 180 },
  tower: { maxHp: 0, damage: 110, armor: 10, attackRange: 480, cooldown: 1, moveSpeed: 0 },
  crystal: { maxHp: 0, damage: 0, armor: 10, attackRange: 0, cooldown: 1, moveSpeed: 0 },
} satisfies Record<string, CombatStats>;

export const WAVE = { first: 5, every: 30, melee: 3, ranged: 1 }; // секунды и штуки
export const AGGRO_RADIUS = 450;

/** Боевые статы любого юнита по его kind и типу */
export function statsOf(kind: string, type: string): CombatStats {
  if (kind === "hero") return { ...HEROES[type as HeroId], cooldown: 1 };
  return UNITS[(kind === "creep" ? type : kind) as keyof typeof UNITS];
}