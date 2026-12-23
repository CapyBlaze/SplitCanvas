import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, Stroke } from "@splitcanvas/shared";
import type { Side } from "@splitcanvas/shared";
import { publicArtworks, saveArtwork } from "./gallery.js";

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents>;

const rooms = new Map<string, { sides: Map<string, Side>; strokes: Stroke[] }>();

export const adminRooms = () =>
    [...rooms].map(([code, room]) => ({
        code: code.slice(0, 8),
        players: room.sides.size,
        strokes: room.strokes,
    }));

export function registerSockets(io: AppServer) {
    io.on("connection", (socket) => {
        const code = String(socket.handshake.auth.room ?? "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(code)) {
            socket.disconnect();
            return;
        }

        const room = rooms.get(code) ?? { sides: new Map<string, Side>(), strokes: [] };
        rooms.set(code, room);
        socket.join(code);

        const taken = [...room.sides.values()];
        const side = (["left", "right"] as const).find((s) => !taken.includes(s)) ?? null;
        if (side) room.sides.set(socket.id, side);

        socket.emit("side", side);
        io.to(code).emit("users:count", room.sides.size);
        room.strokes.forEach((stroke) => socket.emit("stroke:new", stroke));

        socket.on("stroke:new", (stroke) => {
            if (!side) return;
            const safe = { ...stroke, side };
            room.strokes.push(safe);
            socket.to(code).emit("stroke:new", safe);
        });

        socket.on("stroke:undo", () => {
            const last = [...room.strokes].reverse().find((s) => s.side === side);
            if (!side || !last) return;
            room.strokes = room.strokes.filter((s) => s.id !== last.id);
            io.to(code).emit("strokes:reset", room.strokes);
        });

        socket.on("gallery:save", (image, done) => {
            done(side ? saveArtwork(code, image) : null);
        });

        socket.on("gallery:list", (done) => {
            done(publicArtworks());
        });

        socket.on("disconnect", () => {
            room.sides.delete(socket.id);
            io.to(code).emit("users:count", room.sides.size);
        });
    });
}
