/**
 * Назначение: Данные скиллов героев (Q, W, E).
 * Экспорты: Skill, SKILLS.
 * Зависимости: ../types.
 */

import type { HeroId } from "../types";

export type SkillKind = "projectile" | "dash" | "heal" | "aoe";

export interface Skill {
  id: string;
  name: string;
  description: string;
  manaCost: number;
  cooldown: number; // секунды
  range: number;
  kind: SkillKind;
  damage?: number;
  heal?: number;
  speed?: number;
  radius?: number;
  stun?: number;
  duration?: number;
}

export const SKILLS: Record<HeroId, Skill[]> = {
  warrior: [
    {
      id: "warrior_q",
      name: "Рывок",
      description: "Быстрый рывок к цели, наносящий урон при столкновении. Оглушает на 1.2 с.", stun: 1.2,
      manaCost: 40,
      cooldown: 8,
      range: 500,
      kind: "dash",
      damage: 80,
    },
    {
      id: "warrior_w",
      name: "Круговая атака",
      description: "Удар по всем врагам вокруг героя.",
      manaCost: 50,
      cooldown: 10,
      range: 150,
      kind: "aoe",
      damage: 90,
      radius: 150,
    },
    {
      id: "warrior_e",
      name: "Боевой клич",
      description: "Восстанавливает здоровье.",
      manaCost: 60,
      cooldown: 15,
      range: 0,
      kind: "heal",
      heal: 150,
    },
    { id: "warrior_r", name: "Сокрушение", description: "Мощный удар по всем врагам вокруг.", kind: "aoe", manaCost: 100, cooldown: 80, range: 200, damage: 320, radius: 350 },
  ],
  mage: [
    {
      id: "mage_q",
      name: "Огненный шар",
      description: "Снаряд, наносящий урон первому врагу на пути.",
      manaCost: 35,
      cooldown: 4,
      range: 700,
      kind: "projectile",
      damage: 100,
      speed: 900,
      radius: 20,
    },
    {
      id: "mage_w",
      name: "Телепорт",
      description: "Мгновенный рывок вперёд.",
      manaCost: 50,
      cooldown: 9,
      range: 450,
      kind: "dash",
    },
    {
      id: "mage_e",
      name: "Взрыв",
      description: "AoE-взрыв вокруг цели. Оглушает на 1.2 с.", stun: 1.2,
      manaCost: 70,
      cooldown: 12,
      range: 400,
      kind: "aoe",
      damage: 120,
      radius: 180,
    },
    { id: "mage_r", name: "Метеор", description: "Метеор падает в выбранную точку после короткой задержки. От него можно уйти.", kind: "aoe", manaCost: 150, cooldown: 90, range: 800, damage: 420, radius: 300 },
  ],
  archer: [
    { id: "archer_q", name: "Пронзающая стрела", description: "Стрела летит по прямой и бьёт первого врага на пути.", kind: "projectile", manaCost: 40, cooldown: 6, range: 900, damage: 110 },
    { id: "archer_w", name: "Отскок", description: "Отскок в сторону курсора.", kind: "dash", manaCost: 40, cooldown: 10, range: 350 },
    { id: "archer_e", name: "Град стрел", description: "Град стрел накрывает выбранную область после задержки. Оглушает на 1 с.", stun: 1, kind: "aoe", manaCost: 90, cooldown: 18, range: 600, damage: 160, radius: 220 },
    { id: "archer_r", name: "Орлиный выстрел", description: "Сверхдальний выстрел через всю линию в первого встреченного врага.", kind: "projectile", manaCost: 100, cooldown: 70, range: 2500, damage: 480 },
  ],
  paladin: [
    { id: "paladin_q", name: "Удар щитом", description: "Рывок к курсору с ударом по врагам в точке приземления. Оглушает на 1.4 с.", stun: 1.4, kind: "dash", manaCost: 50, cooldown: 11, range: 350, damage: 70 },
    { id: "paladin_w", name: "Освящение", description: "Освящает землю вокруг, нанося урон врагам.", kind: "aoe", manaCost: 60, cooldown: 9, range: 220, damage: 80, radius: 220 },
    { id: "paladin_e", name: "Свет небес", description: "Восстанавливает своё здоровье.", kind: "heal", manaCost: 90, cooldown: 16, range: 0, heal: 300 },
    { id: "paladin_r", name: "Божественный щит", description: "Мгновенно восстанавливает большую часть здоровья.", kind: "heal", manaCost: 120, cooldown: 100, range: 0, heal: 800 },
  ],
  assassin: [
    { id: "assassin_q", name: "Теневой шаг", description: "Быстрый рывок к курсору с уроном в точке приземления.", kind: "dash", manaCost: 50, cooldown: 8, range: 550, damage: 110 },
    { id: "assassin_w", name: "Веер клинков", description: "Веер клинков бьёт всех вокруг.", kind: "aoe", manaCost: 40, cooldown: 7, range: 200, damage: 85, radius: 200 },
    { id: "assassin_e", name: "Метательный нож", description: "Бросает нож в первого врага на пути. Оглушает на 1 с.", stun: 1, kind: "projectile", manaCost: 45, cooldown: 9, range: 650, damage: 130 },
    { id: "assassin_r", name: "Казнь", description: "Длинный смертоносный рывок с огромным уроном.", kind: "dash", manaCost: 100, cooldown: 60, range: 700, damage: 450 },
  ],
};
