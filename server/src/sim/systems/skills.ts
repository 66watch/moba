/**
 * Назначение: Система скиллов героев (кулдауны, мана, урон, хил, рывок, AoE, снаряд).
 * Экспорты: skillsSystem, castSkill.
 * Зависимости: @moba/shared, ../World, ./targeting.
 */

import {
  applyArmor,
  canCast,
  SKILLS,
  statsOf,
  type HeroId,
  type Skill,
  type Team,
  type Unit,
} from "@moba/shared";
import type { World } from "../World";
import { canAttack, findTarget } from "./targeting";

/** Тик кулдаунов для всех юнитов. */
export function skillsSystem(world: World, dt: number) {
  for (const unit of world.state.units.values()) {
    if (unit.qCd > 0) unit.qCd = Math.max(0, unit.qCd - dt);
    if (unit.wCd > 0) unit.wCd = Math.max(0, unit.wCd - dt);
    if (unit.eCd > 0) unit.eCd = Math.max(0, unit.eCd - dt);
  }
}

/** Кулдаун по слоту. */
const getCd = (unit: Unit, slot: number): number =>
  slot === 0 ? unit.qCd : slot === 1 ? unit.wCd : unit.eCd;

const setCd = (unit: Unit, slot: number, value: number) => {
  if (slot === 0) unit.qCd = value;
  else if (slot === 1) unit.wCd = value;
  else unit.eCd = value;
};

/** Пытается применить скилл. Возвращает true, если каст прошёл. */
export function castSkill(world: World, id: string, unit: Unit, slot: number, tx: number, ty: number): boolean {
  if (unit.kind !== "hero" || unit.hp <= 0) return false;
  const skills = SKILLS[unit.heroId as HeroId];
  if (!skills || slot < 0 || slot > 2) return false;

  const skill = skills[slot];
  if (getCd(unit, slot) > 0) return false;
  if (!canCast(unit.mana, skill.manaCost)) return false;

  // Списываем ману и ставим кулдаун
  unit.mana -= skill.manaCost;
  setCd(unit, slot, skill.cooldown);
  unit.castSlot = slot;
  unit.castSeq = (unit.castSeq + 1) % 256;

  applySkill(world, id, unit, skill, tx, ty);
  return true;
}

/** Применение эффекта скилла. */
function applySkill(world: World, id: string, unit: Unit, skill: Skill, tx: number, ty: number) {
  switch (skill.kind) {
    case "heal": {
      const amount = skill.heal ?? 0;
      unit.hp = Math.min(unit.maxHp, unit.hp + amount);
      break;
    }

    case "dash": {
      // Рывок в сторону цели (или к цели, если это warrior_q)
      let gx = tx;
      let gy = ty;
      if (skill.id === "warrior_q" && unit.targetId) {
        const target = world.state.units.get(unit.targetId);
        if (target) {
          gx = target.x;
          gy = target.y;
        }
      }
      const dx = gx - unit.x;
      const dy = gy - unit.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const move = Math.min(skill.range, dist);
        unit.x += (dx / dist) * move;
        unit.y += (dy / dist) * move;
      }

      // Урон при столкновении (warrior_q)
      if (skill.damage && skill.damage > 0) {
        for (const [tid, t] of world.state.units) {
          if (!canAttack(world, unit, tid, t)) continue;
          const d = Math.hypot(t.x - unit.x, t.y - unit.y);
          if (d <= 80) {
            const dmg = applyArmor(skill.damage, statsOf(t.kind, t.heroId).armor);
            t.hp = Math.max(0, t.hp - dmg);
            if (t.hp === 0) world.kill(tid, t);
          }
        }
      }
      break;
    }

    case "aoe": {
      const radius = skill.radius ?? 150;
      const cx = skill.id === "warrior_w" ? unit.x : tx;
      const cy = skill.id === "warrior_w" ? unit.y : ty;
      const damage = skill.damage ?? 0;

      for (const [tid, t] of world.state.units) {
        if (!canAttack(world, unit, tid, t)) continue;
        const d = Math.hypot(t.x - cx, t.y - cy);
        if (d <= radius) {
          const dmg = applyArmor(damage, statsOf(t.kind, t.heroId).armor);
          t.hp = Math.max(0, t.hp - dmg);
          if (t.hp === 0) world.kill(tid, t);
        }
      }
      break;
    }

    case "projectile": {
      // Снаряд летит мгновенно по направлению (для MVP)
      const dx = tx - unit.x;
      const dy = ty - unit.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.01) break;

      const nx = dx / dist;
      const ny = dy / dist;
      const maxDist = skill.range;

      // Ищем первого врага на линии
      let bestT: Unit | null = null;
      let bestD = maxDist;

      for (const [tid, t] of world.state.units) {
        if (!canAttack(world, unit, tid, t)) continue;
        const rx = t.x - unit.x;
        const ry = t.y - unit.y;
        const proj = rx * nx + ry * ny;
        if (proj < 0 || proj > maxDist) continue;
        const perp = Math.abs(rx * ny - ry * nx);
        if (perp <= 60 && proj < bestD) {
          bestD = proj;
          bestT = t;
        }
      }

      if (bestT) {
        const dmg = applyArmor(skill.damage ?? 0, statsOf(bestT.kind, bestT.heroId).armor);
        bestT.hp = Math.max(0, bestT.hp - dmg);
        if (bestT.hp === 0) {
          const tid = [...world.state.units.entries()].find(([, u]) => u === bestT)?.[0];
          if (tid) world.kill(tid, bestT);
        }
      }
      break;
    }
  }
}