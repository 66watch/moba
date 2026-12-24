import { AGGRO_RADIUS, MAP, STRUCTURES, Team, UNITS, Unit, WAVE, stepMovement } from "@moba/shared";
import type { World } from "../World";
import { findTarget, gap } from "./targeting";

let nextId = 0;

function spawnWave(world: World) {
  const types = [...Array(WAVE.melee).fill("melee"), ...Array(WAVE.ranged).fill("ranged")] as ("melee" | "ranged")[];
  for (const team of [Team.Blue, Team.Red]) {
    types.forEach((type, i) => {
      const { maxHp } = UNITS[type];
      const unit = new Unit();
      const spreadY = (i - (types.length - 1) / 2) * 90; // больше разброс
      unit.assign({
        kind: "creep",
        heroId: type,
        team,
        hp: maxHp,
        maxHp,
        mana: 0,
        maxMana: 0,
        x: team === Team.Blue ? 850 - i * 45 : MAP.width - 850 + i * 45, // разные X при спавне
        y: MAP.laneY + spreadY,
      });
      world.state.units.set(`creep_${nextId++}`, unit);
    });
  }
}

const wavesBy = (time: number) => Math.max(0, Math.floor((time - WAVE.first) / WAVE.every) + 1);

export function creepSystem(world: World, dt: number) {
  if (wavesBy(world.time) > wavesBy(world.time - dt)) spawnWave(world);

  const obstacles = world.obstacles;
  const creeps: [string, Unit][] = [];
  for (const [id, unit] of world.state.units) {
    if (unit.kind === "creep") creeps.push([id, unit]);
  }

  for (let i = 0; i < creeps.length; i++) {
    const [id, unit] = creeps[i];
    const stats = UNITS[unit.heroId as "melee" | "ranged"];
    const targetId = findTarget(world, id, unit, AGGRO_RADIUS);
    const target = world.state.units.get(targetId);
    if (target && gap(id, unit, targetId, target) <= stats.attackRange) continue;

    const enemyBase = STRUCTURES.find((s) => s.kind === "crystal" && s.team !== unit.team)!;

    // Разводим крипов друг от друга, чтобы не слипались
    let offsetX = 0;
    let offsetY = 0;
    for (let j = 0; j < creeps.length; j++) {
      if (i === j) continue;
      const [otherId, other] = creeps[j];
      const dx = unit.x - other.x;
      const dy = unit.y - other.y;
      const d = Math.hypot(dx, dy);
      const minDist = 65;
      if (d < minDist && d > 0) {
        offsetX += (dx / d) * (minDist - d) * 0.3;
        offsetY += (dy / d) * (minDist - d) * 0.3;
      }
    }

    const goal = target ?? { x: enemyBase.x, y: MAP.laneY + (i % 3 - 1) * 80 };
    const next = stepMovement(
      unit,
      { x: goal.x + offsetX, y: goal.y + offsetY },
      stats.moveSpeed,
      dt,
      obstacles,
    );
    unit.x = next.x;
    unit.y = next.y;
  }
}