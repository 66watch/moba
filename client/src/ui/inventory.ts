/**
 * Назначение: Отображение инвентаря игрока из семи слотов.
 * Экспорты: createInventory.
 * Зависимости: @moba/shared.
 */

import { itemIcon } from "./icons";
import { ITEMS, type Unit } from "@moba/shared";

type InventoryState = {
  me: Unit | null;
};

const style = `
.moba-inventory {
  position: fixed;
  z-index: 1050;
  left: 24px;
  bottom: 172px;
  display: flex;
  gap: 6px;
  padding: 8px;
  background: rgba(12, 18, 30, .94);
  border: 1px solid #475569;
  border-radius: 9px;
  pointer-events: auto;
  font-family: Arial, sans-serif;
  user-select: none;
}

.moba-inventory * {
  box-sizing: border-box;
}

.inventory-slot {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: #1e293b;
  border: 2px solid #475569;
  border-radius: 7px;
  color: white;
  font-size: 19px;
  font-weight: bold;
  cursor: default;
  transition: background .15s, border-color .15s;
}

.inventory-slot.empty {
  background: rgba(30, 41, 59, .5);
  border-color: #334155;
}

.inventory-slot.tier-1 {
  border-color: #94a3b8;
  color: #cbd5e1;
}

.inventory-slot.tier-2 {
  border-color: #3b82f6;
  color: #93c5fd;
  background: #172554;
}

.inventory-slot.tier-3 {
  border-color: #eab308;
  color: #fde047;
  background: #422006;
}

.inventory-slot:hover {
  filter: brightness(1.25);
}

@media (max-width: 1100px) {
  .moba-inventory {
    left: 10px;
    bottom: 105px;
    display: grid;
    grid-template-columns: repeat(4, 60px);
  }
}

@media (max-width: 500px) {
  .moba-inventory {
    grid-template-columns: repeat(4, 48px);
    gap: 4px;
    padding: 5px;
  }

  .inventory-slot {
    width: 48px;
    height: 48px;
  }
}
`;

export function createInventory() {
  const styleElement = document.createElement("style");
  styleElement.textContent = style;
  document.head.appendChild(styleElement);

  const root = document.createElement("div");
  root.className = "moba-inventory";

  const slots = Array.from({ length: 7 }, () => {
    const slot = document.createElement("div");
    slot.className = "inventory-slot empty";
    slot.textContent = "";

    root.appendChild(slot);
    return slot;
  });

  document.body.appendChild(root);
  // pointerdown: содержимое слотов перерисовывается, обычный click теряется
  slots.forEach((slot, index) => slot.addEventListener("pointerdown", () =>
    dispatchEvent(new CustomEvent("use-item", { detail: index }))));

  function update(state: InventoryState) {
    const inventory = (state.me?.inventory ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    slots.forEach((slot, index) => {
      const itemId = inventory[index];

      slot.className = "inventory-slot";
      slot.textContent = "";
      slot.removeAttribute("title");

      if (!itemId) {
        slot.classList.add("empty");
        return;
      }

      const item = ITEMS.find((entry) => entry.id === itemId);

      if (!item) {
        slot.textContent = itemId.slice(0, 2).toUpperCase();
        slot.title = itemId;
        slot.classList.add("tier-1");
        return;
      }

      const tier = item.tier ?? 1;

      slot.classList.add(
        tier >= 3 ? "tier-3" : tier === 2 ? "tier-2" : "tier-1",
      );

      // Первые две буквы названия.
      slot.innerHTML = itemIcon(item.id);
      slot.title = `${item.name}\n${item.description}${item.active ? `\nКлавиша ${index + 1}` : ""}`;
      const left = state.me?.itemCds?.split(",").find((c) => c.startsWith(`${item.id}:`))?.split(":")[1];
      slot.style.opacity = left ? "0.45" : "1";
      if (item.active) {
        const label = document.createElement("b");
        label.textContent = left ? `${left}с` : String(index + 1);
        label.style.cssText = "position:absolute;color:#fff;font:bold 13px Arial;text-shadow:0 0 4px #000";
        slot.appendChild(label);
      }
    });
  }

  function destroy() {
    root.remove();
    styleElement.remove();
  }

  return { update, destroy };
}