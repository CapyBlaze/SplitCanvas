import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, Stroke } from "@splitcanvas/shared";
import type { Side } from "@splitcanvas/shared";

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function registerSockets(io: AppServer) {
    const rooms = new Map<string, { sides: Map<string, Side>; strokes: Stroke[] }>();

    io.on("connection", (socket) => {
        const code = String(socket.handshake.auth.room ?? "").slice(0, 12);
        if (!code) return socket.disconnect();

        const room = rooms.get(code) ?? { sides: new Map<string, Side>(), strokes: [] };
        rooms.set(code, room);
        socket.join(code);

        const taken = [...room.sides.values()];
        const side = (["left", "right"] as const).find((s) => !taken.includes(s)) ?? null;
        if (side) room.sides.set(socket.id, side);

        socket.emit("side", side);
        room.strokes.forEach((stroke) => socket.emit("stroke:new", stroke));

        socket.on("stroke:new", (stroke) => {
            if (!room.sides.has(socket.id)) return;
            room.strokes.push(stroke);
            socket.to(code).emit("stroke:new", stroke);
        });

        socket.on("disconnect", () => {
            room.sides.delete(socket.id);
        });
    });
}
