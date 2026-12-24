/**
 * Назначение: Формулы боя, реген, респавн, золото и опыт.
 * Экспорты: applyArmor, regen, canCast, RESPAWN_SEC, goldForKill, xpForKill, xpForLevel.
 * Зависимости: нет.
 */

/** Урон после брони (убывающая отдача) */
export const applyArmor = (damage: number, armor: number): number =>
  damage * (100 / (100 + armor * 6));

/** Регенерация HP/маны за dt секунд */
export const regen = (value: number, max: number, perSec: number, dt: number): number =>
  Math.min(max, value + perSec * dt);

export const canCast = (mana: number, cost: number): boolean => mana >= cost;

export const RESPAWN_SEC = 8;

/** Сколько золота даёт убийство */
export function goldForKill(kind: string): number {
  if (kind === "hero") return 300;
  if (kind === "creep") return 25;
  if (kind === "tower") return 150;
  if (kind === "crystal") return 500;
  return 0;
}

/** Сколько опыта даёт убийство */
export function xpForKill(kind: string): number {
  if (kind === "hero") return 200;
  if (kind === "creep") return 40;
  if (kind === "tower") return 100;
  return 0;
}

/** Сколько опыта нужно для перехода на следующий уровень */
export function xpForLevel(level: number): number {
  return 100 + level * 50;
}