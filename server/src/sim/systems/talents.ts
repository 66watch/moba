/**
 * Назначение: Выбор талантов на 10 и 15 уровне.
 * Экспорты: chooseTalent.
 * Зависимости: ../World.
 */

import type { World } from "../World";
import { recalcBonuses } from "./items";

export function chooseTalent(world: World, id: string, tier: number, choice: number) {
  const unit = world.state.units.get(id);
  if (!unit || unit.kind !== "hero" || (choice !== 1 && choice !== 2)) return;
  if (tier === 10 && unit.level >= 10 && !unit.t10) {
    unit.t10 = choice;
    if (choice === 1) {
      unit.maxHp += 400;
      if (unit.hp > 0) unit.hp += 400;
    }
  } else if (tier === 15 && unit.level >= 15 && !unit.t15) {
    unit.t15 = choice;
    recalcBonuses(world, id);
  }
}
