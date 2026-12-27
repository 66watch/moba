/**
 * Назначение: Синтез звуков без ассетов.
 * Экспорты: playRecipe.
 * Зависимости: @moba/shared (SoundName).
 */

import type { SoundName } from "@moba/shared";

/** Ноты подряд: тип волны, частоты в Гц, длина ноты в секундах, громкость */
interface Recipe { wave: OscillatorType; notes: number[]; step: number; level: number }

const RECIPES: Record<SoundName, Recipe> = {
  hit: { wave: "square", notes: [140, 90], step: 0.04, level: 0.25 },
  shot: { wave: "triangle", notes: [700, 350], step: 0.05, level: 0.25 },
  click: { wave: "sine", notes: [900], step: 0.05, level: 0.3 },
  cast: { wave: "sine", notes: [300, 450, 650], step: 0.06, level: 0.4 },
  coin: { wave: "square", notes: [988, 1319], step: 0.07, level: 0.15 },
  death: { wave: "sawtooth", notes: [220, 160, 100], step: 0.12, level: 0.3 },
  respawn: { wave: "sine", notes: [330, 440, 660], step: 0.12, level: 0.4 },
  destroy: { wave: "sawtooth", notes: [120, 90, 65, 45], step: 0.2, level: 0.5 },
  victory: { wave: "triangle", notes: [523, 659, 784, 1047], step: 0.3, level: 0.5 },
  defeat: { wave: "triangle", notes: [392, 330, 262, 196], step: 0.35, level: 0.5 },
};

/** Играет звук в out и возвращает его длительность в секундах */
export function playRecipe(ctx: AudioContext, out: AudioNode, name: SoundName): number {
  const { wave, notes, step, level } = RECIPES[name];
  notes.forEach((frequency, i) => {
    const start = ctx.currentTime + i * step;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, start);
    // плавное затухание, чтобы не было щелчков
    gain.gain.setValueAtTime(level, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + step);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + step);
  });
  return notes.length * step;
}
