/**
 * Назначение: Крипы (волны, движение строго по lanePath через путевые точки, бой).
 * Экспорты: creepSystem.
 * Зависимости: @moba/shared, ../World, ./targeting.
 */

import { AGGRO_RADIUS, STRUCTURES, Team, UNITS, Unit, WAVE, lanePath, stepMovement, type LaneName, type Point } from "@moba/shared";
import type { World } from "../World";
import { findTarget, gap } from "./targeting";

let nextId = 0;

function spawnWave(world: World) {
  const types = [...Array(WAVE.melee).fill("melee"), ...Array(WAVE.ranged).fill("ranged")] as ("melee" | "ranged")[];
  const lanes: LaneName[] = ["top", "mid", "bot"];

  for (const team of [Team.Blue, Team.Red]) {
    for (const lane of lanes) {
      const path = lanePath(team, lane);
      const start = path[0];
      const next = path[1];
      const dx = next.x - start.x, dy = next.y - start.y;
      const len = Math.hypot(dx, dy) || 1;
      const px = -dy / len, py = dx / len;

      types.forEach((type, i) => {
        // крипы крепчают: +100% HP за 20 минут
        const maxHp = UNITS[type].maxHp * (1 + world.time / 1200);
        const off = (i - (types.length - 1) / 2) * 65;
        const unit = new Unit();
        unit.assign({
          kind: "creep",
          heroId: type,
          team,
          hp: maxHp,
          maxHp,
          mana: 0,
          maxMana: 0,
          x: start.x + px * off,
          y: start.y + py * off,
        });
        const id = `creep_${lane}_${nextId++}`;
        world.state.units.set(id, unit);
      });
    }
  }
}

const wavesBy = (time: number) => Math.max(0, Math.floor((time - WAVE.first) / WAVE.every) + 1);

function laneFromId(id: string): LaneName {
  if (id.includes("_top_")) return "top";
  if (id.includes("_bot_")) return "bot";
  return "mid";
}

/** Индекс следующей путевой точки для каждого крипа (сегмент линии). */
const waypointIndex = new Map<string, number>();

/** Возвращает следующую точку линии, к которой идти крипу. */
function nextWaypoint(id: string, unit: Point & { team: number }): Point | null {
  const lane = laneFromId(id);
  const path = lanePath(unit.team as Team, lane);

  let idx = waypointIndex.get(id) ?? 1;
  while (idx < path.length) {
    const p = path[idx];
    if (Math.hypot(p.x - unit.x, p.y - unit.y) > 120) {
      waypointIndex.set(id, idx);
      return p;
    }
    idx++;
  }
  waypointIndex.set(id, path.length);
  return null;
}

/** Ближайшая вражеская постройка в радиусе атаки. */
function findStructureInRange(world: World, id: string, unit: Unit, range: number): string {
  let best = "", bestD = Infinity;
  for (const [sid, s] of world.state.units) {
    if (s.team === unit.team || s.hp <= 0) continue;
    if (s.kind !== "tower" && s.kind !== "crystal" && s.kind !== "barracks") continue;
    const spec = STRUCTURES.find((x) => x.id === sid);
    if (spec?.guard && world.state.units.has(spec.guard)) continue;
    const d = gap(id, unit, sid, s);
    if (d <= range && d < bestD) { bestD = d; best = sid; }
  }
  return best;
}

export function creepSystem(world: World, dt: number) {
  if (wavesBy(world.time) > wavesBy(world.time - dt)) spawnWave(world);

  const obstacles = world.obstacles;
  for (const [id, unit] of world.state.units) {
    if (unit.kind !== "creep") continue;

    const stats = UNITS[unit.heroId as "melee" | "ranged"];

    // 1) враг (герой/крип) в радиусе атаки
    const targetId = findTarget(world, id, unit, stats.attackRange);
    if (targetId) {
      world.intents.set(id, { attackId: targetId, moved: false });
      continue;
    }

    // 2) вражеская постройка в радиусе атаки
    const structId = findStructureInRange(world, id, unit, stats.attackRange);
    if (structId) {
      world.intents.set(id, { attackId: structId, moved: false });
      continue;
    }

    // 3) идём по путевой точке линии (строго по lanePath)
    const wp = nextWaypoint(id, unit as any);
    if (!wp) {
      // дошли до конца — идём к вражескому кристаллу
      const enemyTeam = unit.team === 0 ? 1 : 0;
      const crystal = STRUCTURES.find((s) => s.kind === "crystal" && s.team === enemyTeam);
      if (!crystal) continue;
      world.intents.set(id, { attackId: "", moved: true });
      const next = stepMovement(unit, { x: crystal.x, y: crystal.y }, stats.moveSpeed, dt, obstacles);
      unit.x = next.x;
      unit.y = next.y;
      continue;
    }

    world.intents.set(id, { attackId: "", moved: true });
    const next = stepMovement(unit, wp, stats.moveSpeed, dt, obstacles);
    unit.x = next.x;
    unit.y = next.y;
  }
}