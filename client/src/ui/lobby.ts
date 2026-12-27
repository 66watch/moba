/**
 * Назначение: Заглушка лобби (матч стартует сразу после выбора героя).
 * Экспорты: createLobby.
 * Зависимости: @moba/shared.
 */

import type { GameState } from "@moba/shared";

export function createLobby(_onReady: () => void) {
  return {
    update: (_state: GameState) => {},
    destroy: () => {},
  };
}