import * as THREE from "three";
import type { MoveCommand, Point } from "@moba/shared";

/** ПКМ — идти, S — стоп. Возвращает текущий приказ. */
export function bindControls(canvas: HTMLCanvasElement, camera: THREE.Camera, onClick: (p: Point) => void) {
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const order: MoveCommand = { active: false, x: 0, y: 0 };

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    Object.assign(order, { active: true, x: hit.x, y: hit.z });
    onClick(order);
  });
  addEventListener("keydown", (e) => {
    if (e.code === "KeyS") order.active = false;
  });

  return order;
}