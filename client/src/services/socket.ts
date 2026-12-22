import type { ClientToServerEvents, ServerToClientEvents } from "@splitcanvas/shared";
import { io, type Socket } from "socket.io-client";

const CODE = /^[A-Z0-9]{6}$/;
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const newCode = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => CHARS[n % CHARS.length]).join("");

const url = new URL(window.location.href);
const asked = url.searchParams.get("room")?.toUpperCase() ?? "";

export const room = CODE.test(asked) ? asked : newCode();

url.searchParams.set("room", room);
window.history.replaceState(null, "", url);

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
    autoConnect: false,
    auth: { room },
});
