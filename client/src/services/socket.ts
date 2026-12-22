import type { ClientToServerEvents, ServerToClientEvents } from "@splitcanvas/shared";
import { io, type Socket } from "socket.io-client";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
    autoConnect: false,
});
