/**
 * Назначение: Отложенные действия (полёт снарядов, замах, задержка AoE) и нанесение урона.
 * Экспорты: schedule, delayedSystem, hit.
 * Зависимости: @moba/shared, ../World.
 */

import { applyArmor, statsOf, type Unit } from "@moba/shared";
import type { World } from "../World";

/** Вызывается каждый тик, пока не вернёт true. */
type Task = (dt: number) => boolean;
const queues = new WeakMap<World, Task[]>();

export function schedule(world: World, task: Task) {
  let list = queues.get(world);
  if (!list) queues.set(world, (list = []));
  list.push(task);
}

export const after = (world: World, sec: number, run: () => void) =>
  schedule(world, (dt) => {
    sec -= dt;
    if (sec > 0) return false;
    run();
    return true;
  });

export function delayedSystem(world: World, dt: number) {
  const list = queues.get(world);
  if (!list) return;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i](dt)) list.splice(i, 1);
  }
}

export function hit(world: World, id: string, target: Unit, amount: number, team: number, byHero = false) {
  if (target.hp <= 0 || world.state.units.get(id) !== target) return;
  const armor = statsOf(target.kind, target.heroId).armor + (target.bonusArmor ?? 0);
  if (byHero) target.recall = 0; // возврат и телепорт сбивает урон героев
  target.hp = Math.max(0, target.hp - applyArmor(amount, armor));
  if (target.hp === 0) world.kill(id, target, team);
}
