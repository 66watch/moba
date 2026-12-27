/**
 * Назначение: Нарисованные SVG-иконки предметов.
 * Экспорты: itemIcon.
 * Зависимости: нет.
 */

const TIERS = [
  { bg: "#1e293b", main: "#cbd5e1", accent: "#a16207" },
  { bg: "#172554", main: "#7dd3fc", accent: "#fbbf24" },
  { bg: "#3b0764", main: "#fde68a", accent: "#f43f5e" },
];

const gem = (x: number, y: number, c: string) =>
  `<path d="M${x} ${y - 5}l5 5-5 5-5-5z" fill="${c}" stroke="#fff" stroke-width="1"/>`;

type Art = (m: string, a: string, tier: number) => string;

const sword: Art = (m, a, t) =>
  `<g transform="rotate(45 32 32)"><path d="M32 ${8 - t * 3}l${3 + t * 2} 9v25h-${6 + t * 4}V${17 - t * 3}z" fill="${m}"/>
  <path d="M32 ${12 - t * 3}V42" stroke="#fff" opacity=".7"/>
  <path d="M${20 - t * 3} 41h${24 + t * 6}l-4 6H${24 - t * 3}z" fill="${a}"/>
  <path d="M29 47h6v10h-6z" fill="#78350f"/>${gem(32, 58, a)}</g>`;

const shield: Art = (m, a, t) =>
  `<path d="M32 ${9 - t}L${52 + t} 16v17c0 13-10 20-20 25C22 53 ${12 - t} 46 ${12 - t} 33V16z" fill="${m}" stroke="${a}" stroke-width="${3 + t}"/>
  <path d="M32 18v31M20 29h24" stroke="${a}" stroke-width="4" opacity="${t ? 1 : 0.4}"/>${t > 1 ? gem(32, 29, "#22d3ee") : ""}`;

const staff: Art = (m, a, t) =>
  `<path d="M15 55L40 26" stroke="#92400e" stroke-width="6" stroke-linecap="round"/>
  <circle cx="44" cy="21" r="${8 + t * 2}" fill="${m}" stroke="${a}" stroke-width="3"/><circle cx="41" cy="18" r="3" fill="#fff"/>
  ${t ? `<ellipse cx="44" cy="21" rx="18" ry="6" fill="none" stroke="${a}" stroke-width="2" transform="rotate(-25 44 21)"/>` : ""}
  ${t > 1 ? gem(18, 18, m) + gem(52, 46, m) : ""}`;

const boots: Art = (m, a, t) =>
  `<path d="M22 11h17v27l15 8q4 3 3 9H20z" fill="#92400e" stroke="${m}" stroke-width="2"/>
  <path d="M20 55h37M22 18h17M39 38l-8 4" stroke="${a}" stroke-width="4"/>
  ${t ? `<path d="M23 32Q8 31 5 17q10 7 18 6M22 40Q11 42 7 34q8 2 15-1" fill="${m}"/>` : ""}`;

const ITEM_ART: Record<string, [Art, number]> = {
  sword: [sword, 0], long_sword: [sword, 1], great_sword: [sword, 2],
  shield: [shield, 0], tower_shield: [shield, 1], aegis: [shield, 2],
  staff: [staff, 0], arcane_staff: [staff, 1], void_staff: [staff, 2],
  boots: [boots, 0], travel_boots: [boots, 1],
};

export function itemIcon(id: string, size = 40): string {
  const [art, tier] = ITEM_ART[id] ?? [sword, 0];
  const { bg, main, accent } = TIERS[tier];
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="display:block;flex:none">
    <rect x="1" y="1" width="62" height="62" rx="10" fill="${bg}" stroke="${accent}" stroke-width="2"/>
    <circle cx="32" cy="32" r="24" fill="${main}" opacity=".13"/>${art(main, accent, tier)}</svg>`;
}
