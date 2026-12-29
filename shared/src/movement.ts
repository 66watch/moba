/**
 * Назначение: Шаг движения и расталкивание юнитов.
 * Экспорты: UNIT_RADIUS, stepMovement, separate.
 * Зависимости: ./data/map.
 */

import { MAP, type Circle, type Point } from "./data/map";

export const UNIT_RADIUS = 30;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const pushOut = (p: Point, o: Circle): Point => {
  const min = o.radius + UNIT_RADIUS;
  if (Math.abs(p.x - o.x) >= min || Math.abs(p.y - o.y) >= min) return p;
  const dx = p.x - o.x, dy = p.y - o.y;
  const d = Math.hypot(dx, dy);
  if (d >= min) return p;
  if (d === 0) return { x: o.x, y: o.y + min };
  return { x: o.x + (dx / d) * min, y: o.y + (dy / d) * min };
};

export function stepMovement(
  pos: Point, target: Point, speed: number, dt: number, obstacles: readonly Circle[],
): Point & { arrived: boolean } {
  let goal: Point = {
    x: clamp(target.x, UNIT_RADIUS, MAP.width - UNIT_RADIUS),
    y: clamp(target.y, UNIT_RADIUS, MAP.height - UNIT_RADIUS),
  };
  for (const o of obstacles) goal = pushOut(goal, o);

  const dx = goal.x - pos.x, dy = goal.y - pos.y;
  const dist = Math.hypot(dx, dy);
  const step = speed * dt;
  if (dist <= step) return { ...goal, arrived: true };

  let next: Point = { x: pos.x + (dx / dist) * step, y: pos.y + (dy / dist) * step };
  for (const o of obstacles) {
    const out = pushOut(next, o);
    if (out === next) continue;
    const nx = out.x - o.x, ny = out.y - o.y, len = Math.hypot(nx, ny);
    const tx = -ny / len, ty = nx / len;
    const sign = tx * dx + ty * dy < 0 ? -1 : 1;
    next = pushOut({ x: pos.x + tx * sign * step, y: pos.y + ty * sign * step }, o);
  }
  // скольжение не должно давать скорость выше обычной
  const moved = Math.hypot(next.x - pos.x, next.y - pos.y);
  if (moved > step) {
    next = { x: pos.x + ((next.x - pos.x) / moved) * step, y: pos.y + ((next.y - pos.y) / moved) * step };
  }
  return { ...next, arrived: false };
}

/** Расталкивает юнитов, чтобы не слипались. */
export function separate(
  units: { x: number; y: number; radius?: number }[],
  minDist = 70,
) {
  for (let i = 0; i < units.length; i++) {
    for (let j = i + 1; j < units.length; j++) {
      const a = units[i];
      const b = units[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const need = minDist + (a.radius ?? 0) + (b.radius ?? 0) * 0.2;
      if (d < need && d > 0.01) {
        const push = (need - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      } else if (d <= 0.01) {
        a.x -= 10;
        b.x += 10;
      }
    }
  }
}