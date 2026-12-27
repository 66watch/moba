/**
 * Назначение: Рендер карты Dota/LoL (3 линии-дорожки, диагональная река, базы в углах).
 * Экспорты: createMap.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import { BOSS_PITS, BUSHES, CAMPS, MAP, ROCKS, TREES, Team, lanePath } from "@moba/shared";

function laneStrip(points: { x: number; y: number }[], width: number, color: number, y = 1): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(len, width),
      new THREE.MeshStandardMaterial({ color, roughness: 1 }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -Math.atan2(dy, dx);
    mesh.position.set((a.x + b.x) / 2, y, (a.y + b.y) / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

/** Много одинаковых объектов одним draw call. */
function scatter(geo: THREE.BufferGeometry, color: number, spots: [number, number, number][], lift: number) {
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true }), spots.length);
  const m = new THREE.Matrix4();
  spots.forEach(([x, z, s], i) => mesh.setMatrixAt(i, m.makeScale(s, s, s).setPosition(x, lift * s, z)));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function createMap() {
  const { width, height, riverWidth, riverAngle } = MAP;
  const group = new THREE.Group();

  // земля
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ color: 0x2f4f2a, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(width / 2, 0, height / 2);
  ground.receiveShadow = true;
  group.add(ground);

  // река
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.5, riverWidth),
    new THREE.MeshStandardMaterial({ color: 0x2f7fb5, roughness: 0.8 }),
  );
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = riverAngle;
  river.position.set(width / 2, 2, height / 2);
  group.add(river);

  // линии-дорожки (бежевые)
  for (const team of [Team.Blue, Team.Red]) {
    for (const lane of ["top", "mid", "bot"] as const) {
      group.add(laneStrip(lanePath(team, lane), 300, 0x8a7450, 1));
    }
  }

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = TREES.map((t): [number, number, number] => [t.x, t.y, t.size]);
  const rocks = ROCKS;

  group.add(
    scatter(new THREE.CylinderGeometry(10, 16, 70, 6), 0x5b3a21, trees, 35),
    scatter(new THREE.ConeGeometry(70, 170, 7), 0x1f6b3a, trees, 145),
    scatter(new THREE.DodecahedronGeometry(45), 0x7b8794, rocks, 20),
  );

  const leaves: [number, number, number][] = [];
  for (const b of BUSHES) {
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * b.radius * 0.9;
      leaves.push([b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 0.7 + rnd() * 0.6]);
    }
  }
  const bush = scatter(new THREE.ConeGeometry(34, 75, 5), 0x4d9e3f, leaves, 30);
  // полупрозрачные, чтобы видеть своего героя внутри
  Object.assign(bush.material as THREE.Material, { transparent: true, opacity: 0.75 });
  group.add(bush);

  for (const camp of CAMPS) {
    const dirt = new THREE.Mesh(new THREE.CircleGeometry(190, 24), new THREE.MeshStandardMaterial({ color: 0x6b5a3a }));
    dirt.rotation.x = -Math.PI / 2;
    dirt.position.set(camp.x, 3, camp.y);
    group.add(dirt);
  }
  for (const pit of BOSS_PITS) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(250, 300, 40),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pit.x, 4, pit.y);
    group.add(ring);
  }

  return group;
}