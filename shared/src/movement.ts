import { MAP, type Circle, type Point } from "./data/map";

export const UNIT_RADIUS = 30;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Выталкивает точку за пределы препятствия */
const pushOut = (p: Point, o: Circle): Point => {
  const min = o.radius + UNIT_RADIUS;
  const dx = p.x - o.x, dy = p.y - o.y;
  const d = Math.hypot(dx, dy);
  if (d >= min) return p;
  if (d === 0) return { x: o.x, y: o.y + min };
  return { x: o.x + (dx / d) * min, y: o.y + (dy / d) * min };
};

/** Один шаг движения. Общий для сервера и client-side prediction. */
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
  return { ...next, arrived: false };
}