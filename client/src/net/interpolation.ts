import type { Room } from "@colyseus/sdk";
import { Predict } from "@colyseus/sdk/predict";
import type { GameState } from "@moba/shared";

const DELAY_MS = 100; // два патча при 20 Гц

/** Рисуем юнитов с задержкой, плавно между снапшотами */
export function createInterpolation(room: Room<any, GameState>) {
  const predict = Predict.get(room, { mode: "lerp", delay: DELAY_MS });
  const lerp = { mode: "lerp" as const, delay: DELAY_MS };
  predict.attachAll("units", { x: lerp, y: lerp });
  return predict;
}