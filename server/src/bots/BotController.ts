/**
 * Назначение: Простой AI для ботов (поиск врагов, атака, движение к башням, скиллы).
 * Экспорты: BotController.
 * Зависимости: @moba/shared, ../sim/World.
 */

import { AGGRO_RADIUS, STRUCTURES, type Point } from "@moba/shared";
import type { World } from "../sim/World";

const SKILL_COOLDOWN = 5; // сек между кастами
const MOVE_INTERVAL = 1.5; // сек между пересчётом цели движения

export class BotController {
  private skillTimer = Math.random() * SKILL_COOLDOWN;
  private moveTimer = 0;
  private currentTargetId = "";

  constructor(
    readonly id: string,
    readonly world: World,
  ) {}

  update(dt: number) {
    const unit = this.world.state.units.get(this.id);
    if (!unit || unit.hp <= 0) return;

    this.skillTimer -= dt;
    this.moveTimer -= dt;

    // Ищем ближайшего врага в радиусе агрессии
    let nearestId = "";
    let nearestDist = Infinity;

    for (const [id, other] of this.world.state.units) {
      if (other.team === unit.team || other.hp <= 0) continue;
      // Игнорируем защищённые постройки
      const spec = STRUCTURES.find((s) => s.id === id);
      if (spec?.guard && this.world.state.units.has(spec.guard)) continue;

      const d = Math.hypot(other.x - unit.x, other.y - unit.y);
      if (d < nearestDist && d <= AGGRO_RADIUS) {
        nearestDist = d;
        nearestId = id;
      }
    }

    if (nearestId) {
      // Враг рядом — останавливаемся и атакуем
      this.currentTargetId = nearestId;
      this.world.moveTargets.delete(this.id);
      this.world.intents.set(this.id, { attackId: nearestId, moved: false });

      // Скиллы с шансом
      if (this.skillTimer <= 0 && unit.mana >= 40) {
        this.skillTimer = SKILL_COOLDOWN + Math.random() * 4;
        const slot = Math.floor(Math.random() * 3);
        const target = this.world.state.units.get(nearestId);
        if (target) {
          this.world.tryCast(this.id, slot, target.x, target.y);
        }
      }
      return;
    }

    // Врага нет — идём к следующей вражеской постройке (внешняя башня -> внутренняя -> кристалл)
    if (this.moveTimer <= 0) {
      this.moveTimer = MOVE_INTERVAL;
      const goal = this.pickGoal(unit.team);
      if (goal) {
        this.world.moveTargets.set(this.id, goal);
        this.world.intents.set(this.id, { attackId: "", moved: true });
      }
    }
  }

  /** Выбирает ближайшую живую вражескую постройку по линии. */
  private pickGoal(team: number): Point | null {
    const enemyStructures = STRUCTURES.filter(
      (s) => s.team !== team && this.world.state.units.has(s.id),
    );
    if (enemyStructures.length === 0) return null;

    // Приоритет: tower_out -> tower_in -> crystal
    const order = ["tower_out", "tower_in", "crystal"];
    for (const prefix of order) {
      const found = enemyStructures.find((s) => s.id.startsWith(prefix));
      if (found) return { x: found.x, y: found.y };
    }
    return { x: enemyStructures[0].x, y: enemyStructures[0].y };
  }
}