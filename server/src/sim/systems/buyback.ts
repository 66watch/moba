/**
 * Назначение: Система байбека (мгновенное возрождение за золото).
 * Экспорты: buybackSystem, tryBuyback.
 * Зависимости: @moba/shared, ../World.
 */

import { BUYBACK_COOLDOWN_SEC, BUYBACK_PENALTY_SEC, buybackCost } from "@moba/shared";
import type { World } from "../World";

/** Тик кулдауна байбека. */
export function buybackSystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    if (unit.kind !== "hero") continue;
    if (unit.buybackCd > 0) unit.buybackCd = Math.max(0, unit.buybackCd - dt);
  }
}

/** Пытается сделать байбек. Возвращает true при успехе. */
export function tryBuyback(world: World, id: string): boolean {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero") return false;
  // Байбек только мёртвому
  if (unit.hp > 0) return false;
  if (unit.buybackCd > 0) return false;

  const cost = buybackCost(unit.netWorth);
  if (unit.gold < cost) return false;

  unit.gold -= cost;
  unit.netWorth = Math.max(0, unit.netWorth - cost);
  unit.buybackCd = BUYBACK_COOLDOWN_SEC;
  unit.buybackPenalty = BUYBACK_PENALTY_SEC;

  // Мгновенное возрождение
  unit.hp = unit.maxHp;
  unit.mana = unit.maxMana;
  unit.respawnIn = 0;
  world.respawns.delete(id);
  return true;
}