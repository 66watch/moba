/**
 * Назначение: AudioContext, громкость, лимит голосов.
 * Экспорты: createAudioEngine, AudioEngine.
 * Зависимости: ./sounds, ../settings/store, @moba/shared.
 */

import type { SoundName } from "@moba/shared";
import type { SettingsStore } from "../settings/store";
import { playRecipe } from "./sounds";

const MAX_VOICES = 8;
const MIN_GAP = 0.06; // с между одинаковыми звуками

export function createAudioEngine(store: SettingsStore) {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let voices = 0;
  const lastPlayed = new Map<SoundName, number>();

  const applyVolume = () => {
    const s = store.get();
    if (master) master.gain.value = s.muted ? 0 : s.master * s.sfx;
  };

  // браузер разрешает звук только после действия пользователя
  const unlock = () => {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
      applyVolume();
    }
    void ctx.resume();
  };
  addEventListener("pointerdown", unlock);
  addEventListener("keydown", unlock);
  store.subscribe(applyVolume);

  /** volume 0..1 — ослабление по расстоянию */
  const play = (name: SoundName, volume = 1) => {
    if (!ctx || !master || ctx.state !== "running" || volume <= 0 || voices >= MAX_VOICES) return;
    if (ctx.currentTime - (lastPlayed.get(name) ?? -1) < MIN_GAP) return;
    lastPlayed.set(name, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, volume);
    gain.connect(master);
    voices++;
    const seconds = playRecipe(ctx, gain, name);
    setTimeout(() => {
      voices--;
      gain.disconnect();
    }, seconds * 1000);
  };

  return { play };
}
export type AudioEngine = ReturnType<typeof createAudioEngine>;
