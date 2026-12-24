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
}

export const ITEMS: Item[] = [
  // Ветка урона
  {
    id: "sword",
    name: "Меч",
    description: "+20 к урону",
    cost: 300,
    tier: 1,
    upgradesTo: "long_sword",
    upgradeCost: 350,
    damage: 20,
  },
  {
    id: "long_sword",
    name: "Длинный меч",
    description: "+45 к урону",
    cost: 650,
    tier: 2,
    upgradesTo: "great_sword",
    upgradeCost: 600,
    damage: 45,
  },
  {
    id: "great_sword",
    name: "Великий меч",
    description: "+90 к урону",
    cost: 1250,
    tier: 3,
    damage: 90,
  },

  // Ветка брони/HP
  {
    id: "shield",
    name: "Щит",
    description: "+10 к броне",
    cost: 250,
    tier: 1,
    upgradesTo: "tower_shield",
    upgradeCost: 300,
    armor: 10,
  },
  {
    id: "tower_shield",
    name: "Башенный щит",
    description: "+25 к броне",
    cost: 550,
    tier: 2,
    upgradesTo: "aegis",
    upgradeCost: 500,
    armor: 25,
  },
  {
    id: "aegis",
    name: "Эгида",
    description: "+50 к броне, +200 HP",
    cost: 1050,
    tier: 3,
    armor: 50,
    hp: 200,
  },

  // Ветка маны
  {
    id: "staff",
    name: "Посох",
    description: "+100 маны",
    cost: 200,
    tier: 1,
    upgradesTo: "arcane_staff",
    upgradeCost: 300,
    mana: 100,
  },
  {
    id: "arcane_staff",
    name: "Волшебный посох",
    description: "+250 маны",
    cost: 500,
    tier: 2,
    upgradesTo: "void_staff",
    upgradeCost: 500,
    mana: 250,
  },
  {
    id: "void_staff",
    name: "Посох пустоты",
    description: "+500 маны",
    cost: 1000,
    tier: 3,
    mana: 500,
  },

  // Скорость
  {
    id: "boots",
    name: "Сапоги",
    description: "+40 к скорости",
    cost: 200,
    tier: 1,
    upgradesTo: "travel_boots",
    upgradeCost: 250,
    moveSpeed: 40,
  },
  {
    id: "travel_boots",
    name: "Ботинки путешественника",
    description: "+90 к скорости",
    cost: 450,
    tier: 2,
    moveSpeed: 90,
  },
];