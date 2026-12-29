/**
 * Назначение: HUD интерфейс игрока (HP/мана, скиллы, таймер, золото и уровень).
 * Экспорты: createHud.
 * Зависимости: @moba/shared.
 */

import { SKILLS, type HeroId, type Unit } from "@moba/shared";


type HudState = {
  timeSec: number;
  me: Unit | null;
  heroId: HeroId;
  winner?: 0 | 1 | null;
};

type HudOptions = {
  onExit?: () => void;
};

const HERO_NAMES: Record<HeroId, string> = {
  warrior: "Воин",
  mage: "Маг",
  archer: "Лучница",
  paladin: "Паладин",
  assassin: "Ассасин",
};

const style = `
.moba-hud {
  position: fixed;
  inset: 0;
  z-index: 1000;
  pointer-events: none;
  color: #fff;
  font-family: Arial, sans-serif;
  user-select: none;
}

.moba-hud * {
  box-sizing: border-box;
}

.hud-timer {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 9px 24px;
  min-width: 100px;
  text-align: center;
  background: rgba(12, 18, 30, .9);
  border: 1px solid #475569;
  border-radius: 8px;
  font-size: 24px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}

.hud-exit {
  position: absolute;
  top: 20px;
  right: 24px;
  pointer-events: auto;
  padding: 10px 20px;
  color: white;
  background: #991b1b;
  border: 1px solid #ef4444;
  border-radius: 7px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
}

.hud-exit:hover {
  background: #dc2626;
}

.hud-player {
  position: absolute;
  bottom: 24px;
  left: 24px;
  width: 270px;
  padding: 14px;
  background: rgba(12, 18, 30, .94);
  border: 1px solid #475569;
  border-radius: 10px;
}

.hud-hero-name {
  margin-bottom: 4px;
  font-size: 19px;
  font-weight: bold;
  color: #f8fafc;
}

.hud-hero-gold {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: bold;
  color: #facc15;
}

.hud-bar {
  position: relative;
  height: 23px;
  margin-top: 7px;
  overflow: hidden;
  background: #1e293b;
  border-radius: 4px;
}

.hud-bar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  transition: width .1s linear;
}

.hud-hp-fill {
  background: #16a34a;
}

.hud-mana-fill {
  background: #0284c7;
}

.hud-bar-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  text-shadow: 1px 1px 2px #000;
  z-index: 1;
}

.hud-respawn {
  margin-top: 10px;
  color: #fca5a5;
  font-size: 14px;
  font-weight: bold;
  text-align: center;
}

.hud-skills {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  transition: opacity .2s;
}

.hud-skill {
  position: relative;
  width: 90px;
  height: 90px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 7px 4px;
  background: linear-gradient(145deg, #334155, #111827);
  border: 2px solid #64748b;
  border-radius: 9px;
}

.hud-skill-slot {
  position: absolute;
  top: 4px;
  left: 6px;
  color: #facc15;
  font-size: 15px;
  font-weight: bold;
}

.hud-skill-name {
  margin-top: 23px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: bold;
}

.hud-skill-cost {
  color: #7dd3fc;
  font-size: 12px;
}

.hud-skill.insufficient {
  background: linear-gradient(145deg, #7f1d1d, #450a0a);
  border-color: #ef4444;
}

.hud-cooldown {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, .78);
  color: white;
  font-size: 25px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}

.hud-winner {
  position: absolute;
  top: 35%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 20px 45px;
  background: rgba(12, 18, 30, .96);
  border: 2px solid #facc15;
  border-radius: 12px;
  color: #facc15;
  font-size: 32px;
  font-weight: bold;
  text-align: center;
}

@media (max-width: 700px) {
  .hud-player {
    bottom: 125px;
    left: 10px;
    width: 210px;
  }

  .hud-skills {
    bottom: 12px;
    gap: 6px;
  }

  .hud-skill {
    width: 70px;
    height: 75px;
  }

  .hud-exit {
    right: 10px;
  }
}
`;

