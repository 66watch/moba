/**
 * Назначение: Система скиллов героев (кулдауны, мана, урон, хил, рывок, AoE, снаряд).
 * Экспорты: skillsSystem, castSkill.
 * Зависимости: @moba/shared, ../World, ./targeting.
 */

import {
  AOE_DELAY,
  SHOT_SPEED,
  canCast,
  RANK_KEYS,
  SKILLS,
  type HeroId,
  type Skill,
  type Unit,
} from "@moba/shared";
import type { World } from "../World";
import { after, delayedSystem, hit, schedule } from "./delayed";
import { canAttack } from "./targeting";

export function skillsSystem(world: World, dt: number) {
  delayedSystem(world, dt);
  for (const unit of world.state.units.values()) {
    if (unit.stun > 0) unit.stun = unit.hp > 0 ? Math.max(0, unit.stun - dt) : 0;
    if (unit.wardCd > 0) unit.wardCd = Math.max(0, unit.wardCd - dt);
    if (unit.tpCd > 0) unit.tpCd = Math.max(0, unit.tpCd - dt);
    if (unit.qCd > 0) unit.qCd = Math.max(0, unit.qCd - dt);
    if (unit.wCd > 0) unit.wCd = Math.max(0, unit.wCd - dt);
    if (unit.rCd > 0) unit.rCd = Math.max(0, unit.rCd - dt);
    if (unit.eCd > 0) unit.eCd = Math.max(0, unit.eCd - dt);
  }
}

const getCd = (unit: Unit, slot: number): number =>
  slot === 0 ? unit.qCd : slot === 1 ? unit.wCd : slot === 2 ? unit.eCd : unit.rCd;

const setCd = (unit: Unit, slot: number, value: number) => {
  if (slot === 0) unit.qCd = value;
  else if (slot === 1) unit.wCd = value;
  else if (slot === 2) unit.eCd = value;
  else unit.rCd = value;
};

export function castSkill(world: World, id: string, unit: Unit, slot: number, tx: number, ty: number): boolean {
  if (unit.kind !== "hero" || unit.hp <= 0 || unit.stun > 0) return false;
  const skills = SKILLS[unit.heroId as HeroId];
  if (!skills || slot < 0 || slot > 3) return false;
  const rank = unit[RANK_KEYS[slot]];
  if (!rank) return false;

  const skill = skills[slot];
  if (getCd(unit, slot) > 0) return false;
  if (!canCast(unit.mana, skill.manaCost)) return false;

  unit.mana -= skill.manaCost;
  setCd(unit, slot, skill.cooldown * (unit.t15 === 2 ? 0.75 : 1));
  unit.castSlot = slot;
  unit.castX = tx;
  unit.castY = ty;
  unit.castSeq = (unit.castSeq + 1) % 256;

  // ранг усиливает урон и лечение: 75%, 100%, 125%, 150%
  const power = (0.5 + rank * 0.25) * (unit.t10 === 2 ? 1.2 : 1);
  applySkill(world, id, unit, {
    ...skill,
    damage: skill.damage && skill.damage * power,
    heal: skill.heal && skill.heal * power,
  }, tx, ty);
  return true;
}

function applySkill(world: World, id: string, unit: Unit, skill: Skill, tx: number, ty: number) {
  switch (skill.kind) {
    case "heal": {
      const amount = skill.heal ?? 0;
      unit.hp = Math.min(unit.maxHp, unit.hp + amount);
      break;
    }

    case "dash": {
      // всегда туда, куда показал игрок
      const d = Math.hypot(tx - unit.x, ty - unit.y);
      if (d > 0.01) {
        const move = Math.min(skill.range, d) / d;
        unit.x += (tx - unit.x) * move;
        unit.y += (ty - unit.y) * move;
      }
      if (skill.damage) area(world, unit, unit.x, unit.y, 150, skill.damage, skill.stun);
      break;
    }

    case "aoe": {
      const radius = skill.radius ?? 150;
      const self = skill.range <= radius;
      // точку прицеливания ограничиваем дальностью скилла
      const d0 = Math.hypot(tx - unit.x, ty - unit.y) || 1;
      const reach = self ? 0 : Math.min(1, skill.range / d0);
      const cx = unit.x + (tx - unit.x) * reach;
      const cy = unit.y + (ty - unit.y) * reach;
      unit.castX = cx;
      unit.castY = cy;
      // вокруг себя сразу, по точке с задержкой: от удара можно уйти
      if (self) area(world, unit, cx, cy, radius, skill.damage ?? 0, skill.stun);
      else after(world, AOE_DELAY, () => area(world, unit, cx, cy, radius, skill.damage ?? 0, skill.stun));
      break;
    }

    case "projectile": {
      const d = Math.hypot(tx - unit.x, ty - unit.y);
      if (d < 0.01) break;
      const nx = (tx - unit.x) / d, ny = (ty - unit.y) / d;
      let x = unit.x, y = unit.y, left = skill.range;
      unit.castX = x + nx * left;
      unit.castY = y + ny * left;

      // снаряд летит и бьёт первого, кого заденет: можно увернуться
      schedule(world, (dt) => {
        const step = Math.min(left, SHOT_SPEED * dt);
        let victim: [string, Unit] | null = null;
        let first = step;
        for (const [tid, t] of world.state.units) {
          if (!canAttack(world, unit, tid, t)) continue;
          const along = Math.max(0, Math.min(step, (t.x - x) * nx + (t.y - y) * ny));
          if (Math.hypot(t.x - x - nx * along, t.y - y - ny * along) <= 70 && along <= first) {
            first = along;
            victim = [tid, t];
          }
        }
        if (victim) {
          hit(world, victim[0], victim[1], skill.damage ?? 0, unit.team, true);
          stun(victim[1], skill.stun);
          return true;
        }
        x += nx * step;
        y += ny * step;
        left -= step;
        return left <= 0;
      });
      break;
    }
  }
}

export function stun(target: Unit, sec?: number) {
  if (sec && target.kind === "hero" && target.hp > 0) target.stun = Math.max(target.stun, sec);
}

function area(world: World, unit: Unit, x: number, y: number, radius: number, damage: number, stunSec?: number) {
  for (const [tid, t] of world.state.units) {
    if (canAttack(world, unit, tid, t) && Math.hypot(t.x - x, t.y - y) <= radius + 30) {
      hit(world, tid, t, damage, unit.team, true);
      stun(t, stunSec);
    }
  }
}
