import { Client } from "@colyseus/sdk";
import { GameState, ROOM_NAME, SERVER_PORT } from "@moba/shared";

const client = new Client(`ws://${location.hostname}:${SERVER_PORT}`);

export const joinGame = () => client.joinOrCreate<GameState>(ROOM_NAME, {}, GameState);