/**
 * Назначение: Лесные лагеря, боссы и руны (появление, подбор).
 * Экспорты: bossSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { BOSS_FIRST_SEC, BOSS_PITS, BOSS_RESPAWN_SEC, CAMPS, RUNE_SPOTS, UNITS, Unit } from "@moba/shared";
import type { World } from "../World";

type Monster = "wolf" | "spider" | "golem" | "ogre" | "lich" | "dragon" | "titan";
// лагеря идут зеркальными парами, так что обе стороны равны
const CAMP_TYPES: [Monster, number][] = [["wolf", 3], ["spider", 4], ["golem", 2], ["ogre", 1], ["wolf", 3], ["golem", 2]];
const RUNES = ["gold", "power", "heal"];

const timers = new WeakMap<World, Map<string, number>>();

export function bossSystem(world: World, dt: number) {
  let left = timers.get(world);
  if (!left) timers.set(world, (left = new Map()));
  const units = world.state.units;

  /** Отсчитывает таймер группы и сообщает, пора ли её создавать. */
  const due = (key: string, ids: string[], first: number, again: number) => {
    if (ids.some((id) => units.has(id))) return false;
    const rest = (left.get(key) ?? first) - dt;
    left.set(key, rest > 0 ? rest : again);
    return rest <= 0;
  };

  const spawn = (id: string, kind: string, type: string, x: number, y: number, hp: number) => {
    const unit = new Unit();
    unit.assign({ kind, team: 2, x, y, hp, maxHp: hp, mana: 0, maxMana: 0 });
    unit.heroId = type as Unit["heroId"];
    units.set(id, unit);
  };

  const scale = 1 + world.time / 1200;

  CAMPS.forEach((camp, i) => {
    const [type, count] = CAMP_TYPES[Math.floor(i / 2) % CAMP_TYPES.length];
    const ids = Array.from({ length: count }, (_, n) => `neutral_${i}_${n}`);
    if (!due(`camp${i}`, ids, 60, 90)) return;
    ids.forEach((id, n) => spawn(id, "neutral", type,
      camp.x + (n - (count - 1) / 2) * 90, camp.y + (n % 2) * 70, UNITS[type].maxHp * scale));
  });

  BOSS_PITS.forEach((pit, i) => {
    const type = i === 0 ? "lich" : "dragon";
    if (due(`boss${i}`, [`boss_${i}`], BOSS_FIRST_SEC, BOSS_RESPAWN_SEC)) {
      spawn(`boss_${i}`, "boss", type, pit.x, pit.y, UNITS[type].maxHp * scale);
    }
  });

  // мировой босс в центре карты на 25-й минуте
  if (due("titan", ["titan"], 1500, 600)) spawn("titan", "boss", "titan", 4500, 4500, UNITS.titan.maxHp);

  RUNE_SPOTS.forEach((spot, i) => {
    const id = `rune_${i}`;
    if (due(id, [id], 90, 120)) {
      spawn(id, "rune", RUNES[Math.floor(Math.random() * RUNES.length)], spot.x, spot.y, 1);
      return;
    }
    const rune = units.get(id);
    if (!rune) return;
    for (const hero of units.values()) {
      if (hero.kind !== "hero" || hero.hp <= 0 || Math.hypot(hero.x - rune.x, hero.y - rune.y) > 110) continue;
      const type = rune.heroId as string;
      if (type === "gold") {
        hero.gold += 150;
        hero.netWorth += 150;
      } else if (type === "power") hero.buff = Math.max(hero.buff, 60);
      else {
        hero.hp = hero.maxHp;
        hero.mana = hero.maxMana;
      }
      units.delete(id);
      break;
    }
  });
}
