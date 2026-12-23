import type { AdminData, Stroke } from "@splitcanvas/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import "./Admin.css";

function Preview({ strokes }: { strokes: Stroke[] }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = "round";

        for (const stroke of strokes) {
            const [a, b] = stroke.points;

            ctx.globalCompositeOperation =
                stroke.tool === "eraser" ? "destination-out" : "source-over";
            ctx.strokeStyle = stroke.color;
            ctx.lineWidth = stroke.size * width;

            ctx.beginPath();
            ctx.moveTo(a.x * width, a.y * height);
            ctx.lineTo(b.x * width, b.y * height);
            ctx.stroke();
        }
    }, [strokes]);

    return <canvas ref={ref} width={320} height={245} />;
}

const ago = (time: number) => {
    const s = Math.max(0, Math.round((Date.now() - time) / 1000));
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    return `${Math.floor(s / 3600)}h`;
};

const lines = (strokes: Stroke[]) => new Set(strokes.map((s) => s.id)).size;

export default function Admin() {
    const [token] = useState(
        () => sessionStorage.getItem("adminToken") ?? prompt("Enter the admin token") ?? "",
    );
    const [data, setData] = useState<AdminData | null>(null);
    const [error, setError] = useState("");
    const [onlyActive, setOnlyActive] = useState(true);

    const call = useCallback(
        (path: string, method = "GET") =>
            fetch(`/api/admin${path}`, {
                method,
                headers: { Authorization: `Bearer ${token}` },
            }),
        [token],
    );

    const refresh = useCallback(async () => {
        try {
            const res = await call("");
            if (res.status === 401) {
                sessionStorage.removeItem("adminToken");
                window.location.replace("/");
                return;
            }

            if (!res.ok) {
                setError(`Server error (${res.status})`);
                return;
            }

            sessionStorage.setItem("adminToken", token);
            setData(await res.json());
            setError("");
        } catch {
            setError("Can't reach the server");
        }
    }, [call, token]);

    useEffect(() => {
        refresh();
        const timer = setInterval(refresh, 3000);
        return () => clearInterval(timer);
    }, [refresh]);

    const act = async (question: string, path: string, method: string) => {
        if (!confirm(question)) return;
        await call(path, method);
        refresh();
    };

    const rooms = data?.rooms ?? [];
    const active = rooms.filter((room) => room.players + room.spectators > 0);
    const shown = [...(onlyActive ? active : rooms)].sort(
        (a, b) => b.lastActivity - a.lastActivity,
    );
    const sum = (key: "players" | "spectators") => rooms.reduce((a, b) => a + b[key], 0);

    const stats = [
        ["Players", sum("players")],
        ["Spectators", sum("spectators")],
        ["Active rooms", `${active.length} / ${rooms.length}`],
        ["Artworks", data?.gallery.length ?? 0],
        ["Online since", data ? ago(Date.now() - data.uptime * 1000) : "-"],
        ["Memory", data ? `${Math.round(data.memory / 1048576)} MB` : "-"],
    ];

    if (!data && !error) return null;

    return (
        <main className="admin">
            <header>
                <h1>SplitCanvas - Admin</h1>
                <span className={error ? "status down" : "status"}>{error || "Live"}</span>
            </header>

            <div className="stats">
                {stats.map(([label, value]) => (
                    <div key={label}>
                        <small>{label}</small>
                        <strong>{value}</strong>
                    </div>
                ))}
            </div>

            <div className="title">
                <h2>Rooms</h2>
                <label>
                    <input
                        type="checkbox"
                        checked={onlyActive}
                        onChange={(e) => setOnlyActive(e.target.checked)}
                    />
                    Active only
                </label>
            </div>

            <div className="scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Preview</th>
                            <th>Room</th>
                            <th>Status</th>
                            <th>Spect.</th>
                            <th>Strokes</th>
                            <th>Created ago</th>
                            <th>Last stroke</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((room) => (
                            <tr key={room.code}>
                                <td>
                                    <Preview strokes={room.strokes} />
                                </td>
                                <td>
                                    <code title={room.code}>{room.code.slice(0, 8)}</code>
                                </td>
                                <td>
                                    <span className={`badge p${room.players}`}>
                                        {["Empty", "Waiting", "In progress"][room.players]} ·{" "}
                                        {room.players}/2
                                    </span>
                                </td>
                                <td>{room.spectators}</td>
                                <td>{lines(room.strokes)}</td>
                                <td>{ago(room.createdAt)}</td>
                                <td>{room.strokes.length ? ago(room.lastActivity) : "Never"}</td>
                                <td>
                                    <button
                                        onClick={() =>
                                            navigator.clipboard.writeText(
                                                `${location.origin}/?room=${room.code}`,
                                            )
                                        }
                                    >
                                        Link
                                    </button>
                                    <button
                                        className="danger"
                                        onClick={() =>
                                            act(
                                                "Clear this canvas?",
                                                `/rooms/${room.code}/clear`,
                                                "POST",
                                            )
                                        }
                                    >
                                        Clear
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {shown.length === 0 && <p className="empty">No rooms available at the moment.</p>}
            </div>

            <div className="title">
                <h2>Gallery</h2>
            </div>
            <div className="gallery-grid">
                {data?.gallery.map((art) => (
                    <figure key={art.room}>
                        <img src={art.image} alt={art.name} />
                        <figcaption>
                            <b>{art.name}</b>
                            <small>Updated {ago(art.updatedAt)} ago</small>
                            <button
                                className="danger"
                                onClick={() =>
                                    act(`Delete "${art.name}" ?`, `/gallery/${art.room}`, "DELETE")
                                }
                            >
                                Delete
                            </button>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </main>
    );
}
