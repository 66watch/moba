import type { HeroId, HeroStats } from "../types";

export const HEROES: Record<HeroId, HeroStats> = {
  // melee: крепкий, мало маны
  warrior: { maxHp: 700, maxMana: 250, hpRegen: 3, manaRegen: 1.5,
    damage: 60, armor: 5, attackRange: 60, moveSpeed: 300 },
  // ranged: хрупкий, много маны
  mage: { maxHp: 480, maxMana: 500, hpRegen: 1.5, manaRegen: 4,
    damage: 45, armor: 2, attackRange: 450, moveSpeed: 290 },
};