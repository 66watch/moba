/**
 * Назначение: Симуляция мира (юниты, системы, выбор героя, байбек, предметы).
 * Экспорты: World, HeroIntent.
 * Зависимости: @moba/shared, systems/*.
 */

import { GameState, HEROES, SPAWNS, START_GOLD, STRUCTURES, Team, Unit, aliveObstacles, heroSpawn, type HeroId, type Point, lanePath, UNITS } from "@moba/shared";
import { bossSystem } from "./systems/boss";
import { buybackSystem, tryBuyback } from "./systems/buyback";
import { combatSystem } from "./systems/combat";
import { creepSystem } from "./systems/creeps";
import { awardKill, economySystem } from "./systems/economy";
import { tryBuyItem } from "./systems/items";
import { movementSystem } from "./systems/movement";
import { itemSystem } from "./systems/activeItems";
import { recallSystem } from "./systems/recall";
import { regenSystem } from "./systems/regen";
import { respawnSystem } from "./systems/respawn";
import { castSkill, skillsSystem } from "./systems/skills";

export interface HeroIntent {
  attackId: string;
  moved: boolean;
  cast?: number;
  castX?: number;
  castY?: number;
}

/** Симуляция. Не знает о сети: меняет только GameState. */
export class World {
  time = 0;
  readonly moveTargets = new Map<string, Point>();
  readonly intents = new Map<string, HeroIntent>();
  readonly cooldowns = new Map<string, number>();
  readonly respawns = new Map<string, number>();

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
    const count = [...this.state.units.values()].filter((u) => u.kind === "hero" && u.team === team).length;
    const pos = heroSpawn(team, count);
    const unit = new Unit();
    unit.gold = unit.netWorth = START_GOLD;
    unit.assign({ kind: "hero", heroId, team, x: pos.x, y: pos.y,
      hp: stats.maxHp, maxHp: stats.maxHp, mana: stats.maxMana, maxMana: stats.maxMana });
    this.state.units.set(id, unit);
  }

  removeUnit(id: string) {
    this.state.units.delete(id);
    for (const map of [this.moveTargets, this.intents, this.cooldowns, this.respawns]) map.delete(id);
  }

  kill(id: string, unit: Unit, killerTeam?: number) {
    if (killerTeam !== undefined) awardKill(this, killerTeam, unit.kind);

    if (unit.kind === "hero") {
      const hunters = [...this.state.units.values()].filter((u) => u.kind === "hero" && u.team === killerTeam);
      const average = hunters.reduce((n, u) => n + u.netWorth, 0) / (hunters.length || 1);
      const bounty = Math.floor(Math.max(0, unit.netWorth - average) * 0.08);
      for (const u of hunters) {
        u.gold += bounty;
        u.netWorth += bounty;
      }
    }
    // награды за монстров: лич даёт усиление, дракон урон навсегда, огр и голем бонусы
    const type = unit.heroId as string;
    if (unit.kind === "neutral" && (type === "ogre" || type === "golem")) {
      for (const u of this.state.units.values()) {
        if (u.kind !== "hero" || u.team !== killerTeam || u.hp <= 0) continue;
        if (type === "ogre") u.buff = Math.max(u.buff, 45);
        else u.mana = Math.min(u.maxMana, u.mana + 60);
      }
    }
    // победа над титаном: на сторону команды встаёт гигант и идёт по центру
    if (type === "titan") {
      const giant = new Unit();
      const start = lanePath(killerTeam as Team, "mid")[0];
      const hp = UNITS.giant.maxHp;
      giant.assign({ kind: "creep", team: killerTeam, x: start.x, y: start.y, hp, maxHp: hp, mana: 0, maxMana: 0 });
      giant.heroId = "giant" as Unit["heroId"];
      this.state.units.set(`creep_mid_${900000 + Math.floor(this.time)}`, giant);
    }
    if (type === "dragon") {
      for (const u of this.state.units.values()) if (u.kind === "hero" && u.team === killerTeam) u.dragon += 1;
    }
    if (unit.kind === "boss" && type !== "dragon") {
      for (const u of this.state.units.values()) {
        if (u.kind === "hero" && u.team === killerTeam && u.hp > 0) u.buff = 120;
      }
    }
    if (unit.kind === "hero") return respawnSystem.die(this, id, unit);
    if (unit.kind === "crystal") {
      this.state.winner = unit.team === Team.Blue ? Team.Red : Team.Blue;
      this.state.phase = "ended";
    }
    this.removeUnit(id);
  }

  tryCast(id: string, slot: number, tx: number, ty: number): boolean {
    const unit = this.state.units.get(id);
    if (!unit) return false;
    return castSkill(this, id, unit, slot, tx, ty);
  }

  tryBuyback(id: string): boolean {
    return tryBuyback(this, id);
  }

  tryBuyItem(id: string, itemId: string): boolean {
    return tryBuyItem(this, id, itemId);
  }

  applyHeroChoice(unit: Unit, heroId: HeroId) {
    const stats = HEROES[heroId];
    unit.heroId = heroId;
    unit.hp = stats.maxHp;
    unit.maxHp = stats.maxHp;
    unit.mana = stats.maxMana;
    unit.maxMana = stats.maxMana;
    unit.heroChosen = true;
    unit.ready = true;
  }

  update(dt: number) {
    if (this.state.phase !== "game") return;
    this.time += dt;
    respawnSystem.update(this);
    creepSystem(this, dt);
    bossSystem(this, dt);
    movementSystem(this, dt);
    combatSystem(this, dt);
    skillsSystem(this, dt);
    buybackSystem(this, dt);
    economySystem(this, dt);
    regenSystem(this, dt);
    recallSystem(this, dt);
    itemSystem(this, dt);
  }
}