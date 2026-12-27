export enum Team { Blue = 0, Red = 1 }
export type HeroId = "warrior" | "mage" | "archer" | "paladin" | "assassin";

export interface HeroStats {
  maxHp: number;
  maxMana: number;
  hpRegen: number; // в секунду
  manaRegen: number; // в секунду
  damage: number;
  armor: number;
  attackRange: number;
  moveSpeed: number;
}