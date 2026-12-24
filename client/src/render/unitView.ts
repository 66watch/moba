/**
 * Назначение: Создание low-poly моделей юнитов, повороты и процедурные анимации.
 * Экспорты: createUnitView.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import { STRUCTURES, Team, UNIT_RADIUS, type Unit } from "@moba/shared";

const TEAM_COLOR = {
  [Team.Blue]: 0x3b82f6,
  [Team.Red]: 0xef4444,
};

const CREEP_COLOR = 0x9ca3af;
const METAL_COLOR = 0x9ca3af;
const WOOD_COLOR = 0x8b5a2b;
const SKIN_COLOR = 0xe0b080;
const MAGIC_COLOR = 0x38bdf8;

const material = (color: number, emissive = 0x000000) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive,
    flatShading: true,
    roughness: 0.8,
    metalness: 0.1,
  });

const mat = {
  metal: material(METAL_COLOR),
  wood: material(WOOD_COLOR),
  skin: material(SKIN_COLOR),
  blue: material(TEAM_COLOR[Team.Blue]),
  red: material(TEAM_COLOR[Team.Red]),
  creep: material(CREEP_COLOR),
  magic: material(MAGIC_COLOR, MAGIC_COLOR),
};

const addMesh = (
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotation?: THREE.Euler,
) => {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.copy(rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

const box = (
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
) =>
  addMesh(group, new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z);

const cylinder = (
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  top: number,
  bottom: number,
  height: number,
  segments = 8,
) =>
  addMesh(group, new THREE.CylinderGeometry(top, bottom, height, segments), mat, x, y, z);

const sphere = (
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  radius: number,
  segments = 8,
) =>
  addMesh(group, new THREE.SphereGeometry(radius, segments, segments), mat, x, y, z);

const cone = (
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  segments = 5,
) =>
  addMesh(group, new THREE.ConeGeometry(radius, height, segments), mat, x, y, z);

const bar = (color: number, width: number, y: number) => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ color, depthTest: false, depthWrite: false }),
  );
  sprite.center.set(0, 0.5);
  sprite.position.set(-width / 2, y, 0);
  sprite.scale.set(width, 10, 1);
  sprite.renderOrder = 10;
  return sprite;
};

// Воин: броня, шлем, меч и щит.
function createWarrior(group: THREE.Group, radius: number, color: THREE.Material) {
  const r = radius;

  const legL = box(group, mat.metal, -r * 0.4, r * 0.65, 0, r * 0.42, r * 0.9, r * 0.5);
  const legR = box(group, mat.metal, r * 0.4, r * 0.65, 0, r * 0.42, r * 0.9, r * 0.5);

  box(group, color, 0, r * 1.65, 0, r * 1.5, r * 1.3, r * 0.85);
  sphere(group, mat.skin, 0, r * 2.65, 0, r * 0.48);

  sphere(group, mat.metal, 0, r * 2.95, 0, r * 0.53);
  box(group, mat.metal, 0, r * 2.7, r * 0.38, r * 0.75, r * 0.2, r * 0.2);
  cone(group, mat.metal, 0, r * 3.55, 0, r * 0.25, r * 0.55);

  const armL = box(group, mat.metal, -r * 0.95, r * 1.65, 0, r * 0.4, r * 1.1, r * 0.4);
  const armR = box(group, mat.metal, r * 0.95, r * 1.65, 0, r * 0.4, r * 1.1, r * 0.4);

  const sword = new THREE.Group();
  sword.position.set(r * 1.15, r * 1.2, 0);
  box(sword, mat.wood, 0, 0, 0, r * 0.18, r * 0.65, r * 0.18);
  box(sword, mat.metal, 0, r * 0.85, 0, r * 0.12, r * 1.5, r * 0.12);
  box(sword, mat.metal, 0, r * 0.85, 0, r * 0.65, r * 0.15, r * 0.2);
  group.add(sword);

  box(group, color, -r * 1.15, r * 1.5, r * 0.25, r * 0.85, r * 1.25, r * 0.3);
  sphere(group, mat.metal, -r * 1.15, r * 1.5, r * 0.43, r * 0.2);

  return { legL, legR, armL, armR, sword };
}

// Маг: балахон, капюшон и посох.
function createMage(group: THREE.Group, radius: number, color: THREE.Material) {
  const r = radius;

  cone(group, color, 0, r * 1.15, 0, r * 1.15, r * 2.3, 8);
  sphere(group, mat.skin, 0, r * 2.25, 0, r * 0.42);
  cone(group, color, 0, r * 2.65, 0, r * 0.7, r * 0.9, 6);
  sphere(group, mat.skin, 0, r * 2.35, r * 0.25, r * 0.3);

  const staff = new THREE.Group();
  staff.position.set(r * 1.2, r * 1.5, 0);
  box(staff, mat.wood, 0, 0, 0, r * 0.16, r * 3, r * 0.16);
  sphere(staff, mat.magic, 0, r * 1.65, 0, r * 0.42);
  cone(staff, mat.metal, 0, r * 1.25, 0, r * 0.28, r * 0.45);
  group.add(staff);

  return { staff };
}

// Крип ближнего боя.
function createMeleeCreep(group: THREE.Group, radius: number) {
  const r = radius;

  box(group, mat.creep, 0, r * 0.85, 0, r * 1.6, r * 1.5, r * 1.1);
  sphere(group, mat.skin, 0, r * 1.8, 0, r * 0.55);

  cone(group, mat.metal, -r * 0.45, r * 2.35, 0, r * 0.25, r * 0.8);
  cone(group, mat.metal, r * 0.45, r * 2.35, 0, r * 0.25, r * 0.8);

  const club = new THREE.Group();
  club.position.set(r * 1.05, r * 1.3, 0);
  box(club, mat.wood, 0, 0, 0, r * 0.2, r * 1.5, r * 0.2);
  sphere(club, mat.metal, 0, r * 0.85, 0, r * 0.38);
  group.add(club);

  return { club };
}

// Крип дальнего боя.
function createRangedCreep(group: THREE.Group, radius: number) {
  const r = radius;

  sphere(group, mat.creep, 0, r * 1.1, 0, r * 0.85);
  cone(group, mat.creep, 0, r * 2, 0, r * 0.65, r * 1.1, 6);
  sphere(group, mat.skin, 0, r * 1.65, r * 0.25, r * 0.32);

  const staff = new THREE.Group();
  staff.position.set(r * 1.05, r * 1.1, 0);
  box(staff, mat.wood, 0, 0, 0, r * 0.13, r * 2.2, r * 0.13);
  sphere(staff, mat.magic, 0, r * 1.25, 0, r * 0.35);
  group.add(staff);

  return { staff };
}

// Башня.
function createTower(group: THREE.Group, radius: number, height: number, color: THREE.Material) {
  const r = radius;

  cylinder(group, mat.metal, 0, r * 0.35, 0, r * 1.2, r * 1.4, r * 0.7, 8);
  cylinder(group, color, 0, height * 0.48, 0, r * 0.65, r * 1.05, height * 0.75, 8);
  cylinder(group, mat.metal, 0, height * 0.88, 0, r * 1.1, r * 0.85, r * 0.4, 8);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    box(
      group, mat.metal,
      Math.cos(angle) * r * 0.8, height + r * 0.15, Math.sin(angle) * r * 0.8,
      r * 0.4, r * 0.6, r * 0.4,
    );
  }

  box(group, mat.metal, r * 0.8, height + r * 1.2, 0, r * 0.1, r * 2.3, r * 0.1);
  box(group, color, r * 1.35, height + r * 1.65, 0, r * 1.1, r * 0.65, r * 0.12);
}

// Кристалл. Здесь color — числовой цвет команды, а не Material.
function createCrystal(group: THREE.Group, radius: number, color: number) {
  const crystalMaterial = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    flatShading: true,
    metalness: 0.35,
    roughness: 0.25,
  });

  const crystal = addMesh(
    group,
    new THREE.OctahedronGeometry(radius * 1.4, 0),
    crystalMaterial,
    0, radius * 1.5, 0,
  );

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0x9ca3af, metalness: 0.8, roughness: 0.3,
  });

  const ring1 = addMesh(group, new THREE.TorusGeometry(radius * 1.6, radius * 0.045, 6, 32), ringMaterial, 0, radius * 1.5, 0);
  const ring2 = addMesh(group, new THREE.TorusGeometry(radius * 1.85, radius * 0.035, 6, 32), ringMaterial, 0, radius * 1.5, 0);

  ring1.rotation.x = Math.PI / 3;
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = Math.PI / 4;

  return { crystal, ring1, ring2 };
}

/** Создаёт модель юнита с анимацией и возвращает функцию обновления. */
export function createUnitView(id: string, unit: Unit, isMe: boolean) {
  const radius = STRUCTURES.find((s) => s.id === id)?.radius ?? UNIT_RADIUS;

  const height =
    unit.kind === "tower" ? 260
    : unit.kind === "crystal" ? 220
    : unit.kind === "creep" ? 60
    : 90;

  const teamColor = unit.team === Team.Blue ? TEAM_COLOR[Team.Blue] : TEAM_COLOR[Team.Red];
  const teamMaterial = unit.team === Team.Blue ? mat.blue : mat.red;
  const root = new THREE.Group();

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  let crystalParts: { crystal: THREE.Mesh; ring1: THREE.Mesh; ring2: THREE.Mesh } | null = null;
  let animParts: {
    legL?: THREE.Mesh; legR?: THREE.Mesh; armL?: THREE.Mesh; armR?: THREE.Mesh;
    sword?: THREE.Group; staff?: THREE.Group; club?: THREE.Group;
  } = {};

  if (unit.kind === "hero") {
    if (unit.heroId === "warrior") animParts = createWarrior(bodyGroup, radius, teamMaterial);
    else animParts = createMage(bodyGroup, radius, teamMaterial);
  } else if (unit.kind === "creep") {
    if (unit.heroId === "melee") animParts = createMeleeCreep(bodyGroup, radius);
    else animParts = createRangedCreep(bodyGroup, radius);
  } else if (unit.kind === "tower") {
    createTower(bodyGroup, radius, height, teamMaterial);
  } else {
    crystalParts = createCrystal(bodyGroup, radius, teamColor);
  }

  const width = Math.max(60, radius * 1.6);
  const hp = bar(0x4ade80, width, height + 50);
  root.add(hp);

  const mana = unit.kind === "hero" ? bar(MAGIC_COLOR, width, height + 36) : null;
  if (mana) root.add(mana);

  if (isMe) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius + 8, radius + 16, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 4;
    root.add(ring);
  }

  let prevX = 0, prevZ = 0, hasPrev = false;
  let facing = 0;
  let walkPhase = 0;
  let lastSeq = unit.attackSeq ?? 0;
  let attackAnim = 0;
  const clock = { t: 0 };

  const update = (x: number, z: number, u: Unit, dt = 0.016): void => {
    clock.t += dt;

    if (hasPrev) {
      const dx = x - prevX;
      const dz = z - prevZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.5) {
        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        facing += diff * Math.min(1, dt * 15);
        walkPhase += dt * 12;
      }
    }
    root.position.set(x, 0, z);
    bodyGroup.rotation.y = facing;
    prevX = x; prevZ = z; hasPrev = true;

    const dead = u.kind === "hero" && u.hp <= 0;
    root.visible = !dead;
    if (dead) return;

    hp.scale.x = width * Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
    if (mana) mana.scale.x = width * Math.max(0, Math.min(1, u.mana / Math.max(1, u.maxMana)));

    if (u.attackSeq !== lastSeq) {
      lastSeq = u.attackSeq;
      attackAnim = 1;
    }
    if (attackAnim > 0) attackAnim = Math.max(0, attackAnim - dt * 5);

    const moving = hasPrev && Math.hypot(x - prevX, z - prevZ) > 0.01;

    if (animParts.legL && animParts.legR && moving) {
      const swing = Math.sin(walkPhase) * 0.4;
      animParts.legL.rotation.x = swing;
      animParts.legR.rotation.x = -swing;
    }
    if (animParts.armL && animParts.armR) {
      if (attackAnim > 0) {
        const k = Math.sin((1 - attackAnim) * Math.PI);
        animParts.armR.rotation.x = -k * 1.1;
        animParts.armL.rotation.x = k * 0.5;
      } else if (moving) {
        const swing = Math.sin(walkPhase) * 0.25;
        animParts.armL.rotation.x = swing;
        animParts.armR.rotation.x = -swing;
      } else {
        animParts.armL.rotation.x = 0;
        animParts.armR.rotation.x = 0;
      }
    }
    if (animParts.sword && attackAnim > 0) {
      const k = Math.sin((1 - attackAnim) * Math.PI);
      animParts.sword.rotation.x = -k * 1.6;
    } else if (animParts.sword) {
      animParts.sword.rotation.x = 0;
    }
    if (animParts.staff && attackAnim > 0) {
      const k = Math.sin((1 - attackAnim) * Math.PI);
      animParts.staff.rotation.x = -k * 0.8;
    } else if (animParts.staff) {
      animParts.staff.rotation.x = 0;
    }
    if (animParts.club && attackAnim > 0) {
      const k = Math.sin((1 - attackAnim) * Math.PI);
      animParts.club.rotation.x = -k * 1.2;
    } else if (animParts.club) {
      animParts.club.rotation.x = 0;
    }

    if (crystalParts) {
      crystalParts.crystal.rotation.y += dt * 1.2;
      crystalParts.crystal.rotation.x += dt * 0.6;
      crystalParts.ring1.rotation.z += dt * 0.8;
      crystalParts.ring2.rotation.y += dt * 0.7;
    }

    if (unit.kind === "creep" && moving) {
      bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 6;
    } else if (unit.kind === "creep") {
      bodyGroup.position.y = 0;
    }
  };

  return { root, update };
}