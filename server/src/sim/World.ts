import { GameState, HEROES, SPAWNS, STRUCTURES, Team, Unit, aliveObstacles, type HeroId, type Point } from "@moba/shared";
import { combatSystem } from "./systems/combat";
import { creepSystem } from "./systems/creeps";
import { movementSystem } from "./systems/movement";
import { regenSystem } from "./systems/regen";
import { respawnSystem } from "./systems/respawn";

export interface HeroIntent { attackId: string; moved: boolean }

/** Симуляция. Не знает о сети: меняет только GameState. */
export class World {
  time = 0;
  /** Приказы движения для ботов (серверные данные) */
  readonly moveTargets = new Map<string, Point>();
  readonly intents = new Map<string, HeroIntent>();
  readonly cooldowns = new Map<string, number>();
  readonly respawns = new Map<string, number>(); // id -> время возрождения

  constructor(readonly state: GameState) {
    for (const s of STRUCTURES) {
      const unit = new Unit();
      unit.assign({ kind: s.kind, team: s.team, x: s.x, y: s.y,
        hp: s.maxHp, maxHp: s.maxHp, mana: 0, maxMana: 0 });
      state.units.set(s.id, unit);
    }
  }

  get obstacles() {
    return aliveObstacles(this.state.units);
  }

  addHero(id: string, heroId: HeroId, team: Team) {
    const stats = HEROES[heroId];
    const unit = new Unit();
    unit.assign({ kind: "hero", heroId, team, ...SPAWNS[team],
      hp: stats.maxHp, maxHp: stats.maxHp, mana: stats.maxMana, maxMana: stats.maxMana });
    this.state.units.set(id, unit);
  }

  removeUnit(id: string) {
    this.state.units.delete(id);
    for (const map of [this.moveTargets, this.intents, this.cooldowns, this.respawns]) map.delete(id);
  }

  /** Герой ждёт респавна, крип и постройка удаляются */
  kill(id: string, unit: Unit) {
    if (unit.kind === "hero") return respawnSystem.die(this, id, unit);
    if (unit.kind === "crystal") {
      this.state.winner = unit.team === Team.Blue ? Team.Red : Team.Blue;
      this.state.phase = "ended";
    }
    this.removeUnit(id);
  }

  update(dt: number) {
    if (this.state.phase !== "game") return;
    this.time += dt;
    respawnSystem.update(this);
    creepSystem(this, dt);
    movementSystem(this, dt);
    combatSystem(this, dt);
    regenSystem(this, dt);
  }
}