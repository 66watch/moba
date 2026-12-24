/**
 * Назначение: Система смерти и респавна героев.
 * Экспорты: respawnSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { RESPAWN_SEC, SPAWNS, type Team, type Unit } from "@moba/shared";
import type { World } from "../World";

export const respawnSystem = {
  die(world: World, id: string, unit: Unit) {
    // на базу переносим сразу: мёртвый скрыт, и клиент не увидит «перелёт»
    Object.assign(unit, SPAWNS[unit.team as Team]);
    unit.targetId = "";
    unit.respawnIn = RESPAWN_SEC;
    world.moveTargets.delete(id);
    world.respawns.set(id, world.time + RESPAWN_SEC);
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