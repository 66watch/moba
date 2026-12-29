import type { Room } from "@colyseus/sdk";
import type { Predict } from "@colyseus/sdk/predict";
import { aliveObstacles, applyMoveInput, type GameState, type MoveCommand, type Unit } from "@moba/shared";

export function createPrediction(room: Room<any, GameState>, predict: Predict<GameState>) {
  const input = room.input<MoveCommand>();
  let me: Unit | undefined;
  let body: { value(field: "x" | "y"): number } | undefined;

  const update = (steps: number, order: MoveCommand) => {
    if (!me) {
      me = room.state.units?.get(room.sessionId);
      if (!me) return;
      body = predict.reconciler(me, {
        input,
        fields: ["x", "y"],
        step: (ctx, state, cmd) => {
          if (me!.hp > 0) applyMoveInput(state, me!.heroId, me!.stun ? { ...cmd, active: false } : cmd, ctx.dt, aliveObstacles(room.state.units), me!.bonusMoveSpeed);
        },
      });
    }
    for (let i = 0; i < steps; i++) {
      Object.assign(input.data, order);
      input.send();
    }
  };

  const position = () => (body ? { x: body.value("x"), y: body.value("y") } : undefined);

  return { update, position };
}