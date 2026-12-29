/**
 * Назначение: Магазин предметов, улучшения и система байбека.
 * Экспорты: createShop.
 * Зависимости: @moba/shared.
 */

import { itemIcon } from "./icons";
import { ITEMS, type Unit } from "@moba/shared";

type ShopState = {
  me: Unit | null;
  timeSec: number;
};

type ShopOptions = {
  onBuy: (itemId: string) => void;
  onBuyback: () => void;
};

const style = `
.moba-shop-ui {
  position: fixed;
  inset: 0;
  z-index: 1100;
  pointer-events: none;
  color: #f8fafc;
  font-family: Arial, sans-serif;
  user-select: none;
}

.moba-shop-ui * { box-sizing: border-box; }

.shop-toggle {
  position: absolute;
  right: 24px;
  bottom: 24px;
  padding: 12px 24px;
  background: #1e293b;
  color: #facc15;
  border: 1px solid #64748b;
  border-radius: 8px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
  pointer-events: auto;
}

.shop-toggle:hover { background: #334155; }

.shop-panel {
  position: absolute;
  top: 75px;
  right: 24px;
  bottom: 85px;
  width: 360px;
  max-width: calc(100vw - 32px);
  display: flex;
  flex-direction: column;
  background: rgba(12, 18, 30, .97);
  border: 1px solid #475569;
  border-radius: 12px;
  overflow: hidden;
  pointer-events: auto;
}

.shop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #475569;
  background: #1e293b;
}

.shop-title {
  font-size: 20px;
  font-weight: bold;
  color: #facc15;
}

.shop-gold {
  color: #facc15;
  font-size: 15px;
  font-weight: bold;
}

.shop-close {
  padding: 5px 10px;
  background: #334155;
  border: 0;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}

.shop-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.shop-item {
  padding: 12px;
  margin-bottom: 9px;
  background: #1e293b;
  border: 1px solid #475569;
  border-radius: 8px;
}

.shop-item.unavailable { opacity: .4; }

.shop-item-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.shop-item-name {
  font-size: 15px;
  font-weight: bold;
  color: #f8fafc;
}

.shop-item-cost {
  color: #facc15;
  font-size: 14px;
  font-weight: bold;
  white-space: nowrap;
}

.shop-tier {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 6px;
  border-radius: 4px;
  background: #475569;
  color: #e2e8f0;
  font-size: 10px;
}

.shop-item-description {
  margin-top: 7px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.5;
}

.shop-item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.shop-item-count {
  color: #94a3b8;
  font-size: 12px;
}

.shop-buy {
  padding: 7px 12px;
  color: #111827;
  background: #facc15;
  border: none;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
}

.shop-buy:hover:not(:disabled) { background: #fde047; }

.shop-buy:disabled {
  background: #475569;
  color: #94a3b8;
  cursor: not-allowed;
}

.shop-footer {
  padding: 10px 14px;
  border-top: 1px solid #475569;
  color: #94a3b8;
  font-size: 12px;
  text-align: center;
}

.shop-buyback {
  position: absolute;
  bottom: 125px;
  left: 50%;
  transform: translateX(-50%);
  min-width: 190px;
  padding: 11px 20px;
  color: #111827;
  background: #facc15;
  border: 1px solid #eab308;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  pointer-events: auto;
  white-space: nowrap;
}

.shop-buyback:hover:not(:disabled) { background: #fde047; }

.shop-buyback:disabled {
  background: #475569;
  border-color: #64748b;
  color: #cbd5e1;
  cursor: not-allowed;
}

@media (max-width: 700px) {
  .shop-panel {
    right: 10px;
    top: 60px;
    bottom: 75px;
    width: 320px;
  }

  .shop-toggle {
    right: 10px;
    bottom: 12px;
  }

  .shop-buyback { bottom: 110px; }
}
`;

