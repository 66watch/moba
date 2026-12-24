import { schema, t, type SchemaType } from "@colyseus/schema";

/** Один кадр ввода: текущий приказ движения */
export const MoveInput = schema({
  active: t.boolean(),
  x: t.float32(),
  y: t.float32(),
  attackId: t.string(),
}, "MoveInput");
export type MoveInput = SchemaType<typeof MoveInput>;