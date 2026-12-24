import * as THREE from "three";
import { STRUCTURES, Team, UNIT_RADIUS, type Unit } from "@moba/shared";

const TEAM_COLOR = { [Team.Blue]: 0x3b82f6, [Team.Red]: 0xef4444 };

const bar = (color: number, width: number, y: number) => {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ color, depthTest: false }));
  sprite.center.set(0, 0.5); // убывает справа налево
  sprite.position.set(-width / 2, y, 0);
  sprite.scale.set(width, 10, 1);
  return sprite;
};

/** Примитивы вместо моделей. Позже здесь будет загрузка glTF. */
export function createUnitView(id: string, unit: Unit, isMe: boolean) {
  const radius = STRUCTURES.find((s) => s.id === id)?.radius ?? UNIT_RADIUS;
  const height = unit.kind === "tower" ? 260 : unit.kind === "crystal" ? 220 : 90;
  const geometry =
    unit.kind === "tower" ? new THREE.CylinderGeometry(radius * 0.6, radius, height, 8)
    : unit.kind === "crystal" ? new THREE.OctahedronGeometry(radius)
    : new THREE.CapsuleGeometry(radius, height - radius * 2, 4, 12);

  const body = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: TEAM_COLOR[unit.team as Team], flatShading: true }),
  );
  body.position.y = height / 2;
  body.castShadow = true;

  const width = Math.max(90, radius * 1.6);
  const hp = bar(0x4ade80, width, height + 50);
  const root = new THREE.Group().add(body, hp);
  const mana = unit.kind === "hero" ? bar(0x38bdf8, width, height + 36) : null;
  if (mana) root.add(mana);

  if (isMe) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius + 8, radius + 16, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 4;
    root.add(ring);
  }

  const update = (x: number, z: number, u: Unit) => {
    root.position.set(x, 0, z);
    hp.scale.x = width * Math.max(0, u.hp / u.maxHp);
    if (mana) mana.scale.x = width * (u.mana / u.maxMana);
  };

  return { root, update };
}