/**
 * Назначение: Ранги скиллов, кнопки прокачки и готовность телепорта.
 * Экспорты: createSkillLevels.
 * Зависимости: @moba/shared.
 */

import { RANK_KEYS, SKILLS, canLearn, skillPoints, type HeroId, type Unit } from "@moba/shared";

export function createSkillLevels(onLearn: (slot: number) => void) {
  const panel = document.createElement("div");
  panel.style.cssText = "position:fixed;bottom:126px;left:50%;transform:translateX(-50%);z-index:1100;" +
    "display:flex;gap:10px;align-items:center;font:bold 13px Arial;color:#f8fafc;white-space:nowrap";
  const info = document.createElement("span");
  const buttons = ["Q", "W", "E", "R"].map((_, slot) => {
    const b = document.createElement("button");
    b.style.cssText = "width:90px;padding:5px 0;border-radius:6px;border:1px solid #475569;font:inherit;cursor:pointer";
    b.onclick = () => {
      b.blur();
      onLearn(slot);
    };
    panel.appendChild(b);
    return b;
  });
  panel.appendChild(info);
  document.body.appendChild(panel);

  // подсказка при наведении на скилл или кнопку прокачки
  const tip = document.createElement("div");
  tip.style.cssText = "position:fixed;bottom:165px;left:50%;transform:translateX(-50%);z-index:1600;display:none;width:340px;" +
    "padding:12px;border:1px solid #facc15;border-radius:10px;background:rgba(10,16,30,.97);color:#f8fafc;" +
    "font:14px/1.45 Arial;white-space:pre-line;pointer-events:none";
  document.body.appendChild(tip);
  let hero: Unit | undefined;

  const describe = (slot: number) => {
    const skill = hero && SKILLS[hero.heroId as HeroId]?.[slot];
    if (!hero || !skill) return "";
    const rank = hero[RANK_KEYS[slot]];
    const power = 0.5 + Math.max(1, rank) * 0.25;
    return [
      `${skill.name} (ранг ${rank} из ${slot === 3 ? 3 : 4})`,
      skill.description,
      skill.damage ? `Урон: ${Math.round(skill.damage * power)}` : "",
      skill.heal ? `Лечение: ${Math.round(skill.heal * power)}` : "",
      skill.range ? `Дальность: ${skill.range}` : "",
      `Мана: ${skill.manaCost} · Перезарядка: ${skill.cooldown} с`,
    ].filter(Boolean).join("\n");
  };

  const watch = (el: HTMLElement, slot: number) => {
    el.style.pointerEvents = "auto";
    el.addEventListener("mouseenter", () => {
      tip.textContent = describe(slot);
      tip.style.display = tip.textContent ? "block" : "none";
    });
    el.addEventListener("mouseleave", () => (tip.style.display = "none"));
  };
  buttons.forEach(watch);
  let cardsReady = false;

  const update = (me: Unit | undefined) => {
    hero = me;
    if (!cardsReady) {
      const cards = document.querySelectorAll<HTMLElement>(".hud-skill");
      cards.forEach(watch);
      cardsReady = cards.length > 0;
    }
    panel.style.display = me ? "flex" : "none";
    if (!me) return;
    buttons.forEach((b, slot) => {
      const rank = me[RANK_KEYS[slot]];
      const ready = canLearn(me, slot);
      const max = slot === 3 ? 3 : 4;
      const text = `${"●".repeat(rank)}${"○".repeat(max - rank)}${ready ? " +" : ""}`;
      if (b.textContent !== text) b.textContent = text;
      b.style.background = ready ? "#facc15" : "#111827";
      b.style.color = ready ? "#111827" : "#facc15";
    });
    const points = skillPoints(me);
    const text = `${points > 0 ? `Очки: ${points} (Shift+клавиша)  ` : ""}T: телепорт ${me.tpCd > 0 ? Math.ceil(me.tpCd) + " с" : "готов"}`;
    if (info.textContent !== text) info.textContent = text;
  };

  return { update };
}
