import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { SettingsStore } from "../settings/store";

export function createApp(store: SettingsStore) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b0f14, 2200, 4200);
  scene.background = new THREE.Color(0x0b0f14);
  scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x334422, 1.6));

  const sun = new THREE.DirectionalLight(0xfff1d6, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -1500, right: 1500, top: 1500, bottom: -1500, far: 4000 });
  scene.add(sun, sun.target);

  store.subscribe((s) => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, s.quality));
    sun.castShadow = s.shadows;
  });

  /** Тени считаются только вокруг точки, куда смотрит камера */
  const lightAt = (x: number, z: number) => {
    sun.position.set(x - 500, 1200, z + 400);
    sun.target.position.set(x, 0, z);
  };

  // свечение магии, кристаллов и эффектов
  let composer: EffectComposer | null = null;
  const size = new THREE.Vector2();
  let userSize = "";
  const render = (camera: THREE.Camera) => {
    if (!composer) {
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
      composer = new EffectComposer(renderer, target);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.4, 0.85));
      composer.addPass(new OutputPass());
    }
    renderer.getSize(size);
    if (userSize !== `${size.x}x${size.y}x${renderer.getPixelRatio()}`) {
      userSize = `${size.x}x${size.y}x${renderer.getPixelRatio()}`;
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(size.x, size.y);
    }
    composer.render();
  };

  return { renderer, scene, lightAt, render };
}