export function createShop(options: ShopOptions) {
  const styleElement = document.createElement("style");
  styleElement.textContent = style;
  document.head.appendChild(styleElement);

  const root = document.createElement("div");
  root.className = "moba-shop-ui";

  let isOpen = false;
  let currentState: ShopState = { me: null, timeSec: 0 };

  const toggleButton = document.createElement("button");
  toggleButton.className = "shop-toggle";
  toggleButton.textContent = "Магазин (P)";

  const panel = document.createElement("div");
  panel.className = "shop-panel";
  panel.style.display = "none";

  const header = document.createElement("div");
  header.className = "shop-header";

  const headerLeft = document.createElement("div");

  const title = document.createElement("div");
  title.className = "shop-title";
  title.textContent = "МАГАЗИН";

  const gold = document.createElement("div");
  gold.className = "shop-gold";

  headerLeft.append(title, gold);

  const closeButton = document.createElement("button");
  closeButton.className = "shop-close";
  closeButton.textContent = "✕";

  header.append(headerLeft, closeButton);

  const list = document.createElement("div");
  list.className = "shop-list";

  const itemElements = ITEMS.map((item) => {
    const card = document.createElement("div");
    card.className = "shop-item";

    const top = document.createElement("div");
    top.className = "shop-item-top";

    const nameContainer = document.createElement("div");

    const name = document.createElement("span");
    name.className = "shop-item-name";
    name.textContent = item.name;

    nameContainer.appendChild(name);

    if (item.tier != null) {
      const tier = document.createElement("span");
      tier.className = "shop-tier";
      tier.textContent = `Ур. ${item.tier}`;
      nameContainer.appendChild(tier);
    }

    const cost = document.createElement("div");
    cost.className = "shop-item-cost";
    cost.textContent = `${item.cost} золота`;

    const icon = document.createElement("div");
    icon.innerHTML = itemIcon(item.id, 48);
    top.append(icon, nameContainer, cost);

    const description = document.createElement("div");
    description.className = "shop-item-description";
    description.textContent = item.description;

    const bottom = document.createElement("div");
    bottom.className = "shop-item-bottom";

    const count = document.createElement("div");
    count.className = "shop-item-count";

    const buyButton = document.createElement("button");
    buyButton.className = "shop-buy";

    buyButton.onclick = () => {
      const me = currentState.me;
      if (!me || me.hp <= 0) return;

      const inventory = me.inventory
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      const oldItem = inventory
        .map((id) => ITEMS.find((entry) => entry.id === id))
        .find(
          (entry) =>
            entry?.upgradesTo === item.id &&
            entry.upgradeCost != null,
        );

      if (oldItem) {
        if (me.gold < oldItem.upgradeCost!) return;
      } else {
        if (inventory.length >= 7 || me.gold < item.cost) return;
      }

      options.onBuy(item.id);
    };

    bottom.append(count, buyButton);
    card.append(top, description, bottom);
    list.appendChild(card);

    return { item, card, count, buyButton };
  });

  const footer = document.createElement("div");
  footer.className = "shop-footer";
  footer.textContent = "Нажмите B, чтобы открыть или закрыть магазин";

  panel.append(header, list, footer);

  const buybackButton = document.createElement("button");
  buybackButton.className = "shop-buyback";
  buybackButton.style.display = "none";

  buybackButton.onclick = () => {
    const me = currentState.me;

    if (!me || me.hp > 0 || me.buybackCd > 0) return;

    const cost = Math.floor(200 + me.netWorth / 13);
    if (me.gold < cost) return;

    options.onBuyback();
  };

  root.append(panel, toggleButton, buybackButton);
  document.body.appendChild(root);

  function toggle() {
    isOpen = !isOpen;
    panel.style.display = isOpen ? "flex" : "none";
    toggleButton.textContent = isOpen
      ? "Закрыть магазин"
      : "Магазин (P)";
  }

  toggleButton.onclick = toggle;
  closeButton.onclick = toggle;

  function handleKeyDown(event: KeyboardEvent) {
    if (
      event.code === "KeyP" &&
      !event.repeat &&
      !(event.target instanceof HTMLInputElement) &&
      !(event.target instanceof HTMLTextAreaElement) &&
      !(event.target instanceof HTMLSelectElement)
    ) {
      event.preventDefault();
      toggle();
    }
  }

  window.addEventListener("keydown", handleKeyDown);

  function update(state: ShopState) {
    currentState = state;

    const me = state.me;
    const alive = !!me && me.hp > 0;
    const playerGold = me?.gold ?? 0;

    gold.textContent = `Золото: ${playerGold}`;

    const inventory = (me?.inventory ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    for (const element of itemElements) {
      const { item } = element;

      const count = inventory.filter((id) => id === item.id).length;

      const oldItem = inventory
        .map((id) => ITEMS.find((entry) => entry.id === id))
        .find(
          (entry) =>
            entry?.upgradesTo === item.id &&
            entry.upgradeCost != null,
        );

      const isUpgrade = !!oldItem;
      const upgradeCost = oldItem?.upgradeCost ?? 0;
      const hasSlot = inventory.length < 7;

      const canBuy = alive && (
        isUpgrade
          ? playerGold >= upgradeCost
          : hasSlot && playerGold >= item.cost
      );

      element.count.textContent = `Куплено: ${count}`;

      if (isUpgrade) {
        element.buyButton.textContent =
          `Апгрейд (${upgradeCost} золота)`;
      } else if (!hasSlot) {
        element.buyButton.textContent = "Нет слотов";
      } else {
        element.buyButton.textContent = "Купить";
      }

      element.buyButton.disabled = !canBuy;
      element.card.classList.toggle("unavailable", !canBuy);
    }

    // Обновляем байбек.
    if (!me || me.hp > 0) {
      buybackButton.style.display = "none";
      return;
    }

    const cooldown = Math.max(0, me.buybackCd);
    const buybackCost = Math.floor(200 + me.netWorth / 13);

    if (cooldown > 0) {
      buybackButton.style.display = "block";
      buybackButton.textContent = `Байбек: ${Math.ceil(cooldown)} с`;
      buybackButton.disabled = true;
    } else {
      buybackButton.style.display = "block";
      buybackButton.textContent =
        `Выкупиться — ${buybackCost} золота`;
      buybackButton.disabled = playerGold < buybackCost;
    }
  }

  function destroy() {
    window.removeEventListener("keydown", handleKeyDown);
    root.remove();
    styleElement.remove();
  }

  return { update, toggle, destroy };
}