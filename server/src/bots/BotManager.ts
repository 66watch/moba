/**
 * Назначение: Менеджер ботов — спавн, обновление, удаление.
 * Экспорты: BotManager.
 * Зависимости: @moba/shared, BotController, World.
 */

import { HEROES, Team, type HeroId } from "@moba/shared";
import type { World } from "../sim/World";
import { BotController } from "./BotController";

const TEAM_SIZE = 5;
let nextBotId = 0;

export class BotManager {
  private bots = new Map<string, BotController>();

  constructor(private readonly world: World) {}

  /** Заполняет пустые слоты в командах ботами. */
  fillTeams() {
    for (const team of [Team.Blue, Team.Red]) {
      const heroes = [...this.world.state.units.values()].filter(
        (u) => u.kind === "hero" && u.team === team,
      );
      const need = TEAM_SIZE - heroes.length;
      for (let i = 0; i < need; i++) {
        this.spawnBot(team);
      }
    }
  }

  /** Спавн одного бота. */
  private spawnBot(team: Team) {
    const id = `bot_${nextBotId++}`;
    // Чередуем воина и мага
    const heroId: HeroId = nextBotId % 2 === 0 ? "warrior" : "mage";
    this.world.addHero(id, heroId, team);
    const bot = new BotController(id, this.world);
    this.bots.set(id, bot);
  }

  /** Обновление всех ботов (вызывать каждый тик). */
  update(dt: number) {
    for (const bot of this.bots.values()) {
      bot.update(dt);
    }
  }

  /** Удалить бота (например, если игрок занял слот). */
  remove(id: string) {
    this.bots.delete(id);
    this.world.removeUnit(id);
  }

  /** Удалить всех ботов. */
  clear() {
    for (const id of this.bots.keys()) {
      this.world.removeUnit(id);
    }
    this.bots.clear();
  }
}