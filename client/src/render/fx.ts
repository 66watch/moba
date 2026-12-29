/**
 * Назначение: Визуальные эффекты (клик, удар, каст скиллов).
 * Экспорты: createClickMarker, createAttackFx, createCastFx.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import { SHOT_SPEED } from "@moba/shared";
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
  const balls: { mesh: THREE.Mesh; life: number; vel: THREE.Vector3; blocked?: (x: number, z: number) => boolean }[] = [];

  const glow = (color: number, opacity: number) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const addFading = (geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number,
    duration: number, maxScale: number, flat = false) => {
    const mesh = new THREE.Mesh(geo, glow(color, 1));
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    group.add(mesh);
    rings.push({ mesh, life: duration, maxLife: duration, maxScale });
  };

  /** AoE и хил: кольцо, залитый круг и столб света */
  const spawnRing = (p: Point, color: number, radius: number, duration = 0.9) => {
    addFading(new THREE.RingGeometry(radius * 0.75, radius, 48), color, p.x, 8, p.y, duration, 1.15, true);
    addFading(new THREE.CircleGeometry(radius, 48), color, p.x, 6, p.y, duration * 0.8, 1, true);
    addFading(new THREE.CylinderGeometry(radius * 0.6, radius * 0.8, 220, 24, 1, true), color, p.x, 110, p.y, duration * 0.7, 1.2);
  };

  /** Снаряд: крупное ядро со свечением */
  const spawnBall = (from: Point, to: Point, color: number, blocked?: (x: number, z: number) => boolean) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(26, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(55, 14, 14), glow(color, 0.8)));
    mesh.position.set(from.x, 80, from.y);
    group.add(mesh);
    const dir = new THREE.Vector3(to.x - from.x, 0, to.y - from.y);
    const dist = dir.length();
    if (dist > 0.01) dir.normalize().multiplyScalar(SHOT_SPEED);
    balls.push({ mesh, life: dist / SHOT_SPEED, vel: dir, blocked });
  };

  /** Рывок: вспышка и кольцо */
  const spawnDash = (p: Point, color: number) => {
    addFading(new THREE.SphereGeometry(60, 16, 12), color, p.x, 60, p.y, 0.5, 2.2);
    addFading(new THREE.RingGeometry(70, 110, 32), color, p.x, 8, p.y, 0.6, 2, true);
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
      if (b.blocked?.(b.mesh.position.x, b.mesh.position.z)) b.life = 0;
      if (b.life <= 0) {
        b.mesh.children.forEach((c) => { (c as THREE.Mesh).geometry.dispose(); ((c as THREE.Mesh).material as THREE.Material).dispose(); });
        group.remove(b.mesh);
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        balls.splice(i, 1);
      }
    }
  };

  return { group, spawnRing, spawnBall, spawnDash, update };
}