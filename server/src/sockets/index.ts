import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, Stroke } from "@splitcanvas/shared";
import type { Side } from "@splitcanvas/shared";
import { publicArtworks, saveArtwork } from "./gallery.js";

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents>;

interface Room {
    sides: Map<string, Side>;
    strokes: Stroke[];
    createdAt: number;
    lastActivity: number;
}

const rooms = new Map<string, Room>();
let server: AppServer | undefined;

export const adminRooms = () =>
    [...rooms].map(([code, room]) => ({
        code,
        players: room.sides.size,
        spectators: Math.max(
            0,
            (server?.sockets.adapter.rooms.get(code)?.size ?? 0) - room.sides.size,
        ),
        createdAt: room.createdAt,
        lastActivity: room.lastActivity,
        strokes: room.strokes,
    }));

export function clearRoom(code: string) {
    const room = rooms.get(code);
    if (!room) return;
    room.strokes = [];
    server?.to(code).emit("strokes:reset", []);
}

export function registerSockets(io: AppServer) {
    server = io;

    io.on("connection", (socket) => {
        const code = String(socket.handshake.auth.room ?? "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(code)) {
            socket.disconnect();
            return;
        }

        const room = rooms.get(code) ?? {
            sides: new Map<string, Side>(),
            strokes: [],
            createdAt: Date.now(),
            lastActivity: Date.now(),
        };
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
            room.lastActivity = Date.now();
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
