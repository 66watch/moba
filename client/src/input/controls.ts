/**
 * Назначение: Управление игроком (ПКМ/ЛКМ — идти/атаковать, Q/W/E — скиллы, S — стоп).
 * Экспорты: bindControls.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { MoveCommand, Point } from "@moba/shared";

export function bindControls(
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  onClick: (p: Point) => void,
  onCast?: (slot: number, p: Point) => void,
) {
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
      const found = targets.find(
        (t) => t.mesh === obj || t.mesh.children.includes(obj) || obj.parent === t.mesh,
      );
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
    const targetId = pickTarget(clientX, clientY);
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

    let slot = -1;
    if (e.code === "KeyQ") slot = 0;
    else if (e.code === "KeyW") slot = 1;
    else if (e.code === "KeyE") slot = 2;

    if (slot >= 0 && onCast) {
      const point = pickGround(mouseX, mouseY);
      if (point) {
        onCast(slot, point);
      }
    }
  });

  return { order, setTargets };
}