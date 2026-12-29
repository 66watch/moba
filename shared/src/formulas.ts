/**
 * Назначение: Формулы боя, реген, респавн (по уровню), золото, опыт, байбек.
 * Экспорты: applyArmor, regen, canCast, RESPAWN_SEC, goldForKill, xpForKill, xpForLevel,
 *           respawnTimeForLevel, buybackCost, BUYBACK_PENALTY_SEC, BUYBACK_COOLDOWN_SEC.
 * Зависимости: нет.
 */

/** Урон после брони (убывающая отдача) */
export const applyArmor = (damage: number, armor: number): number =>
  damage * (100 / (100 + armor * 6));

/** Регенерация HP/маны за dt секунд */
export const regen = (value: number, max: number, perSec: number, dt: number): number =>
  Math.min(max, value + perSec * dt);

export const canCast = (mana: number, cost: number): boolean => mana >= cost;

/** Больше не используется для героев (респавн по уровню), оставлен для совместимости. */
export const RESPAWN_SEC = 15;

/** Таблица времени респавна по уровню (как в Dota 2). */

/** Время респавна по уровню героя (9с на 1 ур., 60с на 18). */
export function respawnTimeForLevel(level: number): number {
  const lvl = Math.max(1, Math.min(25, Math.floor(level)));
  return 6 + lvl * 3;
}

/** Штраф к следующему респавну после байбека. */
export const BUYBACK_PENALTY_SEC = 25;

/** Кулдаун байбека. */
export const BUYBACK_COOLDOWN_SEC = 360;

/** Стоимость байбека: floor(200 + NetWorth / 13). */
export function buybackCost(netWorth: number): number {
  return Math.floor(200 + netWorth / 13);
}

/** Сколько золота даёт убийство */
export function goldForKill(kind: string): number {
  if (kind === "hero") return 200;
  if (kind === "creep") return 5;
  if (kind === "neutral") return 10;
  if (kind === "boss") return 300;
  if (kind === "barracks") return 150;
  if (kind === "tower") return 250;
  if (kind === "crystal") return 500;
  return 0;
}

/** Сколько опыта даёт убийство */
export function xpForKill(kind: string): number {
  if (kind === "hero") return 200;
  if (kind === "creep") return 12;
  if (kind === "neutral") return 20;
  if (kind === "boss") return 500;
  if (kind === "tower") return 100;
  return 0;
}

/** Сколько опыта нужно для перехода на следующий уровень */
export function xpForLevel(level: number): number {
  return 180 + level * 80;
}
export const SHOT_SPEED = 1400;
export const AOE_DELAY = 0.6;
type Ranks = { level: number; qLvl: number; wLvl: number; eLvl: number; rLvl: number };
export const RANK_KEYS = ["qLvl", "wLvl", "eLvl", "rLvl"] as const;
export const TP_COOLDOWN = 90;

export const skillPoints = (u: Ranks) => u.level - u.qLvl - u.wLvl - u.eLvl - u.rLvl;

/** Обычные скиллы: до 4 ранга, не выше половины уровня героя. Ульта: на 6, 11 и 16. */
export function canLearn(u: Ranks, slot: number): boolean {
  const key = RANK_KEYS[slot];
  if (!key || skillPoints(u) <= 0) return false;
  const rank = u[key];
  return slot === 3 ? rank < 3 && u.level >= 6 + rank * 5 : rank < 4 && u.level >= rank * 2 + 1;
}

export const START_GOLD = 500;
export const PASSIVE_GOLD = 1; // в секунду
export const BOSS_FIRST_SEC = 240;
export const BOSS_RESPAWN_SEC = 300;
