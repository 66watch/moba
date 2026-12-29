/**
 * Назначение: Выбор цели (приоритет башен: крипы, потом герои; агро при атаке героя).
 * Экспорты: gap, canAttack, findTarget.
 * Зависимости: @moba/shared, ../World.
 */

import { STRUCTURES, UNIT_RADIUS, hiddenInBush, type Unit } from "@moba/shared";
import type { World } from "../World";

const radiusOf = (id: string) => STRUCTURES.find((s) => s.id === id)?.radius ?? UNIT_RADIUS;

export const gap = (aId: string, a: Unit, bId: string, b: Unit) =>
  Math.hypot(a.x - b.x, a.y - b.y) - radiusOf(aId) - radiusOf(bId);

export function canAttack(world: World, me: Unit, id: string, target: Unit | undefined): target is Unit {
  if (target?.kind === "rune" || target?.kind === "ward") return false;
  // крипы линии и лесные монстры друг друга не замечают
  const wild = (kind?: string) => kind === "neutral" || kind === "boss";
  if ((me.kind === "creep" && wild(target?.kind)) || (wild(me.kind) && target?.kind === "creep")) return false;
  if (!target || target.team === me.team || target.hp <= 0) return false;
  const guard = STRUCTURES.find((s) => s.id === id)?.guard;
  return !guard || !world.state.units.has(guard);
}

/**
 * Поиск цели:
 * - для башен: сначала крипы, если рядом есть герой, атакующий союзника/башню — он;
 * - для остальных: ближайший враг.
 */
export function findTarget(world: World, meId: string, me: Unit, range: number): string {
  let best = "", bestScore = Infinity;

  for (const [id, other] of world.state.units) {
    if (!canAttack(world, me, id, other)) continue;
    const d = gap(meId, me, id, other);
    if (d > range) continue;
    if (other.kind === "hero" && hiddenInBush(other, [me])) continue;

    let score = d;

    if (me.kind === "tower" || me.kind === "crystal") {
      // приоритет крипов
      if (other.kind === "creep") score -= 10_000;
      // герой, который бьёт нашего союзника/постройку — приоритет
      else if (other.kind === "hero" && other.targetId) {
        const tgt = world.state.units.get(other.targetId);
        if (tgt && tgt.team === me.team) score -= 20_000;
      }
    }

    if (score < bestScore) [best, bestScore] = [id, score];
  }
  return best;
}