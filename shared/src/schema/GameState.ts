import { schema, t, type SchemaType } from "@colyseus/schema";
import { Unit } from "./Unit";

export const GameState = schema({
  phase: t.string().default("lobby"), // lobby | game | ended
  winner: t.uint8(), // Team, когда phase = ended
  units: t.map(Unit), // ключ: sessionId или id бота
}, "GameState");
export type GameState = SchemaType<typeof GameState>;