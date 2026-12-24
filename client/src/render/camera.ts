import * as THREE from "three";
import { MAP, type Point } from "@moba/shared";

const OFFSET = new THREE.Vector3(0, 1100, 800); // наклон как в Dota
const PAN_SPEED = 1800; // ед/с
const EDGE = 20; // px

/** Y — привязка к герою, Space — вернуться, края экрана и стрелки — скролл */
export function createCamera(canvas: HTMLCanvasElement) {
  const camera = new THREE.PerspectiveCamera(45, 1, 10, 8000);
  const focus = { x: 0, y: 0 };
  const keys = new Set<string>();
  let mouse: Point | null = null;
  let locked = true;
  let zoom = 1;

  addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (e.code === "KeyY" && !e.repeat) locked = !locked;
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  canvas.addEventListener("mousemove", (e) => (mouse = { x: e.clientX, y: e.clientY }));
  canvas.addEventListener("mouseleave", () => (mouse = null));
  canvas.addEventListener("wheel", (e) => {
    zoom = THREE.MathUtils.clamp(zoom * (e.deltaY > 0 ? 1.1 : 1 / 1.1), 0.6, 1.6);
  }, { passive: true });

  const resize = (renderer: THREE.WebGLRenderer) => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };

  const axis = (neg: boolean, pos: boolean) => Number(pos) - Number(neg);

  const update = (dt: number, hero: Point | undefined) => {
    if (hero && (locked || keys.has("Space"))) Object.assign(focus, hero);
    else {
      const dx = axis(keys.has("ArrowLeft") || (!!mouse && mouse.x < EDGE),
        keys.has("ArrowRight") || (!!mouse && mouse.x > innerWidth - EDGE));
      const dy = axis(keys.has("ArrowUp") || (!!mouse && mouse.y < EDGE),
        keys.has("ArrowDown") || (!!mouse && mouse.y > innerHeight - EDGE));
      focus.x = THREE.MathUtils.clamp(focus.x + dx * PAN_SPEED * dt, 0, MAP.width);
      focus.y = THREE.MathUtils.clamp(focus.y + dy * PAN_SPEED * dt, 0, MAP.height);
    }
    camera.position.copy(OFFSET).multiplyScalar(zoom);
    camera.position.x += focus.x;
    camera.position.z += focus.y;
    camera.lookAt(focus.x, 0, focus.y);
  };

  return { camera, focus, resize, update };
}