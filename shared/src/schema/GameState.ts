/**
 * Назначение: Схема состояния игры (фаза, победитель, лобби).
 * Экспорты: GameState.
 * Зависимости: @colyseus/schema, ./Unit.
 */

import { schema, t, type SchemaType } from "@colyseus/schema";
import { Unit } from "./Unit";

export const GameState = schema({
  phase: t.string().default("lobby"), // lobby | game | ended
  winner: t.uint8().default(255), // 255 = ещё нет победителя
  units: t.map(Unit),
  lobbyTimer: t.float32().default(0),
}, "GameState");
export type GameState = SchemaType<typeof GameState>;