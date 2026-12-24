/**
 * Назначение: Данные предметов (магазин).
 * Экспорты: Item, ITEMS.
 * Зависимости: нет.
 */

export interface Item {
  id: string;
  name: string;
  description: string;
  cost: number;
  hp?: number;
  mana?: number;
  damage?: number;
  armor?: number;
  moveSpeed?: number;
}

export const ITEMS: Item[] = [
  {
    id: "sword",
    name: "Меч",
    description: "+20 к урону",
    cost: 300,
    damage: 20,
  },
  {
    id: "shield",
    name: "Щит",
    description: "+10 к броне",
    cost: 250,
    armor: 10,
  },
  {
    id: "armor",
    name: "Кираса",
    description: "+150 HP",
    cost: 350,
    hp: 150,
  },
  {
    id: "staff",
    name: "Посох",
    description: "+100 маны",
    cost: 200,
    mana: 100,
  },
  {
    id: "boots",
    name: "Сапоги",
    description: "+40 к скорости",
    cost: 200,
    moveSpeed: 40,
  },
  {
    id: "blade",
    name: "Клинок ярости",
    description: "+40 к урону, -10 брони",
    cost: 500,
    damage: 40,
    armor: -10,
  },
];