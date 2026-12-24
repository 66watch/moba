import { STRUCTURES, UNIT_RADIUS, type Unit } from "@moba/shared";
import type { World } from "../World";

const radiusOf = (id: string) => STRUCTURES.find((s) => s.id === id)?.radius ?? UNIT_RADIUS;

/** Расстояние между краями юнитов */
export const gap = (aId: string, a: Unit, bId: string, b: Unit) =>
  Math.hypot(a.x - b.x, a.y - b.y) - radiusOf(aId) - radiusOf(bId);

export function canAttack(world: World, me: Unit, id: string, target: Unit | undefined): target is Unit {
  if (!target || target.team === me.team || target.hp <= 0) return false;
  const guard = STRUCTURES.find((s) => s.id === id)?.guard;
  return !guard || !world.state.units.has(guard);
}

/** Ближайший враг; крипы в приоритете перед героями (важно для башни) */
export function findTarget(world: World, meId: string, me: Unit, range: number): string {
  let best = "", bestScore = Infinity;
  for (const [id, other] of world.state.units) {
    if (!canAttack(world, me, id, other)) continue;
    const d = gap(meId, me, id, other);
    if (d > range) continue;
    const score = d + (other.kind === "hero" ? 10_000 : 0);
    if (score < bestScore) [best, bestScore] = [id, score];
  }
  return best;
}