import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "@splitcanvas/shared";
import type { Side } from "@splitcanvas/shared";

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function registerSockets(io: AppServer) {
    const sides = new Map<string, Side>();

    io.on("connection", (socket) => {
        const taken = [...sides.values()];
        const side = (["left", "right"] as const).find((s) => !taken.includes(s)) ?? null;
        if (side) sides.set(socket.id, side);

        socket.emit("side", side);
        io.emit("users:count", io.engine.clientsCount);

        socket.on("stroke:new", (stroke) => {
            if (sides.has(socket.id)) socket.broadcast.emit("stroke:new", stroke);
        });

        socket.on("disconnect", () => {
            sides.delete(socket.id);
            io.emit("users:count", io.engine.clientsCount);
        });
    });
}
