/**
 * Назначение: Система предметов (покупка в слоты, апгрейды, бонусы).
 * Экспорты: tryBuyItem, recalcBonuses.
 * Зависимости: @moba/shared, ../World.
 */

import { ITEMS, type Item } from "@moba/shared";
import type { World } from "../World";

const MAX_SLOTS = 7;

/** Пересчитывает бонусы от инвентаря (damage, armor, moveSpeed). HP/мана — через applyItemEffect. */
export function recalcBonuses(world: World, id: string) {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero") return;

  let bonusDamage = 0;
  let bonusArmor = 0;
  let bonusMoveSpeed = 0;

  const slots = unit.inventory.split(",").filter(Boolean);
  for (const itemId of slots) {
    const item = ITEMS.find((i) => i.id === itemId);
    if (!item) continue;
    bonusDamage += item.damage ?? 0;
    bonusArmor += item.armor ?? 0;
    bonusMoveSpeed += item.moveSpeed ?? 0;
  }

  unit.bonusDamage = bonusDamage;
  unit.bonusArmor = bonusArmor;
  unit.bonusMoveSpeed = bonusMoveSpeed + (unit.t15 === 1 ? 50 : 0);
}

/** Покупка или апгрейд предмета. Возвращает true при успехе. */
export function tryBuyItem(world: World, id: string, itemId: string): boolean {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero" || unit.hp <= 0) return false;

  const item = ITEMS.find((i) => i.id === itemId);
  if (!item) return false;

  const slots = unit.inventory ? unit.inventory.split(",") : [];

  // Проверяем, есть ли предмет, который можно апгрейдить в этот itemId
  const upgradeIndex = slots.findIndex((sid) => {
    const old = ITEMS.find((i) => i.id === sid);
    return old?.upgradesTo === itemId;
  });

  if (upgradeIndex >= 0) {
    // Апгрейд
    const oldItem = ITEMS.find((i) => i.id === slots[upgradeIndex])!;
    const cost = oldItem.upgradeCost ?? item.cost;
    if (unit.gold < cost) return false;

    unit.gold -= cost;
    removeItemStats(unit, oldItem);
    slots[upgradeIndex] = itemId;
    addItemStats(unit, item);
    unit.inventory = slots.join(",");
    unit.netWorth += cost;
    recalcBonuses(world, id);
    return true;
  }

  // Обычная покупка в свободный слот
  if (unit.gold < item.cost) return false;
  if (slots.length >= MAX_SLOTS) return false;

  unit.gold -= item.cost;
  slots.push(itemId);
  unit.inventory = slots.join(",");
  addItemStats(unit, item);
  unit.netWorth += item.cost;
  recalcBonuses(world, id);
  return true;
}

/** Применяет бонусы item к юниту (HP/мана). */
function addItemStats(unit: any, item: Item) {
  if (item.hp) {
    unit.maxHp += item.hp;
    unit.hp = Math.min(unit.maxHp, unit.hp + item.hp);
  }
  if (item.mana) {
    unit.maxMana += item.mana;
    unit.mana = Math.min(unit.maxMana, unit.mana + item.mana);
  }
}

/** Снимает бонусы item с юнита (при апгрейде). */
function removeItemStats(unit: any, item: Item) {
  if (item.hp) {
    unit.maxHp = Math.max(0, unit.maxHp - item.hp);
    unit.hp = Math.min(unit.hp, unit.maxHp);
  }
  if (item.mana) {
    unit.maxMana = Math.max(0, unit.maxMana - item.mana);
    unit.mana = Math.min(unit.mana, unit.maxMana);
  }
}