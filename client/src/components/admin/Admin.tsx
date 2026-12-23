import type { Artwork, Stroke } from "@splitcanvas/shared";
import { useEffect, useRef, useState } from "react";

type Data = {
    rooms: {
        code: string;
        players: number;
        strokes: Stroke[];
    }[];
    gallery: Artwork[];
};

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

    return <canvas ref={ref} width={520} height={398} />;
}

export default function Admin() {
    const [token] = useState(
        () =>
            sessionStorage.getItem("adminToken") ??
            prompt("Entrez le token d'administration") ??
            "",
    );
    const [data, setData] = useState<Data | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const refresh = async () => {
            try {
                const res = await fetch("/api/admin", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) {
                    sessionStorage.removeItem("adminToken");
                    setError("Token invalide");
                    return;
                }

                sessionStorage.setItem("adminToken", token);
                setData(await res.json());
                setError("");
            } catch {
                setError("Impossible de se connecter au serveur");
            }
        };

        refresh();
        const timer = setInterval(refresh, 3000);
        return () => clearInterval(timer);
    }, [token]);

    const active = data?.rooms.filter((room) => room.players > 0) ?? [];
    const players = active.reduce((sum, room) => sum + room.players, 0);

    return (
        <main className="admin">
            <h1>Admin</h1>
            <p>{error || `${players} joueur(s) - ${active.length} salon(s) actif(s)`}</p>

            <h2>Salons</h2>
            <section>
                {active.map((room) => (
                    <figure key={room.code}>
                        <Preview strokes={room.strokes} />
                        <figcaption>
                            {room.code} - {room.players}/2 joueur(s)
                        </figcaption>
                    </figure>
                ))}
            </section>

            <h2>Galerie ({data?.gallery.length ?? 0})</h2>
            <section>
                {data?.gallery.map((art) => (
                    <figure key={art.room}>
                        <img src={art.image} alt={art.name} />
                        <figcaption>
                            <strong>{art.name}</strong>
                            <small>{new Date(art.updatedAt).toLocaleDateString("fr-BE")}</small>
                        </figcaption>
                    </figure>
                ))}
            </section>
        </main>
    );
}
