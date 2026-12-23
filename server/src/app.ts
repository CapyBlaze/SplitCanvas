import experss from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { deleteArtwork, listArtworks } from "./sockets/gallery.js";
import { adminRooms, clearRoom } from "./sockets/index.js";
import { uptime } from "node:process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
    const app = experss();

    app.use(cors({ origin: env.clientOrigin }));
    app.use(experss.json());

    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok", app: "SplitCanvas" });
    });

    app.use("/api/admin", (req, res, next) => {
        const token = process.env.ADMIN_TOKEN;
        if (token && req.get("authorization") === `Bearer ${token}`) next();
        else res.sendStatus(401);
    });

    app.get("/api/admin", (_req, res) => {
        res.json({
            uptime: process.uptime(),
            memory: process.memoryUsage().rss,
            rooms: adminRooms(),
            gallery: listArtworks(),
        });
    });

    app.post("/api/admin/rooms/:code/clear", (req, res) => {
        clearRoom(req.params.code);
        res.sendStatus(204);
    });

    app.delete("/api/admin/gallery/:code", (req, res) => {
        deleteArtwork(req.params.code);
        res.sendStatus(204);
    });

    if (env.isProd) {
        const clientDir = path.resolve(__dirname, "../../client/dist");
        app.use(experss.static(clientDir));
        app.get("*", (_req, res) => {
            res.sendFile(path.join(clientDir, "index.html"));
        });
    }

    return app;
}
