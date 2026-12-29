/**
 * Назначение: Система смерти и респавна героев (по уровню + штраф байбека).
 * Экспорты: respawnSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { BUYBACK_PENALTY_SEC, SPAWNS, respawnTimeForLevel, type Team, type Unit } from "@moba/shared";
import type { World } from "../World";

export const respawnSystem = {
  die(world: World, id: string, unit: Unit) {
    // на базу переносим сразу: мёртвый скрыт, и клиент не увидит «перелёт»
    Object.assign(unit, SPAWNS[unit.team as Team]);
    unit.targetId = "";
    unit.deaths += 1;
    world.moveTargets.delete(id);

    // Время респавна по уровню + штраф от прошлого байбека
    const base = respawnTimeForLevel(unit.level);
    const total = base + (unit.buybackPenalty ?? 0);
    unit.buybackPenalty = 0; // штраф сгорает после применения
    unit.respawnIn = total;

    world.respawns.set(id, world.time + total);
  },

  update(world: World) {
    for (const [id, at] of world.respawns) {
      const unit = world.state.units.get(id)!;
      unit.respawnIn = Math.max(0, Math.ceil(at - world.time));
      if (world.time < at) continue;
      unit.hp = unit.maxHp;
      unit.mana = unit.maxMana;
      world.respawns.delete(id);
    }
  },
};