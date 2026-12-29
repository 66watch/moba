/**
 * Назначение: AI ботов (движение строго по lanePath, атака врагов и построек).
 * Экспорты: BotController.
 * Зависимости: @moba/shared, ../sim/World.
 */

import { chooseTalent } from "../sim/systems/talents";
import { canLearn, RANK_KEYS, AGGRO_RADIUS, SPAWNS, STRUCTURES, lanePath, type LaneName, type Point } from "@moba/shared";
import type { World } from "../sim/World";

const SKILL_COOLDOWN = 7;
const MOVE_INTERVAL = 1.5;
const STRUCTURE_AGGRO = 320;

export class BotController {
  private skillTimer = Math.random() * SKILL_COOLDOWN;
  private moveTimer = 0;

  constructor(
    readonly id: string,
    readonly world: World,
    readonly lane: LaneName,
  ) {}

  private retreating = false;
  private build = ["boots", "sword", "travel_boots", "long_sword", "glove", "great_sword", "vampire", "aegis"];

  private shop() {
    if (this.build.length && this.world.tryBuyItem(this.id, this.build[0])) this.build.shift();
  }

  update(dt: number) {
    const unit = this.world.state.units.get(this.id);
    if (!unit || unit.hp <= 0) return;

    this.skillTimer -= dt;
    this.moveTimer -= dt;
    this.shop();
    const pick = 1 + (this.id.length % 2);
    chooseTalent(this.world, this.id, 10, pick);
    chooseTalent(this.world, this.id, 15, pick);
    // очки прокачки: сначала ульта, потом по очереди
    const slot = [3, 0, 1, 2].filter((s) => canLearn(unit, s))
      .sort((a, b) => (a === 3 ? -1 : b === 3 ? 1 : unit[RANK_KEYS[a]] - unit[RANK_KEYS[b]]))[0];
    if (slot !== undefined) unit[RANK_KEYS[slot]] += 1;

    // мало HP: уходим лечиться на базу по своей линии
    const health = unit.hp / unit.maxHp;
    if (health < 0.3) this.retreating = true;
    if (health > 0.9) this.retreating = false;
    if (this.retreating) {
      const path = lanePath(unit.team as 0 | 1, this.lane);
      const [base, corner] = path;
      const onFirstLeg = path.length < 3 || Math.abs(corner.x === base.x ? unit.x - base.x : unit.y - base.y) < 400;
      this.world.moveTargets.set(this.id, onFirstLeg ? SPAWNS[unit.team as 0 | 1] : corner);
      this.world.intents.set(this.id, { attackId: "", moved: true });
      return;
    }

    // 1) ближайший враг (герой/крип)
    let nearestId = "";
    let nearestDist = Infinity;
    for (const [id, other] of this.world.state.units) {
      if (other.team === unit.team || other.hp <= 0) continue;
      if (other.kind === "tower" || other.kind === "crystal" || other.kind === "barracks") continue;
      const d = Math.hypot(other.x - unit.x, other.y - unit.y);
      if (d < nearestDist && d <= AGGRO_RADIUS) {
        nearestDist = d;
        nearestId = id;
      }
    }

    if (nearestId) {
      this.world.moveTargets.delete(this.id);
      this.world.intents.set(this.id, { attackId: nearestId, moved: false });

      const enemy = this.world.state.units.get(nearestId);
      if (enemy?.kind === "hero") this.world.tryCast(this.id, 3, enemy.x, enemy.y);

      if (this.skillTimer <= 0 && unit.mana >= 40) {
        this.skillTimer = SKILL_COOLDOWN + Math.random() * 4;
        const slot = Math.floor(Math.random() * 3);
        const target = this.world.state.units.get(nearestId);
        if (target) this.world.tryCast(this.id, slot, target.x, target.y);
      }
      return;
    }

    // 2) вражеская постройка рядом
    let structureId = "";
    let structureDist = Infinity;
    for (const [id, other] of this.world.state.units) {
      if (other.team === unit.team || other.hp <= 0) continue;
      if (other.kind !== "tower" && other.kind !== "crystal" && other.kind !== "barracks") continue;
      const spec = STRUCTURES.find((s) => s.id === id);
      if (spec?.guard && this.world.state.units.has(spec.guard)) continue;
      const d = Math.hypot(other.x - unit.x, other.y - unit.y);
      if (d < structureDist && d <= STRUCTURE_AGGRO) {
        structureDist = d;
        structureId = id;
      }
    }

    if (structureId) {
      this.world.moveTargets.delete(this.id);
      this.world.intents.set(this.id, { attackId: structureId, moved: false });
      return;
    }

    // 3) идём по путевым точкам линии
    if (this.moveTimer <= 0) {
      this.moveTimer = MOVE_INTERVAL;
      const wp = this.nextWaypoint(unit);
      if (wp) {
        this.world.moveTargets.set(this.id, wp);
        this.world.intents.set(this.id, { attackId: "", moved: true });
      }
    }
  }

  private nextWaypoint(unit: Point & { team: number }): Point | null {
    const path = lanePath(unit.team as 0 | 1, this.lane);
    for (let i = 1; i < path.length; i++) {
      const p = path[i];
      if (Math.hypot(p.x - unit.x, p.y - unit.y) > 150) return p;
    }
    // дошли до конца линии — идём к вражескому кристаллу
    const enemyTeam = unit.team === 0 ? 1 : 0;
    const crystal = STRUCTURES.find((s) => s.kind === "crystal" && s.team === enemyTeam);
    return crystal ? { x: crystal.x, y: crystal.y } : null;
  }
}