/**
 * Назначение: Преследование цели, остановка на дальности атаки и автоатака стоя.
 * Экспорты: createAutoAttack.
 * Зависимости: @moba/shared.
 */

import { HEROES, STRUCTURES, UNIT_RADIUS, canSee, type GameState, type HeroId, type MoveCommand, type Point } from "@moba/shared";

export function createAutoAttack() {
  let auto = ""; // цель, выбранная автоматически

  return (order: MoveCommand, state: GameState, myId: string, mine: Point | undefined) => {
    const me = state.units?.get(myId);
    if (!me || !mine || me.hp <= 0) return;
    const range = HEROES[me.heroId as HeroId].attackRange;
    const dist = (p: Point) => Math.hypot(p.x - mine.x, p.y - mine.y);

    // стоим без дела: берём ближайшего врага
    const idle = !order.active || (!order.attackId && dist(order) < 10);
    if (idle) {
      const allies = [...state.units.values()].filter((u) => u.team === me.team);
      let best = range + 250;
      state.units.forEach((u, id) => {
        if (u.team === me.team || u.hp <= 0 || (u.kind !== "creep" && u.kind !== "hero")) return;
        if (dist(u) < best && canSee(u, allies)) {
          best = dist(u);
          Object.assign(order, { active: true, attackId: id });
          auto = id;
        }
      });
    }

    if (!order.attackId) return;
    const target = state.units.get(order.attackId);
    const gap = target ? dist(target) - UNIT_RADIUS - (STRUCTURES.find((s) => s.id === order.attackId)?.radius ?? UNIT_RADIUS) : 0;
    if (!target || target.hp <= 0 || (order.attackId === auto && gap > range + 350)) {
      Object.assign(order, { active: false, attackId: "" });
      return;
    }
    const goal = gap <= range - 5 ? mine : target;
    Object.assign(order, { active: true, x: goal.x, y: goal.y });
  };
}
