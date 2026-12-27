/**
 * Назначение: Создание low-poly моделей юнитов, повороты, анимации, цвет крипов по команде.
 * Экспорты: createUnitView.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import { STRUCTURES, Team, UNIT_RADIUS, type Unit } from "@moba/shared";

const TEAM_COLOR = { [Team.Blue]: 0x3b82f6, [Team.Red]: 0xef4444 };
const CREEP_BLUE = 0x60a5fa;
const CREEP_RED = 0xf87171;
const METAL_COLOR = 0x9ca3af;
const WOOD_COLOR = 0x8b5a2b;
const SKIN_COLOR = 0xe0b080;
const MAGIC_COLOR = 0x38bdf8;

const material = (color: number, emissive = 0x000000) =>
  new THREE.MeshStandardMaterial({ color, emissive, flatShading: true, roughness: 0.8, metalness: 0.1 });

const mat = {
  metal: material(METAL_COLOR),
  wood: material(WOOD_COLOR),
  skin: material(SKIN_COLOR),
  blue: material(TEAM_COLOR[Team.Blue]),
  red: material(TEAM_COLOR[Team.Red]),
  creepBlue: material(CREEP_BLUE),
  creepRed: material(CREEP_RED),
  magic: material(MAGIC_COLOR, MAGIC_COLOR),
};

const addMesh = (group: THREE.Group, geometry: THREE.BufferGeometry, m: THREE.Material,
  x: number, y: number, z: number, rotation?: THREE.Euler) => {
  const mesh = new THREE.Mesh(geometry, m);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.copy(rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

const box = (g: THREE.Group, m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
  addMesh(g, new THREE.BoxGeometry(sx, sy, sz), m, x, y, z);
const cylinder = (g: THREE.Group, m: THREE.Material, x: number, y: number, z: number, t: number, b: number, h: number, s = 8) =>
  addMesh(g, new THREE.CylinderGeometry(t, b, h, s), m, x, y, z);
const sphere = (g: THREE.Group, m: THREE.Material, x: number, y: number, z: number, r: number, s = 8) =>
  addMesh(g, new THREE.SphereGeometry(r, s, s), m, x, y, z);
const cone = (g: THREE.Group, m: THREE.Material, x: number, y: number, z: number, r: number, h: number, s = 5) =>
  addMesh(g, new THREE.ConeGeometry(r, h, s), m, x, y, z);

const bar = (color: number, width: number, y: number) => {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ color, depthTest: false, depthWrite: false }));
  sprite.center.set(0, 0.5);
  sprite.position.set(-width / 2, y, 0);
  sprite.scale.set(width, 10, 1);
  sprite.renderOrder = 10;
  return sprite;
};

function createWarrior(group: THREE.Group, r: number, color: THREE.Material) {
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

function createMage(group: THREE.Group, r: number, color: THREE.Material) {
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

function createMeleeCreep(group: THREE.Group, r: number, color: THREE.Material) {
  box(group, color, 0, r * 0.85, 0, r * 1.6, r * 1.5, r * 1.1);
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

function createRangedCreep(group: THREE.Group, r: number, color: THREE.Material) {
  sphere(group, color, 0, r * 1.1, 0, r * 0.85);
  cone(group, color, 0, r * 2, 0, r * 0.65, r * 1.1, 6);
  sphere(group, mat.skin, 0, r * 1.65, r * 0.25, r * 0.32);
  const staff = new THREE.Group();
  staff.position.set(r * 1.05, r * 1.1, 0);
  box(staff, mat.wood, 0, 0, 0, r * 0.13, r * 2.2, r * 0.13);
  sphere(staff, mat.magic, 0, r * 1.25, 0, r * 0.35);
  group.add(staff);
  return { staff };
}

function createTower(group: THREE.Group, r: number, height: number, color: THREE.Material) {
  cylinder(group, mat.metal, 0, r * 0.35, 0, r * 1.2, r * 1.4, r * 0.7, 8);
  cylinder(group, color, 0, height * 0.48, 0, r * 0.65, r * 1.05, height * 0.75, 8);
  cylinder(group, mat.metal, 0, height * 0.88, 0, r * 1.1, r * 0.85, r * 0.4, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    box(group, mat.metal, Math.cos(a) * r * 0.8, height + r * 0.15, Math.sin(a) * r * 0.8, r * 0.4, r * 0.6, r * 0.4);
  }
  box(group, mat.metal, r * 0.8, height + r * 1.2, 0, r * 0.1, r * 2.3, r * 0.1);
  box(group, color, r * 1.35, height + r * 1.65, 0, r * 1.1, r * 0.65, r * 0.12);
}

function createCrystal(group: THREE.Group, r: number, color: number) {
  const crystalMaterial = new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 0.35, flatShading: true, metalness: 0.35, roughness: 0.25,
  });
  const crystal = addMesh(group, new THREE.OctahedronGeometry(r * 1.4, 0), crystalMaterial, 0, r * 1.5, 0);
  const ringMaterial = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.3 });
  const ring1 = addMesh(group, new THREE.TorusGeometry(r * 1.6, r * 0.045, 6, 32), ringMaterial, 0, r * 1.5, 0);
  const ring2 = addMesh(group, new THREE.TorusGeometry(r * 1.85, r * 0.035, 6, 32), ringMaterial, 0, r * 1.5, 0);
  ring1.rotation.x = Math.PI / 3;
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = Math.PI / 4;
  return { crystal, ring1, ring2 };
}

export function createUnitView(id: string, unit: Unit, isMe: boolean) {
  const radius = STRUCTURES.find((s) => s.id === id)?.radius ?? UNIT_RADIUS;
  const height = unit.kind === "tower" ? 260 : unit.kind === "crystal" ? 220 : unit.kind === "creep" || unit.kind === "neutral" ? 60 : unit.kind === "barracks" ? 140 : unit.kind === "boss" ? 240 : 90;
  const teamColor = unit.team === Team.Blue ? TEAM_COLOR[Team.Blue] : TEAM_COLOR[Team.Red];
  const teamMaterial = unit.team === Team.Blue ? mat.blue : mat.red;
  const creepMaterial = unit.team === Team.Blue ? mat.creepBlue : mat.creepRed;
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
    else if (unit.heroId === "mage") animParts = createMage(bodyGroup, radius, teamMaterial);
    else if (unit.heroId === "archer") {
      // своя модель: зелёный плащ, капюшон, большой лук и колчан
      const r = radius, green = material(0x2f855a), leather = material(0x7a4a25), hair = material(0xf6c453);
      const legL = box(bodyGroup, leather, -r * 0.3, r * 0.6, 0, r * 0.3, r * 1.1, r * 0.35);
      const legR = box(bodyGroup, leather, r * 0.3, r * 0.6, 0, r * 0.3, r * 1.1, r * 0.35);
      cylinder(bodyGroup, green, 0, r * 1.75, 0, r * 0.4, r * 0.8, r * 1.3, 6);
      box(bodyGroup, teamMaterial, 0, r * 1.5, 0, r * 1.15, r * 0.18, r * 0.9);
      sphere(bodyGroup, mat.skin, 0, r * 2.75, 0, r * 0.4);
      cone(bodyGroup, green, 0, r * 3.25, -r * 0.1, r * 0.55, r * 0.8, 7);
      box(bodyGroup, hair, 0, r * 2.4, -r * 0.38, r * 0.4, r * 1.1, r * 0.2);
      const armL = box(bodyGroup, mat.skin, -r * 0.65, r * 1.8, 0, r * 0.22, r, r * 0.22);
      const armR = box(bodyGroup, mat.skin, r * 0.65, r * 1.8, 0, r * 0.22, r, r * 0.22);
      const bow = new THREE.Group();
      bow.position.set(-r * 0.95, r * 1.7, r * 0.3);
      addMesh(bow, new THREE.TorusGeometry(r * 1.3, 4, 6, 20, Math.PI), leather, 0, 0, 0).rotation.set(0, -Math.PI / 2, -Math.PI / 2);
      box(bow, mat.metal, 0, 0, 0, 2, r * 2.6, 2);
      bodyGroup.add(bow);
      cylinder(bodyGroup, leather, r * 0.35, r * 2, -r * 0.65, 10, 10, r * 1.3).rotation.z = -0.4;
      animParts = { legL, legR, armL, armR, staff: bow };
    } else {
      animParts = createWarrior(bodyGroup, radius, teamMaterial);
      if (unit.heroId === "paladin") {
        const gold = material(0xfacc15, 0x3a2c00);
        bodyGroup.scale.setScalar(1.2);
        box(bodyGroup, gold, -radius * 1.35, radius * 1.6, radius * 0.3, 10, radius * 1.8, radius * 1.3);
        addMesh(bodyGroup, new THREE.TorusGeometry(radius * 0.6, 4, 6, 24), gold, 0, radius * 4.1, 0).rotation.x = Math.PI / 2;
      } else {
        const dark = material(0x1f1b2e), blade = material(0xf43f5e, 0x66101f);
        bodyGroup.scale.set(0.85, 1, 0.85);
        cone(bodyGroup, dark, 0, radius * 3.2, 0, radius * 0.75, radius * 1.3, 6);
        box(bodyGroup, dark, 0, radius * 1.5, -radius * 0.6, radius * 1.4, radius * 1.8, 6);
        box(bodyGroup, blade, -radius * 1.2, radius * 1.3, radius * 0.6, 6, 8, radius * 1.4);
      }
    }
  } else if (unit.kind === "creep") {
    if (unit.heroId === "melee") animParts = createMeleeCreep(bodyGroup, radius, creepMaterial);
    else animParts = createRangedCreep(bodyGroup, radius, creepMaterial);
  } else if (unit.kind === "barracks") {
    const stone = material(0x8d94a3), roof = teamMaterial, gold = material(0xfacc15);
    box(bodyGroup, stone, 0, 40, 0, 110, 80, 90);
    cone(bodyGroup, roof, 0, 120, 0, 90, 80, 4).rotation.y = Math.PI / 4;
    box(bodyGroup, mat.wood, 0, 28, 46, 34, 56, 6);
    cylinder(bodyGroup, mat.wood, 52, 110, 40, 3, 3, 120);
    box(bodyGroup, roof, 72, 150, 40, 40, 30, 3);
    if (id.includes("melee")) box(bodyGroup, gold, 0, 72, 47, 8, 30, 4);
    else sphere(bodyGroup, mat.magic, 0, 172, 0, 14);
  } else if (unit.kind === "neutral") {
    const fur = material(0x7c6a55), eye = material(0xfacc15, 0xaa8800);
    box(bodyGroup, fur, 0, 32, 0, 36, 34, 62);
    box(bodyGroup, fur, 0, 55, 40, 30, 28, 28);
    for (const s of [-1, 1]) {
      cone(bodyGroup, fur, s * 10, 76, 38, 6, 18);
      sphere(bodyGroup, eye, s * 8, 58, 55, 4);
      for (const z of [-22, 22]) box(bodyGroup, fur, s * 14, 9, z, 10, 20, 10);
    }
  } else if (unit.kind === "boss") {
    const hide = material(0x6b21a8), horn = material(0xfde68a), eye = material(0xff3b3b, 0xff0000);
    sphere(bodyGroup, hide, 0, 90, 0, 80, 10);
    sphere(bodyGroup, hide, 0, 170, 45, 48, 8);
    for (const s of [-1, 1]) {
      cone(bodyGroup, horn, s * 38, 235, 40, 14, 80);
      sphere(bodyGroup, eye, s * 18, 180, 90, 8);
      box(bodyGroup, hide, s * 90, 70, 15, 40, 120, 45);
      for (let i = 0; i < 3; i++) cone(bodyGroup, horn, s * 30, 165 - i * 35, -55 - i * 8, 12, 50);
    }
  } else if (unit.kind === "tower") {
    createTower(bodyGroup, radius, height, teamMaterial);
  } else if (unit.kind === "crystal") {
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
  let facing = 0, walkPhase = 0;
  let lastSeq = unit.attackSeq ?? 0;
  let attackAnim = 0;

  const update = (x: number, z: number, u: Unit, dt = 0.016): void => {
    if (hasPrev) {
      const dx = x - prevX, dz = z - prevZ;
      if (Math.hypot(dx, dz) > 0.5) {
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

    if (u.attackSeq !== lastSeq) { lastSeq = u.attackSeq; attackAnim = 1; }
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
    if (animParts.sword) animParts.sword.rotation.x = attackAnim > 0 ? -Math.sin((1 - attackAnim) * Math.PI) * 1.6 : 0;
    if (animParts.staff) animParts.staff.rotation.x = attackAnim > 0 ? -Math.sin((1 - attackAnim) * Math.PI) * 0.8 : 0;
    if (animParts.club) animParts.club.rotation.x = attackAnim > 0 ? -Math.sin((1 - attackAnim) * Math.PI) * 1.2 : 0;

    if (crystalParts) {
      crystalParts.crystal.rotation.y += dt * 1.2;
      crystalParts.crystal.rotation.x += dt * 0.6;
      crystalParts.ring1.rotation.z += dt * 0.8;
      crystalParts.ring2.rotation.y += dt * 0.7;
    }

    if (unit.kind === "creep" && moving) bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 6;
    else if (unit.kind === "creep") bodyGroup.position.y = 0;
  };

  return { root, update };
}