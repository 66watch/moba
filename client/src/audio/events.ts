/**
 * Назначение: Изменения состояния -> звуки (сервер не участвует).
 * Экспорты: createSoundEvents.
 * Зависимости: ./engine, @moba/shared.
 */

import { statsOf, type GameState, type Point } from "@moba/shared";
import type { AudioEngine } from "./engine";

const HEARING = 1600; // дальше от камеры не слышно
const RANGED_FROM = 100; // дальность атаки, с которой это выстрел

interface Seen { kind: string; x: number; y: number; hp: number; attackSeq: number; castSeq: number; gold: number }

export function createSoundEvents(audio: AudioEngine) {
  const seen = new Map<string, Seen>();
  let phase = "";

  return (state: GameState, listener: Point, mySessionId: string) => {
    if (!state.units) return;
    const near = (p: Point) => 1 - Math.hypot(p.x - listener.x, p.y - listener.y) / HEARING;

    state.units.forEach((u, id) => {
      const old = seen.get(id);
      if (old) {
        if (u.attackSeq !== old.attackSeq) {
          const ranged = statsOf(u.kind, u.heroId).attackRange > RANGED_FROM;
          audio.play(ranged ? "shot" : "hit", near(u) * 0.5);
        }
        if (u.castSeq !== old.castSeq) audio.play("cast", near(u));
        // пассивный доход мал: монета только за крупное начисление своему герою
        if (id === mySessionId && u.gold - old.gold >= 10) audio.play("coin", 0.6);
        // герой при смерти сразу переносится на базу: берём старую позицию
        if (old.hp > 0 && u.hp <= 0) audio.play("death", near(old));
        if (old.hp <= 0 && u.hp > 0) audio.play("respawn", near(u));
      }
      seen.set(id, { kind: u.kind, x: u.x, y: u.y, hp: u.hp, attackSeq: u.attackSeq, castSeq: u.castSeq, gold: u.gold });
    });

    // крипы и постройки при гибели удаляются из state
    for (const [id, old] of seen) {
      if (state.units.has(id)) continue;
      seen.delete(id);
      if (old.kind === "creep") audio.play("death", near(old) * 0.6);
      else if (old.kind !== "hero") audio.play("destroy", Math.max(0.3, near(old)));
    }

    if (phase === "game" && state.phase === "ended" && state.winner !== 255) {
      const myTeam = state.units.get(mySessionId)?.team;
      audio.play(state.winner === myTeam ? "victory" : "defeat");
    }
    phase = state.phase;
  };
}
