/**
 * Назначение: Общий код применения ввода (сервер + client prediction).
 * Экспорты: MoveCommand, applyMoveInput.
 * Зависимости: ./data/map, ./data/heroes, ./movement, ./types.
 */

import type { Circle, Point } from "./data/map";
import { HEROES } from "./data/heroes";
import { stepMovement } from "./movement";
import type { HeroId } from "./types";

export interface MoveCommand extends Point {
  active: boolean;
  attackId?: string;
  cast?: number; // 0 Q, 1 W, 2 E, -1/undefined нет
  castX?: number;
  castY?: number;
}

/** Применяет кадр ввода к герою. Один код на сервере и в prediction. */
export function applyMoveInput(
  unit: Point, heroId: string, cmd: MoveCommand, dt: number, obstacles: readonly Circle[], bonusSpeed = 0,
) {
  if (!cmd.active || !Number.isFinite(cmd.x) || !Number.isFinite(cmd.y)) return;
  const speed = HEROES[heroId as HeroId].moveSpeed + bonusSpeed;
  const next = stepMovement(unit, cmd, speed, dt, obstacles);
  unit.x = next.x;
  unit.y = next.y;
}