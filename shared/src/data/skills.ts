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
  duration?: number;
}

export const SKILLS: Record<HeroId, [Skill, Skill, Skill]> = {
  warrior: [
    {
      id: "warrior_q",
      name: "Рывок",
      description: "Быстрый рывок к цели, наносящий урон при столкновении.",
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
      description: "AoE-взрыв вокруг цели.",
      manaCost: 70,
      cooldown: 12,
      range: 400,
      kind: "aoe",
      damage: 120,
      radius: 180,
    },
  ],
  archer: [
    { id: "archer_q", name: "Пронзающая стрела", description: "Пронзающая стрела", kind: "projectile", manaCost: 40, cooldown: 6, range: 900, damage: 110 },
    { id: "archer_w", name: "Отскок", description: "Отскок", kind: "dash", manaCost: 40, cooldown: 10, range: 350 },
    { id: "archer_e", name: "Град стрел", description: "Град стрел", kind: "aoe", manaCost: 90, cooldown: 18, range: 600, damage: 160, radius: 220 },
  ],
  paladin: [
    { id: "paladin_q", name: "Удар щитом", description: "Удар щитом", kind: "dash", manaCost: 50, cooldown: 11, range: 350, damage: 70 },
    { id: "paladin_w", name: "Освящение", description: "Освящение", kind: "aoe", manaCost: 60, cooldown: 9, range: 220, damage: 80, radius: 220 },
    { id: "paladin_e", name: "Свет небес", description: "Свет небес", kind: "heal", manaCost: 90, cooldown: 16, range: 0, heal: 300 },
  ],
  assassin: [
    { id: "assassin_q", name: "Теневой шаг", description: "Теневой шаг", kind: "dash", manaCost: 50, cooldown: 8, range: 550, damage: 110 },
    { id: "assassin_w", name: "Веер клинков", description: "Веер клинков", kind: "aoe", manaCost: 40, cooldown: 7, range: 200, damage: 85, radius: 200 },
    { id: "assassin_e", name: "Метательный нож", description: "Метательный нож", kind: "projectile", manaCost: 45, cooldown: 9, range: 650, damage: 130 },
  ],
};
