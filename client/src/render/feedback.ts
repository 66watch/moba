/**
 * Назначение: Цифры урона, объявления о событиях и полоса возврата/усиления.
 * Экспорты: createFeedback.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { GameState, Unit } from "@moba/shared";

const box = (css: string) => {
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);pointer-events:none;z-index:900;" +
    "font:bold 26px Arial;text-shadow:0 2px 6px #000;white-space:nowrap;" + css;
  document.body.appendChild(el);
  return el;
};

export function createFeedback() {
  const group = new THREE.Group();
  const banner = box("top:90px;color:#facc15");
  const status = box("bottom:170px;color:#7dd3fc;font-size:18px");
  const stunned = new Set<string>();
  const known = new Map<string, { hp: number; kind: string; team: number }>();
  const numbers: { sprite: THREE.Sprite; life: number }[] = [];
  let bannerLife = 0;
  let firstBlood = true;

  const announce = (text: string) => {
    banner.textContent = text;
    bannerLife = 3;
  };

  const number = (u: Unit, value: number | string, color: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 64;
    const g = canvas.getContext("2d")!;
    g.font = "bold 44px Arial";
    g.textAlign = "center";
    g.lineWidth = 7;
    g.strokeText(String(value), 80, 48);
    g.fillStyle = color;
    g.fillText(String(value), 80, 48);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthTest: false }));
    sprite.scale.set(150, 60, 1);
    sprite.position.set(u.x + Math.random() * 60 - 30, 180, u.y);
    sprite.renderOrder = 20;
    group.add(sprite);
    numbers.push({ sprite, life: 0.8 });
  };

  const update = (state: GameState, myId: string, visible: (id: string) => boolean, dt: number) => {
    if (!state.units) return;
    const me = state.units.get(myId);
    const side = (team: number) => (team === me?.team ? "союзник" : "враг");

    state.units.forEach((u, id) => {
      const old = known.get(id);
      if (!old && id === "titan") announce("В центре карты проснулся Титан!");
      if (old) {
        const lost = Math.round(old.hp - u.hp);
        if (lost >= 1 && visible(id) && (id === myId || u.kind !== "creep")) {
          number(u, lost, id === myId ? "#f87171" : "#ffffff");
        }
        if (u.kind === "hero" && old.hp > 0 && u.hp <= 0) {
          announce(id === myId ? "Ты погиб" : firstBlood ? "Первая кровь!" : `Убит ${side(u.team)}`);
          firstBlood = false;
        }
      }
      if (u.stun > 0 && !stunned.has(id) && visible(id)) number(u, "СТАН", "#facc15");
      if (u.stun > 0) stunned.add(id);
      else stunned.delete(id);
      known.set(id, { hp: u.hp, kind: u.kind, team: u.team });
    });

    for (const [id, old] of known) {
      if (state.units.has(id)) continue;
      known.delete(id);
      if (old.kind === "tower") announce(old.team === me?.team ? "Наша башня разрушена" : "Вражеская башня разрушена");
      if (old.kind === "barracks") announce(old.team === me?.team ? "Наши казармы пали" : "Вражеские казармы пали");
      if (old.kind === "boss") announce(id === "titan" ? "Титан повержен! Гигант идёт в бой" : id === "boss_1" ? "Дракон повержен!" : "Лич повержен!");
    }

    for (let i = numbers.length - 1; i >= 0; i--) {
      const n = numbers[i];
      n.life -= dt;
      n.sprite.position.y += 120 * dt;
      n.sprite.material.opacity = Math.min(1, n.life * 2);
      if (n.life > 0) continue;
      group.remove(n.sprite);
      n.sprite.material.map?.dispose();
      n.sprite.material.dispose();
      numbers.splice(i, 1);
    }

    bannerLife -= dt;
    banner.style.opacity = String(Math.max(0, Math.min(1, bannerLife)));
    status.textContent = [
      me && me.recall > 0 ? `Телепортация: ${me.recall.toFixed(1)}` : "",
      me && me.dragon > 0 ? `Драконы: +${me.dragon * 8}% урона` : "",
      me && me.buff > 0 ? `Усиление +30% урона: ${Math.ceil(me.buff)} с` : "",
    ].filter(Boolean).join("   ");
  };

  return { group, update, announce };
}
