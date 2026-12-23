import type { ClientToServerEvents, ServerToClientEvents } from "@splitcanvas/shared";
import { io, type Socket } from "socket.io-client";

const url = new URL(window.location.href);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const asked = url.searchParams.get("room")?.toLowerCase() ?? "";
export const room = UUID.test(asked) ? asked : crypto.randomUUID();

if (window.location.pathname !== "/admin") {
    url.pathname = "/";
    url.search = "";
    url.searchParams.set("room", room);

    window.history.replaceState(null, "", url);
}

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
    autoConnect: false,
    auth: { room },
});
