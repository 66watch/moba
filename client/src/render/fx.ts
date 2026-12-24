/**
 * Назначение: Визуальные эффекты (клик, удар, каст скиллов).
 * Экспорты: createClickMarker, createAttackFx, createCastFx.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { Point } from "@moba/shared";

const DURATION = 0.4;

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

/** Трассер удара */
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

/** Эффекты каста скиллов: кольца AoE, вспышки хила, шары снарядов. */
export function createCastFx() {
  const group = new THREE.Group();
  const rings: { mesh: THREE.Mesh; life: number; maxLife: number; maxScale: number }[] = [];
  const balls: { mesh: THREE.Mesh; life: number; vel: THREE.Vector3 }[] = [];

  /** Расширяющееся кольцо в точке (AoE, хил) */
  const spawnRing = (p: Point, color: number, radius: number, duration = 0.5) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(radius * 0.85, radius, 40), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(p.x, 6, p.y);
    mesh.scale.setScalar(0.3);
    group.add(mesh);
    rings.push({ mesh, life: duration, maxLife: duration, maxScale: 1.2 });
  };

  /** Летящий шар снаряда от from к to */
  const spawnBall = (from: Point, to: Point, color: number) => {
    const material = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(16, 12, 12), material);
    mesh.position.set(from.x, 70, from.y);
    group.add(mesh);

    const dir = new THREE.Vector3(to.x - from.x, 0, to.y - from.y);
    const dist = dir.length();
    if (dist > 0.01) dir.normalize().multiplyScalar(1200);
    balls.push({ mesh, life: Math.max(0.1, dist / 1200), vel: dir });
  };

  /** Короткая вспышка при рывке */
  const spawnDash = (p: Point, color: number) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, depthTest: false });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 20, 16), material);
    mesh.position.set(p.x, 20, p.y);
    group.add(mesh);
    rings.push({ mesh: mesh as unknown as THREE.Mesh, life: 0.25, maxLife: 0.25, maxScale: 2 });
  };

  const update = (dt: number) => {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      const k = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(0.3 + (r.maxScale - 0.3) * k);
      const m = r.mesh.material as THREE.MeshBasicMaterial;
      m.opacity = Math.max(0, 1 - k);
      if (r.life <= 0) {
        group.remove(r.mesh);
        r.mesh.geometry.dispose();
        m.dispose();
        rings.splice(i, 1);
      }
    }

    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      b.life -= dt;
      b.mesh.position.addScaledVector(b.vel, dt);
      if (b.life <= 0) {
        group.remove(b.mesh);
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        balls.splice(i, 1);
      }
    }
  };

  return { group, spawnRing, spawnBall, spawnDash, update };
}