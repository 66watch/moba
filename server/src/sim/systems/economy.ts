/**
 * Назначение: Золото, опыт и уровни героев.
 * Экспорты: economySystem, awardKill.
 * Зависимости: @moba/shared, ../World.
 */

import { PASSIVE_GOLD, goldForKill, xpForKill, xpForLevel, type Unit } from "@moba/shared";
import type { World } from "../World";

/** Начисляет золото и опыт всем вражеским героям за убийство юнита. */
export function awardKill(world: World, killerTeam: number, victimKind: string) {
  const gold = goldForKill(victimKind);
  const xp = xpForKill(victimKind);
  if (gold <= 0 && xp <= 0) return;

  for (const unit of world.state.units.values()) {
    if (unit.kind !== "hero" || unit.team !== killerTeam) continue;
    unit.gold += gold;
    unit.netWorth += gold;
    addXp(unit, xp);
  }
}

/** Добавляет опыт герою и повышает уровень. */
function addXp(unit: Unit, amount: number) {
  if (amount <= 0) return;
  unit.xp += amount;

  while (unit.level < 18) {
    const need = xpForLevel(unit.level);
    if (unit.xp < need) break;
    unit.xp -= need;
    unit.level += 1;

    // Прибавка к статам за уровень
    unit.maxHp += 90;
    unit.hp = Math.min(unit.maxHp, unit.hp + 90);
    unit.maxMana += 30;
    unit.mana = Math.min(unit.maxMana, unit.mana + 30);
  }
}

/** Тик экономики (пока пустой, но оставлен для будущего пассивного золота). */
export function economySystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    if (unit.kind !== "hero") continue;
    unit.gold += PASSIVE_GOLD * dt;
    unit.netWorth += PASSIVE_GOLD * dt;
  }
}