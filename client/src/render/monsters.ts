/**
 * Назначение: Модели лесных монстров, боссов и рун.
 * Экспорты: createMonster.
 * Зависимости: three.
 */

import * as THREE from "three";

export function createMonster(group: THREE.Group, type: string) {
  const mat = (color: number, glow = 0) =>
    new THREE.MeshStandardMaterial({ color, emissive: glow, flatShading: true, roughness: 0.8 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  const rock = (r: number, m: THREE.Material, x: number, y: number, z: number) => add(new THREE.DodecahedronGeometry(r), m, x, y, z);
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const spike = (r: number, h: number, m: THREE.Material, x: number, y: number, z: number) => add(new THREE.ConeGeometry(r, h, 6), m, x, y, z);
  const eyes = (color: number, x: number, y: number, z: number, r = 5) => {
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(r, 8, 8), mat(color, color), s * x, y, z);
  };

  if (type === "") {
    // вард: столбик с глазом
    box(10, 60, 10, mat(0x7a4a25), 0, 30, 0);
    add(new THREE.SphereGeometry(20, 10, 8), mat(0x4ade80, 0x1f8f4a), 0, 75, 0);
  } else if (type === "wolf") {
    const fur = mat(0x6b6f7a);
    box(34, 32, 70, fur, 0, 36, 0);
    box(30, 28, 30, fur, 0, 58, 44);
    spike(8, 40, fur, 0, 45, -48).rotation.x = -1;
    for (const s of [-1, 1]) {
      spike(6, 18, fur, s * 10, 80, 42);
      for (const z of [-24, 24]) box(9, 24, 10, fur, s * 13, 12, z);
    }
    eyes(0xfacc15, 8, 62, 60, 4);
  } else if (type === "spider") {
    const body = mat(0x2d1b3d);
    rock(30, body, 0, 34, -20);
    rock(20, body, 0, 32, 22);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) box(62, 6, 6, body, s * 38, 26, 28 - i * 18).rotation.z = -s * 0.5;
    }
    eyes(0xef4444, 7, 38, 40, 4);
  } else if (type === "golem" || type === "ogre" || type === "titan" || type === "giant") {
    if (type === "titan" || type === "giant") group.scale.setScalar(2.2);
    const ogre = type === "ogre";
    const skin = mat(ogre ? 0x6a8f3c : 0x7b8794);
    rock(ogre ? 58 : 46, skin, 0, 75, 0);
    rock(ogre ? 30 : 24, skin, 0, 140, 14);
    for (const s of [-1, 1]) {
      rock(24, skin, s * 62, 85, 6);
      rock(28, skin, s * 70, 42, 16);
      box(24, 40, 26, skin, s * 22, 20, 0);
    }
    eyes(ogre ? 0xff5522 : 0x38bdf8, 9, 145, 38);
    if (ogre) spike(14, 90, mat(0x7a4a25), 80, 70, 40).rotation.x = 1.2;
    else rock(14, mat(0x38bdf8, 0x1d6fa5), 0, 90, 44);
  } else if (type === "lich") {
    const robe = mat(0x3b1d5e), bone = mat(0xe8e2cf), ice = mat(0x67e8f9, 0x22a7c0);
    spike(75, 170, robe, 0, 85, 0);
    add(new THREE.SphereGeometry(32, 10, 8), bone, 0, 195, 0);
    for (let i = 0; i < 6; i++) spike(7, 34, ice, Math.cos(i) * 26, 235, Math.sin(i) * 26);
    eyes(0x67e8f9, 11, 198, 28, 6);
    box(8, 220, 8, bone, 80, 110, 20);
    rock(24, ice, 80, 232, 20);
    for (let i = 0; i < 4; i++) rock(14, ice, Math.cos(i * 1.57) * 120, 80 + i * 22, Math.sin(i * 1.57) * 120);
  } else if (type === "dragon") {
    const scale = mat(0xb91c1c), belly = mat(0xf59e0b), horn = mat(0xfde68a);
    rock(70, scale, 0, 80, -10);
    rock(46, belly, 0, 70, 30);
    box(36, 90, 36, scale, 0, 140, 50).rotation.x = 0.5;
    box(52, 40, 70, scale, 0, 190, 95);
    for (const s of [-1, 1]) {
      spike(9, 50, horn, s * 20, 225, 70).rotation.x = -0.6;
      const wing = add(new THREE.ConeGeometry(70, 190, 3), scale, s * 125, 140, -40);
      wing.rotation.z = -s * 1.2;
      wing.scale.z = 0.12;
      box(28, 50, 34, scale, s * 45, 25, 20);
    }
    for (let i = 0; i < 4; i++) spike(16 - i * 3, 46, horn, 0, 130 - i * 26, -50 - i * 30).rotation.x = -0.8;
    eyes(0xfff200, 16, 198, 128, 6);
  } else {
    const color = type === "gold" ? 0xfacc15 : type === "power" ? 0xef4444 : 0x4ade80;
    add(new THREE.OctahedronGeometry(36), mat(color, color), 0, 80, 0);
    add(new THREE.TorusGeometry(55, 4, 8, 32), mat(color, color), 0, 20, 0).rotation.x = Math.PI / 2;
  }
}
