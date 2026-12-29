/**
 * Назначение: Возврат на базу (клавиша B) и таймер усиления босса.
 * Экспорты: startRecall, recallSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { SPAWNS, STRUCTURES, TP_COOLDOWN, type Point, type Team, type Unit } from "@moba/shared";
import type { World } from "../World";

const CHANNEL_SEC = 6;
const TP_SEC = 4;
const starts = new WeakMap<Unit, { x: number; y: number; to: Point }>();

export function startRecall(unit: Unit, to: Point = SPAWNS[unit.team as Team], sec = CHANNEL_SEC) {
  if (unit.kind !== "hero" || unit.hp <= 0 || unit.recall > 0) return;
  starts.set(unit, { x: unit.x, y: unit.y, to });
  unit.recall = sec;
}

/** Телепорт к своей уцелевшей постройке, ближайшей к указанной точке. */
export function startTeleport(world: World, unit: Unit, near: Point) {
  if (unit.hp <= 0 || unit.stun > 0 || unit.recall > 0 || unit.tpCd > 0) return;
  const dist = (p: Point) => Math.hypot(p.x - near.x, p.y - near.y);
  const [best] = STRUCTURES.filter((s) => s.team === unit.team && s.kind === "tower" && world.state.units.has(s.id))
    .sort((a, b) => dist(a) - dist(b));
  if (!best) return;
  // появляемся рядом с вышкой со стороны своей базы
  const base = SPAWNS[unit.team as Team];
  const d = Math.hypot(base.x - best.x, base.y - best.y) || 1;
  const gap = best.radius + 60;
  unit.tpCd = TP_COOLDOWN;
  startRecall(unit, { x: best.x + ((base.x - best.x) / d) * gap, y: best.y + ((base.y - best.y) / d) * gap }, TP_SEC);
}

export function recallSystem(world: World, dt: number) {
  for (const [id, unit] of world.state.units) {
    if (unit.buff > 0) unit.buff = unit.hp > 0 ? Math.max(0, unit.buff - dt) : 0;
    const from = starts.get(unit);
    if (!from || unit.recall <= 0) continue;
    // прерывается движением и смертью (урон героев обнуляет recall в hit)
    if (unit.hp <= 0 || Math.hypot(unit.x - from.x, unit.y - from.y) > 40) {
      unit.recall = 0;
      continue;
    }
    unit.recall = Math.max(0, unit.recall - dt);
    if (unit.recall === 0) {
      Object.assign(unit, { x: from.to.x, y: from.to.y });
      world.moveTargets.delete(id);
    }
  }
}
