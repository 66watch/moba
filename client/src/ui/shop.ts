/**
 * Назначение: Магазин предметов и система байбека.
 * Экспорты: createShop.
 * Зависимости: @moba/shared.
 */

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

.moba-shop-ui * {
  box-sizing: border-box;
}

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

.shop-toggle:hover {
  background: #334155;
}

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
  position: relative;
  padding: 12px;
  margin-bottom: 9px;
  background: #1e293b;
  border: 1px solid #475569;
  border-radius: 8px;
}

.shop-item.unavailable {
  opacity: .4;
}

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
  padding: 7px 17px;
  color: #111827;
  background: #facc15;
  border: none;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
}

.shop-buy:hover:not(:disabled) {
  background: #fde047;
}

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

.shop-buyback:hover:not(:disabled) {
  background: #fde047;
}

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

  .shop-buyback {
    bottom: 110px;
  }
}
`;

export function createShop(options: ShopOptions) {
  const styleElement = document.createElement("style");
  styleElement.textContent = style;
  document.head.appendChild(styleElement);

  const root = document.createElement("div");
  root.className = "moba-shop-ui";

  let isOpen = false;
  let currentState: ShopState = {
    me: null,
    timeSec: 0,
  };

  // Кнопка открытия магазина.
  const toggleButton = document.createElement("button");
  toggleButton.className = "shop-toggle";
  toggleButton.textContent = "Магазин (B)";
  toggleButton.onclick = () => toggle();

  // Панель магазина.
  const panel = document.createElement("div");
  panel.className = "shop-panel";
  panel.style.display = "none";

  const header = document.createElement("div");
  header.className = "shop-header";

  const title = document.createElement("div");
  title.className = "shop-title";
  title.textContent = "МАГАЗИН";

  const gold = document.createElement("div");
  gold.className = "shop-gold";
  gold.textContent = "Золото: 0";

  const closeButton = document.createElement("button");
  closeButton.className = "shop-close";
  closeButton.textContent = "✕";
  closeButton.onclick = () => toggle();

  const headerLeft = document.createElement("div");
  headerLeft.append(title, gold);

  header.append(headerLeft, closeButton);

  // Список предметов.
  const list = document.createElement("div");
  list.className = "shop-list";

  const itemElements = ITEMS.map((item) => {
    const card = document.createElement("div");
    card.className = "shop-item";

    const top = document.createElement("div");
    top.className = "shop-item-top";

    const name = document.createElement("div");
    name.className = "shop-item-name";
    name.textContent = item.name;

    const cost = document.createElement("div");
    cost.className = "shop-item-cost";
    cost.textContent = `${item.cost} золота`;

    top.append(name, cost);

    const description = document.createElement("div");
    description.className = "shop-item-description";
    description.textContent = item.description;

    const bottom = document.createElement("div");
    bottom.className = "shop-item-bottom";

    const count = document.createElement("div");
    count.className = "shop-item-count";
    count.textContent = "Куплено: 0";

    const buyButton = document.createElement("button");
    buyButton.className = "shop-buy";
    buyButton.textContent = "Купить";

    buyButton.onclick = () => {
      const me = currentState.me;

      if (!me || me.hp <= 0 || me.gold < item.cost) return;

      options.onBuy(item.id);
    };

    bottom.append(count, buyButton);
    card.append(top, description, bottom);
    list.appendChild(card);

    return {
      id: item.id,
      cost: item.cost,
      card,
      count,
      buyButton,
    };
  });

  const footer = document.createElement("div");
  footer.className = "shop-footer";
  footer.textContent = "Нажмите B, чтобы открыть или закрыть магазин";

  panel.append(header, list, footer);

  // Кнопка байбека.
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

  // Переключение магазина.
  function toggle() {
    isOpen = !isOpen;
    panel.style.display = isOpen ? "flex" : "none";
    toggleButton.textContent = isOpen ? "Закрыть магазин" : "Магазин (B)";
  }

  // Открытие клавишей B.
  function handleKeyDown(event: KeyboardEvent) {
    if (
      event.code === "KeyB" &&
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

  // Обновление интерфейса.
  function update(state: ShopState) {
    currentState = state;

    const me = state.me;
    const alive = !!me && me.hp > 0;
    const playerGold = me?.gold ?? 0;

    gold.textContent = `Золото: ${playerGold}`;

    // Считаем предметы в инвентаре.
    const inventory = (me?.items ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    // Обновляем доступность покупок.
    for (const element of itemElements) {
      const count = inventory.filter((id) => id === element.id).length;

      const canBuy =
        alive &&
        playerGold >= element.cost;

      element.count.textContent = `Куплено: ${count}`;
      element.buyButton.disabled = !canBuy;

      element.card.classList.toggle("unavailable", !canBuy);
    }

    // Обновляем байбек.
    if (!me || me.hp > 0) {
      buybackButton.style.display = "none";
      return;
    }

    buybackButton.style.display = "block";

    const cooldown = Math.max(0, me.buybackCd);
    const buybackCost = Math.floor(200 + me.netWorth / 13);

    if (cooldown > 0) {
      buybackButton.textContent =
        `Байбек: ${Math.ceil(cooldown)} с`;

      buybackButton.disabled = true;
    } else {
      buybackButton.textContent =
        `Выкупиться — ${buybackCost} золота`;

      buybackButton.disabled = playerGold < buybackCost;
    }
  }

  // Удаление интерфейса.
  function destroy() {
    window.removeEventListener("keydown", handleKeyDown);
    root.remove();
    styleElement.remove();
  }

  return {
    update,
    toggle,
    destroy,
  };
}