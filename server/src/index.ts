import { defineRoom, defineServer } from "colyseus";
import { ROOM_NAME, SERVER_PORT } from "@moba/shared";
import { GameRoom } from "./rooms/GameRoom";

const server = defineServer({
  rooms: { [ROOM_NAME]: defineRoom(GameRoom) },
});

server.listen(SERVER_PORT);