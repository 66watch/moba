/**
 * Назначение: Менеджер ботов (распределение по линиям, спавн, обновление).
 * Экспорты: BotManager.
 * Зависимости: @moba/shared, BotController, World.
 */

import { HEROES, Team, type HeroId, type LaneName } from "@moba/shared";
import type { World } from "../sim/World";
import { BotController } from "./BotController";

const TEAM_SIZE = 5;
let nextBotId = 0;

export class BotManager {
  private bots = new Map<string, BotController>();

  constructor(private readonly world: World) {}

  fillTeams() {
    const lanes: LaneName[] = ["top", "mid", "bot"];

    for (const team of [Team.Blue, Team.Red]) {
      const heroes = [...this.world.state.units.values()].filter(
        (u) => u.kind === "hero" && u.team === team,
      );
      const need = TEAM_SIZE - heroes.length;
      for (let i = 0; i < need; i++) {
        const slotIndex = heroes.length + i;
        const lane = lanes[slotIndex % lanes.length];
        const heroId: HeroId = (Object.keys(HEROES) as HeroId[])[nextBotId % Object.keys(HEROES).length];
        this.spawnBot(team, lane, heroId);
      }
    }
  }

  private spawnBot(team: Team, lane: LaneName, heroId: HeroId) {
    const id = `bot_${nextBotId++}`;
    this.world.addHero(id, heroId, team);
    const bot = new BotController(id, this.world, lane);
    this.bots.set(id, bot);
  }

  update(dt: number) {
    for (const bot of this.bots.values()) bot.update(dt);
  }

  remove(id: string) {
    this.bots.delete(id);
    this.world.removeUnit(id);
  }

  clear() {
    for (const id of this.bots.keys()) this.world.removeUnit(id);
    this.bots.clear();
  }
}