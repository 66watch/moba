import { HEROES, regen, type HeroId } from "@moba/shared";
import type { World } from "../World";

export function regenSystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    if (unit.kind !== "hero" || unit.hp <= 0) continue;
    const s = HEROES[unit.heroId as HeroId];
    unit.hp = regen(unit.hp, unit.maxHp, s.hpRegen, dt);
    unit.mana = regen(unit.mana, unit.maxMana, s.manaRegen, dt);
  }
}