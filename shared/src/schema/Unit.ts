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
  rCd: t.float32().default(0),
  qLvl: t.uint8().default(0),
  wLvl: t.uint8().default(0),
  eLvl: t.uint8().default(0),
  rLvl: t.uint8().default(0),
  tpCd: t.float32().default(0),
  stun: t.float32().default(0),
  wardCd: t.float32().default(0),
  t10: t.uint8().default(0), // таланты: 0 не выбран, 1 или 2
  t15: t.uint8().default(0),
  dragon: t.uint8().default(0), // убитые драконы: +8% урона за каждого
  itemCds: t.string().default(""), // "id:секунды,..."
  castSeq: t.uint8().default(0),
  castSlot: t.uint8().default(0),
  castX: t.float32().default(0), // куда направлен последний каст
  castY: t.float32().default(0),
  gold: t.float32().default(0),
  xp: t.float32().default(0),
  level: t.uint8().default(1),
  deaths: t.uint8().default(0),
  recall: t.float32().default(0), // секунд до телепорта на базу
  buff: t.float32().default(0), // секунд усиления от босса
  bonusDamage: t.float32().default(0),
  bonusArmor: t.float32().default(0),
  bonusMoveSpeed: t.float32().default(0),
  items: t.string().default(""),
  inventory: t.string().default(""), // 7 слотов через запятую
  buybackPenalty: t.uint8().default(0),
  buybackCd: t.float32().default(0),
  netWorth: t.float32().default(0),
  ready: t.boolean().default(false),
  heroChosen: t.boolean().default(false),
}, "Unit");
export type Unit = SchemaType<typeof Unit>;