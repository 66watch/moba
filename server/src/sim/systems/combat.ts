/**
 * Назначение: Система автоатак (с учётом бонусов предметов).
 * Экспорты: combatSystem.
 * Зависимости: @moba/shared, ../World, ./targeting.
 */

import { applyArmor, statsOf, type Unit } from "@moba/shared";
import type { World } from "../World";
import { canAttack, findTarget, gap } from "./targeting";

function pickTarget(world: World, id: string, unit: Unit, range: number): string {
  const inRange = (targetId: string) => {
    const t = world.state.units.get(targetId);
    return canAttack(world, unit, targetId, t) && gap(id, unit, targetId, t) <= range;
  };
  const intent = world.intents.get(id);
  if (intent?.attackId) return inRange(intent.attackId) ? intent.attackId : "";
  if (intent?.moved) return "";
  return inRange(unit.targetId) ? unit.targetId : findTarget(world, id, unit, range);
}

export function combatSystem(world: World, dt: number) {
  const hits: [targetId: string, damage: number, killerTeam: number][] = [];

  for (const [id, unit] of world.state.units) {
    const stats = statsOf(unit.kind, unit.heroId);
    const cooldown = Math.max(0, (world.cooldowns.get(id) ?? 0) - dt);
    world.cooldowns.set(id, cooldown);
    if (unit.hp <= 0 || stats.damage === 0) continue;

    unit.targetId = pickTarget(world, id, unit, stats.attackRange);
    if (!unit.targetId || cooldown > 0) continue;

    const damage = stats.damage + (unit.bonusDamage ?? 0);
    hits.push([unit.targetId, damage, unit.team]);
    unit.attackSeq = (unit.attackSeq + 1) % 256;
    world.cooldowns.set(id, stats.cooldown);
  }

  for (const [targetId, damage, killerTeam] of hits) {
    const target = world.state.units.get(targetId);
    if (!target || target.hp <= 0) continue;
    const armor = statsOf(target.kind, target.heroId).armor + (target.bonusArmor ?? 0);
    target.hp = Math.max(0, target.hp - applyArmor(damage, armor));
    if (target.hp === 0) world.kill(targetId, target, killerTeam);
  }
}