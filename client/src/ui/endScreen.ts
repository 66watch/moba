/**
 * Назначение: Экран конца игры (победа/поражение) с кнопкой возврата в меню.
 * Экспорты: createEndScreen.
 * Зависимости: нет.
 */

export interface EndScreenOptions {
  onBackToMenu: () => void;
}

const style = `
.moba-end {
  position: fixed; inset: 0; z-index: 2500;
  display: none; flex-direction: column; align-items: center; justify-content: center;
  background: rgba(4, 8, 14, .86);
  color: #f8fafc; font-family: Arial, sans-serif;
}
.moba-end.visible { display: flex; }
.moba-end-title {
  font-size: 64px; font-weight: bold; letter-spacing: 4px; margin-bottom: 12px;
}
.moba-end-sub {
  color: #94a3b8; font-size: 18px; margin-bottom: 32px;
}
.moba-end-btn {
  padding: 14px 34px; background: #facc15; color: #111827;
  font-size: 18px; font-weight: bold; border: none; border-radius: 10px; cursor: pointer;
}
.moba-end-btn:hover { background: #fde047; }
`;

export function createEndScreen(options: EndScreenOptions) {
  const styleEl = document.createElement("style");
  styleEl.textContent = style;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  root.className = "moba-end"; // скрыт по умолчанию (display: none)

  const title = document.createElement("div");
  title.className = "moba-end-title";

  const sub = document.createElement("div");
  sub.className = "moba-end-sub";

  const btn = document.createElement("button");
  btn.className = "moba-end-btn";
  btn.textContent = "В главное меню";
  btn.onclick = () => {
    destroy();
    options.onBackToMenu();
  };

  root.append(title, sub, btn);
  document.body.appendChild(root);

  function show(won: boolean, timeSec: number) {
    title.textContent = won ? "ПОБЕДА" : "ПОРАЖЕНИЕ";
    title.style.color = won ? "#facc15" : "#f87171";
    const m = Math.floor(timeSec / 60);
    const s = Math.floor(timeSec % 60);
    sub.textContent = `Матч длился ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    root.classList.add("visible"); // показываем экран
  }

  function destroy() {
    root.remove();
    styleEl.remove();
  }

  return { show, destroy };
}