export function createHud(options: HudOptions = {}) {
  const styleElement = document.createElement("style");
  styleElement.textContent = style;
  document.head.appendChild(styleElement);

  const root = document.createElement("div");
  root.className = "moba-hud";

  const timer = document.createElement("div");
  timer.className = "hud-timer";
  timer.textContent = "00:00";

  const exitButton = document.createElement("button");
  exitButton.className = "hud-exit";
  exitButton.textContent = "Выйти";
  exitButton.onclick = () => options.onExit?.();

  const player = document.createElement("div");
  player.className = "hud-player";

  const heroName = document.createElement("div");
  heroName.className = "hud-hero-name";

  const heroGold = document.createElement("div");
  heroGold.className = "hud-hero-gold";
  heroGold.textContent = "Ур. 1 • 0 золота";

  const hpBar = document.createElement("div");
  hpBar.className = "hud-bar";

  const hpFill = document.createElement("div");
  hpFill.className = "hud-bar-fill hud-hp-fill";

  const hpText = document.createElement("div");
  hpText.className = "hud-bar-text";

  hpBar.append(hpFill, hpText);

  const manaBar = document.createElement("div");
  manaBar.className = "hud-bar";

  const manaFill = document.createElement("div");
  manaFill.className = "hud-bar-fill hud-mana-fill";

  const manaText = document.createElement("div");
  manaText.className = "hud-bar-text";

  manaBar.append(manaFill, manaText);

  const respawn = document.createElement("div");
  respawn.className = "hud-respawn";
  respawn.style.display = "none";

  player.append(heroName, heroGold, hpBar, manaBar, respawn);

  const skillsPanel = document.createElement("div");
  skillsPanel.className = "hud-skills";

  const skillElements = ["Q", "W", "E", "R"].map((slot) => {
    const element = document.createElement("div");
    element.className = "hud-skill";

    const key = document.createElement("div");
    key.className = "hud-skill-slot";
    key.textContent = slot;

    const name = document.createElement("div");
    name.className = "hud-skill-name";

    const cost = document.createElement("div");
    cost.className = "hud-skill-cost";

    const cooldown = document.createElement("div");
    cooldown.className = "hud-cooldown";
    cooldown.style.display = "none";

    element.append(key, name, cost, cooldown);
    skillsPanel.appendChild(element);

    return { element, name, cost, cooldown };
  });

  const winnerBanner = document.createElement("div");
  winnerBanner.className = "hud-winner";
  winnerBanner.style.display = "none";

  root.append(timer, exitButton, player, skillsPanel, winnerBanner);
  document.body.appendChild(root);

  function update(state: HudState) {
    const { me, heroId } = state;

    const seconds = Math.max(0, Math.floor(state.timeSec));
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    timer.textContent =
      `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;

    heroName.textContent = HERO_NAMES[heroId];

    if (!me) {
      hpFill.style.width = "0%";
      manaFill.style.width = "0%";
      hpText.textContent = "0 / 0";
      manaText.textContent = "0 / 0";
      heroGold.textContent = "Ур. 1 • 0 золота";
      respawn.style.display = "none";
      skillsPanel.style.opacity = "0.5";

      for (const skill of skillElements) {
        skill.element.classList.remove("insufficient");
        skill.cooldown.style.display = "none";
      }
    } else {
      const dead = me.hp <= 0;

      const hp = Math.max(0, me.hp);
      const maxHp = Math.max(0, me.maxHp);
      const mana = Math.max(0, me.mana);
      const maxMana = Math.max(0, me.maxMana);

      hpFill.style.width =
        `${maxHp > 0 ? Math.min(100, hp / maxHp * 100) : 0}%`;
      manaFill.style.width =
        `${maxMana > 0 ? Math.min(100, mana / maxMana * 100) : 0}%`;

      hpText.textContent = `${Math.round(hp)} / ${Math.round(maxHp)}`;
      manaText.textContent = `${Math.round(mana)} / ${Math.round(maxMana)}`;

      heroGold.textContent = `Ур. ${me.level} • ${Math.floor(me.gold)} золота`;

      respawn.style.display = dead ? "block" : "none";
      respawn.textContent = dead
        ? `Возрождение через ${Math.ceil(Math.max(0, me.respawnIn))} с`
        : "";

      skillsPanel.style.opacity = dead ? "0.45" : "1";

      const skills = SKILLS[heroId];
      const cooldowns = [me.qCd, me.wCd, me.eCd, me.rCd];

      skills.forEach((skill, index) => {
        const element = skillElements[index];
        const cooldownValue = Math.max(0, cooldowns[index] ?? 0);

        element.name.textContent = skill.name;
        element.cost.textContent = `${skill.manaCost} маны`;

        element.element.classList.toggle("insufficient", mana < skill.manaCost);

        if (cooldownValue > 0) {
          element.cooldown.style.display = "flex";
          element.cooldown.textContent = String(Math.ceil(cooldownValue));
        } else {
          element.cooldown.style.display = "none";
          element.cooldown.textContent = "";
        }
      });
    }

    if (state.winner === 0 || state.winner === 1) {
      winnerBanner.style.display = "block";
      const won = me?.team === state.winner;
      winnerBanner.textContent = won ? "ПОБЕДА!" : "ПОРАЖЕНИЕ";
      winnerBanner.style.color = won ? "#facc15" : "#f87171";
      winnerBanner.style.borderColor = won ? "#facc15" : "#ef4444";
    } else {
      winnerBanner.style.display = "none";
    }
  }

  function destroy() {
    root.remove();
    styleElement.remove();
  }

  return { update, destroy };
}