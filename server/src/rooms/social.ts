/**
 * Назначение: Командный чат, пинги, варды и пересылка сигналов голосовой связи.
 * Экспорты: registerSocial.
 * Зависимости: colyseus, @moba/shared, GameRoom.
 */

import { Unit } from "@moba/shared";
import type { Client } from "colyseus";
import type { GameRoom } from "./GameRoom";
import { chooseTalent } from "../sim/systems/talents";
import { after } from "../sim/systems/delayed";

let nextWard = 0;

export function registerSocial(room: GameRoom) {
  const me = (client: Client) => room.state.units.get(client.sessionId);

  /** Сообщение только своей команде. */
  const toTeam = (client: Client, type: string, data: object, self = true) => {
    const team = me(client)?.team;
    for (const other of room.clients) {
      if (me(other)?.team !== team || (!self && other === client)) continue;
      other.send(type, { ...data, from: client.sessionId });
    }
  };

  room.onMessage("chat", (client, msg: { text?: unknown }) => {
    const text = typeof msg?.text === "string" ? msg.text.trim().slice(0, 120) : "";
    if (text) toTeam(client, "chat", { text });
  });

  room.onMessage("ping", (client, msg: { x?: number; y?: number }) => {
    if (Number.isFinite(msg?.x) && Number.isFinite(msg?.y)) toTeam(client, "ping", { x: msg.x, y: msg.y });
  });

  // голос идёт напрямую между браузерами, сервер только знакомит их
  room.onMessage("rtc", (client, msg: { to?: string; data?: object }) => {
    if (!msg?.data) return;
    if (msg.to === "*") return toTeam(client, "rtc", { data: msg.data }, false);
    const target = room.clients.find((c) => c.sessionId === msg.to);
    if (target && me(target)?.team === me(client)?.team) target.send("rtc", { from: client.sessionId, data: msg.data });
  });

  room.onMessage("talent", (client, msg: { tier?: number; choice?: number }) => {
    if (room.state.phase === "game") chooseTalent(room.world, client.sessionId, msg?.tier ?? 0, msg?.choice ?? 0);
  });

  room.onMessage("ward", (client, msg: { x?: number; y?: number }) => {
    const hero = me(client);
    if (!hero || room.state.phase !== "game" || hero.hp <= 0 || hero.stun > 0 || hero.wardCd > 0) return;
    if (!Number.isFinite(msg?.x) || !Number.isFinite(msg?.y)) return;
    if (Math.hypot(msg.x! - hero.x, msg.y! - hero.y) > 700) return;
    const id = `ward_${nextWard++}`;
    const ward = new Unit();
    ward.assign({ kind: "ward", team: hero.team, x: msg.x!, y: msg.y!, hp: 1, maxHp: 1, mana: 0, maxMana: 0 });
    room.state.units.set(id, ward);
    hero.wardCd = 60;
    after(room.world, 120, () => room.state.units.delete(id));
  });
}
