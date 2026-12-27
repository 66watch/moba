/**
 * Назначение: Боевые статы юнитов (крипы, башни, кристалл, казармы).
 * Экспорты: CombatStats, UNITS, WAVE, AGGRO_RADIUS, statsOf.
 * Зависимости: ./heroes, ../types.
 */

import { HEROES } from "./heroes";
import type { HeroId } from "../types";

export interface CombatStats {
  maxHp: number; damage: number; armor: number;
  attackRange: number; cooldown: number; moveSpeed: number;
}

export const UNITS = {
  melee: { maxHp: 320, damage: 22, armor: 1, attackRange: 40, cooldown: 1, moveSpeed: 180 },
  ranged: { maxHp: 220, damage: 30, armor: 0, attackRange: 320, cooldown: 1.2, moveSpeed: 180 },
  tower: { maxHp: 0, damage: 90, armor: 25, attackRange: 620, cooldown: 1, moveSpeed: 0 },
  crystal: { maxHp: 0, damage: 80, armor: 25, attackRange: 520, cooldown: 1, moveSpeed: 0 },
  barracks: { maxHp: 0, damage: 0, armor: 20, attackRange: 0, cooldown: 1, moveSpeed: 0 },
} satisfies Record<string, CombatStats>;

export const WAVE = { first: 5, every: 30, melee: 3, ranged: 1 };
export const AGGRO_RADIUS = 450;

export function statsOf(kind: string, type: string): CombatStats {
  if (kind === "hero") {
    const h = HEROES[type as HeroId] ?? HEROES.warrior;
    return { ...h, cooldown: 1 };
  }
  if (kind === "creep") {
    return UNITS[(type as "melee" | "ranged")] ?? UNITS.melee;
  }
  return UNITS[(kind as keyof typeof UNITS)] ?? UNITS.barracks;
}