/**
 * Назначение: Главное меню и выбор героя.
 * Экспорты: createMainMenu.
 * Зависимости: нет.
 */

import type { HeroId } from "@moba/shared";
export type { HeroId };

export interface MainMenuOptions {
  onStart: (heroId: HeroId) => void;
}

const HERO_CARDS: { id: HeroId; name: string; desc: string; color: string }[] = [
  {
    id: "warrior",
    name: "Воин",
    desc: "Ближний бой, много HP и брони. Рывок, круговая атака, боевой клич.",
    color: "#3b82f6",
  },
  {
    id: "mage",
    name: "Маг",
    desc: "Дальний бой, много маны. Огненный шар, телепорт, AoE-взрыв.",
    color: "#8b5cf6",
  },
  { id: "archer", name: "Лучница", color: "#22c55e", desc: "Дальний бой. Пронзающая стрела, отскок, град стрел." },
  { id: "paladin", name: "Паладин", color: "#facc15", desc: "Танк. Удар щитом, освящение, мощное лечение." },
  { id: "assassin", name: "Ассасин", color: "#f43f5e", desc: "Быстрый убийца. Теневой шаг, веер клинков, нож." },
];

const style = `
.moba-menu {
  position: fixed; inset: 0; z-index: 2000;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: radial-gradient(circle at 50% 30%, #162033, #06090f 70%);
  color: #f8fafc; font-family: Arial, sans-serif;
}
.moba-menu h1 {
  margin: 0 0 8px; font-size: 56px; letter-spacing: 4px;
  color: #facc15; text-shadow: 0 0 24px rgba(250,204,21,.35);
}
.moba-menu p { margin: 0 0 36px; color: #94a3b8; font-size: 16px; }
.menu-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; max-width: 920px; }
.menu-card {
  width: 280px; padding: 22px; cursor: pointer;
  background: rgba(15,23,42,.92); border: 2px solid #334155; border-radius: 14px;
  transition: transform .15s, border-color .15s, box-shadow .15s;
}
.menu-card:hover {
  transform: translateY(-6px); border-color: #facc15;
  box-shadow: 0 12px 32px rgba(250,204,21,.18);
}
.menu-card-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
.menu-card-desc { color: #94a3b8; font-size: 14px; line-height: 1.5; }
.menu-card-play {
  margin-top: 18px; padding: 10px 16px; text-align: center;
  background: #facc15; color: #111827; font-weight: bold; border-radius: 8px;
}
`;

export function createMainMenu(options: MainMenuOptions) {
  const styleEl = document.createElement("style");
  styleEl.textContent = style;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  root.className = "moba-menu";

  const title = document.createElement("h1");
  title.textContent = "MOBA 5v5";

  const subtitle = document.createElement("p");
  subtitle.textContent = "Выбери героя и в бой";

  const cards = document.createElement("div");
  cards.className = "menu-cards";

  for (const hero of HERO_CARDS) {
    const card = document.createElement("div");
    card.className = "menu-card";

    const name = document.createElement("div");
    name.className = "menu-card-title";
    name.textContent = hero.name;
    name.style.color = hero.color;

    const desc = document.createElement("div");
    desc.className = "menu-card-desc";
    desc.textContent = hero.desc;

    const play = document.createElement("div");
    play.className = "menu-card-play";
    play.textContent = "Играть";

    card.append(name, desc, play);
    card.onclick = () => {
      destroy();
      options.onStart(hero.id);
    };
    cards.appendChild(card);
  }

  root.append(title, subtitle, cards);
  document.body.appendChild(root);

  function destroy() {
    root.remove();
    styleEl.remove();
  }

  return { destroy };
}