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

/** Трассер удара: линия от атакующего к цели */
export function createAttackFx() {
  const group = new THREE.Group();
  const active: { line: THREE.Line; life: number }[] = [];

  const spawn = (from: Point, to: Point) => {
    const points = [
      new THREE.Vector3(from.x, 70, from.y),
      new THREE.Vector3(to.x, 70, to.y),
    ];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 1 });
    const line = new THREE.Line(geometry, material);
    group.add(line);
    active.push({ line, life: 0.15 });
  };

  const update = (dt: number) => {
    for (let i = active.length - 1; i >= 0; i--) {
      const a = active[i];
      a.life -= dt;
      (a.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, a.life / 0.15);
      if (a.life <= 0) {
        group.remove(a.line);
        a.line.geometry.dispose();
        (a.line.material as THREE.Material).dispose();
        active.splice(i, 1);
      }
    }
  };

  return { group, spawn, update };
}