/**
 * Назначение: Окно выбора талантов.
 * Экспорты: createTalents.
 * Зависимости: @moba/shared.
 */

import type { Unit } from "@moba/shared";

const OPTIONS = { 10: ["+400 здоровья", "+20% урона"], 15: ["+50 скорости", "-25% перезарядки"] };

export function createTalents(onPick: (tier: number, choice: number) => void) {
  const panel = document.createElement("div");
  panel.style.cssText = "position:fixed;left:16px;top:270px;z-index:1300;display:none;width:230px;font:bold 14px Arial;color:#facc15";
  const title = document.createElement("div");
  panel.appendChild(title);
  let tier = 10;
  const buttons = [1, 2].map((choice) => {
    const b = document.createElement("button");
    b.style.cssText = "display:block;width:100%;margin-top:6px;padding:10px;border-radius:8px;border:2px solid #facc15;" +
      "background:#111827;color:#fff;font:inherit;cursor:pointer";
    b.onclick = () => {
      b.blur();
      onPick(tier, choice);
    };
    panel.appendChild(b);
    return b;
  });
  document.body.appendChild(panel);

  const update = (me: Unit | undefined) => {
    const next = me && me.level >= 10 && !me.t10 ? 10 : me && me.level >= 15 && !me.t15 ? 15 : 0;
    panel.style.display = next ? "block" : "none";
    if (!next) return;
    tier = next;
    const text = `Талант ${next} уровня`;
    if (title.textContent === text) return;
    title.textContent = text;
    buttons.forEach((b, i) => (b.textContent = OPTIONS[next][i]));
  };

  return { update };
}
