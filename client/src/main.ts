import { bindControls } from "./input/controls";
import { joinGame } from "./net/connection";
import { createInterpolation } from "./net/interpolation";
import { createPrediction } from "./net/prediction";
import { createApp } from "./render/app";
import { createCamera } from "./render/camera";
import { createAttackFx, createClickMarker } from "./render/fx";
import { createMap } from "./render/mapView";
import { createUnitView } from "./render/unitView";

const status = document.querySelector<HTMLDivElement>("#status")!;

async function start() {
  const room = await joinGame();
  const { renderer, scene, lightAt } = createApp();
  const { camera, focus, resize, update: updateCamera } = createCamera(renderer.domElement);
  const interp = createInterpolation(room);
  const prediction = createPrediction(room, interp);
  const marker = createClickMarker();
  const attackFx = createAttackFx();
  const { order, setTargets } = bindControls(renderer.domElement, camera, marker.show);
  const views = new Map<string, ReturnType<typeof createUnitView>>();
  const lastSeq = new Map<string, number>();

  scene.add(createMap(), marker.mesh, attackFx.group);
  resize(renderer);
  addEventListener("resize", () => resize(renderer));
  status.textContent = "ПКМ / ЛКМ — идти или атаковать, S — стоп, Y — камера, Space — к герою";

  let last = 0;
  renderer.setAnimationLoop((time) => {
    const dt = Math.min((time - last) / 1000, 0.1);
    last = time;
    // порядок важен: tick -> отправка ввода -> чтение позиций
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

      if (unit.kind === "hero" && unit.targetId && unit.attackSeq !== lastSeq.get(id)) {
        lastSeq.set(id, unit.attackSeq);
        const target = room.state.units.get(unit.targetId);
        if (target) {
          attackFx.spawn(
            { x: ux, y: uz },
            { x: interp.value(target, "x"), y: interp.value(target, "y") },
          );
        }
      }
    });

    for (const [id, view] of views) {
      if (room.state.units.has(id)) continue;
      scene.remove(view.root);
      views.delete(id);
    }

    // Передаём список целей для клика
    setTargets([...views.entries()].map(([id, v]) => ({ id, mesh: v.root })));

    updateCamera(dt, mine);
    marker.update(dt);
    attackFx.update(dt);
    lightAt(focus.x, focus.y);
    renderer.render(scene, camera);
  });
}

start().catch((e: Error) => (status.textContent = `ошибка: ${e.message}`));