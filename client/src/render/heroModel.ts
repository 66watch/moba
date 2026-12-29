/**
 * Назначение: 3D-модели героев KayKit (CC0) с анимациями.
 * Экспорты: createHeroModel.
 * Зависимости: three.
 */

import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

// модель, оружие (остальное скрывается), атака, скилл
const HEROES: Record<string, [string, string[], string, string]> = {
  warrior: ["Barbarian", ["2H_Axe"], "2H_Melee_Attack_Chop", "2H_Melee_Attack_Spin"],
  mage: ["Mage", ["2H_Staff"], "Spellcast_Shoot", "Spellcast_Raise"],
  archer: ["Rogue_Hooded", ["2H_Crossbow"], "2H_Ranged_Shoot", "2H_Ranged_Shooting"],
  paladin: ["Knight", ["1H_Sword", "Badge_Shield"], "1H_Melee_Attack_Slice_Diagonal", "Block_Attack"],
  assassin: ["Rogue", ["Knife", "Knife_Offhand"], "Dualwield_Melee_Attack_Slice", "Dodge_Forward"],
};
const WEAPON = /Barbarian_Hat|Axe|Sword|Shield|Mug|Spellbook|Wand|Staff|Knife|Crossbow|Throwable/;

const loader = new GLTFLoader();
const cache = new Map<string, Promise<GLTF>>();
const load = (name: string) => {
  let file = cache.get(name);
  if (!file) cache.set(name, (file = loader.loadAsync(`/models/${name}.glb`)));
  return file;
};

/** Заполняет группу моделью после загрузки. */
export function createHeroModel(group: THREE.Group, heroId: string) {
  const [file, weapons, attackName, castName] = HEROES[heroId] ?? HEROES.warrior;
  let mixer: THREE.AnimationMixer | null = null;
  const actions: Record<string, THREE.AnimationAction> = {};
  let current: THREE.AnimationAction | null = null;
  let busy = 0;

  const play = (name: string) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().fadeIn(0.12).play();
    current?.fadeOut(0.12);
    current = next;
  };

  load(file).then((gltf) => {
    const model = clone(gltf.scene);
    model.scale.setScalar(75);
    model.traverse((o) => {
      if (WEAPON.test(o.name)) o.visible = weapons.includes(o.name);
      if (o instanceof THREE.Mesh) {
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;
      }
    });
    model.name = "hero";
    group.add(model);
    mixer = new THREE.AnimationMixer(model);
    for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
    play("Idle");
  }).catch((e) => console.error("модель не загрузилась", file, e));

  return (dt: number, moving: boolean, attacked: boolean, cast: string) => {
    if (!mixer) return;
    const byKind: Record<string, string> = { dash: "Dodge_Forward", heal: "Cheer", projectile: "Throw", aoe: castName };
    const once = cast ? byKind[cast] : attacked ? attackName : "";
    if (once) {
      current?.fadeOut(0.08);
      current = actions[once] ?? null;
      current?.reset().setLoop(THREE.LoopOnce, 1).fadeIn(0.08).play();
      busy = 0.6;
      current?.setDuration(busy);
    }
    busy -= dt;
    if (busy <= 0) play(moving ? "Running_A" : "Idle");
    mixer.update(dt);
  };
}
