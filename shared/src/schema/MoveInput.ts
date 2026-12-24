/**
 * Назначение: Схема кадра ввода игрока (движение, атака, каст).
 * Экспорты: MoveInput.
 * Зависимости: @colyseus/schema.
 */

import { schema, t, type SchemaType } from "@colyseus/schema";

export const MoveInput = schema({
  active: t.boolean(),
  x: t.float32(),
  y: t.float32(),
  attackId: t.string(),
  cast: t.int8().default(-1), // -1 нет, 0 Q, 1 W, 2 E
  castX: t.float32().default(0),
  castY: t.float32().default(0),
}, "MoveInput");
export type MoveInput = SchemaType<typeof MoveInput>;