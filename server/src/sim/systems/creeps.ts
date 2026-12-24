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
      unit.assign({ kind: "creep", heroId: type, team, hp: maxHp, maxHp, mana: 0, maxMana: 0,
        x: team === Team.Blue ? 850 : MAP.width - 850,
        y: MAP.laneY + (i - (types.length - 1) / 2) * 70 });
      world.state.units.set(`creep_${nextId++}`, unit);
    });
  }
}

const wavesBy = (time: number) => Math.max(0, Math.floor((time - WAVE.first) / WAVE.every) + 1);

export function creepSystem(world: World, dt: number) {
  if (wavesBy(world.time) > wavesBy(world.time - dt)) spawnWave(world);

  const obstacles = world.obstacles;
  for (const [id, unit] of world.state.units) {
    if (unit.kind !== "creep") continue;
    const stats = UNITS[unit.heroId as "melee" | "ranged"];
    const targetId = findTarget(world, id, unit, AGGRO_RADIUS);
    const target = world.state.units.get(targetId);
    if (target && gap(id, unit, targetId, target) <= stats.attackRange) continue; // стоим и бьём

    const enemyBase = STRUCTURES.find((s) => s.kind === "crystal" && s.team !== unit.team)!;
    const next = stepMovement(unit, target ?? { x: enemyBase.x, y: unit.y }, stats.moveSpeed, dt, obstacles);
    unit.x = next.x;
    unit.y = next.y;
  }
}