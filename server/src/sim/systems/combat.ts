/**
 * Назначение: Система автоатак (с учётом бонусов предметов).
 * Экспорты: combatSystem.
 * Зависимости: @moba/shared, ../World, ./targeting.
 */

import { ITEMS, SHOT_SPEED, statsOf, type Unit } from "@moba/shared";
import type { World } from "../World";
import { after, hit } from "./delayed";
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
  for (const [id, unit] of world.state.units) {
    const stats = statsOf(unit.kind, unit.heroId);
    const cooldown = Math.max(0, (world.cooldowns.get(id) ?? 0) - dt);
    world.cooldowns.set(id, cooldown);
    if (unit.hp <= 0 || stats.damage === 0 || unit.stun > 0) continue;

    unit.targetId = pickTarget(world, id, unit, stats.attackRange);
    if (!unit.targetId || cooldown > 0) continue;

    const items = (unit.inventory ?? "").split(",").map((i) => ITEMS.find((x) => x.id === i));
    const sum = (key: "lifesteal" | "haste" | "crit") => items.reduce((n, i) => n + (i?.[key] ?? 0), 0);
    const damage = (stats.damage + (unit.bonusDamage ?? 0)) * (Math.random() < sum("crit") ? 2 : 1) * (unit.buff > 0 ? 1.3 : 1) * (1 + 0.08 * unit.dragon) * (unit.t10 === 2 ? 1.2 : 1);
    if (unit.kind === "hero") unit.hp = Math.min(unit.maxHp, unit.hp + damage * sum("lifesteal"));
    // урон приходит с замахом (ближний бой) или когда долетит снаряд
    const targetId = unit.targetId;
    const target = world.state.units.get(targetId)!;
    const team = unit.team;
    const byHero = unit.kind === "hero";
    const delay = stats.attackRange > 200 ? Math.hypot(target.x - unit.x, target.y - unit.y) / SHOT_SPEED : 0.25;
    after(world, delay, () => hit(world, targetId, target, damage, team, byHero));
    unit.attackSeq = (unit.attackSeq + 1) % 256;
    world.cooldowns.set(id, stats.cooldown / (1 + sum("haste")));
  }

}
