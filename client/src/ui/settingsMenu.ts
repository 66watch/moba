/**
 * Назначение: Меню настроек поверх игры (Esc), матч не ставится на паузу.
 * Экспорты: createSettingsMenu.
 * Зависимости: ../settings/store, @moba/shared.
 */

import type { Settings } from "@moba/shared";
import type { SettingsStore } from "../settings/store";

type NumberKey = "master" | "sfx" | "quality" | "cameraSpeed";
type FlagKey = "muted" | "shadows" | "edgeScroll" | "lockCamera";

const SLIDERS: [NumberKey, string, number, number][] = [
  ["master", "Общая громкость", 0, 1],
  ["sfx", "Эффекты", 0, 1],
  ["quality", "Качество графики", 0.5, 2],
  ["cameraSpeed", "Скорость камеры", 0.5, 2],
];
const FLAGS: [FlagKey, string][] = [
  ["muted", "Выключить звук"],
  ["shadows", "Тени"],
  ["edgeScroll", "Скролл от краёв экрана"],
  ["lockCamera", "Камера закреплена на герое (Y)"],
];

export function createSettingsMenu(store: SettingsStore): void {
  const root = document.createElement("div");
  root.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:3000;" +
    "display:none;flex-direction:column;gap:10px;width:320px;padding:20px;border-radius:12px;" +
    "background:#0f172a;border:2px solid #334155;color:#f8fafc;font:14px Arial";
  root.append("Настройки (Esc — закрыть)");

  const addRow = (label: string, input: HTMLInputElement) => {
    const row = document.createElement("label");
    row.style.cssText = "display:flex;justify-content:space-between;gap:12px";
    row.append(label, input);
    root.appendChild(row);
  };

  for (const [key, label, min, max] of SLIDERS) {
    const input = document.createElement("input");
    Object.assign(input, { type: "range", min: String(min), max: String(max), step: "0.1" });
    input.value = String(store.get()[key]);
    input.oninput = () => store.set({ [key]: Number(input.value) } as Partial<Settings>);
    addRow(label, input);
  }
  for (const [key, label] of FLAGS) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = store.get()[key];
    input.onchange = () => store.set({ [key]: input.checked } as Partial<Settings>);
    addRow(label, input);
  }
  document.body.appendChild(root);

  addEventListener("keydown", (e) => {
    if (e.code !== "Escape" || e.repeat) return;
    root.style.display = root.style.display === "none" ? "flex" : "none";
  });
}
