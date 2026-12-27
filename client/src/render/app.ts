import * as THREE from "three";
import type { SettingsStore } from "../settings/store";

export function createApp(store: SettingsStore) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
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

  return { renderer, scene, lightAt };
}