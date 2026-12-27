import type { HeroId, HeroStats } from "../types";

export const HEROES: Record<HeroId, HeroStats> = {
  // melee: крепкий, мало маны
  warrior: { maxHp: 900, maxMana: 250, hpRegen: 3, manaRegen: 1.5,
    damage: 60, armor: 5, attackRange: 60, moveSpeed: 300 },
  // ranged: хрупкий, много маны
  mage: { maxHp: 650, maxMana: 500, hpRegen: 1.5, manaRegen: 4,
    damage: 45, armor: 2, attackRange: 450, moveSpeed: 290 },
  archer: { maxHp: 600, maxMana: 300, hpRegen: 2, manaRegen: 2.5,
    damage: 68, armor: 2, attackRange: 520, moveSpeed: 300 },
  paladin: { maxHp: 1100, maxMana: 300, hpRegen: 5, manaRegen: 2,
    damage: 42, armor: 8, attackRange: 60, moveSpeed: 285 },
  assassin: { maxHp: 620, maxMana: 300, hpRegen: 2, manaRegen: 2,
    damage: 78, armor: 3, attackRange: 60, moveSpeed: 330 },
};