import * as THREE from "three";
import { MAP } from "@moba/shared";

/** Плоский прямоугольник на земле */
const plane = (w: number, h: number, color: number, x: number, z: number, y: number) => {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ color, roughness: 1 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  return mesh;
};

export function createMap() {
  const { width, height, laneY, riverX, riverWidth } = MAP;
  return new THREE.Group().add(
    plane(width, height, 0x3f6b35, width / 2, height / 2, 0),
    plane(width, 400, 0x8a7450, width / 2, laneY, 1),
    plane(riverWidth, height, 0x2f7fb5, riverX, height / 2, 2),
  );
}