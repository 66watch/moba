import * as THREE from "three";
/**
 * Назначение: Точка входа клиента — меню, лобби, матч, конец игры.
 * Экспорты: нет (запуск приложения).
 * Зависимости: ./net/*, ./render/*, ./input/controls, ./ui/*, @moba/shared.
 */

import { createAudioEngine } from "./audio/engine";
import { createSoundEvents } from "./audio/events";
import { createSettingsStore } from "./settings/store";
import { createLobby } from "./ui/lobby";
import { createSettingsMenu } from "./ui/settingsMenu";
import { bindControls } from "./input/controls";
import { joinGame } from "./net/connection";
import { createInterpolation } from "./net/interpolation";
import { createPrediction } from "./net/prediction";
import { createApp } from "./render/app";
import { createCamera } from "./render/camera";
import { createAttackFx, createCastFx, createClickMarker } from "./render/fx";
import { createMap } from "./render/mapView";
import { createUnitView } from "./render/unitView";
import { createEndScreen } from "./ui/endScreen";
import { createHud } from "./ui/hud";
import { createInventory } from "./ui/inventory";
import { createAutoAttack } from "./input/autoAttack";
import { createAim } from "./render/aim";
import { createSkillLevels } from "./ui/skillLevels";
import { createTalents } from "./ui/talents";
import { createSocial } from "./ui/social";
import type { Point } from "@moba/shared";
import { createFeedback } from "./render/feedback";
import { createMinimap } from "./ui/minimap";
import { createMainMenu } from "./ui/mainMenu";
import { createShop } from "./ui/shop";

import { RANK_KEYS, AOE_DELAY, SKILLS, canSee, type HeroId } from "@moba/shared";

