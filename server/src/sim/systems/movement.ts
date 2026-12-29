/**
 * Назначение: Система движения + расталкивание юнитов.
 * Экспорты: movementSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { HEROES, UNIT_RADIUS, separate, stepMovement, type HeroId } from "@moba/shared";
import type { World } from "../World";

export function movementSystem(world: World, dt: number) {
  for (const [id, target] of world.moveTargets) {
    const unit = world.state.units.get(id);
    if (unit?.stun) continue;
    if (!unit) continue;
    const speed = HEROES[unit.heroId as HeroId].moveSpeed + (unit.bonusMoveSpeed ?? 0);
    const next = stepMovement(unit, target, speed, dt, world.obstacles);
    unit.x = next.x;
    unit.y = next.y;
    if (next.arrived) world.moveTargets.delete(id);
  }

  const list: { x: number; y: number; radius?: number }[] = [];
  for (const u of world.state.units.values()) {
    if (u.kind === "hero" || u.kind === "creep") {
      list.push({ x: u.x, y: u.y, radius: UNIT_RADIUS });
    }
  }
  separate(list.filter((u) => !("recall" in u && u.recall)), 40); // телепортирующихся не толкаем // меньше дальности ближнего боя

  let idx = 0;
  for (const u of world.state.units.values()) {
    if (u.kind === "hero" || u.kind === "creep") {
      u.x = list[idx].x;
      u.y = list[idx].y;
      idx++;
    }
  }
}