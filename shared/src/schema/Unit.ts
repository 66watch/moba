/**
 * Назначение: Схема состояния юнита для синхронизации по сети.
 * Экспорты: Unit.
 * Зависимости: @colyseus/schema.
 */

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
  attackSeq: t.uint8().default(0),
  respawnIn: t.uint8().default(0),
  qCd: t.float32().default(0),
  wCd: t.float32().default(0),
  eCd: t.float32().default(0),
  castSeq: t.uint8().default(0),
  castSlot: t.uint8().default(0),
  gold: t.float32().default(0),
  xp: t.float32().default(0),
  level: t.uint8().default(1),
  // Бонусы от предметов
  bonusDamage: t.float32().default(0),
  bonusArmor: t.float32().default(0),
  bonusMoveSpeed: t.float32().default(0),
  items: t.string().default(""),
  // Байбек
  buybackPenalty: t.uint8().default(0), // +25 к следующему респавну
  buybackCd: t.float32().default(0), // кулдаун байбека
  netWorth: t.float32().default(0), // золото + стоимость предметов
}, "Unit");
export type Unit = SchemaType<typeof Unit>;