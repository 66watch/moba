/** Урон после брони (убывающая отдача) */
export const applyArmor = (damage: number, armor: number): number =>
  damage * (100 / (100 + armor * 6));

/** Регенерация HP/маны за dt секунд */
export const regen = (value: number, max: number, perSec: number, dt: number): number =>
  Math.min(max, value + perSec * dt);

export const canCast = (mana: number, cost: number): boolean => mana >= cost;

export const RESPAWN_SEC = 8;