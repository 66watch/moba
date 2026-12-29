/**
 * Назначение: Комната игры (выбор героя → старт, lock, боты, тик).
 * Экспорты: GameRoom.
 * Зависимости: colyseus, @moba/shared, World, BotManager.
 */

import { Room, type Client } from "colyseus";
import { applyMoveInput, GameState, HEROES, MAX_PLAYERS, MoveInput, PATCH_RATE, TICK_RATE, TEAM_SIZE, canLearn, RANK_KEYS, heroSpawn, Team, type HeroId } from "@moba/shared";
import { World } from "../sim/World";
import { startRecall, startTeleport } from "../sim/systems/recall";
import { useItem } from "../sim/systems/activeItems";
import { registerSocial } from "./social";
import { BotManager } from "../bots/BotManager";

const MAX_CREDIT = 6;
const LOBBY_TIME = 180;

export class GameRoom extends Room {
  maxClients = MAX_PLAYERS;
  patchRate = 1000 / PATCH_RATE;
  state = new GameState();
  inputs = this.defineInput(MoveInput);
  world = new World(this.state);
  private bots = new BotManager(this.world);
  private credit = new Map<string, number>();
  private started = false;
  private lobbyElapsed = 0;

  onCreate() {
    this.state.phase = "lobby";
    this.state.lobbyTimer = LOBBY_TIME;

    this.onMessage("chooseHero", (client, msg: { heroId?: HeroId }) => {
      if (!msg?.heroId || !Object.keys(HEROES).includes(msg.heroId)) return;
      const unit = this.state.units.get(client.sessionId);
      if (!unit || this.state.phase !== "lobby") return;
      this.world.applyHeroChoice(unit, msg.heroId);
    });

    this.onMessage("switchTeam", (client) => {
      const unit = this.state.units.get(client.sessionId);
      if (!unit || this.state.phase !== "lobby") return;
      const team = unit.team === Team.Blue ? Team.Red : Team.Blue;
      const count = [...this.state.units.values()].filter((u) => u.kind === "hero" && u.team === team).length;
      if (count >= TEAM_SIZE) return;
      Object.assign(unit, heroSpawn(team, count));
      unit.team = team;
    });

    this.onMessage("ready", () => {
      if (!this.started) {
        this.started = true;
        this.startGame();
      }
    });

    this.onMessage("cast", (client, msg: { slot?: number; x?: number; y?: number }) => {
      if (this.state.phase !== "game") return;
      if (!msg || typeof msg.slot !== "number") return;
      if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
      this.world.tryCast(client.sessionId, msg.slot, msg.x!, msg.y!);
    });

    this.onMessage("useItem", (client, msg: { slot?: number; x?: number; y?: number }) => {
      if (this.state.phase !== "game" || !Number.isInteger(msg?.slot)) return;
      if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
      useItem(this.world, client.sessionId, msg.slot!, { x: msg.x!, y: msg.y! });
    });
    registerSocial(this);


    this.onMessage("learn", (client, msg: { slot?: number }) => {
      const unit = this.state.units.get(client.sessionId);
      if (unit && this.state.phase === "game" && canLearn(unit, msg?.slot ?? -1)) unit[RANK_KEYS[msg.slot!]] += 1;
    });

    this.onMessage("teleport", (client, msg: { x?: number; y?: number }) => {
      const unit = this.state.units.get(client.sessionId);
      if (!unit || this.state.phase !== "game" || !Number.isFinite(msg?.x) || !Number.isFinite(msg?.y)) return;
      startTeleport(this.world, unit, { x: msg.x!, y: msg.y! });
    });

    this.onMessage("recall", (client) => {
      const unit = this.state.units.get(client.sessionId);
      if (unit && this.state.phase === "game") startRecall(unit);
    });

    this.onMessage("buyback", (client) => {
      if (this.state.phase !== "game") return;
      this.world.tryBuyback(client.sessionId);
    });

    this.onMessage("buy", (client, msg: { itemId?: string }) => {
      if (this.state.phase !== "game") return;
      if (!msg || typeof msg.itemId !== "string") return;
      this.world.tryBuyItem(client.sessionId, msg.itemId);
    });

    this.onMessage("backToMenu", (client) => {
      if (this.state.phase !== "ended") return;
      this.world.removeUnit(client.sessionId);
      this.credit.delete(client.sessionId);
    });

    this.setFixedTimestep(({ dt }) => {
      if (this.state.phase === "lobby") {
        this.lobbyElapsed += dt;
        this.state.lobbyTimer = Math.max(0, LOBBY_TIME - this.lobbyElapsed);
        if (!this.started && this.lobbyElapsed >= LOBBY_TIME) {
          this.started = true;
          this.startGame();
        }
        return;
      }
      if (this.state.phase === "game") {
        for (const client of this.clients) this.consumeInputs(client.sessionId, dt);
        this.bots.update(dt);
        this.world.update(dt);
      }
    }, TICK_RATE);
  }

  private startGame() {
    this.state.phase = "game";
    this.bots.fillTeams();
    try {
      this.lock();
    } catch {
      // уже заблокирована
    }
  }

  private consumeInputs(id: string, dt: number) {
    const unit = this.state.units.get(id);
    if (!unit) return;
    const queue = this.inputs.get(id);
    let credit = Math.min((this.credit.get(id) ?? 0) + 1, MAX_CREDIT);
    while (credit >= 1) {
      const cmd = queue.next();
      if (!cmd) break;
      credit--;
      if (unit.hp <= 0) continue;

      const { x, y } = unit;
      applyMoveInput(unit, unit.heroId, { active: cmd.active && !unit.stun, x: cmd.x, y: cmd.y }, dt, this.world.obstacles, unit.bonusMoveSpeed);
      const moved = Math.hypot(unit.x - x, unit.y - y) > 0.5;
      this.world.intents.set(id, { attackId: cmd.attackId ?? "", moved });
    }
    this.credit.set(id, credit);
  }

  onJoin(client: Client) {
    const heroes = [...this.state.units.values()].filter((u) => u.kind === "hero");
    const blue = heroes.filter((u) => u.team === Team.Blue).length;
    const team = blue <= heroes.length - blue ? Team.Blue : Team.Red;
    this.world.addHero(client.sessionId, "warrior", team);
    const unit = this.state.units.get(client.sessionId);
    if (unit) unit.heroChosen = false;
  }

  onLeave(client: Client) {
    this.world.removeUnit(client.sessionId);
    this.credit.delete(client.sessionId);
  }
}