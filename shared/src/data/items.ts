/**
 * Назначение: Данные предметов и апгрейдов (магазин).
 * Экспорты: Item, ITEMS.
 * Зависимости: нет.
 */

export interface Item {
  id: string;
  name: string;
  description: string;
  cost: number;
  tier?: number; // уровень предмета (1, 2, 3)
  upgradesTo?: string; // id предмета, в который апгрейдится
  upgradeCost?: number; // стоимость апгрейда
  hp?: number;
  mana?: number;
  damage?: number;
  armor?: number;
  moveSpeed?: number;
  lifesteal?: number;
  haste?: number;
  crit?: number;
  hpRegen?: number;
  manaRegen?: number;
  active?: { kind: "nuke" | "blink" | "stun" | "heal" | "mana"; value: number; cooldown: number; range: number; mana: number };
}

export const ITEMS: Item[] = [
  // Ветка урона
  {
    id: "sword",
    name: "Меч",
    description: "+20 к урону",
    cost: 700,
    tier: 1,
    upgradesTo: "long_sword",
    upgradeCost: 1500,
    damage: 20,
  },
  {
    id: "long_sword",
    name: "Длинный меч",
    description: "+45 к урону",
    cost: 2150,
    tier: 2,
    upgradesTo: "great_sword",
    upgradeCost: 3400,
    damage: 45,
  },
  {
    id: "great_sword",
    name: "Великий меч",
    description: "+90 к урону",
    cost: 5550,
    tier: 3,
    damage: 90,
  },

  // Ветка брони/HP
  {
    id: "shield",
    name: "Щит",
    description: "+10 к броне",
    cost: 700,
    tier: 1,
    upgradesTo: "tower_shield",
    upgradeCost: 1500,
    armor: 10,
  },
  {
    id: "tower_shield",
    name: "Башенный щит",
    description: "+25 к броне",
    cost: 2150,
    tier: 2,
    upgradesTo: "aegis",
    upgradeCost: 3400,
    armor: 25,
  },
  {
    id: "aegis",
    name: "Эгида",
    description: "+50 к броне, +200 HP",
    cost: 5550,
    tier: 3,
    armor: 50,
    hp: 200,
  },

  // Ветка маны
  {
    id: "staff",
    name: "Посох",
    description: "+100 маны",
    cost: 700,
    tier: 1,
    upgradesTo: "arcane_staff",
    upgradeCost: 1500,
    mana: 100,
  },
  {
    id: "arcane_staff",
    name: "Волшебный посох",
    description: "+250 маны",
    cost: 2150,
    tier: 2,
    upgradesTo: "void_staff",
    upgradeCost: 3400,
    mana: 250,
  },
  {
    id: "void_staff",
    name: "Посох пустоты",
    description: "+500 маны",
    cost: 5550,
    tier: 3,
    mana: 500,
  },

  // Скорость
  {
    id: "boots",
    name: "Сапоги",
    description: "+40 к скорости",
    cost: 700,
    tier: 1,
    upgradesTo: "travel_boots",
    upgradeCost: 1200,
    moveSpeed: 40,
  },
  {
    id: "travel_boots",
    name: "Ботинки путешественника",
    description: "+90 к скорости",
    cost: 1900,
    tier: 2,
    moveSpeed: 90,
  },
  { id: "vampire", name: "Клык вампира", description: "+25 урона, 20% вампиризма", cost: 3200, tier: 3, damage: 25, lifesteal: 0.2 },
  { id: "glove", name: "Перчатки ветра", description: "+40% скорости атаки", cost: 2600, tier: 2, haste: 0.4 },
  { id: "dagger", name: "Клинок судьбы", description: "+40 урона, 25% крита x2", cost: 4600, tier: 3, damage: 40, crit: 0.25 },
  { id: "potion_hp", name: "Зелье здоровья", description: "Расходник: +350 HP за 8 с", cost: 75, active: { kind: "heal", value: 350, cooldown: 0, range: 0, mana: 0 } },
  { id: "potion_mana", name: "Зелье маны", description: "Расходник: +250 маны за 8 с", cost: 75, active: { kind: "mana", value: 250, cooldown: 0, range: 0, mana: 0 } },
  { id: "dagon1", name: "Дагон 1", description: "Актив: 300 урона по врагу (кд 30 с)", cost: 2700, tier: 1, upgradesTo: "dagon2", upgradeCost: 1300, active: { kind: "nuke", value: 300, cooldown: 30, range: 700, mana: 100 } },
  { id: "dagon2", name: "Дагон 2", description: "Актив: 450 урона по врагу (кд 30 с)", cost: 4000, tier: 2, upgradesTo: "dagon3", upgradeCost: 1300, active: { kind: "nuke", value: 450, cooldown: 30, range: 700, mana: 100 } },
  { id: "dagon3", name: "Дагон 3", description: "Актив: 600 урона по врагу (кд 30 с)", cost: 5300, tier: 3, active: { kind: "nuke", value: 600, cooldown: 30, range: 700, mana: 100 } },
  { id: "blink", name: "Кинжал прыжка", description: "Актив: прыжок к курсору (кд 14 с)", cost: 2300, tier: 2, active: { kind: "blink", value: 0, cooldown: 14, range: 500, mana: 0 } },
  { id: "hex", name: "Коса оцепенения", description: "Актив: оглушает героя на 1.8 с (кд 40 с)", cost: 4800, tier: 3, mana: 200, active: { kind: "stun", value: 1.8, cooldown: 40, range: 600, mana: 100 } },
  { id: "ring", name: "Кольцо жизни", description: "+6 HP/с, +3 маны/с", cost: 900, tier: 1, hpRegen: 6, manaRegen: 3 },
  { id: "plate", name: "Латы титана", description: "+12 брони, +400 HP", cost: 4200, tier: 3, armor: 12, hp: 400 },
  { id: "berserk", name: "Маска берсерка", description: "+30% скорости атаки, 12% вампиризма", cost: 4000, tier: 3, haste: 0.3, lifesteal: 0.12 },
  { id: "windblade", name: "Клинок ветра", description: "+30 урона, +30 скорости", cost: 2800, tier: 2, damage: 30, moveSpeed: 30 },
];
