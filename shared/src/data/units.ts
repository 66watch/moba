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
  melee: { maxHp: 550, damage: 22, armor: 1, attackRange: 40, cooldown: 1, moveSpeed: 280 },
  ranged: { maxHp: 350, damage: 30, armor: 0, attackRange: 320, cooldown: 1.2, moveSpeed: 280 },
  tower: { maxHp: 0, damage: 160, armor: 25, attackRange: 620, cooldown: 1, moveSpeed: 0 },
  crystal: { maxHp: 0, damage: 140, armor: 25, attackRange: 520, cooldown: 1, moveSpeed: 0 },
  barracks: { maxHp: 0, damage: 0, armor: 20, attackRange: 0, cooldown: 1, moveSpeed: 0 },
  neutral: { maxHp: 700, damage: 40, armor: 4, attackRange: 200, cooldown: 1.3, moveSpeed: 0 },
  wolf: { maxHp: 500, damage: 35, armor: 2, attackRange: 80, cooldown: 1.0, moveSpeed: 0 },
  spider: { maxHp: 420, damage: 45, armor: 1, attackRange: 220, cooldown: 1.1, moveSpeed: 0 },
  golem: { maxHp: 1100, damage: 55, armor: 10, attackRange: 90, cooldown: 1.6, moveSpeed: 0 },
  ogre: { maxHp: 1600, damage: 85, armor: 6, attackRange: 100, cooldown: 1.7, moveSpeed: 0 },
  lich: { maxHp: 5000, damage: 120, armor: 12, attackRange: 320, cooldown: 1.2, moveSpeed: 0 },
  dragon: { maxHp: 6500, damage: 150, armor: 15, attackRange: 300, cooldown: 1.4, moveSpeed: 0 },
  titan: { maxHp: 14000, damage: 220, armor: 18, attackRange: 160, cooldown: 1.6, moveSpeed: 0 },
  giant: { maxHp: 7000, damage: 260, armor: 14, attackRange: 120, cooldown: 1.5, moveSpeed: 220 },
  boss: { maxHp: 5000, damage: 120, armor: 15, attackRange: 260, cooldown: 1.2, moveSpeed: 0 },
} satisfies Record<string, CombatStats>;

export const WAVE = { first: 5, every: 30, melee: 3, ranged: 1 };
export const AGGRO_RADIUS = 450;

export function statsOf(kind: string, type: string): CombatStats {
  // у монстров подвид лежит в heroId
  if ((kind === "neutral" || kind === "boss" || type === "giant") && type in UNITS) return UNITS[type as keyof typeof UNITS];
  if (kind === "hero") {
    const h = HEROES[type as HeroId] ?? HEROES.warrior;
    return { ...h, cooldown: 1 };
  }
  if (kind === "creep") {
    return UNITS[(type as "melee" | "ranged")] ?? UNITS.melee;
  }
  return UNITS[(kind as keyof typeof UNITS)] ?? UNITS.barracks;
}