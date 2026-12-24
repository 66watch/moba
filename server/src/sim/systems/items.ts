/**
 * Назначение: Система предметов (покупка, бонусы к статам).
 * Экспорты: tryBuyItem.
 * Зависимости: @moba/shared, ../World.
 */

import { ITEMS } from "@moba/shared";
import type { World } from "../World";

/** Покупка предмета героем. Возвращает true при успехе. */
export function tryBuyItem(world: World, id: string, itemId: string): boolean {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero" || unit.hp <= 0) return false;

  const item = ITEMS.find((i) => i.id === itemId);
  if (!item) return false;
  if (unit.gold < item.cost) return false;

  // Списываем золото
  unit.gold -= item.cost;
  unit.netWorth = Math.max(0, unit.netWorth); // netWorth не уменьшаем (это стоимость героя)

  // Применяем бонусы
  if (item.hp) {
    unit.maxHp += item.hp;
    unit.hp = Math.min(unit.maxHp, unit.hp + item.hp);
  }
  if (item.mana) {
    unit.maxMana += item.mana;
    unit.mana = Math.min(unit.maxMana, unit.mana + item.mana);
  }
  if (item.damage) unit.bonusDamage += item.damage;
  if (item.armor) unit.bonusArmor += item.armor;
  if (item.moveSpeed) unit.bonusMoveSpeed += item.moveSpeed;

  // Запоминаем предмет
  const list = unit.items ? unit.items.split(",") : [];
  list.push(item.id);
  unit.items = list.join(",");
  unit.netWorth += item.cost;

  return true;
}