async function start() {
  const store = createSettingsStore();
  createSettingsMenu(store);
  const audio = createAudioEngine(store);
  const playStateSounds = createSoundEvents(audio);

  const heroId = await new Promise<HeroId>((resolve) => {
    createMainMenu({
      onStart: (id) => resolve(id),
    });
  });

  const room = await joinGame();

  // Ждём, пока в состоянии появится наш юнит, и только потом шлём chooseHero
  const sendHero = () => {
    if (room.state.units?.has(room.sessionId)) {
      room.send("chooseHero", { heroId });
    } else {
      setTimeout(sendHero, 50);
    }
  };
  sendHero();

  const { renderer, scene, lightAt, render } = createApp(store);
  const { camera, focus, resize, update: updateCamera, jump } = createCamera(renderer.domElement, store);
  const interp = createInterpolation(room);
  const prediction = createPrediction(room, interp);
  const marker = createClickMarker();
  const attackFx = createAttackFx();
  const castFx = createCastFx();
  const feedback = createFeedback();
  const aimView = createAim();
  const faceUntil = new Map<string, { x: number; y: number; until: number }>();
  const forward = new THREE.Vector3();
  const lobby = createLobby(() => room.send("ready"), () => room.send("switchTeam"));
  const hud = createHud();
  const inventory = createInventory();
  const shop = createShop({
    onBuy: (itemId) => room.send("buy", { itemId }),
    onBuyback: () => room.send("buyback"),
  });

  const endScreen = createEndScreen({
    onBackToMenu: () => {
      room.send("backToMenu");
      location.reload();
    },
  });

  let holdUntil = 0;
  const learn = (slot: number) => room.send("learn", { slot });
  const { order, setTargets, aim, cursor } = bindControls(
    renderer.domElement,
    camera,
    (p) => {
      marker.show(p);
      audio.play("click", 0.4);
    },
    (slot, p) => {
      // после рывка не бежим обратно к старой точке
      const me = room.state.units.get(room.sessionId);
      if (!me || me.hp <= 0) return;
      const heroKind = me.heroId as HeroId;
      const problem = !me[RANK_KEYS[slot]] ? "Способность не изучена (Shift + клавиша)"
        : [me.qCd, me.wCd, me.eCd, me.rCd][slot] > 0 ? "Ещё перезаряжается"
        : me.mana < SKILLS[heroKind][slot].manaCost ? "Не хватает маны" : "";
      if (problem) return feedback.announce(problem);
      if (SKILLS[heroKind]?.[slot]?.kind === "dash") Object.assign(order, { active: false, attackId: "" });
      room.send("cast", { slot, x: p.x, y: p.y });
    },
    learn,
    (p) => {
      const me = room.state.units.get(room.sessionId);
      const near = minimap.hovered() ?? p;
      if (!me || me.hp <= 0 || !near) return;
      if (me.tpCd > 0) return feedback.announce("Телепорт перезаряжается");
      Object.assign(order, { active: false, attackId: "" });
      holdUntil = performance.now() + 600;
      room.send("teleport", { x: near.x, y: near.y });
    },
  );
  const minimap = createMinimap(jump, (p) => {
    Object.assign(order, { active: true, x: p.x, y: p.y, attackId: "" });
  });
  const useItem = (slot: number) => {
    const p = cursor();
    if (p) room.send("useItem", { slot, x: p.x, y: p.y });
  };
  addEventListener("keydown", (e) => {
    const digit = /^Digit([1-7])$/.exec(e.code);
    if (digit && !e.repeat) useItem(Number(digit[1]) - 1);
  });
  addEventListener("use-item", (e) => useItem((e as CustomEvent<number>).detail));
  const pings: (Point & { until: number })[] = [];
  createSocial(room, () => minimap.hovered() ?? cursor(), (p) => {
    pings.push({ ...p, until: performance.now() + 4000 });
    castFx.spawnRing(p, 0xfacc15, 160, 1.5);
  });
  const talents = createTalents((tier, choice) => room.send("talent", { tier, choice }));
  const autoAttack = createAutoAttack();
  const skillLevels = createSkillLevels(learn);
  const views = new Map<string, ReturnType<typeof createUnitView>>();
  const lastSeq = new Map<string, number>();
  const lastCastSeq = new Map<string, number>();

  scene.add(createMap(), marker.mesh, attackFx.group, castFx.group, feedback.group, aimView.group);
  addEventListener("keydown", (e) => {
    if (e.code !== "KeyB" || e.repeat) return;
    Object.assign(order, { active: false, attackId: "" });
    holdUntil = performance.now() + 600;
    room.send("recall");
  });
  resize(renderer);
  addEventListener("resize", () => resize(renderer));

  const startTime = performance.now();
  let last = 0;
  let endedShown = false;

  renderer.setAnimationLoop((time) => {
    const dt = Math.min((time - last) / 1000, 0.1);
    last = time;
    // во время телепорта автоатака не должна уводить героя
    if (!room.state.units?.get(room.sessionId)?.recall && performance.now() > holdUntil) {
      autoAttack(order, room.state, room.sessionId, prediction.position());
    }
    prediction.update(interp.tick(time), order);
    const mine = prediction.position();

    room.state.units?.forEach((unit, id) => {
      let view = views.get(id);
      // сменился герой или команда: модель надо пересоздать
      const look = `${unit.heroId}:${unit.team}`;
      if (view && view.root.userData.look !== look) {
        scene.remove(view.root);
        view = undefined;
      }
      if (!view) {
        view = createUnitView(id, unit, id === room.sessionId);
        view.root.userData.look = look;
        views.set(id, view);
        scene.add(view.root);
      }
      const own = id === room.sessionId ? mine : undefined;
      const ux = own?.x ?? interp.value(unit, "x");
      const uz = own?.y ?? interp.value(unit, "y");
      view.update(ux, uz, unit, dt);

      // туман войны: чужих юнитов видно только рядом со своими
      const myTeam = room.state.units.get(room.sessionId)?.team;
      if (unit.kind === "ward" && unit.team !== myTeam) view.root.visible = false;
      if (unit.team !== myTeam && ["hero", "creep", "neutral", "boss"].includes(unit.kind) &&
          !canSee(unit, [...room.state.units.values()].filter((u) => u.team === myTeam))) {
        view.root.visible = false;
      }

      // во время удара и каста герой смотрит на цель
      const face = faceUntil.get(id);
      const model = view.root.getObjectByName("hero");
      if (model?.parent) {
        model.parent.getWorldDirection(forward);
        model.rotation.y = face && face.until > performance.now()
          ? Math.atan2(face.x - ux, face.y - uz) - Math.atan2(forward.x, forward.z) : 0;
      }

      // Трассеры у всех, кто атакует (герои, крипы, башни, кристаллы)
      if (unit.targetId && unit.attackSeq !== lastSeq.get(id)) {
        lastSeq.set(id, unit.attackSeq);
        const target = room.state.units.get(unit.targetId);
        if (target) faceUntil.set(id, { x: target.x, y: target.y, until: performance.now() + 450 });
        // трассеры только у дальнего боя
        if (target && Math.hypot(target.x - ux, target.y - uz) > 200) {
          attackFx.spawn(
            { x: ux, y: uz },
            { x: interp.value(target, "x"), y: interp.value(target, "y") },
          );
        }
      }

      if (unit.kind === "hero" && !lastCastSeq.has(id)) lastCastSeq.set(id, unit.castSeq);
      if (unit.kind === "hero" && unit.castSeq !== lastCastSeq.get(id)) {
        lastCastSeq.set(id, unit.castSeq);
        const slot = unit.castSlot;
        const heroKind = unit.heroId;
        const pos = { x: ux, y: uz };

        const skill = SKILLS[heroKind as HeroId][slot];
        const color = { warrior: 0xf97316, mage: 0x8b5cf6, archer: 0x22c55e,
          paladin: 0xfacc15, assassin: 0xf43f5e }[heroKind as HeroId];
        const aim = { x: unit.castX, y: unit.castY };
        faceUntil.set(id, { ...aim, until: performance.now() + 600 });
        const radius = skill.radius ?? 150;
        if (skill.kind === "projectile") castFx.spawnBall(pos, aim, color, (x, z) =>
          [...views].some(([other, v]) => v.root.visible && room.state.units.get(other)?.team !== unit.team &&
            Math.hypot(v.root.position.x - x, v.root.position.z - z) < 70));
        else if (skill.kind === "dash") castFx.spawnDash(pos, color);
        else if (skill.kind === "heal") castFx.spawnRing(pos, 0x4ade80, 130);
        else if (skill.range <= radius) castFx.spawnRing(pos, color, radius);
        else {
          castFx.spawnRing(aim, 0xff3030, radius, AOE_DELAY);
          setTimeout(() => castFx.spawnRing(aim, color, radius), AOE_DELAY * 1000);
        }
      }
    });

    for (const [id, view] of views) {
      if (room.state.units.has(id)) continue;
      scene.remove(view.root);
      views.delete(id);
    }

    setTargets([...views.entries()].filter(([id, v]) => v.root.visible && room.state.units.get(id)?.kind !== "rune" && room.state.units.get(id)?.kind !== "ward" && room.state.units.get(id)?.team !== room.state.units.get(room.sessionId)?.team).map(([id, v]) => ({ id, mesh: v.root })));

    const me = room.state.units?.get(room.sessionId) ?? null;
    const myHeroId = (me?.heroId as HeroId) ?? heroId;
    const phase = room.state.phase;
    const rawWinner = room.state.winner;
    const winner = phase === "ended" && rawWinner !== 255 ? (rawWinner as 0 | 1) : null;
    const timeSec = (performance.now() - startTime) / 1000;

    lobby.update(room.state, room.sessionId);
    minimap.update(room.state, room.sessionId, pings);
    hud.update({ timeSec, me, heroId: myHeroId, winner });
    inventory.update({ me });
    shop.update({ me, timeSec });

    if (winner !== null && !endedShown) {
      endedShown = true;
      endScreen.show(me?.team === winner, timeSec);
    }

    updateCamera(dt, mine);
    marker.update(dt);
    attackFx.update(dt);
    const aimed = aim();
    const myHero = room.state.units.get(room.sessionId)?.heroId as HeroId;
    aimView.update(SKILLS[myHero]?.[aimed.slot], prediction.position(), aimed.point);
    skillLevels.update(room.state.units.get(room.sessionId));
    talents.update(room.state.units.get(room.sessionId));
    castFx.update(dt);
    feedback.update(room.state, room.sessionId, (id) => !!views.get(id)?.root.visible || id === room.sessionId, dt);
    playStateSounds(room.state, focus, room.sessionId);
    lightAt(focus.x, focus.y);
    render(camera);
  });
}

start().catch((e: Error) => {
  console.error(e);
  document.body.innerHTML = `<pre style="color:#fff;padding:16px">ошибка: ${e.message}</pre>`;
});