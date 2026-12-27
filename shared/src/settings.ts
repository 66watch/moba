/**
 * Назначение: Тип и значения настроек, имена звуков.
 * Экспорты: Settings, DEFAULT_SETTINGS, SoundName.
 * Зависимости: нет.
 */

export interface Settings {
  master: number; // 0..1
  sfx: number; // 0..1
  muted: boolean;
  shadows: boolean;
  quality: number; // множитель pixel ratio, 0.5..2
  cameraSpeed: number; // множитель, 0.5..2
  edgeScroll: boolean;
  lockCamera: boolean; // привязка камеры при старте
}

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8, sfx: 1, muted: false, shadows: true, quality: 2,
  cameraSpeed: 1, edgeScroll: true, lockCamera: true,
};

export type SoundName =
  | "hit" | "shot" | "death" | "destroy" | "respawn" | "victory" | "defeat" | "click"
  | "cast" | "coin";
