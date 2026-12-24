import { Room, type Client } from "colyseus";
import { applyMoveInput, GameState, MAX_PLAYERS, MoveInput, PATCH_RATE, TICK_RATE, Team } from "@moba/shared";
import { World } from "../sim/World";

const MAX_CREDIT = 6; // сколько кадров ввода можно «догнать» после лага

export class GameRoom extends Room {
  maxClients = MAX_PLAYERS;
  patchRate = 1000 / PATCH_RATE;
  state = new GameState();
  inputs = this.defineInput(MoveInput);
  private world = new World(this.state);
  /** Защита от speedhack: в среднем не больше одного кадра за тик */
  private credit = new Map<string, number>();

  onCreate() {
    this.state.phase = "game"; // лобби появится в M5

    this.setFixedTimestep(({ dt }) => {
      for (const client of this.clients) this.consumeInputs(client.sessionId, dt);
      this.world.update(dt);
    }, TICK_RATE);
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
      if (unit.hp <= 0) continue; // кадр подтверждаем, но мёртвый не ходит
      const { x, y } = unit;
      applyMoveInput(unit, unit.heroId, cmd, dt, this.world.obstacles);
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
  }

  onLeave(client: Client) {
    this.world.removeUnit(client.sessionId);
    this.credit.delete(client.sessionId);
  }
}