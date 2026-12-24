import { bindControls } from "./input/controls";
import { joinGame } from "./net/connection";
import { createInterpolation } from "./net/interpolation";
import { createPrediction } from "./net/prediction";
import { createApp } from "./render/app";
import { createCamera } from "./render/camera";
import { createClickMarker } from "./render/fx";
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
  const order = bindControls(renderer.domElement, camera, marker.show);
  const views = new Map<string, ReturnType<typeof createUnitView>>();

  scene.add(createMap(), marker.mesh);
  resize(renderer);
  addEventListener("resize", () => resize(renderer));
  status.textContent = "ПКМ — идти, S — стоп, Y — камера, Space — к герою";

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
      view.update(own?.x ?? interp.value(unit, "x"), own?.y ?? interp.value(unit, "y"), unit);
    });

    for (const [id, view] of views) {
      if (room.state.units.has(id)) continue;
      scene.remove(view.root);
      views.delete(id);
    }

    updateCamera(dt, mine);
    marker.update(dt);
    lightAt(focus.x, focus.y);
    renderer.render(scene, camera);
  });
}

start().catch((e: Error) => (status.textContent = `ошибка: ${e.message}`));