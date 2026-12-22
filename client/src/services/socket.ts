import type { ClientToServerEvents, ServerToClientEvents } from "@splitcanvas/shared";
import { io, type Socket } from "socket.io-client";

const url = new URL(window.location.href);

export const room = (
    url.searchParams.get("room") ?? Math.random().toString(36).substring(2, 8)
).toUpperCase();

url.searchParams.set("room", room);
window.history.replaceState(null, "", url);

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
    autoConnect: false,
    auth: { room },
});
