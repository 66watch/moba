import * as THREE from "three";
import { MAP, type Point } from "@moba/shared";
import type { SettingsStore } from "../settings/store";

const OFFSET = new THREE.Vector3(0, 1100, 800); // наклон как в Dota
const PAN_SPEED = 1800; // ед/с
const EDGE = 20; // px

/** Y — привязка к герою, Space — вернуться, края экрана и стрелки — скролл */
export function createCamera(canvas: HTMLCanvasElement, store: SettingsStore) {
  const camera = new THREE.PerspectiveCamera(45, 1, 10, 8000);
  const focus = { x: 0, y: 0 };
  const keys = new Set<string>();
  let mouse: Point | null = null;
  let drag: Point | null = null;
  let started = false;
  let zoom = 1;

  addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (e.code === "KeyY" && !e.repeat) store.set({ lockCamera: !store.get().lockCamera });
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  canvas.addEventListener("mousemove", (e) => (mouse = { x: e.clientX, y: e.clientY }));
  canvas.addEventListener("mouseleave", () => (mouse = null));
  canvas.addEventListener("wheel", (e) => {
    zoom = THREE.MathUtils.clamp(zoom * (e.deltaY > 0 ? 1.1 : 1 / 1.1), 0.6, 1.6);
  }, { passive: true });

  // свободная камера: тянуть зажатым колесом
  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 1) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY };
    store.set({ lockCamera: false });
  });
  addEventListener("mouseup", () => (drag = null));
  canvas.addEventListener("mousemove", (e) => {
    if (!drag) return;
    focus.x = THREE.MathUtils.clamp(focus.x - (e.clientX - drag.x) * 2 * zoom, 0, MAP.width);
    focus.y = THREE.MathUtils.clamp(focus.y - (e.clientY - drag.y) * 2 * zoom, 0, MAP.height);
    drag = { x: e.clientX, y: e.clientY };
  });

  const jump = (p: Point) => {
    store.set({ lockCamera: false });
    Object.assign(focus, { x: p.x, y: p.y });
  };

  const resize = (renderer: THREE.WebGLRenderer) => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };

  const axis = (neg: boolean, pos: boolean) => Number(pos) - Number(neg);

  const update = (dt: number, hero: Point | undefined) => {
    const { edgeScroll, cameraSpeed } = store.get();
    const edge = edgeScroll ? mouse : null;
    const step = PAN_SPEED * cameraSpeed * dt;
    if (hero && (!started || store.get().lockCamera || keys.has("Space"))) Object.assign(focus, hero);
    else {
      const dx = axis(keys.has("ArrowLeft") || (!!edge && edge.x < EDGE),
        keys.has("ArrowRight") || (!!edge && edge.x > innerWidth - EDGE));
      const dy = axis(keys.has("ArrowUp") || (!!edge && edge.y < EDGE),
        keys.has("ArrowDown") || (!!edge && edge.y > innerHeight - EDGE));
      focus.x = THREE.MathUtils.clamp(focus.x + dx * step, 0, MAP.width);
      focus.y = THREE.MathUtils.clamp(focus.y + dy * step, 0, MAP.height);
    }
    if (hero) started = true;
    camera.position.copy(OFFSET).multiplyScalar(zoom);
    camera.position.x += focus.x;
    camera.position.z += focus.y;
    camera.lookAt(focus.x, 0, focus.y);
  };

  return { camera, focus, resize, update, jump };
}