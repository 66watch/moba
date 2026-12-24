import { schema, t, type SchemaType } from "@colyseus/schema";

export const Unit = schema({
  kind: t.string(), // hero | tower | crystal | creep
  heroId: t.string(),
  team: t.uint8(),
  x: t.float32(),
  y: t.float32(),
  hp: t.float32(),
  maxHp: t.float32(),
  mana: t.float32(),
  maxMana: t.float32(),
  targetId: t.string().default(""),
  attackSeq: t.uint8().default(0), // растёт с каждой атакой (для эффектов)
  respawnIn: t.uint8().default(0), // секунды
}, "Unit");
export type Unit = SchemaType<typeof Unit>;