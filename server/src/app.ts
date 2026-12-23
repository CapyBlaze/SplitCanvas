import experss from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { listArtworks } from "./sockets/gallery.js";
import { adminRooms } from "./sockets/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
    const app = experss();

    app.use(cors({ origin: env.clientOrigin }));
    app.use(experss.json());

    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok", app: "SplitCanvas" });
    });

    app.get("/api/admin", (req, res) => {
        const token = process.env.ADMIN_TOKEN;
        if (!token || req.get("authorization") !== `Bearer ${token}`) {
            res.sendStatus(401);
            return;
        }

        res.json({ rooms: adminRooms(), gallery: listArtworks() });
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
