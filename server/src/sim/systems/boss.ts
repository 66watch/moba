/**
 * Назначение: Боссы в логовах на реке (появление и возрождение).
 * Экспорты: bossSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { BOSS_FIRST_SEC, BOSS_PITS, BOSS_RESPAWN_SEC, CAMPS, UNITS, Unit } from "@moba/shared";
import type { World } from "../World";

const timers = new WeakMap<World, number[]>();

const campTimers = new WeakMap<World, number[]>();

function camps(world: World, dt: number) {
  let left = campTimers.get(world);
  if (!left) campTimers.set(world, (left = CAMPS.map(() => 60)));
  CAMPS.forEach((camp, i) => {
    const ids = [0, 1, 2].map((n) => `neutral_${i}_${n}`);
    if (ids.some((id) => world.state.units.has(id))) return;
    left[i] -= dt;
    if (left[i] > 0) return;
    left[i] = 90;
    const hp = UNITS.neutral.maxHp * (1 + world.time / 1200);
    ids.forEach((id, n) => {
      const unit = new Unit();
      unit.assign({ kind: "neutral", team: 2, x: camp.x + (n - 1) * 90, y: camp.y + (n % 2) * 60,
        hp, maxHp: hp, mana: 0, maxMana: 0 });
      world.state.units.set(id, unit);
    });
  });
}

export function bossSystem(world: World, dt: number) {
  camps(world, dt);
  let left = timers.get(world);
  if (!left) timers.set(world, (left = BOSS_PITS.map(() => BOSS_FIRST_SEC)));

  BOSS_PITS.forEach((pit, i) => {
    const id = `boss_${i}`;
    if (world.state.units.has(id)) return;
    left[i] -= dt;
    if (left[i] > 0) return;
    left[i] = BOSS_RESPAWN_SEC;
    const unit = new Unit();
    const { maxHp } = UNITS.boss;
    unit.assign({ kind: "boss", team: 2, x: pit.x, y: pit.y, hp: maxHp, maxHp, mana: 0, maxMana: 0 });
    world.state.units.set(id, unit);
  });
}
