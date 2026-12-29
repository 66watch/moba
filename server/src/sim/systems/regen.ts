import { HEROES, ITEMS, SPAWNS, regen, type HeroId, type Team } from "@moba/shared";
import type { World } from "../World";

export function regenSystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    if (unit.kind !== "hero" || unit.hp <= 0) continue;
    const s = HEROES[unit.heroId as HeroId];
    unit.hp = regen(unit.hp, unit.maxHp, s.hpRegen, dt);
    unit.mana = regen(unit.mana, unit.maxMana, s.manaRegen, dt);
    for (const itemId of unit.inventory.split(",")) {
      const item = ITEMS.find((i) => i.id === itemId);
      if (item?.hpRegen) unit.hp = regen(unit.hp, unit.maxHp, item.hpRegen, dt);
      if (item?.manaRegen) unit.mana = regen(unit.mana, unit.maxMana, item.manaRegen, dt);
    }
    // вражеский фонтан жжёт чужаков
    const foe = SPAWNS[(1 - unit.team) as Team];
    if (unit.hp > 0 && Math.hypot(unit.x - foe.x, unit.y - foe.y) < 550) {
      unit.hp = Math.max(1, unit.hp - unit.maxHp * 0.2 * dt);
    }
    const base = SPAWNS[unit.team as Team];
    if (Math.hypot(unit.x - base.x, unit.y - base.y) < 600) {
      unit.hp = regen(unit.hp, unit.maxHp, unit.maxHp / 10, dt);
      unit.mana = regen(unit.mana, unit.maxMana, unit.maxMana / 10, dt);
    }
  }
}