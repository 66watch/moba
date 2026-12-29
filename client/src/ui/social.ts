/**
 * Назначение: Командный чат (Enter), пинги (G) и голосовая связь (V).
 * Экспорты: createSocial.
 * Зависимости: @colyseus/sdk, @moba/shared.
 */

import type { Room } from "@colyseus/sdk";
import type { GameState, Point } from "@moba/shared";

type Signal = { join?: boolean; sdp?: RTCSessionDescriptionInit; ice?: RTCIceCandidateInit };

export function createSocial(room: Room<any, GameState>, cursor: () => Point | null, onPing: (p: Point) => void) {
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;right:16px;bottom:100px;z-index:1200;width:300px;font:14px Arial;color:#f8fafc;text-align:right";
  const log = document.createElement("div");
  log.style.cssText = "text-shadow:0 1px 4px #000;margin-bottom:6px";
  const input = document.createElement("input");
  input.maxLength = 120;
  input.placeholder = "Сообщение команде…";
  input.style.cssText = "display:none;width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #facc15;background:#0f172a;color:#fff";
  const mic = document.createElement("button");
  mic.style.cssText = "margin-top:6px;padding:7px 12px;border-radius:8px;border:1px solid #475569;background:#111827;color:#fff;cursor:pointer";
  mic.textContent = "🎤 Включить голос";
  box.append(log, input, mic);
  document.body.appendChild(box);

  const say = (text: string) => {
    const line = document.createElement("div");
    line.textContent = text;
    log.appendChild(line);
    setTimeout(() => line.remove(), 10000);
  };

  // --- голос ---
  let stream: MediaStream | null = null;
  let talking = true;
  const peers = new Map<string, RTCPeerConnection>();
  const send = (to: string, data: Signal) => room.send("rtc", { to, data });

  const peer = (id: string) => {
    peers.get(id)?.close();
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    const audio = new Audio();
    audio.autoplay = true;
    stream!.getTracks().forEach((track) => pc.addTrack(track, stream!));
    pc.onicecandidate = (e) => e.candidate && send(id, { ice: e.candidate.toJSON() });
    pc.ontrack = (e) => (audio.srcObject = e.streams[0]);
    peers.set(id, pc);
    return pc;
  };

  room.onMessage("rtc", async ({ from, data }: { from: string; data: Signal }) => {
    if (!stream) return;
    try {
      if (data.join) {
        const pc = peer(from);
        await pc.setLocalDescription(await pc.createOffer());
        send(from, { sdp: pc.localDescription!.toJSON() });
      } else if (data.sdp?.type === "offer") {
        const pc = peer(from);
        await pc.setRemoteDescription(data.sdp);
        await pc.setLocalDescription(await pc.createAnswer());
        send(from, { sdp: pc.localDescription!.toJSON() });
      } else if (data.sdp) await peers.get(from)?.setRemoteDescription(data.sdp);
      else if (data.ice) await peers.get(from)?.addIceCandidate(data.ice);
    } catch (e) {
      console.warn("голос:", e);
    }
  });

  mic.onclick = async () => {
    mic.blur();
    if (!stream) {
      if (!navigator.mediaDevices) return say("Браузер не даёт микрофон по этому адресу (см. инструкцию)");
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch {
        return say("Нет доступа к микрофону");
      }
      send("*", { join: true });
    } else talking = !talking;
    stream.getAudioTracks().forEach((t) => (t.enabled = talking));
    mic.textContent = talking ? "🎤 Микрофон включён (V)" : "🔇 Микрофон выключен (V)";
  };

  // --- чат и пинги ---
  room.onMessage("chat", ({ from, text }: { from: string; text: string }) =>
    say(`${from === room.sessionId ? "Ты" : "Друг"}: ${text}`));
  room.onMessage("ping", (p: Point) => onPing(p));

  const typing = (e: KeyboardEvent) => e.stopPropagation(); // чтобы буквы не кастовали скиллы
  input.addEventListener("keyup", typing);
  input.addEventListener("keydown", (e) => {
    typing(e);
    if (e.key !== "Enter" && e.key !== "Escape") return;
    if (e.key === "Enter" && input.value) room.send("chat", { text: input.value });
    input.value = "";
    input.style.display = "none";
    input.blur();
  });

  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.code === "Enter") {
      e.preventDefault();
      input.style.display = "block";
      input.focus();
    }
    if (e.code === "KeyV") mic.click();
    const p = cursor();
    if (e.code === "KeyG" && p) room.send("ping", { x: p.x, y: p.y });
    if (e.code === "KeyF" && p) room.send("ward", { x: p.x, y: p.y });
  });
}
