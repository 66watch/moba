import * as THREE from "three";
import type { Point } from "@moba/shared";

const DURATION = 0.4; // с

/** Сжимающееся кольцо в точке клика */
export function createClickMarker() {
  const material = new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, depthTest: false });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(24, 32, 32), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  let left = 0;

  const show = (p: Point) => {
    mesh.position.set(p.x, 5, p.y);
    left = DURATION;
  };

  const update = (dt: number) => {
    left = Math.max(0, left - dt);
    mesh.visible = left > 0;
    mesh.scale.setScalar(0.5 + left / DURATION);
    material.opacity = left / DURATION;
  };

  return { mesh, show, update };
}