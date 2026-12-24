/**
 * Назначение: Обработка управления игроком (ПКМ — идти/атаковать, ЛКМ — идти/атаковать, S — стоп).
 * Экспорты: bindControls.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { MoveCommand, Point } from "@moba/shared";

/** ПКМ — идти или атаковать, ЛКМ — идти или атаковать, S — стоп. */
export function bindControls(
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  onClick: (p: Point) => void,
) {
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const order: MoveCommand = { active: false, x: 0, y: 0, attackId: "" };
  let targets: { id: string; mesh: THREE.Object3D }[] = [];

  const setTargets = (list: { id: string; mesh: THREE.Object3D }[]) => {
    targets = list;
  };

  /** Ищет врага под курсором. Возвращает id или пустую строку. */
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

  /** Ищет точку на земле под курсором. */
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

  /** Общая обработка клика (и для ПКМ, и для ЛКМ). */
  const handleClick = (clientX: number, clientY: number, isRight: boolean) => {
    const targetId = pickTarget(clientX, clientY);
    if (targetId) {
      // Клик по врагу — приказ атаки (герой сам подойдёт и ударит)
      Object.assign(order, { active: true, attackId: targetId });
      return;
    }

    const point = pickGround(clientX, clientY);
    if (!point) return;

    // Клик по земле — приказ идти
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

  addEventListener("keydown", (e) => {
    if (e.code === "KeyS") {
      order.active = false;
      order.attackId = "";
    }
  });

  return { order, setTargets };
}