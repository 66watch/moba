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
  speed?: number; // для projectile
  radius?: number; // для aoe/хила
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
};