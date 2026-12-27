/**
 * Назначение: Загрузка, сохранение и подписка на настройки.
 * Экспорты: createSettingsStore, SettingsStore.
 * Зависимости: @moba/shared.
 */

import { DEFAULT_SETTINGS, type Settings } from "@moba/shared";

const KEY = "moba.settings";
const LIMITS = { master: [0, 1], sfx: [0, 1], quality: [0.5, 2], cameraSpeed: [0.5, 2] } as const;

/** Берём только известные поля с верным типом, числа держим в пределах */
function sanitize(raw: unknown): Settings {
  const result: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  const source = (raw ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const value = source[key];
    if (typeof value === typeof result[key]) result[key] = value;
  }
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    const value = result[key] as number;
    result[key] = Math.max(min, Math.min(max, value));
  }
  return result as unknown as Settings;
}

export function createSettingsStore() {
  let current = sanitize(null);
  try {
    current = sanitize(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    // хранилище недоступно или испорчено: остаются значения по умолчанию
  }
  const listeners: ((s: Settings) => void)[] = [];

  return {
    get: (): Readonly<Settings> => current,
    set(patch: Partial<Settings>) {
      current = sanitize({ ...current, ...patch });
      try {
        localStorage.setItem(KEY, JSON.stringify(current));
      } catch {
        // настройки действуют до перезагрузки
      }
      listeners.forEach((fn) => fn(current));
    },
    /** fn вызывается сразу и после каждого изменения */
    subscribe(fn: (s: Settings) => void) {
      listeners.push(fn);
      fn(current);
    },
  };
}
export type SettingsStore = ReturnType<typeof createSettingsStore>;
