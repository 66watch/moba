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
import { createMainMenu } from "./ui/mainMenu";
import { createShop } from "./ui/shop";

async function start() {
  const store = createSettingsStore();
  createSettingsMenu(store);
  const audio = createAudioEngine(store);
  const playStateSounds = createSoundEvents(audio);

  const heroId = await new Promise<"warrior" | "mage">((resolve) => {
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

  const { renderer, scene, lightAt } = createApp(store);
  const { camera, focus, resize, update: updateCamera } = createCamera(renderer.domElement, store);
  const interp = createInterpolation(room);
  const prediction = createPrediction(room, interp);
  const marker = createClickMarker();
  const attackFx = createAttackFx();
  const castFx = createCastFx();
  const lobby = createLobby(() => room.send("ready"));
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

  const { order, setTargets } = bindControls(
    renderer.domElement,
    camera,
    (p) => {
      marker.show(p);
      audio.play("click", 0.4);
    },
    (slot, p) => room.send("cast", { slot, x: p.x, y: p.y }),
  );
  const views = new Map<string, ReturnType<typeof createUnitView>>();
  const lastSeq = new Map<string, number>();
  const lastCastSeq = new Map<string, number>();

  scene.add(createMap(), marker.mesh, attackFx.group, castFx.group);
  resize(renderer);
  addEventListener("resize", () => resize(renderer));

  const startTime = performance.now();
  let last = 0;
  let endedShown = false;

  renderer.setAnimationLoop((time) => {
    const dt = Math.min((time - last) / 1000, 0.1);
    last = time;
    prediction.update(interp.tick(time), order);
    const mine = prediction.position();

    room.state.units?.forEach((unit, id) => {
      let view = views.get(id);
      if (!view) {
        view = createUnitView(id, unit, id === room.sessionId);
        views.set(id, view);
        scene.add(view.root);
      }
      const own = id === room.sessionId ? mine : undefined;
      const ux = own?.x ?? interp.value(unit, "x");
      const uz = own?.y ?? interp.value(unit, "y");
      view.update(ux, uz, unit, dt);

      // Трассеры у всех, кто атакует (герои, крипы, башни, кристаллы)
      if (unit.targetId && unit.attackSeq !== lastSeq.get(id)) {
        lastSeq.set(id, unit.attackSeq);
        const target = room.state.units.get(unit.targetId);
        if (target) {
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

        if (heroKind === "warrior") {
          if (slot === 0) castFx.spawnDash(pos, 0xfbbf24);
          if (slot === 1) castFx.spawnRing(pos, 0xf97316, 150);
          if (slot === 2) castFx.spawnRing(pos, 0x22c55e, 120);
        } else {
          if (slot === 0) castFx.spawnBall(pos, { x: unit.castX, y: unit.castY }, 0xf97316);
          if (slot === 1) castFx.spawnDash(pos, 0x8b5cf6);
          if (slot === 2) castFx.spawnRing({ x: unit.castX, y: unit.castY }, 0xf43f5e, 180);
        }
      }
    });

    for (const [id, view] of views) {
      if (room.state.units.has(id)) continue;
      scene.remove(view.root);
      views.delete(id);
    }

    setTargets([...views.entries()].map(([id, v]) => ({ id, mesh: v.root })));

    const me = room.state.units?.get(room.sessionId) ?? null;
    const myHeroId = (me?.heroId as "warrior" | "mage") ?? heroId;
    const phase = room.state.phase;
    const rawWinner = room.state.winner;
    const winner = phase === "ended" && rawWinner !== 255 ? (rawWinner as 0 | 1) : null;
    const timeSec = (performance.now() - startTime) / 1000;

    lobby.update(room.state);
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
    castFx.update(dt);
    playStateSounds(room.state, focus, room.sessionId);
    lightAt(focus.x, focus.y);
    renderer.render(scene, camera);
  });
}

start().catch((e: Error) => {
  console.error(e);
  document.body.innerHTML = `<pre style="color:#fff;padding:16px">ошибка: ${e.message}</pre>`;
});