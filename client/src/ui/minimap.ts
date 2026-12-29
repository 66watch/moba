/**
 * Назначение: Миникарта (линии, река, постройки, лагеря, юниты).
 * Экспорты: createMinimap.
 * Зависимости: @moba/shared.
 */

import { BOSS_PITS, CAMPS, MAP, TREES, Team, canSee, lanePath, type GameState, type Point } from "@moba/shared";

const SIZE = 230;
const k = SIZE / MAP.width;

export function createMinimap(onLook: (p: Point) => void, onMove: (p: Point) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  canvas.style.cssText = "position:fixed;top:12px;left:12px;z-index:50;border:2px solid #facc15;border-radius:8px;cursor:pointer";
  const at = (e: MouseEvent) => ({ x: (e.offsetX - 2) / k, y: (e.offsetY - 2) / k });
  canvas.addEventListener("mousedown", (e) => e.button === 0 && onLook(at(e)));
  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    onMove(at(e));
  });
  document.body.appendChild(canvas);
  const g = canvas.getContext("2d")!;

  const dot = (p: Point, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(p.x * k, p.y * k, r, 0, Math.PI * 2);
    g.fill();
  };
  const line = (points: Point[], width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    points.forEach((p, i) => (i ? g.lineTo(p.x * k, p.y * k) : g.moveTo(p.x * k, p.y * k)));
    g.stroke();
  };

  let hover: Point | null = null;
  canvas.addEventListener("mousemove", (e) => (hover = at(e)));
  canvas.addEventListener("mouseleave", () => (hover = null));

  const update = (state: GameState, myId: string, pings: (Point & { until: number })[] = []) => {
    if (!state.units) return;
    g.fillStyle = "#1f3b22";
    g.fillRect(0, 0, SIZE, SIZE);
    line([{ x: 0, y: 0 }, { x: MAP.width, y: MAP.height }], 12, "#2f7fb5");
    for (const lane of ["top", "mid", "bot"] as const) line(lanePath(Team.Blue, lane), 7, "#8a7450");
    for (const t of TREES) dot(t, 1, "#2f6b3a");
    for (const c of CAMPS) dot(c, 2, "#8b7a55");
    for (const c of BOSS_PITS) dot(c, 4, "#581c87");

    const me = state.units.get(myId);
    const allies = [...state.units.values()].filter((u) => u.team === me?.team);
    state.units.forEach((u, id) => {
      if (u.hp <= 0) return;
      if (u.kind === "ward") {
        if (u.team === me?.team) dot(u, 3, "#4ade80");
        return;
      }
      if (u.kind === "rune") return dot(u, 4, "#fde047");
      if (u.team !== me?.team && ["hero", "creep", "neutral", "boss"].includes(u.kind) && !canSee(u, allies)) return;
      const color = u.team === 0 ? "#60a5fa" : u.team === 1 ? "#f87171" : "#c084fc";
      if (u.kind === "tower" || u.kind === "barracks" || u.kind === "crystal") {
        const s = u.kind === "crystal" ? 10 : 6;
        g.fillStyle = color;
        g.fillRect(u.x * k - s / 2, u.y * k - s / 2, s, s);
      } else if (id === myId) dot(u, 5, "#facc15");
      else dot(u, u.kind === "hero" ? 4 : u.kind === "boss" ? 5 : 1.8, color);
    });
    for (const p of pings) if (p.until > performance.now() && performance.now() % 500 < 320) dot(p, 7, "#fde047");
  };

  return { update, hovered: () => hover };
}
