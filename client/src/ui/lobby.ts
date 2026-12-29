/**
 * Назначение: Лобби для друзей и таблица счёта (Tab).
 * Экспорты: createLobby.
 * Зависимости: @moba/shared.
 */

import { Team, type GameState, type Unit } from "@moba/shared";

const NAMES: Record<string, string> = {
  warrior: "Воин", mage: "Маг", archer: "Лучница", paladin: "Паладин", assassin: "Ассасин",
};

export function createLobby(onReady: () => void, onSwitch: () => void) {
  const panel = document.createElement("div");
  panel.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1500;display:none;" +
    "min-width:520px;padding:20px;border:2px solid #facc15;border-radius:14px;background:rgba(10,16,30,.95);color:#f8fafc;font:15px Arial";
  const table = document.createElement("div");
  const buttons = document.createElement("div");
  const button = (text: string, onClick: () => void) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.style.cssText = "margin:14px 10px 0 0;padding:10px 18px;border:0;border-radius:8px;background:#facc15;font-weight:bold;cursor:pointer";
    b.onclick = () => {
      b.blur();
      onClick();
    };
    buttons.appendChild(b);
  };
  button("Сменить команду", onSwitch);
  button("Начать игру", onReady);
  panel.append(table, buttons);
  document.body.appendChild(panel);

  let tab = false;
  addEventListener("keydown", (e) => {
    if (e.code !== "Tab") return;
    e.preventDefault();
    tab = true;
  });
  addEventListener("keyup", (e) => e.code === "Tab" && (tab = false));
  addEventListener("blur", () => (tab = false));

  let last = "";
  const update = (state: GameState, myId: string) => {
    const lobby = state.phase === "lobby";
    const ended = state.phase === "ended";
    panel.style.display = lobby || ended || (tab && state.phase === "game") ? "block" : "none";
    panel.style.top = ended ? "72%" : "50%";
    if (panel.style.display === "none") return;
    buttons.style.display = lobby ? "block" : "none";

    const heroes: [string, Unit][] = [];
    state.units?.forEach((u, id) => u.kind === "hero" && heroes.push([id, u]));
    const column = (team: Team) => {
      const mine = heroes.filter(([, u]) => u.team === team);
      const kills = heroes.filter(([, u]) => u.team !== team).reduce((n, [, u]) => n + u.deaths, 0);
      const rows = mine.map(([id, u]) => {
        const who = id === myId ? "Ты" : id.startsWith("bot_") ? "Бот" : "Друг";
        const info = lobby ? "" : ` · ур. ${u.level} · смертей ${u.deaths} · ${Math.floor(u.netWorth)} з.`;
        return `<div style="padding:3px 0">${who}: ${NAMES[u.heroId] ?? "?"}${info}</div>`;
      }).join("");
      const color = team === Team.Blue ? "#60a5fa" : "#f87171";
      const title = team === Team.Blue ? "Синие" : "Красные";
      return `<div style="flex:1"><h3 style="color:${color}">${title}${lobby ? "" : " — " + kills}</h3>${rows}</div>`;
    };
    const mvp = () => {
      const [best] = [...heroes].sort((a, b) => b[1].netWorth - a[1].netWorth);
      return best ? `${best[0] === myId ? "ты" : best[0].startsWith("bot_") ? "бот" : "друг"}, ${NAMES[best[1].heroId]}` : "";
    };
    const head = lobby
      ? `<b>Ждём друзей. Старт через ${Math.ceil(state.lobbyTimer)} с, свободные места займут боты.</b>`
      : ended ? `<b>Итоги матча. Победили ${state.winner === Team.Blue ? "синие" : "красные"}. Самый богатый: ${mvp()}</b>` : "";
    const html = `${head}<div style="display:flex;gap:24px">${column(Team.Blue)}${column(Team.Red)}</div>`;
    if (html !== last) table.innerHTML = last = html;
  };

  return { update, destroy: () => panel.remove() };
}
