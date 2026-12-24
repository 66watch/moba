import type { Circle, Point } from "./data/map";
import { HEROES } from "./data/heroes";
import { stepMovement } from "./movement";
import type { HeroId } from "./types";

export interface MoveCommand extends Point { active: boolean; attackId?: string }

/** Применяет кадр ввода к герою. Один код на сервере и в prediction. */
export function applyMoveInput(
  unit: Point, heroId: string, cmd: MoveCommand, dt: number, obstacles: readonly Circle[],
) {
  if (!cmd.active || !Number.isFinite(cmd.x) || !Number.isFinite(cmd.y)) return;
  const speed = HEROES[heroId as HeroId].moveSpeed;
  const next = stepMovement(unit, cmd, speed, dt, obstacles);
  unit.x = next.x;
  unit.y = next.y;
}