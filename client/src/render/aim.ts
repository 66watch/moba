/**
 * Назначение: Прицел скиллов (дальность, линия полёта, область поражения).
 * Экспорты: createAim.
 * Зависимости: three, @moba/shared.
 */

import * as THREE from "three";
import type { Point, Skill } from "@moba/shared";

export function createAim() {
  const group = new THREE.Group();
  const flat = (geo: THREE.BufferGeometry, opacity: number) => {
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity, depthTest: false, side: THREE.DoubleSide,
    }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 15;
    group.add(mesh);
    return mesh;
  };
  const range = flat(new THREE.RingGeometry(0.985, 1, 72), 0.8);
  const area = flat(new THREE.CircleGeometry(1, 48), 0.3);
  const line = flat(new THREE.PlaneGeometry(1, 1), 0.35);

  const update = (skill: Skill | undefined, from: Point | undefined, to: Point | null) => {
    group.visible = !!(skill && from && to);
    if (!skill || !from || !to) return;
    const radius = skill.radius ?? 150;
    const self = skill.kind === "aoe" && skill.range <= radius;
    const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const nx = (to.x - from.x) / d, ny = (to.y - from.y) / d;

    range.scale.setScalar(self ? radius : skill.range);
    range.position.set(from.x, 9, from.y);

    area.visible = skill.kind === "aoe" || skill.kind === "dash";
    const reach = self ? 0 : Math.min(d, skill.range);
    area.scale.setScalar(skill.kind === "dash" ? 150 : radius);
    area.position.set(from.x + nx * reach, 10, from.y + ny * reach);

    line.visible = skill.kind === "projectile" || skill.kind === "dash";
    const length = skill.kind === "dash" ? reach : skill.range;
    line.scale.set(length, skill.kind === "dash" ? 24 : 140, 1);
    line.position.set(from.x + (nx * length) / 2, 11, from.y + (ny * length) / 2);
    line.rotation.z = -Math.atan2(ny, nx);
  };

  return { group, update };
}
