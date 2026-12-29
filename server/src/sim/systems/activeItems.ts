/**
 * Назначение: Активные предметы и расходники.
 * Экспорты: useItem, itemSystem.
 * Зависимости: @moba/shared, ../World.
 */

import { ITEMS, type Point, type Unit } from "@moba/shared";
import type { World } from "../World";
import { hit, schedule } from "./delayed";
import { recalcBonuses } from "./items";
import { stun } from "./skills";
import { canAttack } from "./targeting";

const cooldowns = new WeakMap<Unit, Map<string, number>>();

export function useItem(world: World, id: string, slot: number, at: Point) {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero" || unit.hp <= 0 || unit.stun > 0) return;
  const slots = unit.inventory.split(",").filter(Boolean);
  const item = ITEMS.find((i) => i.id === slots[slot]);
  const active = item?.active;
  if (!item || !active || unit.mana < active.mana) return;
  let cds = cooldowns.get(unit);
  if (!cds) cooldowns.set(unit, (cds = new Map()));
  if (cds.has(item.id)) return;

  const { kind, value, range } = active;
  if (kind === "heal" || kind === "mana") {
    let left = 8;
    schedule(world, (dt) => {
      if (unit.hp <= 0) return true;
      const gain = (value / 8) * Math.min(dt, left);
      if (kind === "heal") unit.hp = Math.min(unit.maxHp, unit.hp + gain);
      else unit.mana = Math.min(unit.maxMana, unit.mana + gain);
      return (left -= dt) <= 0;
    });
    slots.splice(slot, 1);
    unit.inventory = slots.join(",");
    recalcBonuses(world, id);
  } else if (kind === "blink") {
    const d = Math.hypot(at.x - unit.x, at.y - unit.y) || 1;
    const k = Math.min(range, d) / d;
    unit.x += (at.x - unit.x) * k;
    unit.y += (at.y - unit.y) * k;
  } else {
    // цель: вражеский герой у курсора, для дагона подойдёт и крип
    const dist = (p: Point) => Math.hypot(p.x - at.x, p.y - at.y);
    const [target] = [...world.state.units]
      .filter(([tid, t]) => (t.kind === "hero" || (kind === "nuke" && (t.kind === "creep" || t.kind === "neutral"))) &&
        canAttack(world, unit, tid, t) && dist(t) < 250 && Math.hypot(t.x - unit.x, t.y - unit.y) <= range)
      .sort((a, b) => dist(a[1]) - dist(b[1]));
    if (!target) return;
    if (kind === "nuke") hit(world, target[0], target[1], value, unit.team, true);
    else stun(target[1], value);
  }
  unit.mana -= active.mana;
  if (active.cooldown) cds.set(item.id, active.cooldown);
}

export function itemSystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    const cds = cooldowns.get(unit);
    if (!cds) continue;
    for (const [itemId, left] of cds) {
      if (left <= dt) cds.delete(itemId);
      else cds.set(itemId, left - dt);
    }
    const text = [...cds].map(([itemId, left]) => `${itemId}:${Math.ceil(left)}`).join(",");
    if (unit.itemCds !== text) unit.itemCds = text;
  }
}
