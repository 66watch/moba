/**
 * Назначение: Система движения (с учётом бонуса скорости от предметов).
 * Экспорты: movementSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { HEROES, stepMovement, type HeroId } from "@moba/shared";
import type { World } from "../World";

export function movementSystem(world: World, dt: number) {
  for (const [id, target] of world.moveTargets) {
    const unit = world.state.units.get(id);
    if (!unit) continue;
    const speed = HEROES[unit.heroId as HeroId].moveSpeed + (unit.bonusMoveSpeed ?? 0);
    const next = stepMovement(unit, target, speed, dt, world.obstacles);
    unit.x = next.x;
    unit.y = next.y;
    if (next.arrived) world.moveTargets.delete(id);
  }
}