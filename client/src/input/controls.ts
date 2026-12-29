/**
 * Назначение: Управление игроком (ПКМ/ЛКМ — идти/атаковать, Q/W/E — скиллы, S — стоп).
 * Экспорты: bindControls.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { MoveCommand, Point } from "@moba/shared";

const SLOT_KEYS = ["KeyQ", "KeyW", "KeyE", "KeyR"];

export function bindControls(
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  onClick: (p: Point) => void,
  onCast?: (slot: number, p: Point) => void,
  onLearn?: (slot: number) => void,
  onTeleport?: (p: Point | null) => void,
) {
  let aiming = -1;
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const order: MoveCommand = { active: false, x: 0, y: 0, attackId: "", cast: -1 };
  let targets: { id: string; mesh: THREE.Object3D }[] = [];
  let mouseX = 0;
  let mouseY = 0;

  const setTargets = (list: { id: string; mesh: THREE.Object3D }[]) => {
    targets = list;
  };

  const pickTarget = (clientX: number, clientY: number): string => {
    const ndc = new THREE.Vector2(
      (clientX / innerWidth) * 2 - 1,
      -(clientY / innerHeight) * 2 + 1,
    );
    ray.setFromCamera(ndc, camera);
    const meshes = targets.map((t) => t.mesh);
    const intersects = ray.intersectObjects(meshes, true);
    if (intersects.length > 0) {
      const obj = intersects[0].object;
      // модели героев вложенные: поднимаемся по родителям до корня юнита
      let found: (typeof targets)[number] | undefined;
      for (let o: THREE.Object3D | null = obj; o && !found; o = o.parent) {
        found = targets.find((t) => t.mesh === o);
      }
      if (found) return found.id;
    }
    return "";
  };

  const pickGround = (clientX: number, clientY: number): Point | null => {
    const ndc = new THREE.Vector2(
      (clientX / innerWidth) * 2 - 1,
      -(clientY / innerHeight) * 2 + 1,
    );
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(ground, hit)) {
      return { x: hit.x, y: hit.z };
    }
    return null;
  };

  const handleClick = (clientX: number, clientY: number, isRight: boolean) => {
    // промах мимо модели: берём врага рядом с курсором
    const near = pickGround(clientX, clientY);
    const targetId = pickTarget(clientX, clientY) || (near &&
      targets.find((t) => Math.hypot(t.mesh.position.x - near.x, t.mesh.position.z - near.y) < 90)?.id);
    if (targetId) {
      Object.assign(order, { active: true, attackId: targetId });
      return;
    }

    const point = pickGround(clientX, clientY);
    if (!point) return;

    Object.assign(order, { active: true, x: point.x, y: point.y, attackId: "" });
    if (isRight) onClick(point);
  };

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (aiming >= 0) {
      aiming = -1; // правый клик отменяет прицел
      return;
    }
    handleClick(e.clientX, e.clientY, true);
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0) {
      handleClick(e.clientX, e.clientY, false);
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  addEventListener("keydown", (e) => {
    if (e.code === "KeyS") {
      order.active = false;
      order.attackId = "";
      return;
    }

    if (e.code === "Escape") aiming = -1;
    const slot = SLOT_KEYS.indexOf(e.code);
    // зажал клавишу: прицел, отпустил: каст
    if (e.code === "KeyT" && !e.repeat) onTeleport?.(pickGround(mouseX, mouseY));
    if (slot >= 0 && !e.repeat) {
      if (e.shiftKey) onLearn?.(slot); // Shift + клавиша: прокачать
      else aiming = slot;
    }
  });
  addEventListener("keyup", (e) => {
    if (aiming < 0 || SLOT_KEYS[aiming] !== e.code) return;
    const point = pickGround(mouseX, mouseY);
    if (point) onCast?.(aiming, point);
    aiming = -1;
  });
  addEventListener("blur", () => (aiming = -1));

  const aim = () => ({ slot: aiming, point: aiming < 0 ? null : pickGround(mouseX, mouseY) });

  return { order, setTargets, aim, cursor: () => pickGround(mouseX, mouseY) };
}